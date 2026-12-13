const FALLBACK_ACCOUNTS = [
  { id: 1, initials: 'JD', name: 'Juan Dela Cruz', contact: '09XX XXX XXXX', role: 'Farmer', office: 'Brgy. Felisa, Bacolod', status: 'Active', last_login: 'Today, 8:42 AM' },
  { id: 2, initials: 'MS', name: 'Maria Santos', contact: 'maria@agency.gov.ph', role: 'Technician', office: 'Negros Occidental', status: 'Pending approval', last_login: 'Not yet' },
  { id: 3, initials: 'RV', name: 'Rosa Villanueva', contact: '09XX XXX XXXX', role: 'Farmer', office: 'Brgy. Felisa, Bacolod', status: 'Active', last_login: 'Nov 30, 4:10 PM' },
  { id: 4, initials: 'AR', name: 'Ana Reyes', contact: 'ana@sra.gov.ph', role: 'Technician', office: 'SRA Extension Office', status: 'Pending approval', last_login: 'Not yet' },
  { id: 5, initials: 'PL', name: 'Pedro Lacson', contact: '09XX XXX XXXX', role: 'Farmer', office: 'Brgy. Felisa, Bacolod', status: 'Active', last_login: 'Nov 29, 9:05 AM' },
  { id: 6, initials: 'LG', name: 'Liza Gonzaga', contact: '09XX XXX XXXX', role: 'Farmer', office: 'Brgy. Felisa, Bacolod', status: 'Active', last_login: 'Nov 28, 10:15 AM' },
  { id: 7, initials: 'CM', name: 'Carlo Mendoza', contact: '09XX XXX XXXX', role: 'Farmer', office: 'Brgy. Felisa, Bacolod', status: 'Inactive', last_login: 'Nov 12, 3:40 PM' },
  { id: 8, initials: 'DT', name: 'Dan Torres', contact: 'dan@philsurin.org', role: 'Technician', office: 'PHILSURIN', status: 'Inactive', last_login: 'Oct 30, 2:20 PM' }
];

let allAccounts = [];
let editingId = null;

const searchInput = document.getElementById('accountSearch');
const roleFilter = document.getElementById('roleFilter');
const statusFilter = document.getElementById('statusFilter');
const modal = document.getElementById('addAccountModal');
const modalTitle = document.getElementById('accountModalTitle');
const modalSubtitle = document.getElementById('accountModalSubtitle');
const saveBtn = document.getElementById('saveAccountBtn');
const accountForm = document.getElementById('addAccountForm');

async function loadAccounts() {
  const db = await initLayout('accounts');
  if (db && Array.isArray(db.accounts) && db.accounts.length > 0) {
    allAccounts = db.accounts;
  } else {
    allAccounts = [...FALLBACK_ACCOUNTS];
  }
  renderTable();
}

function renderTable() {
  const q = searchInput.value.toLowerCase().trim();
  const selectedRole = roleFilter.value;
  const selectedStatus = statusFilter.value;

  const filtered = allAccounts.filter(acc => {
    const name = (acc.name || '').toLowerCase();
    const office = (acc.office || '').toLowerCase();
    const contact = (acc.contact || '').toLowerCase();

    const matchesSearch = name.includes(q) || office.includes(q) || contact.includes(q);
    const matchesRole = selectedRole === 'ALL' || acc.role === selectedRole;
    const matchesStatus = selectedStatus === 'ALL' || acc.status === selectedStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const tbody = document.getElementById('accountsTableBody');
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#7c8288;padding:24px;">No matching user accounts found.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(acc => {
    const initials = acc.initials || acc.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const roleClass = acc.role === 'Farmer' ? 'tag-login' : 'tag-account';
    const statusClass =
      acc.status === 'Active' ? 'tag-login' :
      acc.status === 'Pending approval' ? 'tag-account' : 'tag-inactive';

    const actionHtml = acc.status === 'Pending approval'
      ? `<a href="approvals.html" class="btn-review-wide">Review request</a>`
      : `
        <div class="row-actions-group">
          <button type="button" class="btn-reset-pill" onclick="resetUserPassword(${acc.id})">Reset</button>
          <button type="button" class="btn-more-pill" onclick="toggleRowMenu(event, ${acc.id})">&bull;&bull;&bull;</button>
          <div class="row-menu-popover hidden" id="menu-${acc.id}">
            <button type="button" onclick="openEditModal(${acc.id})">Edit details</button>
            <button type="button" onclick="toggleStatus(${acc.id})">
              ${acc.status === 'Active' ? 'Set Inactive' : 'Set Active'}
            </button>
            <button type="button" style="color:#c94a38;" onclick="deleteAccount(${acc.id})">Delete user</button>
          </div>
        </div>
      `;

    return `
      <tr>
        <td>
          <div class="user-cell">
            <div class="initials-circle">${initials}</div>
            <div class="user-cell-info">
              <strong>${acc.name}</strong>
              <small>${acc.contact || ''}</small>
            </div>
          </div>
        </td>
        <td><span class="tag-pill ${roleClass}">${acc.role}</span></td>
        <td>${acc.office}</td>
        <td><span class="tag-pill ${statusClass}">${acc.status}</span></td>
        <td style="color:#6c757d;font-size:12.5px;">${acc.last_login || 'Not yet'}</td>
        <td>${actionHtml}</td>
      </tr>
    `;
  }).join('');
}

