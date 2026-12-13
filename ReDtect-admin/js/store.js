const DEFAULT_DATA = {
  accounts: [
    { id: 1, name: 'Juan Dela Cruz', role: 'Technician', office: 'SRA Extension · Bacolod City', status: 'Active' },
    { id: 2, name: 'Rosa Villanueva', role: 'Farmer', office: 'Hacienda Luisita · Talisay City', status: 'Active' },
    { id: 3, name: 'Liza Gonzaga', role: 'Technician', office: 'Agri Office · Silay City', status: 'Active' },
    { id: 4, name: 'Pedro Morales', role: 'Farmer', office: 'Victorias Milling District', status: 'Active' },
    { id: 5, name: 'Elena Bautista', role: 'Technician', office: 'PHILSURIN · La Granja', status: 'Active' }
  ],
  approvals: [
    { id: 101, initials: 'MS', name: 'Maria Santos', office: 'Agri Extension Office · Negros Occidental', submitted: 'Submitted Dec 1' },
    { id: 102, initials: 'AR', name: 'Ana Reyes', office: 'SRA Extension Office · Bacolod City', submitted: 'Submitted Nov 30' },
    { id: 103, initials: 'MD', name: 'Mark Dizz', office: 'PHILSIRIN · Murcia', submitted: 'Submitted Nov 29' }
  ],
  activities: [
    { time: '8:45 AM', actor: 'Juan Dela Cruz', action: 'Uploaded 3 observations', type: 'Sync' },
    { time: '8:42 AM', actor: 'Juan Dela Cruz', action: 'Signed in from Android', type: 'Login' },
    { time: '7:55 AM', actor: 'Maria Santos', action: 'Registration submitted', type: 'Account' },
    { time: 'Nov 30', actor: 'Admin', action: 'Created Liza Gonzaga', type: 'Account' },
    { time: 'Nov 30', actor: 'Rosa Villanueva', action: 'Uploaded 5 observations', type: 'Sync' },
    { time: 'Nov 29', actor: 'Unknown', action: '3 failed login attempts', type: 'Security' }
  ],
  records: [
    { id: 'REC-001', user: 'Juan Dela Cruz', location: 'Bacolod City (10.6713° N)', stage: 'Adult Female + Egg Sacs', risk: 'High', sync: 'Synced' },
    { id: 'REC-002', user: 'Rosa Villanueva', location: 'Talisay City (10.7374° N)', stage: '3rd-Instar Nymph', risk: 'High', sync: 'Synced' },
    { id: 'REC-003', user: 'Liza Gonzaga', location: 'Silay City (10.7958° N)', stage: 'Adult + Sooty Mold', risk: 'High', sync: 'Synced' },
    { id: 'REC-004', user: 'Pedro Morales', location: 'Victorias City (10.8965° N)', stage: '2nd-Instar Nymph', risk: 'Moderate', sync: 'Synced' },
    { id: 'REC-005', user: 'Elena Bautista', location: 'La Carlota City (10.4221° N)', stage: '2nd-Instar Nymph', risk: 'Moderate', sync: 'Synced' },
    { id: 'REC-006', user: 'Juan Dela Cruz', location: 'Murcia (10.6050° N)', stage: '1st-Instar Crawler', risk: 'Moderate', sync: 'Pending' },
    { id: 'REC-007', user: 'Rosa Villanueva', location: 'Bago City (10.5388° N)', stage: 'Early Egg Cluster', risk: 'Low', sync: 'Pending' },
    { id: 'REC-008', user: 'Pedro Morales', location: 'Cadiz City (10.9468° N)', stage: 'Early Egg Cluster', risk: 'Low', sync: 'Failed' }
  ]
};

const Store = {
  get() {
    const saved = localStorage.getItem('redtect_db');
    if (!saved) {
      localStorage.setItem('redtect_db', JSON.stringify(DEFAULT_DATA));
      return structuredClone(DEFAULT_DATA);
    }
    return JSON.parse(saved);
  },
  save(data) {
    localStorage.setItem('redtect_db', JSON.stringify(data));
  },
  log(actor, action, type) {
    const db = this.get();
    db.activities.unshift({ time: 'Just now', actor, action, type });
    this.save(db);
  }
};

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}