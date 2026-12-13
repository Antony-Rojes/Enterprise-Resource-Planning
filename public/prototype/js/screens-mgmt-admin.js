/* Screens 19-30: Approvals, Transfers, Reports, Sites, Users, Vehicles, Workers, Documents, Change History, Company Setup, System Health, Support Access */
(function () {
  var U = window.HW_UTILS;

  /* Screen 19: Approvals */
  function renderApprovals(user) {
    var s = window.HW.state;
    var f = window.HW.filters.approvals;
    var isMgr = user.role === 'Manager';
    var limit = s.company.managerApprovalLimit;

    // Manager does not see items above their limit; no one approves their own entry
    var expList = s.expenses.filter(function (e) {
      if (e.status !== 'Pending') return false;
      if (e.enteredBy === user.id) return false;
      if (isMgr && Number(e.amount) > limit) return false;
      return true;
    });
    var recList = s.materialReceipts.filter(function (r) {
      return r.status === 'Pending' && r.enteredBy !== user.id;
    });
    var pavList = s.paverProduction.filter(function (p) {
      return p.status === 'Pending' && p.enteredBy !== user.id;
    });
    var reqList = s.requests.filter(function (r) {
      if (r.status !== 'Pending' || r.enteredBy === user.id) return false;
      if (isMgr && r.type === 'Cash' && Number(r.qtyOrAmount) > limit) return false;
      return true;
    });

    var rowsHtml = '';
    if (f.tab === 'expenses') {
      rowsHtml = expList.length === 0 ? '<tr><td colspan="6"><div class="empty-state">No pending expenses in your approval queue.</div></td></tr>' :
        expList.map(function (e) {
          return '<tr class="clickable" data-action="view-expense" data-id="' + e.id + '">' +
            '<td><strong>Expense</strong> · ' + U.esc(e.category) + '</td>' +
            '<td>' + U.esc(U.siteName(e.siteId)) + '</td>' +
            '<td>' + U.esc(U.userName(e.enteredBy)) + '</td>' +
            '<td class="right num"><strong>' + U.formatINR(e.amount) + '</strong></td>' +
            '<td>' + U.formatDate(e.date) + '</td>' +
            '<td class="right"><button class="btn btn-sm btn-primary" data-action="view-expense" data-id="' + e.id + '">Review</button></td>' +
          '</tr>';
        }).join('');
    } else if (f.tab === 'receipts') {
      rowsHtml = recList.length === 0 ? '<tr><td colspan="6"><div class="empty-state">No pending material receipts.</div></td></tr>' :
        recList.map(function (r) {
          var qtyDesc = r.lines.map(function (ln) {
            var m = U.materialById(ln.materialId);
            return ln.qty + ' ' + (m ? m.unit + ' ' + m.name : '');
          }).join(', ');
          return '<tr class="clickable" data-action="view-receipt" data-id="' + r.id + '">' +
            '<td><strong>Receipt</strong> · ' + U.esc(r.receiptNo) + '</td>' +
            '<td>' + U.esc(U.siteName(r.siteId)) + '</td>' +
            '<td>' + U.esc(U.userName(r.enteredBy)) + '</td>' +
            '<td class="right num"><strong>' + U.esc(qtyDesc) + '</strong></td>' +
            '<td>' + U.formatDate(r.date) + '</td>' +
            '<td class="right"><button class="btn btn-sm btn-primary" data-action="view-receipt" data-id="' + r.id + '">Review</button></td>' +
          '</tr>';
        }).join('');
    } else if (f.tab === 'production') {
      rowsHtml = pavList.length === 0 ? '<tr><td colspan="6"><div class="empty-state">No pending paver production batches.</div></td></tr>' :
        pavList.map(function (p) {
          return '<tr>' +
            '<td><strong>Production</strong> · ' + U.esc(p.modelId) + '</td>' +
            '<td>Paver Unit</td>' +
            '<td>' + U.esc(U.userName(p.enteredBy)) + '</td>' +
            '<td class="right num"><strong>' + p.qtyMade + ' blocks</strong></td>' +
            '<td>' + U.formatDate(p.date) + '</td>' +
            '<td class="right">' +
              '<button class="btn btn-sm btn-success" data-action="approve-paver" data-id="' + p.id + '">Approve</button> ' +
              '<button class="btn btn-sm btn-danger-outline" data-action="reject-paver" data-id="' + p.id + '">Reject</button>' +
            '</td>' +
          '</tr>';
        }).join('');
    } else {
      rowsHtml = reqList.length === 0 ? '<tr><td colspan="6"><div class="empty-state">No pending requests in your queue.</div></td></tr>' :
        reqList.map(function (r) {
          return '<tr class="clickable" data-action="view-request" data-id="' + r.id + '">' +
            '<td><strong>Request</strong> · ' + U.esc(r.type) + '</td>' +
            '<td>' + U.esc(U.siteName(r.siteId)) + '</td>' +
            '<td>' + U.esc(U.userName(r.enteredBy)) + '</td>' +
            '<td class="right num"><strong>' + (r.type === 'Cash' ? U.formatINR(r.qtyOrAmount) : r.qtyOrAmount) + '</strong></td>' +
            '<td>' + U.formatDate(r.date) + '</td>' +
            '<td class="right"><button class="btn btn-sm btn-primary" data-action="view-request" data-id="' + r.id + '">Review</button></td>' +
          '</tr>';
        }).join('');
    }

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_management')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_approvals')) + '</h1></div>' +
        '<div class="page-actions">' +
          '<div class="segmented">' +
            '<button class="seg-btn ' + (f.tab === 'expenses' ? 'active' : '') + '" data-filter-set="approvals:tab:expenses">Expenses (' + expList.length + ')</button>' +
            '<button class="seg-btn ' + (f.tab === 'receipts' ? 'active' : '') + '" data-filter-set="approvals:tab:receipts">Receipts (' + recList.length + ')</button>' +
            '<button class="seg-btn ' + (f.tab === 'production' ? 'active' : '') + '" data-filter-set="approvals:tab:production">Production (' + pavList.length + ')</button>' +
            '<button class="seg-btn ' + (f.tab === 'requests' ? 'active' : '') + '" data-filter-set="approvals:tab:requests">Requests (' + reqList.length + ')</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Type</th><th>Site</th><th>Submitted By</th><th class="right">Amount / Qty</th><th>Date</th><th class="right">Action</th></tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table></div></div>';
  }

  /* Screen 20: Transfers */
  function renderTransfers(user) {
    var s = window.HW.state;
    var f = window.HW.filters.transfers;
    var canE = U.canEdit(user.role, 'transfers');
    var list = s.transfers.filter(function (tr) { return f.tab === 'All' || tr.tab === f.tab; }).slice().reverse();

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_management')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_transfers')) + '</h1></div>' +
        '<div class="page-actions">' +
          '<div class="segmented">' +
            ['All', 'Vehicle', 'Material', 'Engineer'].map(function (tb) {
              return '<button class="seg-btn ' + (f.tab === tb ? 'active' : '') + '" data-filter-set="transfers:tab:' + tb + '">' + tb + '</button>';
            }).join('') +
          '</div>' +
          (canE ? '<button class="btn btn-primary" data-action="open-add-transfer">' + U.icon('plus', 15) + ' ' + U.esc(U.t('newTransfer')) + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Date</th><th>Type</th><th>Item / Person</th><th>From Site</th><th>To Site</th><th>Reason</th><th>Status</th><th class="right">Action</th></tr></thead>' +
        '<tbody>' +
          list.map(function (tr) {
            return '<tr>' +
              '<td>' + U.formatDate(tr.date) + '</td>' +
              '<td>' + U.esc(tr.tab) + '</td>' +
              '<td><strong>' + U.esc(tr.item) + '</strong></td>' +
              '<td>' + U.esc(U.siteName(tr.fromSite)) + '</td>' +
              '<td>' + U.esc(U.siteName(tr.toSite)) + '</td>' +
              '<td>' + U.esc(tr.reason) + '</td>' +
              '<td>' + U.pill(tr.status) + '</td>' +
              '<td class="right">' + (tr.status === 'In-Transit' && canE ? '<button class="btn btn-sm btn-success" data-action="confirm-transfer-receive" data-id="' + tr.id + '">Confirm Received</button>' : U.formatDate(tr.receivedDate || tr.date)) + '</td>' +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table></div></div>';
  }

  /* Screen 21: Reports (Site -> Category & Vehicle drill-down) */
  function renderReports(user) {
    var s = window.HW.state;
    var f = window.HW.filters.reports;
    var sites = U.visibleSites(user, false);

    var siteTotals = sites.map(function (site) {
      var sp = U.siteSpendBreakdown(site.id);
      return { site: site, sp: sp };
    });
    var activeSites = f.site === 'all' ? siteTotals : siteTotals.filter(function (x) { return x.site.id === f.site; });
    var grandTotal = activeSites.reduce(function (a, b) { return a + b.sp.total; }, 0);

    var selectedSiteObj = f.drillSite ? s.sites.find(function (x) { return x.id === f.drillSite; }) : null;
    var drillHtml = '';
    if (selectedSiteObj) {
      var sid = selectedSiteObj.id;
      var siteExp = s.expenses.filter(function (e) { return e.siteId === sid && e.status === 'Approved'; });
      var catTotals = {};
      siteExp.forEach(function (e) { catTotals[e.category] = (catTotals[e.category] || 0) + Number(e.amount); });
      var siteVehCosts = s.vehicleCosts.filter(function (v) { return v.siteId === sid; });
      var siteVehExp = siteExp.filter(function (e) { return e.vehicleId; });
      var vehMap = {};
      siteVehCosts.forEach(function (vc) { vehMap[vc.vehicleId] = (vehMap[vc.vehicleId] || 0) + Number(vc.amount); });
      siteVehExp.forEach(function (ve) { vehMap[ve.vehicleId] = (vehMap[ve.vehicleId] || 0) + Number(ve.amount); });

      drillHtml = '' +
        '<div class="card section-card">' +
          '<div class="section-card-head">' +
            '<div><h3 class="section-card-title">Drill-Down: ' + U.esc(selectedSiteObj.name) + '</h3><div class="section-card-sub">Categories &amp; Vehicles at this site (click a vehicle to inspect entries)</div></div>' +
            '<button class="btn btn-sm" data-filter-set="reports:drillSite:">Close Drill-Down</button>' +
          '</div>' +
          '<div class="grid-2">' +
            '<div>' +
              '<div class="kpi-label">Expense Categories</div>' +
              (Object.keys(catTotals).length === 0 ? '<div class="cell-sub">No approved site expenses</div>' :
                Object.keys(catTotals).map(function (c) {
                  return '<div style="padding:8px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between"><span>' + U.esc(c) + '</span><strong class="num">' + U.formatINR(catTotals[c]) + '</strong></div>';
                }).join('')) +
            '</div>' +
            '<div>' +
              '<div class="kpi-label">Vehicle-Wise Spend</div>' +
              (Object.keys(vehMap).length === 0 ? '<div class="cell-sub">No vehicle charges logged</div>' :
                Object.keys(vehMap).map(function (vid) {
                  var v = U.vehicleById(vid);
                  return '<div style="padding:8px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">' +
                    '<span class="cell-link" data-action="view-vehicle-entries" data-vid="' + vid + '" data-sid="' + sid + '">' + U.esc(v ? v.number + ' (' + v.type + ')' : vid) + '</span>' +
                    '<strong class="num">' + U.formatINR(vehMap[vid]) + '</strong></div>';
                }).join('')) +
            '</div>' +
          '</div>' +
        '</div>';
    }

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_management')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_reports')) + '</h1></div>' +
        '<div class="page-actions">' +
          '<button class="btn btn-primary" data-action="export-report-csv">' + U.icon('download', 14) + ' ' + U.esc(U.t('exportCsv')) + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="card filter-bar">' +
        '<select class="select" data-filter="reports:site"><option value="all">All sites</option>' +
          sites.map(function (st) { return '<option value="' + st.id + '"' + (f.site === st.id ? ' selected' : '') + '>' + U.esc(st.name) + '</option>'; }).join('') +
        '</select>' +
        '<select class="select" data-filter="reports:category"><option value="all">All categories</option>' +
          ['Tea and snacks', 'Food', 'Miscellaneous', 'Government-related', 'Purchase', 'Vehicle'].map(function (c) {
            return '<option value="' + c + '"' + (f.category === c ? ' selected' : '') + '>' + c + '</option>';
          }).join('') +
        '</select>' +
        '<input type="date" class="input" data-filter="reports:from" value="' + U.esc(f.from) + '" />' +
        '<input type="date" class="input" data-filter="reports:to" value="' + U.esc(f.to) + '" />' +
      '</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Site</th><th class="right">Approved Expenses</th><th class="right">Purchase Bills</th><th class="right">Gross Wages</th><th class="right">Vehicle Costs</th><th class="right">Total Site Spend</th></tr></thead>' +
        '<tbody>' +
          activeSites.map(function (row) {
            return '<tr class="clickable" data-filter-set="reports:drillSite:' + row.site.id + '">' +
              '<td><span class="cell-link">' + U.esc(row.site.name) + '</span><div class="cell-sub">Click to drill down by category &amp; vehicle</div></td>' +
              '<td class="right num">' + U.formatINR(row.sp.expenses) + '</td>' +
              '<td class="right num">' + U.formatINR(row.sp.bills) + '</td>' +
              '<td class="right num">' + U.formatINR(row.sp.wages) + '</td>' +
              '<td class="right num">' + U.formatINR(row.sp.vehicles) + '</td>' +
              '<td class="right num"><strong>' + U.formatINR(row.sp.total) + '</strong></td>' +
            '</tr>';
          }).join('') +
          '<tr style="background:var(--subtle-bg);font-weight:700"><td colspan="5">Grand Total Across Selected Sites</td><td class="right num">' + U.formatINR(grandTotal) + '</td></tr>' +
        '</tbody>' +
      '</table></div></div>' +
      drillHtml;
  }

  /* Screen 22: Sites (Tender value visible to Owner only) */
  function renderSites(user) {
    var s = window.HW.state;
    var isOwner = user.role === 'Owner';
    var canE = U.canEdit(user.role, 'sites');
    var sites = s.sites.filter(function (x) { return !x.isPaverUnit; });

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_admin')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_sites')) + '</h1></div>' +
        '<div class="page-actions">' +
          (isOwner ? '<button class="btn" data-action="open-ra-bills">RA Bills &amp; Retention</button>' : '') +
          (canE ? '<button class="btn btn-primary" data-action="open-add-site">' + U.icon('plus', 15) + ' ' + U.esc(U.t('addSite')) + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Code</th><th>Site Name</th><th>Location</th>' + (isOwner ? '<th class="right">Tender Value</th>' : '') + '<th>Start Date</th><th>Engineer</th><th class="right">Vehicles</th><th>Status</th>' + (canE ? '<th class="right">Actions</th>' : '') + '</tr></thead>' +
        '<tbody>' +
          sites.map(function (st) {
            var vCount = s.vehicles.filter(function (v) { return v.siteId === st.id; }).length;
            return '<tr>' +
              '<td><strong>' + U.esc(st.code) + '</strong></td>' +
              '<td><strong>' + U.esc(st.name) + '</strong></td>' +
              '<td>' + U.esc(st.location) + '</td>' +
              (isOwner ? '<td class="right num"><strong>' + U.formatINR(st.tenderValue) + '</strong></td>' : '') +
              '<td>' + U.formatDate(st.startDate) + '</td>' +
              '<td>' + U.esc(U.userName(st.engineerId)) + '</td>' +
              '<td class="right num">' + vCount + '</td>' +
              '<td>' + U.pill(st.status) + '</td>' +
              (canE ? '<td class="right"><button class="btn btn-sm" data-action="edit-site" data-id="' + st.id + '">Edit</button> ' +
                (st.status === 'Active' ? '<button class="btn btn-sm" data-action="close-site" data-id="' + st.id + '">Close</button>' : '') + '</td>' : '') +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table></div></div>';
  }

  /* Screen 23: Users & Access */
  function renderUsers(user) {
    var s = window.HW.state;
    var canE = U.canEdit(user.role, 'users');

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_admin')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_users')) + '</h1></div>' +
        '<div class="page-actions">' +
          (canE ? '<button class="btn btn-primary" data-action="open-add-user">' + U.icon('plus', 15) + ' ' + U.esc(U.t('addUser')) + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Assigned Sites</th><th>Status</th>' + (canE ? '<th class="right">Actions</th>' : '') + '</tr></thead>' +
        '<tbody>' +
          s.users.map(function (u) {
            var siteNames = u.role === 'SuperAdmin' ? 'None (Platform)' : (u.role === 'Engineer' ? u.sites.map(U.siteName).join(', ') : 'All Sites');
            return '<tr>' +
              '<td><div class="cell-title">' + U.esc(u.name) + '</div><div class="cell-sub">' + U.esc(u.phone) + '</div></td>' +
              '<td>' + U.esc(u.email) + '</td>' +
              '<td><strong>' + U.esc(u.role) + '</strong></td>' +
              '<td>' + U.esc(siteNames) + '</td>' +
              '<td>' + U.pill(u.status) + '</td>' +
              (canE ? '<td class="right"><button class="btn btn-sm" data-action="edit-user" data-id="' + u.id + '">Edit</button> <button class="btn btn-sm" data-action="toggle-user" data-id="' + u.id + '">' + (u.status === 'Active' ? 'Disable' : 'Enable') + '</button></td>' : '') +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table></div></div>';
  }

  /* Screen 24: Vehicles */
  function renderVehicles(user) {
    var s = window.HW.state;
    var canE = U.canEdit(user.role, 'vehicles');
    var soonCutoff = '2027-01-12'; // 30 days from 2026-12-12

    var duePill = function (dateStr) {
      var isSoon = dateStr && dateStr <= soonCutoff;
      return '<span class="' + (isSoon ? 'pill pill-amber' : '') + '">' + U.formatDate(dateStr) + '</span>';
    };

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_admin')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_vehicles')) + '</h1></div>' +
        '<div class="page-actions">' +
          (canE ? '<button class="btn btn-primary" data-action="open-add-vehicle">' + U.icon('plus', 15) + ' ' + U.esc(U.t('addVehicle')) + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="card desc-strip">Dates highlighted in amber expire within 30 days (Insurance, Fitness, Permit, or Service).</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Number</th><th>Type</th><th>Ownership / Rent</th><th>Current Site</th><th>Insurance Due</th><th>Fitness Due</th><th>Permit Due</th><th>Service Due</th></tr></thead>' +
        '<tbody>' +
          s.vehicles.map(function (v) {
            return '<tr>' +
              '<td><div class="cell-title">' + U.esc(v.number) + '</div><div class="cell-sub">' + U.pill(v.status) + '</div></td>' +
              '<td>' + U.esc(v.type) + '</td>' +
              '<td>' + U.esc(v.ownership) + (v.rentAmount ? ' · ' + U.formatINR(v.rentAmount) : '') + '</td>' +
              '<td>' + U.esc(U.siteName(v.siteId)) + '</td>' +
              '<td>' + duePill(v.insuranceDue) + '</td>' +
              '<td>' + duePill(v.fitnessDue) + '</td>' +
              '<td>' + duePill(v.permitDue) + '</td>' +
              '<td>' + duePill(v.serviceDue) + '</td>' +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table></div></div>';
  }

  /* Screen 25: Workers */
  function renderWorkers(user) {
    var s = window.HW.state;
    var canE = U.canEdit(user.role, 'workers');

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_admin')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_workers')) + '</h1></div>' +
        '<div class="page-actions">' +
          (canE ? '<button class="btn btn-primary" data-action="open-add-worker">' + U.icon('plus', 15) + ' ' + U.esc(U.t('addWorker')) + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Name</th><th>Trade</th><th class="right">Daily Rate</th><th>Type</th><th>Site</th><th>Welfare Board Reg.</th><th>Status</th></tr></thead>' +
        '<tbody>' +
          s.workers.map(function (w) {
            return '<tr>' +
              '<td><strong>' + U.esc(w.name) + '</strong></td>' +
              '<td>' + U.esc(w.trade) + '</td>' +
              '<td class="right num"><strong>' + U.formatINR(w.dailyRate) + '</strong></td>' +
              '<td>' + U.esc(w.type) + '</td>' +
              '<td>' + U.esc(U.siteName(w.siteId)) + '</td>' +
              '<td>' + U.esc(w.welfareNo || '—') + '</td>' +
              '<td>' + U.pill(w.active ? 'Active' : 'Disabled') + '</td>' +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table></div></div>';
  }

  /* Screen 26: Documents */
  function renderDocuments(user) {
    var s = window.HW.state;
    var f = window.HW.filters.documents;
    var canE = U.canEdit(user.role, 'documents');
    var missing = s.expenses.filter(function (e) { return !e.billPhoto; });

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_admin')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_documents')) + '</h1></div>' +
        '<div class="page-actions">' +
          '<div class="segmented">' +
            '<button class="seg-btn ' + (f.tab === 'all' ? 'active' : '') + '" data-filter-set="documents:tab:all">All Documents (' + s.documents.length + ')</button>' +
            '<button class="seg-btn ' + (f.tab === 'missing' ? 'active' : '') + '" data-filter-set="documents:tab:missing">Missing Bills (' + missing.length + ')</button>' +
          '</div>' +
          (canE ? '<button class="btn btn-primary" data-action="open-upload-doc">' + U.icon('plus', 15) + ' ' + U.esc(U.t('uploadDocument')) + '</button>' : '') +
        '</div>' +
      '</div>' +
      (f.tab === 'all' ? (
        '<div class="card table-card"><div class="table-scroll"><table>' +
          '<thead><tr><th>Type</th><th>Linked Entry</th><th>File Name</th><th>Uploaded By</th><th>Date</th></tr></thead>' +
          '<tbody>' +
            s.documents.slice().reverse().map(function (d) {
              return '<tr class="clickable" data-action="view-doc" data-id="' + d.id + '">' +
                '<td><strong>' + U.esc(d.type) + '</strong></td>' +
                '<td>' + U.esc(d.linkedEntry) + '</td>' +
                '<td><span class="cell-link">' + U.esc(d.fileName) + '</span></td>' +
                '<td>' + U.esc(d.uploadedBy) + '</td>' +
                '<td>' + U.formatDate(d.date) + '</td>' +
              '</tr>';
            }).join('') +
          '</tbody>' +
        '</table></div></div>'
      ) : (
        '<div class="card table-card"><div class="table-scroll"><table>' +
          '<thead><tr><th>Expense ID</th><th>Date</th><th>Site</th><th>Paid To</th><th class="right">Amount</th><th>Status</th></tr></thead>' +
          '<tbody>' +
            missing.map(function (e) {
              return '<tr class="clickable" data-action="view-expense" data-id="' + e.id + '">' +
                '<td><span class="cell-link">' + U.esc(e.id) + '</span></td>' +
                '<td>' + U.formatDate(e.date) + '</td>' +
                '<td>' + U.esc(U.siteName(e.siteId)) + '</td>' +
                '<td>' + U.esc(e.paidTo) + '</td>' +
                '<td class="right num"><strong>' + U.formatINR(e.amount) + '</strong></td>' +
                '<td>' + U.pill(e.status) + '</td>' +
              '</tr>';
            }).join('') +
          '</tbody>' +
        '</table></div></div>'
      ));
  }

  /* Screen 27: Change History */
  function renderHistory() {
    var s = window.HW.state;
    var f = window.HW.filters.history;
    var list = s.changeHistory.filter(function (h) {
      if (!f.search) return true;
      return (h.record + ' ' + h.userName + ' ' + h.field + ' ' + h.reason).toLowerCase().indexOf(f.search.toLowerCase()) !== -1;
    });

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_admin')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_history')) + '</h1></div>' +
      '</div>' +
      '<div class="card filter-bar">' +
        '<div class="search-wrap"><input class="input" data-filter="history:search" value="' + U.esc(f.search) + '" placeholder="Filter by record, user, or reason..." />' + U.icon('search', 15) + '</div>' +
      '</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Date</th><th>User</th><th>Record</th><th>Field</th><th>Old Value</th><th>New Value</th><th>Reason</th></tr></thead>' +
        '<tbody>' +
          list.map(function (h) {
            return '<tr><td>' + U.formatDate(h.date) + '</td><td><strong>' + U.esc(h.userName) + '</strong></td><td>' + U.esc(h.record) + '</td><td>' + U.esc(h.field) + '</td><td>' + U.esc(h.oldValue) + '</td><td><strong>' + U.esc(h.newValue) + '</strong></td><td>' + U.esc(h.reason) + '</td></tr>';
          }).join('') +
        '</tbody>' +
      '</table></div></div>';
  }

  /* Screen 28: Company Setup */
  function renderCompany() {
    var c = window.HW.state.company;
    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_platform')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_company')) + '</h1></div>' +
      '</div>' +
      '<div class="card section-card">' +
        '<form id="company-setup-form" style="max-width:640px;display:flex;flex-direction:column;gap:14px">' +
          '<div class="form-row-2">' +
            '<div class="form-group"><label class="form-label">Company Name</label><input class="input" name="name" value="' + U.esc(c.name) + '" required /></div>' +
            '<div class="form-group"><label class="form-label">Domain (Proposed)</label><input class="input" name="domain" value="' + U.esc(c.domain) + '" required /></div>' +
          '</div>' +
          '<div class="form-row-2">' +
            '<div class="form-group"><label class="form-label">Default Language</label><select class="select" name="defaultLanguage"><option value="en"' + (c.defaultLanguage === 'en' ? ' selected' : '') + '>English</option><option value="ta"' + (c.defaultLanguage === 'ta' ? ' selected' : '') + '>தமிழ்</option></select></div>' +
            '<div class="form-group"><label class="form-label">OT Wage Multiplier</label><input type="number" step="0.5" class="input" name="otMultiplier" value="' + c.otMultiplier + '" /></div>' +
          '</div>' +
          '<div class="form-row-2">' +
            '<div class="form-group"><label class="form-label">Auto-Approve Expense Limit (₹)</label><input type="number" class="input" name="autoApproveLimit" value="' + c.autoApproveLimit + '" /></div>' +
            '<div class="form-group"><label class="form-label">Manager Approval Limit (₹)</label><input type="number" class="input" name="managerApprovalLimit" value="' + c.managerApprovalLimit + '" /></div>' +
          '</div>' +
          '<div style="display:flex;gap:10px;padding-top:6px">' +
            '<button type="submit" class="btn btn-primary">Save Company Setup</button>' +
            '<button type="button" class="btn" data-action="open-add-user">Create Owner Account</button>' +
          '</div>' +
        '</form>' +
      '</div>';
  }

  /* Screen 29: System Health */
  function renderHealth() {
    var h = window.HW.state.systemHealth;
    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_platform')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_health')) + '</h1></div>' +
        '<div class="page-actions">' +
          '<button class="btn" data-action="sa-restore-test">Restore Test</button>' +
          '<button class="btn btn-primary" data-action="sa-run-backup">Run Backup</button>' +
        '</div>' +
      '</div>' +
      '<div class="kpi-grid-3">' +
        '<div class="kpi-card"><div class="kpi-label">Uptime</div><div class="kpi-value">' + U.esc(h.uptime) + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Active Errors</div><div class="kpi-value">' + h.errors24h + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Application Version</div><div class="kpi-value" style="font-size:18px">' + U.esc(h.version) + '</div></div>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="card section-card">' +
          '<div class="section-card-head"><h3 class="section-card-title">Backup History</h3></div>' +
          h.backups.map(function (b) {
            return '<div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between"><div><strong>' + U.esc(b.id) + '</strong> · ' + U.esc(b.date) + '</div><span class="pill pill-green">' + U.esc(b.status) + ' (' + U.esc(b.size) + ')</span></div>';
          }).join('') +
        '</div>' +
        '<div class="card section-card">' +
          '<div class="section-card-head"><h3 class="section-card-title">Release &amp; Update Notes</h3></div>' +
          h.notes.map(function (n) {
            return '<div style="padding:10px 0;border-bottom:1px solid var(--border);font-size:13px">' + U.esc(n) + '</div>';
          }).join('') +
        '</div>' +
      '</div>';
  }

  /* Screen 30: Support Access */
  function renderSupport() {
    var s = window.HW.state;
    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_platform')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_support')) + '</h1></div>' +
        '<div class="page-actions">' +
          '<button class="btn btn-primary" data-action="open-add-support">' + U.icon('plus', 15) + ' Request Access</button>' +
        '</div>' +
      '</div>' +
      '<div class="card desc-strip">Support sessions require Owner approval on the Owner Dashboard and automatically expire after the chosen duration.</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Date</th><th>Reason</th><th>Scope</th><th>Duration</th><th>Expiry</th><th>Status</th><th>Active Summary</th></tr></thead>' +
        '<tbody>' +
          s.supportRequests.map(function (sr) {
            return '<tr>' +
              '<td>' + U.formatDate(sr.date) + '</td>' +
              '<td><strong>' + U.esc(sr.reason) + '</strong></td>' +
              '<td>' + U.esc(sr.scope) + '</td>' +
              '<td>' + U.esc(sr.duration) + '</td>' +
              '<td>' + U.esc(sr.expiry) + '</td>' +
              '<td>' + U.pill(sr.status) + '</td>' +
              '<td>' + (sr.status === 'Approved' ? '<button class="btn btn-sm" data-action="view-support-summary" data-id="' + sr.id + '">Open Read-Only</button>' : '—') + '</td>' +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table></div></div>';
  }

  window.HW_SCREENS_MGMT_ADMIN = {
    approvals: renderApprovals,
    transfers: renderTransfers,
    reports: renderReports,
    sites: renderSites,
    users: renderUsers,
    vehicles: renderVehicles,
    workers: renderWorkers,
    documents: renderDocuments,
    history: renderHistory,
    company: renderCompany,
    health: renderHealth,
    support: renderSupport
  };
})();
