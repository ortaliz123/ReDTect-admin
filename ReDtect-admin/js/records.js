const FALLBACK_RECORDS = [
  { id: 'R-1048', captured: 'Dec 1, 8:42 AM', user: 'Juan Dela Cruz', block: 'Felisa · A', gps: '10.67N 122.95E', detections: 'Egg sac, Nymph, +1', risk: 'High', sync: 'Synced', date_group: 'Nov 25 - Dec 1' },
  { id: 'R-1047', captured: 'Dec 1, 8:15 AM', user: 'Juan Dela Cruz', block: 'Felisa · A', gps: '10.67N 122.95E', detections: 'Nymph, Adult', risk: 'High', sync: 'Pending', date_group: 'Nov 25 - Dec 1' },
  { id: 'R-1046', captured: 'Nov 30, 4:10 PM', user: 'Rosa Villanueva', block: 'Felisa · B', gps: '10.68N 122.96E', detections: 'Nymph, Yellowing', risk: 'Moderate', sync: 'Synced', date_group: 'Nov 25 - Dec 1' },
  { id: 'R-1045', captured: 'Nov 30, 3:50 PM', user: 'Rosa Villanueva', block: 'Felisa · B', gps: '10.68N 122.96E', detections: 'Egg sac', risk: 'Moderate', sync: 'Synced', date_group: 'Nov 25 - Dec 1' },
  { id: 'R-1044', captured: 'Nov 29, 9:25 AM', user: 'Pedro Lacson', block: 'Felisa · C', gps: '10.69N 122.94E', detections: 'Sooty mold', risk: 'Low', sync: 'Synced', date_group: 'Nov 25 - Dec 1' },
  { id: 'R-1043', captured: 'Nov 29, 9:10 AM', user: 'Pedro Lacson', block: 'Felisa · C', gps: '10.69N 122.94E', detections: 'None', risk: 'Low', sync: 'Failed', date_group: 'Nov 25 - Dec 1' },
  { id: 'R-1042', captured: 'Nov 28, 10:15 AM', user: 'Liza Gonzaga', block: 'Felisa · D', gps: '10.67N 122.93E', detections: 'Nymph, Adult', risk: 'High', sync: 'Synced', date_group: 'Nov 25 - Dec 1' },
  { id: 'R-1041', captured: 'Nov 27, 2:30 PM', user: 'Carlos Mendoza', block: 'Felisa · D', gps: '10.67N 122.93E', detections: 'Egg sac, Yellowing', risk: 'Moderate', sync: 'Pending', date_group: 'Nov 25 - Dec 1' }
];

let allRecords = [];

const searchInput = document.getElementById('recSearch');
const riskFilter = document.getElementById('recRiskFilter');
const syncFilter = document.getElementById('recSyncFilter');
const dateFilter = document.getElementById('recDateFilter');

async function loadRecords() {
  const db = await initLayout('records');
  if (db && Array.isArray(db.records) && db.records.length > 0 && db.records[0].block) {
    allRecords = db.records;
  } else {
    allRecords = [...FALLBACK_RECORDS];
  }
  updateKpis();
  renderRecords();
}

function updateKpis() {
  const pendingCount = allRecords.filter(r => r.sync === 'Pending').length;
  const failedCount = allRecords.filter(r => r.sync === 'Failed').length;
  const historicalBase = 140; // Total central database archive + current batch
  document.getElementById('kpiTotalRecords').textContent = historicalBase + allRecords.length;
  document.getElementById('kpiPendingSync').textContent = pendingCount;
  document.getElementById('kpiFailedSync').textContent = failedCount;
}

function getFilteredRecords() {
  const q = searchInput.value.toLowerCase().trim();
  const rVal = riskFilter.value;
  const sVal = syncFilter.value;
  const dVal = dateFilter.value;

  return allRecords.filter(r => {
    const matchQuery =
      (r.id || '').toLowerCase().includes(q) ||
      (r.user || '').toLowerCase().includes(q) ||
      (r.block || '').toLowerCase().includes(q);
    const matchRisk = rVal === 'ALL' || r.risk === rVal;
    const matchSync = sVal === 'ALL' || r.sync === sVal;
    const matchDate = dVal === 'ALL' || !r.date_group || r.date_group === dVal;
    return matchQuery && matchRisk && matchSync && matchDate;
  });
}

function renderDetectionPills(detectionsStr) {
  if (!detectionsStr || detectionsStr.trim() === 'None') {
    return `<span class="det-none">None</span>`;
  }
  return `<div class="det-pills-wrap">` + detectionsStr.split(',').map(item => {
    const label = item.trim();
    if (label.startsWith('+')) {
      return `<span class="det-more">${label}</span>`;
    }
    return `<span class="det-pill">${label}</span>`;
  }).join('') + `</div>`;
}

function renderRecords() {
  const list = getFilteredRecords();
  const tbody = document.getElementById('recordsTableBody');

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:#7c8288;padding:26px;">No matching field records found.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(r => {
    const riskClass = r.risk === 'High' ? 'tag-security' : r.risk === 'Moderate' ? 'tag-account' : 'tag-login';
    const syncClass = r.sync === 'Synced' ? 'tag-login' : r.sync === 'Pending' ? 'tag-account' : 'tag-security';

    return `
      <tr>
        <td><strong style="color:#1e2124;">${r.id}</strong></td>
        <td style="color:#8c939a;font-size:12px;white-space:nowrap;">${r.captured || ''}</td>
        <td><strong style="color:#1e2124;">${r.user}</strong></td>
        <td style="color:#6b7278;font-size:12.5px;white-space:nowrap;">${r.block || ''}</td>
        <td style="color:#8c939a;font-size:12px;white-space:nowrap;">${r.gps || ''}</td>
        <td>${renderDetectionPills(r.detections)}</td>
        <td><span class="tag-pill ${riskClass}">${r.risk}</span></td>
        <td><span class="tag-pill ${syncClass}">${r.sync}</span></td>
      </tr>
    `;
  }).join('');
}

// Export CSV Button
document.getElementById('exportRecordsBtn').addEventListener('click', () => {
  const rows = getFilteredRecords();
  if (!rows.length) {
    showToast('No records to export.');
    return;
  }

  const headers = ['ID', 'Captured', 'Farmer', 'Block', 'GPS', 'Detections', 'Risk', 'Sync'];
  const csvLines = [
    headers.join(','),
    ...rows.map(r => [r.id, r.captured, r.user, r.block, r.gps, r.detections, r.risk, r.sync]
      .map(val => `"${String(val || '').replace(/"/g, '""')}"`)
      .join(','))
  ];

  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `redtect-synchronized-records-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast(`Exported ${rows.length} synchronized records to CSV.`);
});

searchInput.addEventListener('input', renderRecords);
riskFilter.addEventListener('change', renderRecords);
syncFilter.addEventListener('change', renderRecords);
dateFilter.addEventListener('change', renderRecords);

loadRecords();