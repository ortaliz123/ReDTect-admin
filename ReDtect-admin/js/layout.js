function initLayout(activePage) {
  const db = Store.get();
  const pendingCount = db.approvals.length;

  // Inject shared Sidebar
  const sidebarEl = document.getElementById('sidebarContainer');
  if (sidebarEl) {
    sidebarEl.innerHTML = `
      <aside class="sidebar">
        <div>
          <a href="overview.html" class="sidebar-brand">
            <div class="sidebar-logo">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
            </div>
            <div class="sidebar-brand-text">
              <h2>Re<span>D</span>tect</h2>
              <p>Administrator</p>
            </div>
          </a>

          <nav class="nav-menu">
            <a href="overview.html" class="nav-item ${activePage === 'overview' ? 'active' : ''}">
              <span class="nav-left">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>
                Overview
              </span>
            </a>
            <a href="accounts.html" class="nav-item ${activePage === 'accounts' ? 'active' : ''}">
              <span class="nav-left">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                User accounts
              </span>
            </a>
            <a href="approvals.html" class="nav-item ${activePage === 'approvals' ? 'active' : ''}">
              <span class="nav-left">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>
                Approvals
              </span>
              <span class="nav-badge" id="sidebarApprovalBadge">${pendingCount}</span>
            </a>
            <a href="logs.html" class="nav-item ${activePage === 'logs' ? 'active' : ''}">
              <span class="nav-left">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                User logs
              </span>
            </a>
            <a href="records.html" class="nav-item ${activePage === 'records' ? 'active' : ''}">
              <span class="nav-left">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
                Synced records
              </span>
            </a>
          </nav>
        </div>

        <div class="sidebar-role-box">
          <h4>Role-based access</h4>
          <p>Admin-only area. Data is sent over HTTPS/TLS and GPS data is confidential.</p>
        </div>
      </aside>
    `;
  }

  // Update topbar notification bell & logout button
  const topbarBadge = document.getElementById('topbarNotifBadge');
  if (topbarBadge) topbarBadge.textContent = pendingCount;

  const notifList = document.getElementById('notifList');
  if (notifList) {
    notifList.innerHTML = pendingCount
      ? db.approvals.map(a => `<div class="dropdown-item"><strong>${a.name}</strong> requested technician access.</div>`).join('')
      : '<div class="dropdown-item">No unread alerts.</div>';
  }

  const bellBtn = document.getElementById('notifBellBtn');
  const dropdown = document.getElementById('notifDropdown');
  if (bellBtn && dropdown) {
    bellBtn.addEventListener('click', () => dropdown.classList.toggle('hidden'));
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      window.location.href = 'index.html';
    });
  }
}