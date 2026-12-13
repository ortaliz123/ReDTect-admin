<?php
ini_set("display_errors", 0);
error_reporting(E_ALL);
header("Content-Type: application/json; charset=utf-8");

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

function fetchRows($conn, $sql) {
  $res = $conn->query($sql);
  $rows = [];
  if ($res) {
    while ($row = $res->fetch_assoc()) {
      $rows[] = $row;
    }
  }
  return $rows;
}

function logEvent($conn, $actor, $message, $type, $role = "Admin", $device = "Web") {
  $time = date("M j · g:i A");
  $stmt = $conn->prepare("INSERT INTO activities (time, actor, role, type, action, device, date_group) VALUES (?, ?, ?, ?, ?, ?, 'Nov 28 - Dec 1')");
  $stmt->bind_param("ssssss", $time, $actor, $role, $type, $message, $device);
  $stmt->execute();
}

function makeInitials($name) {
  $parts = preg_split('/\s+/', trim($name));
  $first = strtoupper(mb_substr($parts[0] ?? 'U', 0, 1, 'UTF-8'));
  $second = isset($parts[1]) ? strtoupper(mb_substr($parts[1], 0, 1, 'UTF-8')) : '';
  return $first . $second;
}

try {
  require_once "db.php";

  $action = $_GET["action"] ?? "";
  $rawInput = file_get_contents("php://input");
  $input = json_decode($rawInput, true);
  if (!is_array($input)) {
    $input = $_POST;
  }

  switch ($action) {
    case "get_all":
      $accounts = fetchRows($conn, "SELECT * FROM accounts ORDER BY id ASC");
      $approvals = fetchRows($conn, "SELECT * FROM approvals WHERE status = 'Pending' ORDER BY id ASC");
      $allApprovals = fetchRows($conn, "SELECT * FROM approvals ORDER BY id ASC");
      $activities = fetchRows($conn, "SELECT * FROM activities ORDER BY id DESC LIMIT 100");
      $records = fetchRows($conn, "SELECT * FROM records ORDER BY id ASC");

      echo json_encode([
        "success" => true,
        "accounts" => $accounts,
        "approvals" => $approvals,
        "allApprovals" => $allApprovals,
        "activities" => $activities,
        "records" => $records
      ]);
      break;

    case "login":
      $email = trim($input["email"] ?? "");
      $password = trim($input["password"] ?? "");

      $stmt = $conn->prepare("SELECT id, full_name, password FROM admins WHERE email = ? OR full_name = ?");
      $stmt->bind_param("ss", $email, $email);
      $stmt->execute();
      $admin = $stmt->get_result()->fetch_assoc();

      if ($admin && $password === $admin["password"]) {
        logEvent($conn, "Admin", "Signed in to dashboard", "Login", "Admin", "Web");
        echo json_encode(["success" => true, "name" => $admin["full_name"]]);
      } else {
        logEvent($conn, "Unknown", "Failed login attempt ($email)", "Security", "—", "Web");
        echo json_encode(["success" => false, "message" => "Invalid administrator credentials."]);
      }
      break;

    case "reset_password":
      $email = trim($input["email"] ?? "");
      $newPassword = trim($input["newPassword"] ?? "");

      if (strlen($newPassword) < 6) {
        echo json_encode(["success" => false, "message" => "Password must be at least 6 characters."]);
        break;
      }

      $stmt = $conn->prepare("SELECT id, full_name FROM admins WHERE email = ?");
      $stmt->bind_param("s", $email);
      $stmt->execute();
      $admin = $stmt->get_result()->fetch_assoc();

      if ($admin) {
        $update = $conn->prepare("UPDATE admins SET password = ? WHERE id = ?");
        $update->bind_param("si", $newPassword, $admin["id"]);
        $update->execute();
        logEvent($conn, "Admin", "Password reset completed", "Security", "Admin", "Web");
        echo json_encode(["success" => true]);
      } else {
        echo json_encode(["success" => false, "message" => "No administrator account matches that email."]);
      }
      break;

    case "add_account":
      $name = trim($input["name"] ?? "");
      $contact = trim($input["contact"] ?? "");
      $role = in_array($input["role"] ?? "", ["Farmer", "Technician"]) ? $input["role"] : "Farmer";
      $office = trim($input["office"] ?? "");

      if ($name === "" || $contact === "" || $office === "") {
        echo json_encode(["success" => false, "message" => "Please fill in all fields."]);
        break;
      }

      $initials = makeInitials($name);
      $stmt = $conn->prepare("INSERT INTO accounts (initials, name, contact, role, office, status, last_login) VALUES (?, ?, ?, ?, ?, 'Active', 'Not yet')");
      $stmt->bind_param("sssss", $initials, $name, $contact, $role, $office);
      $stmt->execute();

      $newId = $conn->insert_id;
      logEvent($conn, "Admin", "Created $role account for $name", "Account", "Admin", "Web");
      echo json_encode(["success" => true, "id" => $newId]);
      break;

    case "edit_account":
      $id = intval($input["id"] ?? 0);
      $name = trim($input["name"] ?? "");
      $contact = trim($input["contact"] ?? "");
      $role = in_array($input["role"] ?? "", ["Farmer", "Technician"]) ? $input["role"] : "Farmer";
      $office = trim($input["office"] ?? "");

      if ($id <= 0 || $name === "" || $contact === "" || $office === "") {
        echo json_encode(["success" => false, "message" => "Invalid account details."]);
        break;
      }

      $initials = makeInitials($name);
      $stmt = $conn->prepare("UPDATE accounts SET initials = ?, name = ?, contact = ?, role = ?, office = ? WHERE id = ?");
      $stmt->bind_param("sssssi", $initials, $name, $contact, $role, $office, $id);
      $stmt->execute();

      logEvent($conn, "Admin", "Updated account details for $name", "Account", "Admin", "Web");
      echo json_encode(["success" => true]);
      break;

    case "toggle_status":
      $id = intval($input["id"] ?? 0);
      $stmt = $conn->prepare("SELECT name, status FROM accounts WHERE id = ?");
      $stmt->bind_param("i", $id);
      $stmt->execute();
      $row = $stmt->get_result()->fetch_assoc();

      if ($row) {
        $newStatus = $row["status"] === "Active" ? "Inactive" : "Active";
        $upd = $conn->prepare("UPDATE accounts SET status = ? WHERE id = ?");
        $upd->bind_param("si", $newStatus, $id);
        $upd->execute();

        logEvent($conn, "Admin", "Set {$row['name']} to $newStatus", "Account", "Admin", "Web");
        echo json_encode(["success" => true, "status" => $newStatus, "name" => $row["name"]]);
      } else {
        echo json_encode(["success" => false, "message" => "Account not found."]);
      }
      break;

    case "delete_account":
      $id = intval($input["id"] ?? 0);
      $stmt = $conn->prepare("SELECT name FROM accounts WHERE id = ?");
      $stmt->bind_param("i", $id);
      $stmt->execute();
      $row = $stmt->get_result()->fetch_assoc();

      if ($row) {
        $del = $conn->prepare("DELETE FROM accounts WHERE id = ?");
        $del->bind_param("i", $id);
        $del->execute();

        logEvent($conn, "Admin", "Deleted account {$row['name']}", "Account", "Admin", "Web");
        echo json_encode(["success" => true, "name" => $row["name"]]);
      } else {
        echo json_encode(["success" => false, "message" => "Account not found."]);
      }
      break;

    case "reset_user_password":
      $id = intval($input["id"] ?? 0);
      $stmt = $conn->prepare("SELECT name, role FROM accounts WHERE id = ?");
      $stmt->bind_param("i", $id);
      $stmt->execute();
      $row = $stmt->get_result()->fetch_assoc();

      if ($row) {
        logEvent($conn, $row["name"], "Password reset completed", "Login", $row["role"], "Android");
        echo json_encode(["success" => true, "name" => $row["name"]]);
      } else {
        echo json_encode(["success" => false, "message" => "Account not found."]);
      }
      break;

    case "toggle_checklist":
      $id = intval($input["id"] ?? 0);
      $field = $input["field"] ?? "";
      if ($id > 0 && in_array($field, ["chk_domain", "chk_empid", "chk_org"])) {
        $conn->query("UPDATE approvals SET $field = IF($field = 1, 0, 1) WHERE id = $id");
        echo json_encode(["success" => true]);
      } else {
        echo json_encode(["success" => false, "message" => "Invalid checklist field."]);
      }
      break;

    case "request_info":
      $id = intval($input["id"] ?? 0);
      $stmt = $conn->prepare("SELECT name, email FROM approvals WHERE id = ?");
      $stmt->bind_param("i", $id);
      $stmt->execute();
      $app = $stmt->get_result()->fetch_assoc();

      if ($app) {
        logEvent($conn, "Admin", "Requested verification info from {$app['name']}", "Account", "Admin", "Web");
        echo json_encode(["success" => true, "name" => $app["name"], "email" => $app["email"]]);
      } else {
        echo json_encode(["success" => false, "message" => "Approval request not found."]);
      }
      break;

    case "approve_user":
      $id = intval($input["id"] ?? 0);
      $stmt = $conn->prepare("SELECT * FROM approvals WHERE id = ?");
      $stmt->bind_param("i", $id);
      $stmt->execute();
      $app = $stmt->get_result()->fetch_assoc();

      if ($app) {
        $updApp = $conn->prepare("UPDATE approvals SET status = 'Approved' WHERE id = ?");
        $updApp->bind_param("i", $id);
        $updApp->execute();

        $check = $conn->prepare("SELECT id FROM accounts WHERE name = ?");
        $check->bind_param("s", $app["name"]);
        $check->execute();
        $existing = $check->get_result()->fetch_assoc();

        if ($existing) {
          $upd = $conn->prepare("UPDATE accounts SET status = 'Active' WHERE id = ?");
          $upd->bind_param("i", $existing["id"]);
          $upd->execute();
        } else {
          $ins = $conn->prepare("INSERT INTO accounts (initials, name, contact, role, office, status, last_login) VALUES (?, ?, ?, 'Technician', ?, 'Active', 'Not yet')");
          $ins->bind_param("ssss", $app["initials"], $app["name"], $app["email"], $app["area"]);
          $ins->execute();
        }

        logEvent($conn, "Admin", "Approved account for {$app['name']}", "Account", "Admin", "Web");
        echo json_encode(["success" => true, "name" => $app["name"]]);
      } else {
        echo json_encode(["success" => false, "message" => "Approval request not found."]);
      }
      break;

    case "reject_user":
      $id = intval($input["id"] ?? 0);
      $stmt = $conn->prepare("SELECT * FROM approvals WHERE id = ?");
      $stmt->bind_param("i", $id);
      $stmt->execute();
      $app = $stmt->get_result()->fetch_assoc();

      if ($app) {
        $updApp = $conn->prepare("UPDATE approvals SET status = 'Rejected' WHERE id = ?");
        $updApp->bind_param("i", $id);
        $updApp->execute();

        $delAcc = $conn->prepare("DELETE FROM accounts WHERE name = ? AND status = 'Pending approval'");
        $delAcc->bind_param("s", $app["name"]);
        $delAcc->execute();

        logEvent($conn, "Admin", "Rejected request from {$app['name']}", "Account", "Admin", "Web");
        echo json_encode(["success" => true, "name" => $app["name"]]);
      } else {
        echo json_encode(["success" => false, "message" => "Approval request not found."]);
      }
      break;

    case "retry_syncs":
      $conn->query("UPDATE records SET sync = 'Synced' WHERE sync != 'Synced'");
      $updated = $conn->affected_rows;
      if ($updated > 0) {
        logEvent($conn, "Admin", "Uploaded $updated observations", "Sync", "Admin", "Web");
      }
      echo json_encode(["success" => true, "updated" => $updated]);
      break;

    default:
      echo json_encode(["success" => false, "message" => "Unknown API action: " . $action]);
  }
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode([
    "success" => false,
    "message" => "PHP/MySQL Error: " . $e->getMessage()
  ]);
}
?>