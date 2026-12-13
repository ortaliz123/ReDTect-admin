const FALLBACK_APPROVALS = [
  { id: 1, initials: 'MS', name: 'Maria Santos', office: 'Agri Extension Office', area: 'Negros Occidental', employee_id: 'TC-2026-014', email: 'maria@agency.gov.ph', submitted: 'Dec 1, 2026 · 7:52 AM', status: 'Pending', chk_domain: 1, chk_empid: 1, chk_org: 0 },
  { id: 2, initials: 'AR', name: 'Ana Reyes', office: 'SRA Extension Office', area: 'Bacolod City', employee_id: 'TC-2026-015', email: 'ana@sra.gov.ph', submitted: 'Nov 30, 2026 · 1:05 PM', status: 'Pending', chk_domain: 1, chk_empid: 1, chk_org: 1 },
  { id: 3, initials: 'MD', name: 'Mark Diaz', office: 'PHILSURIN', area: 'Murcia', employee_id: 'TC-2026-016', email: 'mark@philsurin.org', submitted: 'Nov 29, 2026 · 9:40 AM', status: 'Pending', chk_domain: 1, chk_empid: 0, chk_org: 0 },
  { id: 4, initials: 'JD', name: 'Juan Dela Cruz', office: 'SRA Extension Office', area: 'Bacolod City', employee_id: 'TC-2026-009', email: 'juan@sra.gov.ph', submitted: 'Nov 20, 2026 · 8:15 AM', status: 'Approved', chk_domain: 1, chk_empid: 1, chk_org: 1 },
  { id: 5, initials: 'LG', name: 'Liza Gonzaga', office: 'Agri Office · Silay', area: 'Silay City', employee_id: 'TC-2026-010', email: 'liza@agency.gov.ph', submitted: 'Nov 21, 2026 · 10:20 AM', status: 'Approved', chk_domain: 1, chk_empid: 1, chk_org: 1 },
  { id: 6, initials: 'EB', name: 'Elena Bautista', office: 'PHILSURIN · La Granja', area: 'La Carlota City', employee_id: 'TC-2026-011', email: 'elena@philsurin.org', submitted: 'Nov 22, 2026 · 2:10 PM', status: 'Approved', chk_domain: 1, chk_empid: 1, chk_org: 1 },
  { id: 7, initials: 'RM', name: 'Ramon Mercado', office: 'SRA Extension Office', area: 'Talisay City', employee_id: 'TC-2026-012', email: 'ramon@sra.gov.ph', submitted: 'Nov 24, 2026 · 4:00 PM', status: 'Approved', chk_domain: 1, chk_empid: 1, chk_org: 1 },
  { id: 8, initials: 'CS', name: 'Clarissa Soriano', office: 'Agri Extension Office', area: 'Victorias City', employee_id: 'TC-2026-013', email: 'clarissa@agency.gov.ph', submitted: 'Nov 25, 2026 · 11:30 AM', status: 'Approved', chk_domain: 1, chk_empid: 1, chk_org: 1 },
  { id: 9, initials: 'NV', name: 'Noel Vergara', office: 'Independent Applicant', area: 'Cadiz City', employee_id: 'UNVERIFIED', email: 'noel.v@gmail.com', submitted: 'Nov 18, 2026 · 3:45 PM', status: 'Rejected', chk_domain: 0, chk_empid: 0, chk_org: 0 }
];

let allRequests = [];
let activeTab = 'Pending';
let selectedRequestId = null;

const searchInput = document.getElementById('approvalSearch');

async function loadApprovals() {
  const db = await initLayout('approvals');
  if (db && Array.isArray(db.allApprovals) && db.allApprovals.length > 0) {
    allRequests = db.allApprovals;
  } else {
    allRequests = [...FALLBACK_APPROVALS];
  }
  renderAll();
}

