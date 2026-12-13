const FALLBACK_LOGS = [
  { id: 1, time: 'Dec 1 · 8:45 AM', actor: 'Juan Dela Cruz', role: 'Farmer', type: 'Sync', action: 'Uploaded 3 observations', device: 'Android', date_group: 'Nov 28 - Dec 1' },
  { id: 2, time: 'Dec 1 · 8:42 AM', actor: 'Juan Dela Cruz', role: 'Farmer', type: 'Login', action: 'Signed in', device: 'Android', date_group: 'Nov 28 - Dec 1' },
  { id: 3, time: 'Dec 1 · 7:55 AM', actor: 'Maria Santos', role: 'Technician', type: 'Account', action: 'Registration submitted for approval', device: 'Android', date_group: 'Nov 28 - Dec 1' },
  { id: 4, time: 'Nov 30 · 5:12 PM', actor: 'Admin', role: 'Admin', type: 'Account', action: 'Approved account for Ana Reyes', device: 'Web', date_group: 'Nov 28 - Dec 1' },
  { id: 5, time: 'Nov 30 · 4:12 PM', actor: 'Rosa Villanueva', role: 'Farmer', type: 'Sync', action: 'Uploaded 5 observations', device: 'Android', date_group: 'Nov 28 - Dec 1' },
  { id: 6, time: 'Nov 29 · 6:02 PM', actor: 'Ana Reyes', role: 'Technician', type: 'Login', action: 'Signed in to dashboard', device: 'Android', date_group: 'Nov 28 - Dec 1' },
  { id: 7, time: 'Nov 29 · 3:30 PM', actor: 'Unknown', role: '—', type: 'Security', action: '3 failed login attempts', device: 'Android', date_group: 'Nov 28 - Dec 1' },
  { id: 8, time: 'Nov 29 · 9:06 AM', actor: 'Pedro Lacson', role: 'Farmer', type: 'Sync', action: 'Uploaded 2 observations', device: 'Android', date_group: 'Nov 28 - Dec 1' },
  { id: 9, time: 'Nov 28 · 2:45 PM', actor: 'Admin', role: 'Admin', type: 'Account', action: 'Rejected request from Dan Torres', device: 'Web', date_group: 'Nov 28 - Dec 1' },
  { id: 10, time: 'Nov 28 · 10:15 AM', actor: 'Liza Gonzaga', role: 'Farmer', type: 'Login', action: 'Password reset completed', device: 'Android', date_group: 'Nov 28 - Dec 1' }
];

let allLogs = [];
let activeLogType = 'ALL';

const searchInput = document.getElementById('logUserSearch');
const dateSelect = document.getElementById('logDateRange');

async function loadLogs() {
  const db = await initLayout('logs');
  if (db && Array.isArray(db.activities) && db.activities.length > 0) {
    allLogs = db.activities;
  } else {
    allLogs = [...FALLBACK_LOGS];
  }
  renderLogsTable();
}

function getFilteredLogs() {
  const q = searchInput.value.toLowerCase().trim();
  const dateVal = dateSelect.value;

  return allLogs.filter(log => {
    const matchesType = activeLogType === 'ALL' || log.type === activeLogType;
    const matchesSearch =
      (log.actor || '').toLowerCase().includes(q) ||
      (log.action || '').toLowerCase().includes(q) ||
      (log.role || '').toLowerCase().includes(q);
    const matchesDate = dateVal === 'ALL' || !log.date_group || log.date_group === dateVal;
    return matchesType && matchesSearch && matchesDate;
  });
}

function renderLogsTable() {
  const list = getFilteredLogs();
  const tbody = document.getElementById('logsTableBody');

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#7c8288;padding:26px;">No matching activity logs found.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(log => {
    const badgeClass =
      log.type === 'Sync' ? 'tag-sync' :
      log.type === 'Login' ? 'tag-login' :
      log.type === 'Account' ? 'tag-account' : 'tag-security';

    return `
      <tr>
        <td style="color:#8c939a;font-size:12px;white-space:nowrap;">${log.time}</td>
        <td><strong style="color:#1e2124;">${log.actor}</strong></td>
        <td style="color:#6b7278;font-size:12.5px;">${log.role || 'Admin'}</td>
        <td><span class="tag-pill ${badgeClass}">${log.type}</span></td>
        <td style="color:#212529;">${log.action}</td>
        <td style="color:#6b7278;font-size:12.5px;">${log.device || 'Web'}</td>
      </tr>
    `;
  }).join('');
}

// Type Filter Pills
document.querySelectorAll('.log-filter-pill').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.log-filter-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeLogType = btn.dataset.type;
    renderLogsTable();
  });
});

// Export CSV Button
document.getElementById('exportLogsBtn').addEventListener('click', () => {
  const rows = getFilteredLogs();
  if (!rows.length) {
    showToast('No logs to export.');
    return;
  }

  const headers = ['Time', 'User', 'Role', 'Type', 'Details', 'Device'];
  const csvLines = [
    headers.join(','),
    ...rows.map(r => [r.time, r.actor, r.role || 'Admin', r.type, r.action, r.device || 'Web']
      .map(val => `"${String(val).replace(/"/g, '""')}"`)
      .join(','))
  ];

  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `redtect-user-logs-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast(`Exported ${rows.length} log entries to CSV.`);
});

searchInput.addEventListener('input', renderLogsTable);
dateSelect.addEventListener('change', renderLogsTable);

loadLogs();