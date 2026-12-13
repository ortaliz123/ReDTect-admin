initLayout('overview');

const db = Store.get();
const totalRecs = db.records.length || 1;

// KPIs
document.getElementById('kpiTotalAccounts').textContent = db.accounts.length + db.approvals.length;
document.getElementById('kpiActiveAccounts').textContent = db.accounts.filter(a => a.status === 'Active').length;
document.getElementById('kpiPendingApprovals').textContent = db.approvals.length;
document.getElementById('kpiHighRisk').textContent = db.records.filter(r => r.risk === 'High').length;

// Risk Bars
const high = db.records.filter(r => r.risk === 'High').length;
const mod = db.records.filter(r => r.risk === 'Moderate').length;
const low = db.records.filter(r => r.risk === 'Low').length;
document.getElementById('riskHighCount').textContent = high;
document.getElementById('riskHighBar').style.width = `${(high / totalRecs) * 100}%`;
document.getElementById('riskModCount').textContent = mod;
document.getElementById('riskModBar').style.width = `${(mod / totalRecs) * 100}%`;
document.getElementById('riskLowCount').textContent = low;
document.getElementById('riskLowBar').style.width = `${(low / totalRecs) * 100}%`;

// Sync Bars
const synced = db.records.filter(r => r.sync === 'Synced').length;
const pend = db.records.filter(r => r.sync === 'Pending').length;
const fail = db.records.filter(r => r.sync === 'Failed').length;
document.getElementById('syncDoneCount').textContent = synced;
document.getElementById('syncDoneBar').style.width = `${(synced / totalRecs) * 100}%`;
document.getElementById('syncPendCount').textContent = pend;
document.getElementById('syncPendBar').style.width = `${(pend / totalRecs) * 100}%`;
document.getElementById('syncFailCount').textContent = fail;
document.getElementById('syncFailBar').style.width = `${(fail / totalRecs) * 100}%`;

// Pending Approvals Preview
document.getElementById('overviewApprovalList').innerHTML = db.approvals.length
  ? db.approvals.map(app => `
      <div class="approval-item">
        <div class="applicant-left">
          <div class="initials-circle">${app.initials}</div>
          <div class="applicant-meta">
            <h4>${app.name}</h4>
            <p>${app.office}</p>
            <small>${app.submitted}</small>
          </div>
        </div>
        <div class="approval-actions">
          <span class="status-pill-pending">Pending approval</span>
          <a href="approvals.html" class="review-btn" style="text-decoration:none;">&rsaquo; Review</a>
        </div>
      </div>
    `).join('')
  : '<p style="font-size:13px;color:#7c8288;">No pending approvals.</p>';

// Recent Activity Preview
document.getElementById('overviewActivityList').innerHTML = db.activities.slice(0, 6).map(act => {
  const cls = act.type === 'Sync' ? 'tag-sync' : act.type === 'Login' ? 'tag-login' : act.type === 'Account' ? 'tag-account' : 'tag-security';
  return `
    <div class="activity-item">
      <div class="activity-left">
        <span class="activity-time">${act.time}</span>
        <div class="activity-desc"><h4>${act.actor}</h4><p>${act.action}</p></div>
      </div>
      <span class="tag-pill ${cls}">${act.type}</span>
    </div>
  `;
}).join('');