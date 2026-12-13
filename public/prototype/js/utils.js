/* Utilities, Formatters, Permissions, SVG Icons, and Business Calculation Engine */
(function () {
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatINR(num, showDecimals) {
    var val = Number(num || 0);
    var neg = val < 0;
    val = Math.abs(val);
    var fixed = showDecimals ? val.toFixed(2) : Math.round(val).toString();
    var parts = fixed.split('.');
    var intPart = parts[0];
    var decPart = parts.length > 1 ? '.' + parts[1] : '';
    if (intPart.length > 3) {
      var last3 = intPart.slice(-3);
      var rest = intPart.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
      intPart = rest + ',' + last3;
    }
    return (neg ? '-' : '') + '₹' + intPart + decPart;
  }

  function formatDate(isoDate) {
    if (!isoDate) return '—';
    var d = new Date(isoDate + (isoDate.length === 10 ? 'T00:00:00' : ''));
    if (isNaN(d.getTime())) return isoDate;
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

  function formatMonth(ym) {
    if (!ym || ym.length < 7) return ym || '';
    var parts = ym.split('-');
    var idx = parseInt(parts[1], 10) - 1;
    return (MONTHS[idx] || parts[1]) + ' ' + parts[0];
  }

  function t(key) {
    var lang = (window.HW && window.HW.lang) || 'en';
    var dict = window.HW_I18N[lang] || window.HW_I18N.en;
    return dict[key] || window.HW_I18N.en[key] || key;
  }

  function initials(name) {
    if (!name) return 'HW';
    var words = String(name).trim().split(/\s+/);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  }

  function pill(status) {
    var cls = 'pill-grey';
    if (status === 'Approved' || status === 'Paid' || status === 'Active' || status === 'Ready' || status === 'Received') cls = 'pill-green';
    else if (status === 'Pending' || status === 'Curing' || status === 'In-Transit' || status === 'Billed') cls = 'pill-amber';
    else if (status === 'Rejected' || status === 'Disabled' || status === 'Broken Down' || status === 'Expired' || status === 'Overdue') cls = 'pill-red';
    else if (status === 'Returned' || status === 'Closed') cls = 'pill-grey';
    var label = t(status);
    return '<span class="pill ' + cls + '">' + esc(label) + '</span>';
  }

  function toast(msg, isErr) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast' + (isErr ? ' error' : '');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }

  function icon(name, size) {
    var s = size || 16;
    var p = 'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"';
    var map = {
      dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
      expenses: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/>',
      attendance: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>',
      progress: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
      requests: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
      truck: '<path d="M10 17h4V5H2v12h3"/><path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
      catalogue: '<path d="M12 2 2 7l10 5 10-5-10-5Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
      receipt: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
      ledger: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
      paver: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>',
      bill: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/>',
      suppliers: '<path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/>',
      cash: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
      wages: '<path d="M12 1v22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
      lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
      check: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
      transfer: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
      reports: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
      sites: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
      users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
      docs: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/>',
      history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
      settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
      health: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
      support: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>',
      search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
      plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
      x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
      chevronDown: '<path d="m6 9 6 6 6-6"/>',
      user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      collapse: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>',
      menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
      refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>'
    };
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" ' + p + '>' + (map[name] || map.dashboard) + '</svg>';
  }

  /* Navigation & Permission Matrix (Exact from Spec Pages 3-4) */
  var SECTIONS = [
    { id: 'home', labelKey: 'sec_home', screens: ['dashboard'] },
    { id: 'site_work', labelKey: 'sec_site_work', screens: ['expenses', 'attendance', 'progress', 'requests', 'vehicle_log'] },
    { id: 'stock', labelKey: 'sec_stock', screens: ['catalogue', 'receipts', 'stock', 'paver'] },
    { id: 'accounts', labelKey: 'sec_accounts', screens: ['bills', 'suppliers', 'site_cash', 'wages', 'vehicle_interest', 'month_close'] },
    { id: 'management', labelKey: 'sec_management', screens: ['approvals', 'transfers', 'reports'] },
    { id: 'admin', labelKey: 'sec_admin', screens: ['sites', 'users', 'vehicles', 'workers', 'documents', 'history'] },
    { id: 'platform', labelKey: 'sec_platform', screens: ['company', 'health', 'support'] }
  ];

  var SCREEN_META = {
    dashboard: { no: 3, section: 'home', labelKey: 'scr_dashboard', icon: 'dashboard' },
    expenses: { no: 4, section: 'site_work', labelKey: 'scr_expenses', icon: 'expenses' },
    attendance: { no: 5, section: 'site_work', labelKey: 'scr_attendance', icon: 'attendance' },
    progress: { no: 6, section: 'site_work', labelKey: 'scr_progress', icon: 'progress' },
    requests: { no: 7, section: 'site_work', labelKey: 'scr_requests', icon: 'requests' },
    vehicle_log: { no: 8, section: 'site_work', labelKey: 'scr_vehicle_log', icon: 'truck' },
    catalogue: { no: 9, section: 'stock', labelKey: 'scr_catalogue', icon: 'catalogue' },
    receipts: { no: 10, section: 'stock', labelKey: 'scr_receipts', icon: 'receipt' },
    stock: { no: 11, section: 'stock', labelKey: 'scr_stock', icon: 'ledger' },
    paver: { no: 12, section: 'stock', labelKey: 'scr_paver', icon: 'paver' },
    bills: { no: 13, section: 'accounts', labelKey: 'scr_bills', icon: 'bill' },
    suppliers: { no: 14, section: 'accounts', labelKey: 'scr_suppliers', icon: 'suppliers' },
    site_cash: { no: 15, section: 'accounts', labelKey: 'scr_site_cash', icon: 'cash' },
    wages: { no: 16, section: 'accounts', labelKey: 'scr_wages', icon: 'wages' },
    vehicle_interest: { no: 17, section: 'accounts', labelKey: 'scr_vehicle_interest', icon: 'truck' },
    month_close: { no: 18, section: 'accounts', labelKey: 'scr_month_close', icon: 'lock' },
    approvals: { no: 19, section: 'management', labelKey: 'scr_approvals', icon: 'check' },
    transfers: { no: 20, section: 'management', labelKey: 'scr_transfers', icon: 'transfer' },
    reports: { no: 21, section: 'management', labelKey: 'scr_reports', icon: 'reports' },
    sites: { no: 22, section: 'admin', labelKey: 'scr_sites', icon: 'sites' },
    users: { no: 23, section: 'admin', labelKey: 'scr_users', icon: 'users' },
    vehicles: { no: 24, section: 'admin', labelKey: 'scr_vehicles', icon: 'truck' },
    workers: { no: 25, section: 'admin', labelKey: 'scr_workers', icon: 'users' },
    documents: { no: 26, section: 'admin', labelKey: 'scr_documents', icon: 'docs' },
    history: { no: 27, section: 'admin', labelKey: 'scr_history', icon: 'history' },
    company: { no: 28, section: 'platform', labelKey: 'scr_company', icon: 'settings' },
    health: { no: 29, section: 'platform', labelKey: 'scr_health', icon: 'health' },
    support: { no: 30, section: 'platform', labelKey: 'scr_support', icon: 'support' }
  };

  var MATRIX = {
    dashboard:        { Engineer: 'V', Manager: 'V', Accountant: 'V', Office: 'V', Owner: 'V', SuperAdmin: 'V' },
    expenses:         { Engineer: 'E', Manager: 'A', Accountant: 'E', Office: '-', Owner: 'A', SuperAdmin: '-' },
    attendance:       { Engineer: 'E', Manager: 'V', Accountant: 'V', Office: '-', Owner: 'V', SuperAdmin: '-' },
    progress:         { Engineer: 'E', Manager: 'V', Accountant: '-', Office: '-', Owner: 'V', SuperAdmin: '-' },
    requests:         { Engineer: 'E', Manager: '-', Accountant: '-', Office: '-', Owner: 'A', SuperAdmin: '-' },
    vehicle_log:      { Engineer: 'E', Manager: 'E', Accountant: 'V', Office: 'E', Owner: 'V', SuperAdmin: '-' },
    catalogue:        { Engineer: '-', Manager: '-', Accountant: '-', Office: 'E', Owner: 'V', SuperAdmin: '-' },
    receipts:         { Engineer: 'E', Manager: 'A', Accountant: 'V', Office: 'V', Owner: 'V', SuperAdmin: '-' },
    stock:            { Engineer: 'E', Manager: 'V', Accountant: 'V', Office: 'E', Owner: 'V', SuperAdmin: '-' },
    paver:            { Engineer: '-', Manager: 'A', Accountant: 'V', Office: 'E', Owner: 'V', SuperAdmin: '-' },
    bills:            { Engineer: '-', Manager: 'V', Accountant: 'E', Office: '-', Owner: 'V', SuperAdmin: '-' },
    suppliers:        { Engineer: '-', Manager: 'V', Accountant: 'E', Office: 'E', Owner: 'V', SuperAdmin: '-' },
    site_cash:        { Engineer: 'V', Manager: '-', Accountant: 'E', Office: '-', Owner: 'V', SuperAdmin: '-' },
    wages:            { Engineer: '-', Manager: 'V', Accountant: 'E', Office: '-', Owner: 'V', SuperAdmin: '-' },
    vehicle_interest: { Engineer: '-', Manager: 'V', Accountant: 'E', Office: '-', Owner: 'V', SuperAdmin: '-' },
    month_close:      { Engineer: '-', Manager: '-', Accountant: 'E', Office: '-', Owner: 'V', SuperAdmin: '-' },
    approvals:        { Engineer: '-', Manager: 'A', Accountant: '-', Office: '-', Owner: 'A', SuperAdmin: '-' },
    transfers:        { Engineer: '-', Manager: 'E', Accountant: '-', Office: '-', Owner: 'V', SuperAdmin: '-' },
    reports:          { Engineer: '-', Manager: 'V', Accountant: 'V', Office: '-', Owner: 'V', SuperAdmin: '-' },
    sites:            { Engineer: '-', Manager: '-', Accountant: '-', Office: '-', Owner: 'E', SuperAdmin: '-' },
    users:            { Engineer: '-', Manager: '-', Accountant: '-', Office: '-', Owner: 'E', SuperAdmin: 'V' },
    vehicles:         { Engineer: '-', Manager: '-', Accountant: '-', Office: 'E', Owner: 'V', SuperAdmin: '-' },
    workers:          { Engineer: '-', Manager: '-', Accountant: '-', Office: 'E', Owner: 'V', SuperAdmin: '-' },
    documents:        { Engineer: '-', Manager: '-', Accountant: 'E', Office: 'E', Owner: 'V', SuperAdmin: '-' },
    history:          { Engineer: '-', Manager: '-', Accountant: '-', Office: '-', Owner: 'V', SuperAdmin: '-' },
    company:          { Engineer: '-', Manager: '-', Accountant: '-', Office: '-', Owner: '-', SuperAdmin: 'E' },
    health:           { Engineer: '-', Manager: '-', Accountant: '-', Office: '-', Owner: '-', SuperAdmin: 'E' },
    support:          { Engineer: '-', Manager: '-', Accountant: '-', Office: '-', Owner: '-', SuperAdmin: 'E' }
  };

  function perm(role, screenId) {
    var row = MATRIX[screenId];
    return row ? (row[role] || '-') : '-';
  }

  function canAccess(role, screenId) {
    return perm(role, screenId) !== '-';
  }

  function canEdit(role, screenId) {
    return perm(role, screenId) === 'E';
  }

  function canApprove(role, screenId) {
    return perm(role, screenId) === 'A';
  }

  function allowedSiteIds(user) {
    var s = window.HW.state;
    if (!user) return [];
    if (user.role === 'Engineer') return user.sites.slice();
    if (user.role === 'SuperAdmin') return [];
    return s.sites.map(function (x) { return x.id; });
  }

  function visibleSites(user, includePaver) {
    var s = window.HW.state;
    var ids = allowedSiteIds(user);
    return s.sites.filter(function (site) {
      if (!includePaver && site.isPaverUnit) return false;
      return ids.indexOf(site.id) !== -1;
    });
  }

  function siteName(siteId) {
    var s = window.HW.state;
    var found = s.sites.find(function (x) { return x.id === siteId; });
    return found ? found.name : siteId;
  }

  function userName(userId) {
    var s = window.HW.state;
    var found = s.users.find(function (x) { return x.id === userId; });
    return found ? found.name : userId;
  }

  function supplierName(supId) {
    var s = window.HW.state;
    var found = s.suppliers.find(function (x) { return x.id === supId; });
    return found ? found.name : supId;
  }

  function materialById(matId) {
    return window.HW.state.materials.find(function (m) { return m.id === matId; });
  }

  function vehicleById(vehId) {
    return window.HW.state.vehicles.find(function (v) { return v.id === vehId; });
  }

  function workerById(wId) {
    return window.HW.state.workers.find(function (w) { return w.id === wId; });
  }

  function isMonthLocked(dateStr) {
    if (!dateStr) return false;
    var ym = dateStr.slice(0, 7);
    return window.HW.state.lockedMonths.indexOf(ym) !== -1;
  }

  function logHistory(user, record, field, oldValue, newValue, reason) {
    window.HW.state.changeHistory.unshift({
      id: 'CH-' + (window.HW.state.changeHistory.length + 101),
      date: window.HW.state.today,
      userId: user ? user.id : 'system',
      userName: user ? user.name : 'System',
      record: record,
      field: field,
      oldValue: String(oldValue),
      newValue: String(newValue),
      reason: reason || 'Standard entry update'
    });
  }

  /* Business Rules Engine (Rules 1-13) */
  function engineerCashStats(engineerId) {
    var s = window.HW.state;
    var given = s.cashTopups.filter(function (c) { return c.engineerId === engineerId; })
      .reduce(function (a, b) { return a + Number(b.amount); }, 0);
    var spent = s.expenses.filter(function (e) {
      return e.enteredBy === engineerId && e.status === 'Approved' && e.paymentSource === 'Site Cash';
    }).reduce(function (a, b) { return a + Number(b.amount); }, 0);
    var eng = s.users.find(function (u) { return u.id === engineerId; });
    var engSites = eng ? eng.sites : [];
    var advances = s.advances.filter(function (a) {
      return a.enteredBy === engineerId || (a.paymentMode === 'Site Cash' && engSites.indexOf(a.siteId) !== -1);
    }).reduce(function (sum, a) { return sum + Number(a.amount); }, 0);
    return {
      given: given,
      spent: spent,
      advances: advances,
      inHand: given - spent - advances
    };
  }

  function stockBalance(siteId, materialId) {
    var s = window.HW.state;
    return s.stockLedger.filter(function (l) {
      return l.siteId === siteId && l.materialId === materialId;
    }).reduce(function (sum, l) { return sum + Number(l.qtyDelta); }, 0);
  }

  function supplierStats(supplierId) {
    var s = window.HW.state;
    var sup = s.suppliers.find(function (x) { return x.id === supplierId; });
    var opening = sup ? Number(sup.openingBalance || 0) : 0;
    var billed = s.purchaseBills.filter(function (b) { return b.supplierId === supplierId; })
      .reduce(function (sum, b) { return sum + Number(b.total); }, 0);
    var paid = s.supplierPayments.filter(function (p) { return p.supplierId === supplierId; })
      .reduce(function (sum, p) { return sum + Number(p.amount); }, 0);
    return {
      opening: opening,
      billed: billed,
      paid: paid,
      balance: opening + billed - paid
    };
  }

  function billPaidAmount(billId) {
    return window.HW.state.supplierPayments.filter(function (p) { return p.billId === billId; })
      .reduce(function (sum, p) { return sum + Number(p.amount); }, 0);
  }

  function computeWorkerWage(worker, days, overtimeHours, advances) {
    var otMult = Number(window.HW.state.company.otMultiplier || 2);
    var base = Number(days) * Number(worker.dailyRate);
    var ot = Number(overtimeHours || 0) * (Number(worker.dailyRate) / 8) * otMult;
    var gross = Math.round(base + ot);
    var adv = Number(advances || 0);
    return {
      gross: gross,
      advances: adv,
      net: gross - adv
    };
  }

  function siteSpendBreakdown(siteId) {
    var s = window.HW.state;
    var expenses = s.expenses.filter(function (e) { return e.siteId === siteId && e.status === 'Approved'; })
      .reduce(function (sum, e) { return sum + Number(e.amount); }, 0);
    var bills = s.purchaseBills.filter(function (b) { return b.siteId === siteId; })
      .reduce(function (sum, b) { return sum + Number(b.total); }, 0);
    var wages = s.wageRuns.filter(function (w) { return w.siteId === siteId && w.status === 'Paid'; })
      .reduce(function (sum, w) { return sum + Number(w.gross); }, 0);
    var vehicles = s.vehicleCosts.filter(function (v) { return v.siteId === siteId; })
      .reduce(function (sum, v) { return sum + Number(v.amount); }, 0);
    return {
      expenses: expenses,
      bills: bills,
      wages: wages,
      vehicles: vehicles,
      total: expenses + bills + wages + vehicles
    };
  }

  function siteRevenueStats(siteId) {
    var s = window.HW.state;
    var site = s.sites.find(function (x) { return x.id === siteId; });
    var bills = s.raBills.filter(function (r) { return r.siteId === siteId; });
    var certified = bills.reduce(function (a, b) { return a + Number(b.grossCertified); }, 0);
    var retention = bills.reduce(function (a, b) { return a + Number(b.retention); }, 0);
    var received = bills.reduce(function (a, b) { return a + Number(b.netReceived); }, 0);
    return {
      tenderValue: site ? Number(site.tenderValue || 0) : 0,
      certified: certified,
      retention: retention,
      received: received
    };
  }

  function paverStats() {
    var s = window.HW.state;
    return s.paverModels.map(function (m) {
      var prod = s.paverProduction.filter(function (p) { return p.modelId === m.id && p.status === 'Approved'; });
      var curing = prod.filter(function (p) { return p.stage === 'Curing'; }).reduce(function (a, b) { return a + Number(b.qtyMade); }, 0);
      var readyMade = prod.filter(function (p) { return p.stage === 'Ready'; }).reduce(function (a, b) { return a + Number(b.qtyMade); }, 0);
      var dispatched = s.paverDispatches.filter(function (d) { return d.modelId === m.id; }).reduce(function (a, b) { return a + Number(b.qty); }, 0);
      var rejected = s.paverProduction.filter(function (p) { return p.modelId === m.id; }).reduce(function (a, b) { return a + Number(b.qtyRejected || 0); }, 0);
      return {
        model: m,
        curing: curing,
        ready: Math.max(0, readyMade - dispatched),
        dispatched: dispatched,
        rejected: rejected
      };
    });
  }

  function downloadFile(filename, content, mime) {
    var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  function buildTallyXml(bills, payments, companyName) {
    var vouchers = [];
    bills.forEach(function (b) {
      var sup = supplierName(b.supplierId);
      var site = siteName(b.siteId);
      var dateCompact = (b.date || '2026-12-12').replace(/-/g, '');
      var baseAmt = Number(b.baseAmount || Math.round(b.total / (1 + (b.gstRate || 18) / 100)));
      var gstAmt = Number(b.gstAmount || (b.total - baseAmt));
      var halfGst = (gstAmt / 2).toFixed(2);
      var tdsAmt = Number(b.tdsAmount || 0);
      var netPayable = (Number(b.total) - tdsAmt).toFixed(2);
      vouchers.push(
        '      <TALLYMESSAGE xmlns:UDF="TallyUDF">\n' +
        '        <VOUCHER VCHTYPE="Purchase" ACTION="Create" OBJVIEW="Accounting Voucher View">\n' +
        '          <DATE>' + dateCompact + '</DATE>\n' +
        '          <VOUCHERTYPENAME>Purchase</VOUCHERTYPENAME>\n' +
        '          <VOUCHERNUMBER>' + esc(b.billNo) + '</VOUCHERNUMBER>\n' +
        '          <PARTYLEDGERNAME>' + esc(sup) + '</PARTYLEDGERNAME>\n' +
        '          <NARRATION>Site: ' + esc(site) + ' | Receipt: ' + esc(b.receiptNo) + '</NARRATION>\n' +
        '          <ALLLEDGERENTRIES.LIST>\n' +
        '            <LEDGERNAME>' + esc(sup) + '</LEDGERNAME>\n' +
        '            <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>\n' +
        '            <AMOUNT>-' + netPayable + '</AMOUNT>\n' +
        '          </ALLLEDGERENTRIES.LIST>\n' +
        '          <ALLLEDGERENTRIES.LIST>\n' +
        '            <LEDGERNAME>Construction Material Purchases - ' + esc(site) + '</LEDGERNAME>\n' +
        '            <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>\n' +
        '            <AMOUNT>' + baseAmt.toFixed(2) + '</AMOUNT>\n' +
        '          </ALLLEDGERENTRIES.LIST>\n' +
        '          <ALLLEDGERENTRIES.LIST>\n' +
        '            <LEDGERNAME>Input CGST @ ' + (Number(b.gstRate || 18) / 2) + '%</LEDGERNAME>\n' +
        '            <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>\n' +
        '            <AMOUNT>' + halfGst + '</AMOUNT>\n' +
        '          </ALLLEDGERENTRIES.LIST>\n' +
        '          <ALLLEDGERENTRIES.LIST>\n' +
        '            <LEDGERNAME>Input SGST @ ' + (Number(b.gstRate || 18) / 2) + '%</LEDGERNAME>\n' +
        '            <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>\n' +
        '            <AMOUNT>' + halfGst + '</AMOUNT>\n' +
        '          </ALLLEDGERENTRIES.LIST>\n' +
        (tdsAmt > 0 ? (
        '          <ALLLEDGERENTRIES.LIST>\n' +
        '            <LEDGERNAME>TDS Payable u/s 194C</LEDGERNAME>\n' +
        '            <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>\n' +
        '            <AMOUNT>-' + tdsAmt.toFixed(2) + '</AMOUNT>\n' +
        '          </ALLLEDGERENTRIES.LIST>\n') : '') +
        '        </VOUCHER>\n' +
        '      </TALLYMESSAGE>'
      );
    });
    payments.forEach(function (p) {
      var sup = supplierName(p.supplierId);
      var dateCompact = (p.date || '2026-12-12').replace(/-/g, '');
      vouchers.push(
        '      <TALLYMESSAGE xmlns:UDF="TallyUDF">\n' +
        '        <VOUCHER VCHTYPE="Payment" ACTION="Create" OBJVIEW="Accounting Voucher View">\n' +
        '          <DATE>' + dateCompact + '</DATE>\n' +
        '          <VOUCHERTYPENAME>Payment</VOUCHERTYPENAME>\n' +
        '          <VOUCHERNUMBER>' + esc(p.reference || p.id) + '</VOUCHERNUMBER>\n' +
        '          <PARTYLEDGERNAME>' + esc(sup) + '</PARTYLEDGERNAME>\n' +
        '          <NARRATION>Mode: ' + esc(p.mode) + ' | Against Bill: ' + esc(p.billNo) + '</NARRATION>\n' +
        '          <ALLLEDGERENTRIES.LIST>\n' +
        '            <LEDGERNAME>' + esc(sup) + '</LEDGERNAME>\n' +
        '            <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>\n' +
        '            <AMOUNT>' + Number(p.amount).toFixed(2) + '</AMOUNT>\n' +
        '          </ALLLEDGERENTRIES.LIST>\n' +
        '          <ALLLEDGERENTRIES.LIST>\n' +
        '            <LEDGERNAME>' + (p.mode === 'Cash' ? 'Cash' : 'HDFC Bank Current A/c') + '</LEDGERNAME>\n' +
        '            <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>\n' +
        '            <AMOUNT>-' + Number(p.amount).toFixed(2) + '</AMOUNT>\n' +
        '          </ALLLEDGERENTRIES.LIST>\n' +
        '        </VOUCHER>\n' +
        '      </TALLYMESSAGE>'
      );
    });

    return '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<ENVELOPE>\n' +
      '  <HEADER>\n' +
      '    <VERSION>1</VERSION>\n' +
      '    <TALLYREQUEST>Import Data</TALLYREQUEST>\n' +
      '    <TYPE>Data</TYPE>\n' +
      '    <ID>Vouchers</ID>\n' +
      '  </HEADER>\n' +
      '  <BODY>\n' +
      '    <IMPORTDATA>\n' +
      '      <REQUESTDESC>\n' +
      '        <REPORTNAME>Vouchers</REPORTNAME>\n' +
      '        <STATICVARIABLES>\n' +
      '          <SVCURRENTCOMPANY>' + esc(companyName) + '</SVCURRENTCOMPANY>\n' +
      '        </STATICVARIABLES>\n' +
      '      </REQUESTDESC>\n' +
      '      <REQUESTDATA>\n' +
      vouchers.join('\n') + '\n' +
      '      </REQUESTDATA>\n' +
      '    </IMPORTDATA>\n' +
      '  </BODY>\n' +
      '</ENVELOPE>';
  }

  function svgDataUrl(label, bg) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="200">' +
      '<rect width="360" height="200" fill="' + (bg || '#f3f4f6') + '" rx="8"/>' +
      '<rect x="20" y="20" width="320" height="160" fill="#ffffff" stroke="#d1d5db" rx="6"/>' +
      '<text x="36" y="54" font-family="sans-serif" font-size="14" font-weight="bold" fill="#111827">' + esc(label) + '</text>' +
      '<line x1="36" y1="70" x2="324" y2="70" stroke="#e5e7eb"/>' +
      '<text x="36" y="98" font-family="sans-serif" font-size="12" fill="#6b7280">Attached Voucher / Challan Copy</text>' +
      '<text x="36" y="124" font-family="sans-serif" font-size="12" fill="#ff6a00">Verified Timestamp · Headway Site Capture</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  window.HW_UTILS = {
    esc: esc,
    formatINR: formatINR,
    formatDate: formatDate,
    formatMonth: formatMonth,
    t: t,
    initials: initials,
    pill: pill,
    toast: toast,
    icon: icon,
    SECTIONS: SECTIONS,
    SCREEN_META: SCREEN_META,
    perm: perm,
    canAccess: canAccess,
    canEdit: canEdit,
    canApprove: canApprove,
    allowedSiteIds: allowedSiteIds,
    visibleSites: visibleSites,
    siteName: siteName,
    userName: userName,
    supplierName: supplierName,
    materialById: materialById,
    vehicleById: vehicleById,
    workerById: workerById,
    isMonthLocked: isMonthLocked,
    logHistory: logHistory,
    engineerCashStats: engineerCashStats,
    stockBalance: stockBalance,
    supplierStats: supplierStats,
    billPaidAmount: billPaidAmount,
    computeWorkerWage: computeWorkerWage,
    siteSpendBreakdown: siteSpendBreakdown,
    siteRevenueStats: siteRevenueStats,
    paverStats: paverStats,
    downloadFile: downloadFile,
    buildTallyXml: buildTallyXml,
    svgDataUrl: svgDataUrl
  };
})();