function toggleRowMenu(event, id) {
  event.stopPropagation();
  document.querySelectorAll('.row-menu-popover').forEach(menu => {
    if (menu.id !== `menu-${id}`) menu.classList.add('hidden');
  });
  const menu = document.getElementById(`menu-${id}`);
  if (menu) menu.classList.toggle('hidden');
}

document.addEventListener('click', () => {
  document.querySelectorAll('.row-menu-popover').forEach(menu => menu.classList.add('hidden'));
});

async function resetUserPassword(id) {
  const acc = allAccounts.find(a => Number(a.id) === Number(id));
  const res = await Store.post('reset_user_password', { id });
  showToast(`Temporary password reset sent to ${(res && res.name) || (acc && acc.name) || 'user'}.`);
}

async function toggleStatus(id) {
  const res = await Store.post('toggle_status', { id });
  if (res && res.success) {
    await loadAccounts();
    showToast(`${res.name} is now ${res.status}.`);
  } else {
    const acc = allAccounts.find(a => Number(a.id) === Number(id));
    if (acc) {
      acc.status = acc.status === 'Active' ? 'Inactive' : 'Active';
      renderTable();
      showToast(`${acc.name} is now ${acc.status}.`);
    }
  }
}

async function deleteAccount(id) {
  const acc = allAccounts.find(a => Number(a.id) === Number(id));
  if (!acc || !confirm(`Delete ${acc.name}'s account?`)) return;

  const res = await Store.post('delete_account', { id });
  if (res && res.success) {
    await loadAccounts();
    showToast(`Deleted ${res.name}.`);
  } else {
    allAccounts = allAccounts.filter(a => Number(a.id) !== Number(id));
    renderTable();
    showToast(`Deleted ${acc.name}.`);
  }
}

// Open Add Modal
document.getElementById('openAddModalBtn').addEventListener('click', () => {
  editingId = null;
  modalTitle.textContent = 'Add Field User';
  modalSubtitle.textContent = 'Create a new farmer or SRA technician account.';
  saveBtn.textContent = 'Save User';
  accountForm.reset();
  modal.classList.remove('hidden');
  document.getElementById('newAccName').focus();
});

// Open Edit Modal
function openEditModal(id) {
  const acc = allAccounts.find(a => Number(a.id) === Number(id));
  if (!acc) return;

  editingId = id;
  modalTitle.textContent = 'Edit Field User';
  modalSubtitle.textContent = `Update profile information for ${acc.name}.`;
  saveBtn.textContent = 'Update User';

  document.getElementById('newAccName').value = acc.name;
  document.getElementById('newAccContact').value = acc.contact;
  document.getElementById('newAccRole').value = acc.role;
  document.getElementById('newAccOffice').value = acc.office;
  modal.classList.remove('hidden');
}

function closeModal() {
  modal.classList.add('hidden');
  accountForm.reset();
  editingId = null;
}

document.getElementById('closeAddModalBtn').addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});

// Save New / Edited User
accountForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const payload = {
    id: editingId,
    name: document.getElementById('newAccName').value.trim(),
    contact: document.getElementById('newAccContact').value.trim(),
    role: document.getElementById('newAccRole').value,
    office: document.getElementById('newAccOffice').value.trim()
  };

  if (!payload.name || !payload.contact || !payload.office) {
    showToast('Please fill in all fields.');
    return;
  }

  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving...';

  const action = editingId ? 'edit_account' : 'add_account';
  const res = await Store.post(action, payload);

  saveBtn.disabled = false;
  saveBtn.textContent = editingId ? 'Update User' : 'Save User';

  const savedName = payload.name;
  const savedRole = payload.role;
  const wasEditing = Boolean(editingId);

  if (res && res.success) {
    closeModal();
    await loadAccounts();
  } else {
    const initials = savedName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    if (wasEditing) {
      const idx = allAccounts.findIndex(a => Number(a.id) === Number(editingId));
      if (idx !== -1) allAccounts[idx] = { ...allAccounts[idx], ...payload, initials };
    } else {
      allAccounts.push({ id: Date.now(), initials, ...payload, status: 'Active', last_login: 'Not yet' });
    }
    closeModal();
    renderTable();
  }

  showToast(wasEditing ? `Updated ${savedName}.` : `Added ${savedName} (${savedRole}).`);
});

searchInput.addEventListener('input', renderTable);
roleFilter.addEventListener('change', renderTable);
statusFilter.addEventListener('change', renderTable);

loadAccounts();