function updateTabCounts() {
  const pendingCount = allRequests.filter(r => r.status === 'Pending').length;
  const approvedCount = allRequests.filter(r => r.status === 'Approved').length;
  const rejectedCount = allRequests.filter(r => r.status === 'Rejected').length;

  document.getElementById('tabPendingBtn').textContent = `Pending ${pendingCount}`;
  document.getElementById('tabApprovedBtn').textContent = `Approved ${approvedCount}`;
  document.getElementById('tabRejectedBtn').textContent = `Rejected ${rejectedCount}`;

  const sidebarBadge = document.getElementById('sidebarApprovalBadge');
  const topbarBadge = document.getElementById('topbarNotifBadge');
  if (sidebarBadge) sidebarBadge.textContent = pendingCount;
  if (topbarBadge) topbarBadge.textContent = pendingCount;
}

function renderAll() {
  updateTabCounts();

  const q = searchInput.value.toLowerCase().trim();
  const visibleList = allRequests.filter(req => {
    const matchesTab = req.status === activeTab;
    const matchesQuery =
      req.name.toLowerCase().includes(q) ||
      req.office.toLowerCase().includes(q) ||
      (req.area || '').toLowerCase().includes(q);
    return matchesTab && matchesQuery;
  });

  if (!visibleList.some(r => Number(r.id) === Number(selectedRequestId))) {
    selectedRequestId = visibleList.length ? visibleList[0].id : null;
  }

  const listEl = document.getElementById('approvalCardsList');
  if (!visibleList.length) {
    listEl.innerHTML = `<div class="panel-card" style="text-align:center;color:#7c8288;padding:28px;">No ${activeTab.toLowerCase()} technician requests found.</div>`;
    document.getElementById('requestDetailPanel').innerHTML = `<p style="color:#7c8288;font-size:13px;padding:16px;">Select a request from the list to view details.</p>`;
    return;
  }

  listEl.innerHTML = visibleList.map(req => {
    const isSelected = Number(req.id) === Number(selectedRequestId);
    const badgeClass = req.status === 'Pending' ? 'pending' : req.status === 'Approved' ? 'approved' : 'rejected';
    const badgeLabel = req.status === 'Pending' ? 'Pending approval' : req.status;
    const shortTime = req.submitted.replace(', 2026', '');

    return `
      <div class="req-card ${isSelected ? 'selected' : ''}" onclick="selectRequest(${req.id})">
        <div class="req-card-top">
          <div class="req-card-user">
            <div class="initials-circle">${req.initials}</div>
            <div class="req-card-info">
              <h4>${req.name}</h4>
              <p>${req.office}</p>
              <span class="req-status-badge ${badgeClass}">${badgeLabel}</span>
              <small>Submitted ${shortTime}</small>
            </div>
          </div>
          <div class="req-card-area">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            <span>${req.area}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');

  const selected = visibleList.find(r => Number(r.id) === Number(selectedRequestId));
  renderDetailPanel(selected);
}

function renderDetailPanel(req) {
  const panel = document.getElementById('requestDetailPanel');
  if (!req) return;

  const badgeClass = req.status === 'Pending' ? 'pending' : req.status === 'Approved' ? 'approved' : 'rejected';
  const badgeLabel = req.status === 'Pending' ? 'Pending approval' : req.status;
  const checkIcon = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

  const actionsHtml = req.status === 'Pending'
    ? `
      <div class="detail-actions-row">
        <button type="button" class="btn-approve-pill" onclick="handleDecision(${req.id}, 'approve_user')">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/></svg>
          Approve account
        </button>
        <button type="button" class="btn-reject-pill" onclick="handleDecision(${req.id}, 'reject_user')">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
          Reject
        </button>
        <button type="button" class="btn-reqinfo-pill" onclick="handleRequestInfo(${req.id})">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
          Request info
        </button>
      </div>
    `
    : `<div style="margin-bottom:14px;"><span class="req-status-badge ${badgeClass}">Decision recorded: ${req.status}</span></div>`;

  panel.innerHTML = `
    <div class="detail-panel-header">
      <h3>Request details</h3>
      <span class="req-status-badge ${badgeClass}" style="margin-top:0;">${badgeLabel}</span>
    </div>

    <div class="detail-profile">
      <div class="initials-circle">${req.initials}</div>
      <div>
        <h4>${req.name}</h4>
        <p>Field technician · registered via mobile app</p>
      </div>
    </div>

    <div class="detail-meta-grid">
      <div class="meta-tile">
        <div class="meta-tile-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="9" y1="6" x2="9" y2="6.01"/><line x1="15" y1="6" x2="15" y2="6.01"/><line x1="9" y1="10" x2="9" y2="10.01"/><line x1="15" y1="10" x2="15" y2="10.01"/><line x1="9" y1="14" x2="9" y2="14.01"/><line x1="15" y1="14" x2="15" y2="14.01"/></svg>
        </div>
        <div class="meta-tile-text">
          <span>Organization</span>
          <strong>${req.office}</strong>
        </div>
      </div>

      <div class="meta-tile">
        <div class="meta-tile-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M15 8h2"/><path d="M15 12h2"/><path d="M7 16h10"/></svg>
        </div>
        <div class="meta-tile-text">
          <span>Employee ID</span>
          <strong>${req.employee_id}</strong>
        </div>
      </div>

      <div class="meta-tile">
        <div class="meta-tile-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        </div>
        <div class="meta-tile-text">
          <span>Assigned area</span>
          <strong>${req.area}</strong>
        </div>
      </div>

      <div class="meta-tile">
        <div class="meta-tile-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
        </div>
        <div class="meta-tile-text">
          <span>Work email</span>
          <strong>${req.email}</strong>
        </div>
      </div>

      <div class="meta-tile">
        <div class="meta-tile-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        </div>
        <div class="meta-tile-text">
          <span>Submitted</span>
          <strong>${req.submitted}</strong>
        </div>
      </div>
    </div>

    <div class="checklist-box">
      <h4>Admin checklist</h4>
      <div class="checklist-row" onclick="toggleChecklist(${req.id}, 'chk_domain')">
        <span class="check-circle ${Number(req.chk_domain) ? 'checked' : ''}">${checkIcon}</span>
        <span>Work email domain is recognized</span>
      </div>
      <div class="checklist-row" onclick="toggleChecklist(${req.id}, 'chk_empid')">
        <span class="check-circle ${Number(req.chk_empid) ? 'checked' : ''}">${checkIcon}</span>
        <span>Employee ID format is valid</span>
      </div>
      <div class="checklist-row" onclick="toggleChecklist(${req.id}, 'chk_org')">
        <span class="check-circle ${Number(req.chk_org) ? 'checked' : ''}">${checkIcon}</span>
        <span>Organization confirmed with the agency</span>
      </div>
    </div>

    <div class="detail-warning-banner">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
      <p>Approving activates this technician's login and sends a confirmation email. Rejected users cannot sign in.</p>
    </div>

    ${actionsHtml}

    <p class="detail-footnote">Technician accounts stay inactive until an administrator approves them.</p>
  `;
}

function selectRequest(id) {
  selectedRequestId = id;
  renderAll();
}

async function toggleChecklist(id, field) {
  const req = allRequests.find(r => Number(r.id) === Number(id));
  if (!req) return;
  req[field] = Number(req[field]) ? 0 : 1;
  renderDetailPanel(req);
  await Store.post('toggle_checklist', { id, field });
}

async function handleDecision(id, action) {
  const req = allRequests.find(r => Number(r.id) === Number(id));
  if (!req) return;

  await Store.post(action, { id });
  req.status = action === 'approve_user' ? 'Approved' : 'Rejected';
  renderAll();

  const label = action === 'approve_user'
    ? `${req.name} approved and activated.`
    : `${req.name}'s request was rejected.`;
  showToast(label);
}

async function handleRequestInfo(id) {
  const req = allRequests.find(r => Number(r.id) === Number(id));
  if (!req) return;
  await Store.post('request_info', { id });
  showToast(`Verification request sent to ${req.email}.`);
}

document.querySelectorAll('.status-tab-pill').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.status-tab-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeTab = btn.dataset.status;
    renderAll();
  });
});

searchInput.addEventListener('input', renderAll);

loadApprovals();