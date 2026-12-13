/* Screens 1-8: Login, Forgot Password, Dashboards, Daily Expenses, Attendance & Advances, Progress, Requests, Vehicle Log */
(function () {
  var U = window.HW_UTILS;

  function renderLogin() {
    var lang = window.HW.lang;
    var showDownload = window.location.protocol !== 'file:';
    return '' +
      '<div class="login-shell">' +
        '<header class="topbar">' +
          '<div class="topbar-left">' +
            '<div class="brand-lockup">' +
              '<span class="brand-word">headway</span>' +
              '<span class="brand-badge">ERP</span>' +
            '</div>' +
          '</div>' +
          '<div class="topbar-right">' +
            '<div class="lang-switch">' +
              '<button class="lang-btn ' + (lang === 'en' ? 'active' : '') + '" data-action="set-lang" data-lang="en">English</button>' +
              '<button class="lang-btn ' + (lang === 'ta' ? 'active' : '') + '" data-action="set-lang" data-lang="ta">தமிழ்</button>' +
            '</div>' +
          '</div>' +
        '</header>' +
        '<div class="login-center">' +
          '<div class="login-card">' +
            '<h1 class="login-title">' + U.esc(U.t('signIn')) + '</h1>' +
            '<p class="login-sub">' + U.esc(U.t('signInSub')) + '</p>' +
            '<form id="login-form" novalidate>' +
              '<div class="form-group" style="margin-bottom:14px">' +
                '<label class="form-label">' + U.esc(U.t('email')) + '</label>' +
                '<input id="login-email" type="email" class="input" placeholder="engineer@headway.demo" required />' +
              '</div>' +
              '<div class="form-group" style="margin-bottom:10px">' +
                '<label class="form-label">' + U.esc(U.t('password')) + '</label>' +
                '<div style="position:relative;display:flex">' +
                  '<input id="login-password" type="password" class="input" style="width:100%;padding-right:64px" placeholder="Demo@123" required />' +
                  '<button type="button" id="toggle-pw-btn" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);border:none;background:none;color:var(--text-muted);font-size:12px;font-weight:600;cursor:pointer">Show</button>' +
                '</div>' +
              '</div>' +
              '<div style="display:flex;justify-content:flex-end;margin-bottom:16px">' +
                '<a href="#/forgot" style="font-size:12.5px;color:var(--accent-hover);font-weight:600">' + U.esc(U.t('forgotPassword')) + '</a>' +
              '</div>' +
              '<div id="login-error" class="form-error" style="margin-bottom:12px;display:none"></div>' +
              '<button type="submit" class="btn btn-primary" style="width:100%;height:40px">' + U.esc(U.t('signIn')) + '</button>' +
            '</form>' +
            '<div class="demo-accounts-box">' +
              '<div style="font-size:11.5px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.04em">Quick Demo Logins (Password: Demo@123)</div>' +
              '<div class="demo-chip-grid">' +
                window.HW.state.users.map(function (u) {
                  return '<button type="button" class="demo-chip" data-action="fill-demo" data-email="' + U.esc(u.email) + '">' + U.esc(u.role) + ' · ' + U.esc(u.name) + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function renderForgot() {
    var lang = window.HW.lang;
    return '' +
      '<div class="login-shell">' +
        '<header class="topbar">' +
          '<div class="topbar-left">' +
            '<div class="brand-lockup">' +
              '<span class="brand-word">headway</span>' +
              '<span class="brand-badge">ERP</span>' +
            '</div>' +
          '</div>' +
          '<div class="topbar-right">' +
            '<div class="lang-switch">' +
              '<button class="lang-btn ' + (lang === 'en' ? 'active' : '') + '" data-action="set-lang" data-lang="en">English</button>' +
              '<button class="lang-btn ' + (lang === 'ta' ? 'active' : '') + '" data-action="set-lang" data-lang="ta">தமிழ்</button>' +
            '</div>' +
          '</div>' +
        '</header>' +
        '<div class="login-center">' +
          '<div class="login-card">' +
            '<h1 class="login-title">' + U.esc(U.t('resetPassword')) + '</h1>' +
            '<p class="login-sub">Enter your Headway ERP email to receive a reset code (demo code: <strong>123456</strong>).</p>' +
            '<form id="forgot-form">' +
              '<div class="form-group" style="margin-bottom:12px">' +
                '<label class="form-label">' + U.esc(U.t('email')) + '</label>' +
                '<input id="fp-email" type="email" class="input" placeholder="engineer@headway.demo" required />' +
              '</div>' +
              '<div id="fp-step2" style="display:none">' +
                '<div class="form-group" style="margin-bottom:12px">' +
                  '<label class="form-label">Reset Code (demo: 123456)</label>' +
                  '<input id="fp-code" type="text" class="input" placeholder="123456" />' +
                '</div>' +
                '<div class="form-group" style="margin-bottom:12px">' +
                  '<label class="form-label">New Password</label>' +
                  '<input id="fp-newpw" type="password" class="input" placeholder="Min 6 chars" />' +
                '</div>' +
                '<div class="form-group" style="margin-bottom:14px">' +
                  '<label class="form-label">Confirm Password</label>' +
                  '<input id="fp-confirmpw" type="password" class="input" placeholder="Repeat password" />' +
                '</div>' +
              '</div>' +
              '<div id="fp-error" class="form-error" style="margin-bottom:10px;display:none"></div>' +
              '<button type="submit" id="fp-submit" class="btn btn-primary" style="width:100%;height:40px">' + U.esc(U.t('sendRequest')) + '</button>' +
            '</form>' +
            '<div style="margin-top:14px;text-align:center">' +
              '<a href="#/login" style="font-size:13px;color:var(--accent-hover);font-weight:600">' + U.esc(U.t('backToSignIn')) + '</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* Dashboard (Screen 3) — Dynamic by Role */
  function renderDashboard(user) {
    var s = window.HW.state;
    var role = user.role;
    var sites = U.visibleSites(user, false);
    var siteIds = U.allowedSiteIds(user);

    var header = function (subtitle, buttonsHtml) {
      return '' +
        '<div class="card page-header-card">' +
          '<div>' +
            '<div class="page-section-kicker">' + U.esc(U.t('sec_home')) + ' · ' + U.esc(role) + '</div>' +
            '<h1 class="page-title">' + U.esc(U.t('scr_dashboard')) + '</h1>' +
          '</div>' +
          '<div class="page-actions">' + buttonsHtml + '</div>' +
        '</div>' +
        '<div class="card desc-strip">' + U.esc(subtitle) + '</div>';
    };

    if (role === 'Engineer') {
      var cash = U.engineerCashStats(user.id);
      var todaySpend = s.expenses.filter(function (e) {
        return siteIds.indexOf(e.siteId) !== -1 && e.date === s.today && e.status === 'Approved';
      }).reduce(function (a, b) { return a + Number(b.amount); }, 0);
      var workersPresent = s.attendance.filter(function (a) {
        return siteIds.indexOf(a.siteId) !== -1 && a.date === s.today && (a.status === 'Present' || a.status === 'Half');
      }).length;
      var vehiclesOnSite = s.vehicles.filter(function (v) { return siteIds.indexOf(v.siteId) !== -1; }).length;
      var returnedEntries = s.expenses.filter(function (e) { return siteIds.indexOf(e.siteId) !== -1 && e.status === 'Returned'; });
      var myRequests = s.requests.filter(function (r) { return siteIds.indexOf(r.siteId) !== -1; });

      return header(
        'Assigned sites: ' + sites.map(function (x) { return x.name; }).join(', ') + '. Enter expenses, attendance, material receipts and vehicle logs.',
        '<button class="btn" data-nav="attendance">' + U.esc(U.t('markAttendance')) + '</button>' +
        '<button class="btn" data-nav="receipts">' + U.esc(U.t('receiveMaterial')) + '</button>' +
        '<button class="btn" data-nav="vehicle_log">' + U.esc(U.t('logVehicle')) + '</button>' +
        '<button class="btn btn-primary" data-nav="expenses">' + U.icon('plus', 15) + ' ' + U.esc(U.t('addExpense')) + '</button>'
      ) +
      '<div class="kpi-grid">' +
        '<div class="kpi-card clickable" data-nav="site_cash"><div class="kpi-label">Cash in Hand</div><div class="kpi-value">' + U.formatINR(cash.inHand) + '</div><div class="kpi-sub">Given ' + U.formatINR(cash.given) + ' · Spent ' + U.formatINR(cash.spent) + '</div></div>' +
        '<div class="kpi-card clickable" data-nav="expenses"><div class="kpi-label">Today\'s Approved Spend</div><div class="kpi-value">' + U.formatINR(todaySpend) + '</div><div class="kpi-sub">' + U.formatDate(s.today) + '</div></div>' +
        '<div class="kpi-card clickable" data-nav="attendance"><div class="kpi-label">Workers Present Today</div><div class="kpi-value">' + workersPresent + '</div><div class="kpi-sub">Across assigned sites</div></div>' +
        '<div class="kpi-card clickable" data-nav="vehicle_log"><div class="kpi-label">Vehicles on Site</div><div class="kpi-value">' + vehiclesOnSite + '</div><div class="kpi-sub">Active fleet assigned</div></div>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="card section-card">' +
          '<div class="section-card-head"><h3 class="section-card-title">Returned Entries &amp; Pending Tasks</h3><button class="btn btn-sm" data-nav="expenses">Open Expenses</button></div>' +
          (returnedEntries.length === 0 ? '<div class="empty-state">No returned entries requiring correction.</div>' :
            returnedEntries.map(function (e) {
              return '<div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">' +
                '<div><div class="cell-title">' + U.esc(e.paidTo) + ' · ' + U.formatINR(e.amount) + '</div><div class="cell-sub">' + U.esc(U.siteName(e.siteId)) + ' · Reason: ' + U.esc(e.reason) + '</div></div>' +
                U.pill(e.status) + '</div>';
            }).join('')) +
        '</div>' +
        '<div class="card section-card">' +
          '<div class="section-card-head"><h3 class="section-card-title">Request Status</h3><button class="btn btn-sm" data-nav="requests">View All</button></div>' +
          (myRequests.length === 0 ? '<div class="empty-state">No open requests.</div>' :
            myRequests.map(function (r) {
              return '<div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">' +
                '<div><div class="cell-title">' + U.esc(r.type) + ' · ' + U.esc(r.itemOrType) + '</div><div class="cell-sub">' + U.esc(U.siteName(r.siteId)) + ' · Needed ' + U.formatDate(r.neededBy) + '</div></div>' +
                U.pill(r.status) + '</div>';
            }).join('')) +
        '</div>' +
      '</div>';
    }

    if (role === 'Manager') {
      var pendExp = s.expenses.filter(function (e) { return e.status === 'Pending' && Number(e.amount) <= s.company.managerApprovalLimit; });
      var pendRec = s.materialReceipts.filter(function (r) { return r.status === 'Pending'; });
      var pendPav = s.paverProduction.filter(function (p) { return p.status === 'Pending'; });
      var pendCashReq = s.requests.filter(function (r) { return r.status === 'Pending' && (r.type !== 'Cash' || Number(r.qtyOrAmount) <= s.company.managerApprovalLimit); });
      var totalQueue = pendExp.length + pendRec.length + pendPav.length + pendCashReq.length;
      var broken = s.vehicles.filter(function (v) { return v.status === 'Broken Down'; });
      var totalSitesSpend = sites.reduce(function (sum, site) { return sum + U.siteSpendBreakdown(site.id).total; }, 0);
      var missingAttendanceSites = sites.filter(function (site) {
        return !s.attendance.some(function (a) { return a.siteId === site.id && a.date === s.today; });
      });

      return header(
        'Review site approvals up to ' + U.formatINR(s.company.managerApprovalLimit) + ', monitor breakdowns, and manage inter-site transfers.',
        '<button class="btn" data-nav="transfers">' + U.esc(U.t('newTransfer')) + '</button>' +
        '<button class="btn" data-nav="reports">' + U.esc(U.t('scr_reports')) + '</button>' +
        '<button class="btn btn-primary" data-nav="approvals">' + U.esc(U.t('approve')) + ' (' + totalQueue + ')</button>'
      ) +
      '<div class="kpi-grid">' +
        '<div class="kpi-card clickable" data-nav="approvals"><div class="kpi-label">Pending Approvals</div><div class="kpi-value">' + totalQueue + '</div><div class="kpi-sub">' + pendExp.length + ' expenses · ' + pendRec.length + ' receipts · ' + pendPav.length + ' paver</div></div>' +
        '<div class="kpi-card clickable" data-nav="attendance"><div class="kpi-label">Sites Missing Today\'s Entry</div><div class="kpi-value">' + missingAttendanceSites.length + '</div><div class="kpi-sub">' + (missingAttendanceSites.map(function (x) { return x.code; }).join(', ') || 'All updated') + '</div></div>' +
        '<div class="kpi-card clickable" data-nav="reports"><div class="kpi-label">Active Site Spend</div><div class="kpi-value">' + U.formatINR(totalSitesSpend) + '</div><div class="kpi-sub">Approved expenses, bills, wages &amp; vehicles</div></div>' +
        '<div class="kpi-card clickable" data-nav="vehicle_log"><div class="kpi-label">Vehicles Broken Down</div><div class="kpi-value" style="color:var(--red-text)">' + broken.length + '</div><div class="kpi-sub">' + (broken.map(function (v) { return v.number; }).join(', ') || 'All operational') + '</div></div>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="card section-card">' +
          '<div class="section-card-head"><h3 class="section-card-title">Cost by Site</h3><button class="btn btn-sm" data-nav="reports">Drill down</button></div>' +
          sites.map(function (site) {
            var sp = U.siteSpendBreakdown(site.id).total;
            var pct = totalSitesSpend > 0 ? Math.round((sp / totalSitesSpend) * 100) : 0;
            return '<div class="bar-row"><div class="bar-row-top"><span><strong>' + U.esc(site.name) + '</strong></span><span class="num"><strong>' + U.formatINR(sp) + '</strong></span></div>' +
              '<div class="progress-track"><div class="progress-fill" style="width:' + Math.max(4, pct) + '%"></div></div></div>';
          }).join('') +
        '</div>' +
        '<div class="card section-card">' +
          '<div class="section-card-head"><h3 class="section-card-title">Vehicle Breakdowns &amp; Site Delays</h3><button class="btn btn-sm" data-nav="vehicle_log">Vehicle Log</button></div>' +
          s.vehicleLogs.filter(function (l) { return l.breakdown; }).map(function (l) {
            var v = U.vehicleById(l.vehicleId);
            return '<div style="padding:10px 0;border-bottom:1px solid var(--border)">' +
              '<div style="display:flex;justify-content:space-between"><strong>' + U.esc(v ? v.number : l.vehicleId) + ' (' + U.esc(v ? v.type : '') + ')</strong>' + U.pill('Broken Down') + '</div>' +
              '<div class="cell-sub">' + U.esc(U.siteName(l.siteId)) + ' · ' + U.esc(l.breakdownNote) + '</div></div>';
          }).join('') +
          s.progressReports.filter(function (p) { return p.delays && p.delays !== 'None'; }).map(function (p) {
            return '<div style="padding:10px 0;border-bottom:1px solid var(--border)">' +
              '<div class="cell-title">Delay · ' + U.esc(U.siteName(p.siteId)) + '</div>' +
              '<div class="cell-sub">' + U.esc(p.delays) + ' (' + U.formatDate(p.date) + ')</div></div>';
          }).join('') +
        '</div>' +
      '</div>';
    }

    if (role === 'Accountant') {
      var unbilled = s.materialReceipts.filter(function (r) { return r.status === 'Approved' && r.stage === 'Received'; });
      var totalSupDue = s.suppliers.reduce(function (sum, sup) { return sum + U.supplierStats(sup.id).balance; }, 0);
      var engCashTotal = s.users.filter(function (u) { return u.role === 'Engineer'; }).reduce(function (sum, u) { return sum + U.engineerCashStats(u.id).inHand; }, 0);
      var wagesDue = s.wageRuns.filter(function (w) { return w.status === 'Pending'; }).reduce(function (sum, w) { return sum + Number(w.net); }, 0);
      var qtyMismatches = s.purchaseBills.filter(function (b) { return Number(b.qtyBilled) !== Number(b.qtyOrdered); });

      return header(
        'Bill approved receipts, track supplier balances, reconcile site cash, pay wages, and export vouchers to Tally.',
        '<button class="btn" data-nav="site_cash">' + U.esc(U.t('topUpCash')) + '</button>' +
        '<button class="btn" data-nav="suppliers">' + U.esc(U.t('recordPayment')) + '</button>' +
        '<button class="btn btn-primary" data-nav="bills">' + U.icon('plus', 15) + ' ' + U.esc(U.t('addBill')) + '</button>'
      ) +
      '<div class="kpi-grid">' +
        '<div class="kpi-card clickable" data-nav="bills"><div class="kpi-label">Unbilled Receipts</div><div class="kpi-value">' + unbilled.length + '</div><div class="kpi-sub">Approved &amp; ready for billing</div></div>' +
        '<div class="kpi-card clickable" data-nav="suppliers"><div class="kpi-label">Supplier Dues</div><div class="kpi-value">' + U.formatINR(totalSupDue) + '</div><div class="kpi-sub">Across ' + s.suppliers.length + ' suppliers</div></div>' +
        '<div class="kpi-card clickable" data-nav="site_cash"><div class="kpi-label">Cash with Engineers</div><div class="kpi-value">' + U.formatINR(engCashTotal) + '</div><div class="kpi-sub">Petty cash in field</div></div>' +
        '<div class="kpi-card clickable" data-nav="wages"><div class="kpi-label">Wages Pending Payout</div><div class="kpi-value">' + U.formatINR(wagesDue) + '</div><div class="kpi-sub">Labour muster settlement</div></div>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="card section-card">' +
          '<div class="section-card-head"><h3 class="section-card-title">Supplier Balances Due</h3><button class="btn btn-sm" data-nav="suppliers">Open Ledger</button></div>' +
          s.suppliers.map(function (sup) {
            var st = U.supplierStats(sup.id);
            return '<div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">' +
              '<div><div class="cell-title">' + U.esc(sup.name) + '</div><div class="cell-sub">GSTIN: ' + U.esc(sup.gstin) + '</div></div>' +
              '<div class="num" style="font-weight:700">' + U.formatINR(st.balance) + '</div></div>';
          }).join('') +
        '</div>' +
        '<div class="card section-card">' +
          '<div class="section-card-head"><h3 class="section-card-title">Unbilled Receipts &amp; Quantity Mismatches</h3><button class="btn btn-sm" data-nav="bills">Purchase Bills</button></div>' +
          unbilled.map(function (r) {
            return '<div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">' +
              '<div><div class="cell-title">' + U.esc(r.receiptNo) + ' · ' + U.esc(U.supplierName(r.supplierId)) + '</div><div class="cell-sub">' + U.esc(U.siteName(r.siteId)) + ' · Challan ' + U.esc(r.challanNo) + '</div></div>' +
              U.pill('Received') + '</div>';
          }).join('') +
          (qtyMismatches.length ? qtyMismatches.map(function (b) {
            return '<div class="alert-banner" style="margin-top:8px">Qty Mismatch on ' + U.esc(b.billNo) + ': Ordered ' + b.qtyOrdered + ' vs Billed ' + b.qtyBilled + '</div>';
          }).join('') : '') +
        '</div>' +
      '</div>';
    }

    if (role === 'Office') {
      var missingBills = s.expenses.filter(function (e) { return !e.billPhoto; });
      var expiringDocs = s.vehicles.filter(function (v) {
        return v.insuranceDue <= '2027-01-12' || v.fitnessDue <= '2027-01-12' || v.serviceDue <= '2027-01-12';
      });
      var pavCuring = s.paverProduction.filter(function (p) { return p.status === 'Approved' && p.stage === 'Curing'; }).reduce(function (a, b) { return a + Number(b.qtyMade); }, 0);
      var todayProd = s.paverProduction.filter(function (p) { return p.date === s.today; }).reduce(function (a, b) { return a + Number(b.qtyMade); }, 0);

      return header(
        'Maintain material catalogue, record paver production, manage vehicles & workers, and upload missing bills.',
        '<button class="btn" data-nav="catalogue">' + U.esc(U.t('addItem')) + '</button>' +
        '<button class="btn" data-nav="documents">' + U.esc(U.t('uploadDocument')) + '</button>' +
        '<button class="btn btn-primary" data-nav="paver">' + U.esc(U.t('enterProduction')) + '</button>'
      ) +
      '<div class="kpi-grid">' +
        '<div class="kpi-card clickable" data-nav="documents"><div class="kpi-label">Entries Missing Bills</div><div class="kpi-value">' + missingBills.length + '</div><div class="kpi-sub">Upload supporting vouchers</div></div>' +
        '<div class="kpi-card clickable" data-nav="vehicles"><div class="kpi-label">Vehicle Docs Due (30d)</div><div class="kpi-value" style="color:var(--amber-text)">' + expiringDocs.length + '</div><div class="kpi-sub">Insurance, fitness &amp; service</div></div>' +
        '<div class="kpi-card clickable" data-nav="paver"><div class="kpi-label">Today\'s Paver Entry</div><div class="kpi-value">' + todayProd + '</div><div class="kpi-sub">Blocks logged today</div></div>' +
        '<div class="kpi-card clickable" data-nav="paver"><div class="kpi-label">Blocks in Curing</div><div class="kpi-value">' + pavCuring + '</div><div class="kpi-sub">Ready to mark cured after cycle</div></div>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="card section-card">' +
          '<div class="section-card-head"><h3 class="section-card-title">Missing Bill Upload Queue</h3><button class="btn btn-sm" data-nav="documents">Documents</button></div>' +
          missingBills.map(function (e) {
            return '<div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between">' +
              '<div><div class="cell-title">' + U.esc(e.id) + ' · ' + U.esc(e.paidTo) + '</div><div class="cell-sub">' + U.esc(U.siteName(e.siteId)) + ' · ' + U.formatDate(e.date) + '</div></div>' +
              U.pill(e.status) + '</div>';
          }).join('') +
        '</div>' +
        '<div class="card section-card">' +
          '<div class="section-card-head"><h3 class="section-card-title">Expiry Reminders (Within 30 Days)</h3><button class="btn btn-sm" data-nav="vehicles">Fleet Master</button></div>' +
          expiringDocs.map(function (v) {
            return '<div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between">' +
              '<div><div class="cell-title">' + U.esc(v.number) + ' · ' + U.esc(v.type) + '</div><div class="cell-sub">Ins: ' + U.formatDate(v.insuranceDue) + ' · Fit: ' + U.formatDate(v.fitnessDue) + ' · Srv: ' + U.formatDate(v.serviceDue) + '</div></div>' +
              '<span class="pill pill-amber">Due soon</span></div>';
          }).join('') +
        '</div>' +
      '</div>';
    }

    if (role === 'Owner') {
      var siteRows = sites.map(function (site) {
        var sp = U.siteSpendBreakdown(site.id);
        var rev = U.siteRevenueStats(site.id);
        return { site: site, sp: sp, rev: rev };
      });
      var grandSpend = siteRows.reduce(function (a, b) { return a + b.sp.total; }, 0);
      var totalSupDueOwner = s.suppliers.reduce(function (sum, sup) { return sum + U.supplierStats(sup.id).balance; }, 0);
      var readyBlocks = U.paverStats().reduce(function (sum, p) { return sum + p.ready; }, 0);
      var highExp = s.expenses.filter(function (e) { return e.status === 'Pending' && Number(e.amount) > s.company.managerApprovalLimit; });
      var highReq = s.requests.filter(function (r) { return r.status === 'Pending' && r.type === 'Cash' && Number(r.qtyOrAmount) > s.company.managerApprovalLimit; });
      var suppReqs = s.supportRequests.filter(function (sr) { return sr.status === 'Pending'; });

      var catMap = { Expenses: 0, Materials: 0, Wages: 0, Vehicles: 0 };
      siteRows.forEach(function (r) {
        catMap.Expenses += r.sp.expenses;
        catMap.Materials += r.sp.bills;
        catMap.Wages += r.sp.wages;
        catMap.Vehicles += r.sp.vehicles;
      });
      var catTotal = catMap.Expenses + catMap.Materials + catMap.Wages + catMap.Vehicles || 1;
      var catColors = { Materials: '#ff6a00', Vehicles: '#2563eb', Expenses: '#16a34a', Wages: '#7c3aed' };
      var offset = 0;
      var donutSegments = Object.keys(catMap).map(function (k) {
        var pct = (catMap[k] / catTotal) * 100;
        var seg = '<circle cx="60" cy="60" r="46" fill="transparent" stroke="' + catColors[k] + '" stroke-width="18" stroke-dasharray="' + (pct * 2.89).toFixed(2) + ' 289" stroke-dashoffset="-' + (offset * 2.89).toFixed(2) + '"></circle>';
        offset += pct;
        return seg;
      }).join('');

      return header(
        'Consolidated multi-site spend, supplier dues, paver stock, high-value approvals, and support access governance.',
        '<button class="btn" data-nav="sites">' + U.esc(U.t('addSite')) + '</button>' +
        '<button class="btn" data-nav="users">' + U.esc(U.t('addUser')) + '</button>' +
        '<button class="btn btn-primary" data-nav="approvals">' + U.esc(U.t('approve')) + ' (' + (highExp.length + highReq.length) + ')</button>'
      ) +
      '<div class="kpi-grid">' +
        '<div class="kpi-card clickable" data-nav="reports"><div class="kpi-label">Total Site Spend</div><div class="kpi-value">' + U.formatINR(grandSpend) + '</div><div class="kpi-sub">All active tender sites</div></div>' +
        '<div class="kpi-card clickable" data-nav="suppliers"><div class="kpi-label">Supplier Dues</div><div class="kpi-value">' + U.formatINR(totalSupDueOwner) + '</div><div class="kpi-sub">Outstanding payables</div></div>' +
        '<div class="kpi-card clickable" data-nav="sites"><div class="kpi-label">Active Tender Sites</div><div class="kpi-value">' + sites.filter(function (x) { return x.status === 'Active'; }).length + '</div><div class="kpi-sub">Total tender value ' + U.formatINR(sites.reduce(function (a, b) { return a + b.tenderValue; }, 0)) + '</div></div>' +
        '<div class="kpi-card clickable" data-nav="paver"><div class="kpi-label">Ready Paver Stock</div><div class="kpi-value">' + readyBlocks + '</div><div class="kpi-sub">Blocks ready for dispatch</div></div>' +
      '</div>' +
      /* Reflex ERP Style Site Performance Cards */
      '<div class="card section-card">' +
        '<div class="section-card-head"><h3 class="section-card-title">Active Tender Sites — Spend vs Budget &amp; RA Billed</h3><button class="btn btn-sm" data-nav="reports">Full Report</button></div>' +
        '<div class="grid-2">' +
          siteRows.map(function (row, idx) {
            var pct = row.site.budgetCost > 0 ? Math.min(100, Math.round((row.sp.total / row.site.budgetCost) * 100)) : 0;
            return '<div class="card" style="padding:16px">' +
              '<div style="display:flex;justify-content:space-between;align-items:center">' +
                '<div style="display:flex;align-items:center;gap:10px">' +
                  '<span style="color:var(--text-faint);font-weight:700">' + (idx + 1) + '</span>' +
                  '<div class="avatar-circle">' + U.esc(row.site.code.slice(-3)) + '</div>' +
                  '<div><div class="cell-title">' + U.esc(row.site.name) + '</div><div class="cell-sub">' + U.esc(U.userName(row.site.engineerId)) + ' · ' + U.esc(row.site.location) + '</div></div>' +
                '</div>' +
                U.pill('Active') +
              '</div>' +
              '<div style="margin-top:12px;font-size:22px;font-weight:700" class="num">' + U.formatINR(row.sp.total) + '</div>' +
              '<div class="cell-sub">total spend to date</div>' +
              '<div class="metric-recess">' +
                '<div><div class="cell-sub">Tender Value</div><div class="num" style="font-weight:700">' + U.formatINR(row.rev.tenderValue) + '</div></div>' +
                '<div><div class="cell-sub">RA Certified</div><div class="num" style="font-weight:700">' + U.formatINR(row.rev.certified) + '</div></div>' +
              '</div>' +
              '<div class="progress-track"><div class="progress-fill green" style="width:' + Math.max(3, pct) + '%"></div></div>' +
              '<div class="cell-sub" style="margin-top:6px">' + pct + '% of estimated budget (' + U.formatINR(row.site.budgetCost) + ')</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="card section-card">' +
          '<div class="section-card-head"><h3 class="section-card-title">Spend by Category</h3><span class="section-card-sub">Consolidated across sites</span></div>' +
          '<div class="donut-wrap">' +
            '<svg width="120" height="120" viewBox="0 0 120 120" style="transform:rotate(-90deg)">' +
              '<circle cx="60" cy="60" r="46" fill="transparent" stroke="#f3f4f6" stroke-width="18"></circle>' +
              donutSegments +
            '</svg>' +
            '<div class="legend-list">' +
              Object.keys(catMap).map(function (k) {
                return '<div class="legend-item"><span class="legend-left"><span class="legend-swatch" style="background:' + catColors[k] + '"></span>' + k + '</span><strong class="num">' + U.formatINR(catMap[k]) + '</strong></div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="card section-card">' +
          '<div class="section-card-head"><h3 class="section-card-title">High-Value Approvals &amp; Support Access</h3><button class="btn btn-sm" data-nav="approvals">Approvals</button></div>' +
          highExp.map(function (e) {
            return '<div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">' +
              '<div><div class="cell-title">Expense ' + U.esc(e.id) + ' · ' + U.formatINR(e.amount) + '</div><div class="cell-sub">' + U.esc(U.siteName(e.siteId)) + ' · ' + U.esc(e.paidTo) + '</div></div>' +
              '<button class="btn btn-sm btn-primary" data-nav="approvals">Review</button></div>';
          }).join('') +
          highReq.map(function (r) {
            return '<div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">' +
              '<div><div class="cell-title">Cash Request ' + U.esc(r.id) + ' · ' + U.formatINR(r.qtyOrAmount) + '</div><div class="cell-sub">' + U.esc(U.siteName(r.siteId)) + ' · ' + U.esc(r.reason) + '</div></div>' +
              '<button class="btn btn-sm btn-primary" data-nav="approvals">Review</button></div>';
          }).join('') +
          suppReqs.map(function (sr) {
            return '<div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:8px">' +
              '<div><div class="cell-title">Support Access · ' + U.esc(sr.duration) + '</div><div class="cell-sub">' + U.esc(sr.reason) + ' (' + U.esc(sr.scope) + ')</div></div>' +
              '<div style="display:flex;gap:6px">' +
                '<button class="btn btn-sm btn-success" data-action="owner-support-approve" data-id="' + sr.id + '">Approve</button>' +
                '<button class="btn btn-sm btn-danger-outline" data-action="owner-support-reject" data-id="' + sr.id + '">Reject</button>' +
              '</div></div>';
          }).join('') +
          (highExp.length + highReq.length + suppReqs.length === 0 ? '<div class="empty-state">No high-value items or support requests pending.</div>' : '') +
        '</div>' +
      '</div>';
    }

    /* SuperAdmin Dashboard */
    var h = s.systemHealth;
    var activeUsers = s.users.filter(function (u) { return u.status === 'Active'; }).length;
    return header(
      'Platform configuration, backup health, and Owner-authorized support access requests.',
      '<button class="btn" data-nav="company">Company setup</button>' +
      '<button class="btn" data-action="sa-run-backup">Run backup</button>' +
      '<button class="btn btn-primary" data-nav="support">Request access</button>'
    ) +
    '<div class="kpi-grid">' +
      '<div class="kpi-card clickable" data-nav="health"><div class="kpi-label">Platform Uptime</div><div class="kpi-value">' + U.esc(h.uptime) + '</div><div class="kpi-sub">' + U.esc(h.version) + '</div></div>' +
      '<div class="kpi-card clickable" data-nav="health"><div class="kpi-label">Errors (24h)</div><div class="kpi-value">' + h.errors24h + '</div><div class="kpi-sub">All services nominal</div></div>' +
      '<div class="kpi-card clickable" data-nav="health"><div class="kpi-label">Last Backup</div><div class="kpi-value" style="font-size:18px">' + U.esc(h.lastBackup) + '</div><div class="kpi-sub">' + h.backups.length + ' verified snapshots</div></div>' +
      '<div class="kpi-card clickable" data-nav="users"><div class="kpi-label">Active Users</div><div class="kpi-value">' + activeUsers + '</div><div class="kpi-sub">' + s.company.domain + '</div></div>' +
    '</div>' +
    '<div class="grid-2">' +
      '<div class="card section-card">' +
        '<div class="section-card-head"><h3 class="section-card-title">Support Access Requests</h3><button class="btn btn-sm" data-nav="support">Manage</button></div>' +
        s.supportRequests.map(function (sr) {
          return '<div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">' +
            '<div><div class="cell-title">' + U.esc(sr.reason) + '</div><div class="cell-sub">Scope: ' + U.esc(sr.scope) + ' · Duration: ' + U.esc(sr.duration) + '</div></div>' +
            U.pill(sr.status) + '</div>';
        }).join('') +
      '</div>' +
      '<div class="card section-card">' +
        '<div class="section-card-head"><h3 class="section-card-title">Recent Platform Audit</h3><button class="btn btn-sm" data-nav="health">System Health</button></div>' +
        h.backups.map(function (b) {
          return '<div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between">' +
            '<div><div class="cell-title">' + U.esc(b.id) + ' · Automated Snapshot</div><div class="cell-sub">' + U.esc(b.date) + ' · ' + U.esc(b.size) + '</div></div>' +
            '<span class="pill pill-green">' + U.esc(b.status) + '</span></div>';
        }).join('') +
      '</div>' +
    '</div>';
  }

  /* Screen 4: Daily Expenses */
  function renderExpenses(user) {
    var s = window.HW.state;
    var f = window.HW.filters.expenses;
    var sites = U.visibleSites(user, false);
    var siteIds = U.allowedSiteIds(user);
    var canE = U.canEdit(user.role, 'expenses');

    var list = s.expenses.filter(function (e) {
      if (siteIds.indexOf(e.siteId) === -1) return false;
      if (f.site !== 'all' && e.siteId !== f.site) return false;
      if (f.status !== 'all' && e.status !== f.status) return false;
      if (f.search && (e.paidTo + ' ' + e.category + ' ' + e.note + ' ' + e.id).toLowerCase().indexOf(f.search.toLowerCase()) === -1) return false;
      if (f.from && e.date < f.from) return false;
      if (f.to && e.date > f.to) return false;
      return true;
    }).slice().reverse();

    var todayTot = s.expenses.filter(function (e) { return siteIds.indexOf(e.siteId) !== -1 && e.date === s.today && e.status === 'Approved'; }).reduce(function (a, b) { return a + Number(b.amount); }, 0);
    var monthTot = s.expenses.filter(function (e) { return siteIds.indexOf(e.siteId) !== -1 && e.date.slice(0, 7) === s.today.slice(0, 7) && e.status === 'Approved'; }).reduce(function (a, b) { return a + Number(b.amount); }, 0);
    var pendCount = s.expenses.filter(function (e) { return siteIds.indexOf(e.siteId) !== -1 && e.status === 'Pending'; }).length;

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_site_work')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_expenses')) + '</h1></div>' +
        '<div class="page-actions">' +
          (canE ? '<button class="btn btn-primary" data-action="open-add-expense">' + U.icon('plus', 15) + ' ' + U.esc(U.t('addExpense')) + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="kpi-grid-3">' +
        '<div class="kpi-card"><div class="kpi-label">Approved Today</div><div class="kpi-value">' + U.formatINR(todayTot) + '</div><div class="kpi-sub">' + U.formatDate(s.today) + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Approved This Month</div><div class="kpi-value">' + U.formatINR(monthTot) + '</div><div class="kpi-sub">Excludes pending/returned</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Pending Approval</div><div class="kpi-value">' + pendCount + '</div><div class="kpi-sub">Up to ₹500 auto-approved (cap ₹1,500/day)</div></div>' +
      '</div>' +
      '<div class="card filter-bar">' +
        '<div class="search-wrap"><input class="input" data-filter="expenses:search" value="' + U.esc(f.search) + '" placeholder="Search paid to, category, note..." />' + U.icon('search', 15) + '</div>' +
        '<select class="select" data-filter="expenses:site"><option value="all">All sites</option>' +
          sites.map(function (st) { return '<option value="' + st.id + '"' + (f.site === st.id ? ' selected' : '') + '>' + U.esc(st.name) + '</option>'; }).join('') +
        '</select>' +
        '<select class="select" data-filter="expenses:status">' +
          ['all', 'Approved', 'Pending', 'Returned', 'Rejected'].map(function (st) { return '<option value="' + st + '"' + (f.status === st ? ' selected' : '') + '>' + (st === 'all' ? 'All statuses' : st) + '</option>'; }).join('') +
        '</select>' +
        '<input type="date" class="input" data-filter="expenses:from" value="' + U.esc(f.from) + '" title="From date" />' +
        '<input type="date" class="input" data-filter="expenses:to" value="' + U.esc(f.to) + '" title="To date" />' +
        '<button class="btn btn-icon" data-action="reset-filter" data-scope="expenses" title="Reset filters">' + U.icon('refresh', 14) + '</button>' +
      '</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Date</th><th>Site</th><th>Category</th><th>Paid To</th><th class="right">Amount</th><th>Bill</th><th>Entered By</th><th>Status</th></tr></thead>' +
        '<tbody>' +
          (list.length === 0 ? '<tr><td colspan="8"><div class="empty-state"><div class="empty-state-title">No expenses match your filters</div>Clear filters or add a new site expense.</div></td></tr>' :
          list.map(function (e) {
            return '<tr class="clickable" data-action="view-expense" data-id="' + e.id + '">' +
              '<td>' + U.formatDate(e.date) + '</td>' +
              '<td><div class="cell-title">' + U.esc(U.siteName(e.siteId)) + '</div><div class="cell-sub">' + U.esc(e.paymentSource) + '</div></td>' +
              '<td>' + U.esc(e.category) + '</td>' +
              '<td><div class="cell-title">' + U.esc(e.paidTo) + '</div><div class="cell-sub">' + U.esc(e.note || '') + '</div></td>' +
              '<td class="right num"><strong>' + U.formatINR(e.amount) + '</strong></td>' +
              '<td>' + (e.billPhoto ? '<span class="pill pill-blue">Attached</span>' : '<span class="cell-sub">None</span>') + '</td>' +
              '<td>' + U.esc(U.userName(e.enteredBy)) + '</td>' +
              '<td>' + U.pill(e.status) + '</td>' +
            '</tr>';
          }).join('')) +
        '</tbody>' +
      '</table></div></div>';
  }

  /* Screen 5: Attendance & Advances */
  function renderAttendance(user) {
    var s = window.HW.state;
    var f = window.HW.filters.attendance;
    var sites = U.visibleSites(user, false);
    if (sites.length && !sites.some(function (x) { return x.id === f.siteId; })) {
      f.siteId = sites[0].id;
    }
    var canE = U.canEdit(user.role, 'attendance');
    var siteWorkers = s.workers.filter(function (w) { return w.siteId === f.siteId && w.active; });

    var attForDate = function (wId) {
      return s.attendance.find(function (a) { return a.siteId === f.siteId && a.date === f.date && a.workerId === wId; }) || { status: 'Present', overtime: 0 };
    };

    var presentCount = 0, halfCount = 0, absentCount = 0;
    siteWorkers.forEach(function (w) {
      var st = attForDate(w.id).status;
      if (st === 'Present') presentCount++;
      else if (st === 'Half') halfCount++;
      else absentCount++;
    });
    var advToday = s.advances.filter(function (a) { return a.siteId === f.siteId && a.date === f.date; }).reduce(function (sum, a) { return sum + Number(a.amount); }, 0);
    var siteAdvances = s.advances.filter(function (a) { return a.siteId === f.siteId; }).slice().reverse();

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_site_work')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_attendance')) + '</h1></div>' +
        '<div class="page-actions">' +
          '<div class="segmented">' +
            '<button class="seg-btn ' + (f.tab === 'attendance' ? 'active' : '') + '" data-filter-set="attendance:tab:attendance">Attendance</button>' +
            '<button class="seg-btn ' + (f.tab === 'advances' ? 'active' : '') + '" data-filter-set="attendance:tab:advances">Advances</button>' +
          '</div>' +
          (canE && f.tab === 'advances' ? '<button class="btn btn-primary" data-action="open-add-advance">' + U.icon('plus', 15) + ' Add Advance</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="card filter-bar">' +
        '<select class="select" data-filter="attendance:siteId">' +
          sites.map(function (st) { return '<option value="' + st.id + '"' + (f.siteId === st.id ? ' selected' : '') + '>' + U.esc(st.name) + '</option>'; }).join('') +
        '</select>' +
        '<input type="date" class="input" data-filter="attendance:date" value="' + U.esc(f.date) + '" />' +
      '</div>' +
      '<div class="kpi-grid">' +
        '<div class="kpi-card"><div class="kpi-label">Present</div><div class="kpi-value" style="color:var(--green-text)">' + presentCount + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Half Day</div><div class="kpi-value" style="color:var(--amber-text)">' + halfCount + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Absent</div><div class="kpi-value" style="color:var(--red-text)">' + absentCount + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Advances (' + U.formatDate(f.date) + ')</div><div class="kpi-value">' + U.formatINR(advToday) + '</div></div>' +
      '</div>' +
      (f.tab === 'attendance' ? (
        '<div class="card table-card">' +
          '<form id="attendance-save-form"><div class="table-scroll"><table>' +
            '<thead><tr><th>Worker</th><th>Trade</th><th class="right">Daily Rate</th><th>Status</th><th>Overtime (hrs)</th></tr></thead>' +
            '<tbody>' +
              siteWorkers.map(function (w) {
                var cur = attForDate(w.id);
                return '<tr>' +
                  '<td><div class="cell-title">' + U.esc(w.name) + '</div><div class="cell-sub">' + U.esc(w.type) + '</div></td>' +
                  '<td>' + U.esc(w.trade) + '</td>' +
                  '<td class="right num">' + U.formatINR(w.dailyRate) + '</td>' +
                  '<td><select class="select" name="att_status_' + w.id + '" ' + (canE ? '' : 'disabled') + '>' +
                    ['Present', 'Half', 'Absent'].map(function (opt) { return '<option value="' + opt + '"' + (cur.status === opt ? ' selected' : '') + '>' + opt + '</option>'; }).join('') +
                  '</select></td>' +
                  '<td><input type="number" min="0" max="12" step="0.5" class="input" style="width:90px" name="att_ot_' + w.id + '" value="' + cur.overtime + '" ' + (canE ? '' : 'disabled') + ' /></td>' +
                '</tr>';
              }).join('') +
            '</tbody>' +
          '</table></div>' +
          (canE ? '<div class="pagination-bar"><span class="cell-sub">OT calculated at ' + s.company.otMultiplier + 'x hourly rate</span><button type="submit" class="btn btn-primary">' + U.esc(U.t('save')) + ' Attendance</button></div>' : '') +
          '</form>' +
        '</div>'
      ) : (
        '<div class="card table-card"><div class="table-scroll"><table>' +
          '<thead><tr><th>Date</th><th>Worker</th><th>Reason</th><th>Mode</th><th>Received</th><th class="right">Amount</th></tr></thead>' +
          '<tbody>' +
            (siteAdvances.length === 0 ? '<tr><td colspan="6"><div class="empty-state">No advances recorded for this site yet.</div></td></tr>' :
            siteAdvances.map(function (a) {
              var w = U.workerById(a.workerId);
              return '<tr><td>' + U.formatDate(a.date) + '</td><td><strong>' + U.esc(w ? w.name : a.workerId) + '</strong></td><td>' + U.esc(a.reason) + '</td><td>' + U.esc(a.paymentMode) + '</td><td>' + (a.received ? '<span class="pill pill-green">Yes</span>' : 'No') + '</td><td class="right num"><strong>' + U.formatINR(a.amount) + '</strong></td></tr>';
            }).join('')) +
          '</tbody>' +
        '</table></div></div>'
      ));
  }

  /* Screen 6: Daily Progress */
  function renderProgress(user) {
    var s = window.HW.state;
    var siteIds = U.allowedSiteIds(user);
    var canE = U.canEdit(user.role, 'progress');
    var list = s.progressReports.filter(function (p) { return siteIds.indexOf(p.siteId) !== -1; }).slice().reverse();

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_site_work')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_progress')) + '</h1></div>' +
        '<div class="page-actions">' +
          (canE ? '<button class="btn btn-primary" data-action="open-add-progress">' + U.icon('plus', 15) + ' Add Progress Report</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Date</th><th>Site</th><th>Work Done &amp; BOQ Link</th><th class="right">Quantity</th><th>Workers</th><th>Weather / Delays</th><th>Next Day Plan</th></tr></thead>' +
        '<tbody>' +
          list.map(function (p) {
            return '<tr class="clickable" data-action="view-progress" data-id="' + p.id + '">' +
              '<td>' + U.formatDate(p.date) + '</td>' +
              '<td><strong>' + U.esc(U.siteName(p.siteId)) + '</strong></td>' +
              '<td><div class="cell-title">' + U.esc(p.workDone) + '</div><div class="cell-sub">' + U.esc(p.boqItem || 'General BOQ') + '</div></td>' +
              '<td class="right num"><strong>' + p.qty + ' ' + U.esc(p.unit) + '</strong></td>' +
              '<td class="num">' + p.workersPresent + '</td>' +
              '<td><div>' + U.esc(p.weather) + '</div><div class="cell-sub">' + U.esc(p.delays) + '</div></td>' +
              '<td>' + U.esc(p.nextPlan) + '</td>' +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table></div></div>';
  }

  /* Screen 7: Requests */
  function renderRequests(user) {
    var s = window.HW.state;
    var siteIds = U.allowedSiteIds(user);
    var canE = U.canEdit(user.role, 'requests');
    var canA = U.canApprove(user.role, 'requests');
    var list = s.requests.filter(function (r) { return siteIds.indexOf(r.siteId) !== -1; }).slice().reverse();

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_site_work')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_requests')) + '</h1></div>' +
        '<div class="page-actions">' +
          (canE ? '<button class="btn btn-primary" data-action="open-add-request">' + U.icon('plus', 15) + ' ' + U.esc(U.t('newRequest')) + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="card desc-strip">Material, vehicle, and site cash top-up requests. Cash up to ₹25,000 routes to Manager; above ₹25,000 routes to Owner.</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Number</th><th>Type</th><th>Site</th><th>Details</th><th>Needed By</th><th>Status</th><th>Remark</th></tr></thead>' +
        '<tbody>' +
          list.map(function (r) {
            return '<tr class="clickable" data-action="view-request" data-id="' + r.id + '">' +
              '<td><span class="cell-link">' + U.esc(r.id) + '</span></td>' +
              '<td>' + U.esc(r.type) + '</td>' +
              '<td>' + U.esc(U.siteName(r.siteId)) + '</td>' +
              '<td><div class="cell-title">' + U.esc(r.itemOrType) + '</div><div class="cell-sub">' + (r.type === 'Cash' ? U.formatINR(r.qtyOrAmount) : 'Qty: ' + r.qtyOrAmount) + ' · ' + U.esc(r.reason) + '</div></td>' +
              '<td>' + U.formatDate(r.neededBy) + '</td>' +
              '<td>' + U.pill(r.status) + '</td>' +
              '<td>' + U.esc(r.remark || '—') + '</td>' +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table></div></div>';
  }

  /* Screen 8: Vehicle Log */
  function renderVehicleLog(user) {
    var s = window.HW.state;
    var siteIds = U.allowedSiteIds(user);
    var canE = U.canEdit(user.role, 'vehicle_log');
    var logs = s.vehicleLogs.filter(function (l) { return siteIds.indexOf(l.siteId) !== -1; }).slice().reverse();
    var onSite = s.vehicles.filter(function (v) { return siteIds.indexOf(v.siteId) !== -1; }).length;
    var tripsToday = logs.filter(function (l) { return l.date === s.today; }).reduce(function (a, b) { return a + Number(b.trips || 0); }, 0);
    var broken = s.vehicles.filter(function (v) { return siteIds.indexOf(v.siteId) !== -1 && v.status === 'Broken Down'; }).length;

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_site_work')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_vehicle_log')) + '</h1></div>' +
        '<div class="page-actions">' +
          (canE ? '<button class="btn btn-primary" data-action="open-add-vehicle-log">' + U.icon('plus', 15) + ' ' + U.esc(U.t('logVehicle')) + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="kpi-grid-3">' +
        '<div class="kpi-card"><div class="kpi-label">Vehicles on Site</div><div class="kpi-value">' + onSite + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Trips Today</div><div class="kpi-value">' + tripsToday + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Broken Down</div><div class="kpi-value" style="color:var(--red-text)">' + broken + '</div></div>' +
      '</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Date</th><th>Vehicle</th><th>Driver</th><th class="right">Start</th><th class="right">End</th><th class="right">Total</th><th class="right">Trips / Fuel</th><th>Status</th></tr></thead>' +
        '<tbody>' +
          logs.map(function (l) {
            var v = U.vehicleById(l.vehicleId);
            var eff = l.fuel && l.total ? (l.unit === 'km' ? (l.total / l.fuel).toFixed(1) + ' km/l' : (l.fuel / l.total).toFixed(1) + ' l/hr') : '';
            return '<tr class="clickable" data-action="view-vehicle-log" data-id="' + l.id + '">' +
              '<td>' + U.formatDate(l.date) + '</td>' +
              '<td><div class="cell-title">' + U.esc(v ? v.number : l.vehicleId) + '</div><div class="cell-sub">' + U.esc(U.siteName(l.siteId)) + ' · ' + U.esc(v ? v.type : '') + '</div></td>' +
              '<td>' + U.esc(l.driver) + '</td>' +
              '<td class="right num">' + l.start + '</td>' +
              '<td class="right num">' + l.end + '</td>' +
              '<td class="right num"><strong>' + l.total + ' ' + U.esc(l.unit) + '</strong></td>' +
              '<td class="right num">' + l.trips + ' trips' + (l.fuel ? ' · ' + l.fuel + 'L (' + eff + ')' : '') + '</td>' +
              '<td>' + (l.breakdown ? U.pill('Broken Down') : U.pill('Active')) + '</td>' +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table></div></div>';
  }

  window.HW_SCREENS_CORE = {
    login: renderLogin,
    forgot: renderForgot,
    dashboard: renderDashboard,
    expenses: renderExpenses,
    attendance: renderAttendance,
    progress: renderProgress,
    requests: renderRequests,
    vehicle_log: renderVehicleLog
  };
})();
