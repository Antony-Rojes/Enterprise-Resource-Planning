/* Screens 9-18: Material Catalogue, Receipts, Stock Ledger, Paver Production, Purchase Bills, Suppliers, Site Cash, Wages, Vehicle & Interest, Month Close & Tally */
(function () {
  var U = window.HW_UTILS;

  /* Screen 9: Material Catalogue */
  function renderCatalogue(user) {
    var s = window.HW.state;
    var f = window.HW.filters.catalogue;
    var canE = U.canEdit(user.role, 'catalogue');
    var items = s.materials.filter(function (m) {
      return f.catId === 'all' || m.categoryId === f.catId;
    });

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_stock')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_catalogue')) + '</h1></div>' +
        '<div class="page-actions">' +
          (canE ? '<button class="btn" data-action="open-add-category">' + U.icon('plus', 15) + ' Add Category</button>' +
            '<button class="btn btn-primary" data-action="open-add-material">' + U.icon('plus', 15) + ' ' + U.esc(U.t('addItem')) + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="catalogue-split">' +
        '<div class="card section-card">' +
          '<div class="section-card-head"><h3 class="section-card-title">Categories</h3></div>' +
          '<button class="tree-item ' + (f.catId === 'all' ? 'active' : '') + '" data-filter-set="catalogue:catId:all"><span>All Materials</span><span class="num">' + s.materials.length + '</span></button>' +
          s.categories.map(function (c) {
            var count = s.materials.filter(function (m) { return m.categoryId === c.id; }).length;
            return '<button class="tree-item ' + (f.catId === c.id ? 'active' : '') + '" data-filter-set="catalogue:catId:' + c.id + '">' +
              '<span>' + U.esc(c.name) + '</span><span class="num">' + count + '</span></button>';
          }).join('') +
        '</div>' +
        '<div class="card table-card"><div class="table-scroll"><table>' +
          '<thead><tr><th>Item &amp; Specification</th><th>Sub-Category</th><th>Unit</th><th>HSN / GST</th><th>Status</th>' + (canE ? '<th class="right">Actions</th>' : '') + '</tr></thead>' +
          '<tbody>' +
            items.map(function (m) {
              return '<tr>' +
                '<td><div class="cell-title">' + U.esc(m.name) + '</div><div class="cell-sub">' + U.esc(m.spec) + '</div></td>' +
                '<td>' + U.esc(m.subCategory) + '</td>' +
                '<td>' + U.esc(m.unit) + '</td>' +
                '<td class="num">' + U.esc(m.hsn || '—') + ' · ' + (m.gstRate || 18) + '%</td>' +
                '<td>' + U.pill(m.active ? 'Active' : 'Disabled') + '</td>' +
                (canE ? '<td class="right"><button class="btn btn-sm" data-action="edit-material" data-id="' + m.id + '">Edit</button> <button class="btn btn-sm" data-action="toggle-material" data-id="' + m.id + '">' + (m.active ? 'Disable' : 'Enable') + '</button></td>' : '') +
              '</tr>';
            }).join('') +
          '</tbody>' +
        '</table></div></div>' +
      '</div>';
  }

  /* Screen 10: Material Receipts */
  function renderReceipts(user) {
    var s = window.HW.state;
    var siteIds = U.allowedSiteIds(user);
    var canE = U.canEdit(user.role, 'receipts');
    var list = s.materialReceipts.filter(function (r) { return siteIds.indexOf(r.siteId) !== -1; }).slice().reverse();

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_stock')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_receipts')) + '</h1></div>' +
        '<div class="page-actions">' +
          (canE ? '<button class="btn btn-primary" data-action="open-add-receipt">' + U.icon('plus', 15) + ' ' + U.esc(U.t('receiveMaterial')) + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Receipt No.</th><th>Date</th><th>Site</th><th>Supplier</th><th>Materials</th><th>Challan</th><th>Stage</th><th>Status</th></tr></thead>' +
        '<tbody>' +
          list.map(function (r) {
            var matSummary = r.lines.map(function (ln) {
              var m = U.materialById(ln.materialId);
              return (m ? m.name + ' (' + m.spec + ')' : ln.materialId) + ': ' + ln.qty + ' ' + (m ? m.unit : '');
            }).join(', ');
            return '<tr class="clickable" data-action="view-receipt" data-id="' + r.id + '">' +
              '<td><span class="cell-link">' + U.esc(r.receiptNo) + '</span></td>' +
              '<td>' + U.formatDate(r.date) + '</td>' +
              '<td>' + U.esc(U.siteName(r.siteId)) + '</td>' +
              '<td>' + U.esc(U.supplierName(r.supplierId)) + '</td>' +
              '<td>' + U.esc(matSummary) + '</td>' +
              '<td>' + U.esc(r.challanNo) + ' · ' + U.esc(r.vehicleNo) + '</td>' +
              '<td>' + U.pill(r.stage) + '</td>' +
              '<td>' + U.pill(r.status) + '</td>' +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table></div></div>';
  }

  /* Screen 11: Stock Ledger */
  function renderStock(user) {
    var s = window.HW.state;
    var f = window.HW.filters.stock;
    var siteIds = U.allowedSiteIds(user);
    var sites = U.visibleSites(user, true);
    var canE = U.canEdit(user.role, 'stock');

    var balances = [];
    sites.forEach(function (st) {
      s.materials.forEach(function (m) {
        var bal = U.stockBalance(st.id, m.id);
        var hasMove = s.stockLedger.some(function (l) { return l.siteId === st.id && l.materialId === m.id; });
        if (hasMove || bal !== 0) {
          balances.push({ site: st, material: m, balance: bal, low: bal <= (m.minStock || 20) });
        }
      });
    });

    var filteredBal = balances.filter(function (b) {
      if (f.site !== 'all' && b.site.id !== f.site) return false;
      if (f.search && (b.material.name + ' ' + b.material.spec + ' ' + b.site.name).toLowerCase().indexOf(f.search.toLowerCase()) === -1) return false;
      return true;
    });

    var moves = s.stockLedger.filter(function (l) {
      if (siteIds.indexOf(l.siteId) === -1) return false;
      if (f.site !== 'all' && l.siteId !== f.site) return false;
      return true;
    }).slice().reverse();

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_stock')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_stock')) + '</h1></div>' +
        '<div class="page-actions">' +
          '<div class="segmented">' +
            '<button class="seg-btn ' + (f.tab === 'balance' ? 'active' : '') + '" data-filter-set="stock:tab:balance">Balances</button>' +
            '<button class="seg-btn ' + (f.tab === 'movements' ? 'active' : '') + '" data-filter-set="stock:tab:movements">Movements</button>' +
          '</div>' +
          (canE ? '<button class="btn btn-primary" data-action="open-record-usage">' + U.esc(U.t('recordUsage')) + '</button>' : '') +
          (user.role === 'Office' || user.role === 'Owner' ? '<button class="btn" data-action="open-stock-correction">Correction</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="kpi-grid-3">' +
        '<div class="kpi-card"><div class="kpi-label">Active Stock Lines</div><div class="kpi-value">' + balances.filter(function (b) { return b.balance > 0; }).length + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Low Stock Alerts</div><div class="kpi-value" style="color:var(--amber-text)">' + balances.filter(function (b) { return b.low; }).length + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Ledger Movements</div><div class="kpi-value">' + moves.length + '</div></div>' +
      '</div>' +
      '<div class="card filter-bar">' +
        '<div class="search-wrap"><input class="input" data-filter="stock:search" value="' + U.esc(f.search) + '" placeholder="Search material or site..." />' + U.icon('search', 15) + '</div>' +
        '<select class="select" data-filter="stock:site"><option value="all">All sites</option>' +
          sites.map(function (st) { return '<option value="' + st.id + '"' + (f.site === st.id ? ' selected' : '') + '>' + U.esc(st.name) + '</option>'; }).join('') +
        '</select>' +
      '</div>' +
      (f.tab === 'balance' ? (
        '<div class="card table-card"><div class="table-scroll"><table>' +
          '<thead><tr><th>Material &amp; Spec</th><th>Site</th><th>Availability</th><th class="right">On Hand</th><th class="right">Min Threshold</th></tr></thead>' +
          '<tbody>' +
            filteredBal.map(function (b) {
              return '<tr>' +
                '<td><div class="cell-title">' + U.esc(b.material.name) + '</div><div class="cell-sub">' + U.esc(b.material.spec) + '</div></td>' +
                '<td>' + U.esc(b.site.name) + '</td>' +
                '<td>' + (b.balance <= 0 ? '<span class="pill pill-red">Out of stock</span>' : (b.low ? '<span class="pill pill-amber">Low stock</span>' : '<span class="pill pill-green">In stock</span>')) + '</td>' +
                '<td class="right num"><strong>' + b.balance + ' ' + U.esc(b.material.unit) + '</strong></td>' +
                '<td class="right num">' + b.material.minStock + ' ' + U.esc(b.material.unit) + '</td>' +
              '</tr>';
            }).join('') +
          '</tbody>' +
        '</table></div></div>'
      ) : (
        '<div class="card table-card"><div class="table-scroll"><table>' +
          '<thead><tr><th>Date</th><th>Type</th><th>Site</th><th>Item</th><th class="right">In / Out</th><th>Reference</th><th>User</th></tr></thead>' +
          '<tbody>' +
            moves.map(function (l) {
              var m = U.materialById(l.materialId);
              return '<tr>' +
                '<td>' + U.formatDate(l.date) + '</td>' +
                '<td>' + U.esc(l.type) + '</td>' +
                '<td>' + U.esc(U.siteName(l.siteId)) + '</td>' +
                '<td>' + U.esc(m ? m.name + ' (' + m.spec + ')' : l.materialId) + '</td>' +
                '<td class="right num" style="font-weight:700;color:' + (l.qtyDelta >= 0 ? 'var(--green-text)' : 'var(--red-text)') + '">' + (l.qtyDelta >= 0 ? '+' : '') + l.qtyDelta + ' ' + U.esc(m ? m.unit : '') + '</td>' +
                '<td>' + U.esc(l.ref) + '</td>' +
                '<td>' + U.esc(l.user) + '</td>' +
              '</tr>';
            }).join('') +
          '</tbody>' +
        '</table></div></div>'
      ));
  }

  /* Screen 12: Paver Production */
  function renderPaver(user) {
    var s = window.HW.state;
    var canE = U.canEdit(user.role, 'paver');
    var canA = U.canApprove(user.role, 'paver');
    var stats = U.paverStats();
    var todayOut = s.paverProduction.filter(function (p) { return p.date === s.today; }).reduce(function (a, b) { return a + Number(b.qtyMade); }, 0);
    var totCuring = stats.reduce(function (a, b) { return a + b.curing; }, 0);
    var totReady = stats.reduce(function (a, b) { return a + b.ready; }, 0);
    var totRej = stats.reduce(function (a, b) { return a + b.rejected; }, 0);

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_stock')) + ' · IS 15658 Plant</div><h1 class="page-title">' + U.esc(U.t('scr_paver')) + '</h1></div>' +
        '<div class="page-actions">' +
          (canE ? '<button class="btn" data-action="open-paver-dispatch">' + U.esc(U.t('dispatchToSite')) + '</button>' +
            '<button class="btn btn-primary" data-action="open-add-paver">' + U.icon('plus', 15) + ' ' + U.esc(U.t('enterProduction')) + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="kpi-grid">' +
        '<div class="kpi-card"><div class="kpi-label">Today\'s Output</div><div class="kpi-value">' + todayOut + '</div><div class="kpi-sub">Blocks produced</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">In Curing Yard</div><div class="kpi-value" style="color:var(--amber-text)">' + totCuring + '</div><div class="kpi-sub">Hydration cycle</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Ready Stock</div><div class="kpi-value" style="color:var(--green-text)">' + totReady + '</div><div class="kpi-sub">Available for site dispatch</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Rejected</div><div class="kpi-value" style="color:var(--red-text)">' + totRej + '</div><div class="kpi-sub">Breakage / QC reject</div></div>' +
      '</div>' +
      '<div class="card section-card">' +
        '<div class="section-card-head"><h3 class="section-card-title">Model-wise Stock Balances (PB-01 to PB-08)</h3><span class="section-card-sub">Paver Unit Raw Stock — Cement: ' + U.stockBalance('SP', 'M1') + ' bags · M-Sand: ' + U.stockBalance('SP', 'M11') + ' cft · 12mm Agg: ' + U.stockBalance('SP', 'M9') + ' cft</span></div>' +
        '<div class="table-scroll"><table>' +
          '<thead><tr><th>Model &amp; Grade</th><th class="right">Curing</th><th class="right">Ready Stock</th><th class="right">Dispatched</th><th class="right">Rejected</th></tr></thead>' +
          '<tbody>' +
            stats.map(function (st) {
              return '<tr>' +
                '<td><div class="cell-title">' + U.esc(st.model.name) + '</div><div class="cell-sub">Grade ' + U.esc(st.model.grade) + ' · ' + U.esc(st.model.color) + '</div></td>' +
                '<td class="right num">' + st.curing + '</td>' +
                '<td class="right num"><strong>' + st.ready + '</strong></td>' +
                '<td class="right num">' + st.dispatched + '</td>' +
                '<td class="right num">' + st.rejected + '</td>' +
              '</tr>';
            }).join('') +
          '</tbody>' +
        '</table></div>' +
      '</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Date</th><th>Model</th><th class="right">Made / Rej</th><th>Raw Materials Used</th><th>Stage</th><th>Approval</th><th class="right">Actions</th></tr></thead>' +
        '<tbody>' +
          s.paverProduction.slice().reverse().map(function (p) {
            var m = s.paverModels.find(function (x) { return x.id === p.modelId; });
            return '<tr>' +
              '<td>' + U.formatDate(p.date) + '</td>' +
              '<td><strong>' + U.esc(m ? m.name : p.modelId) + '</strong></td>' +
              '<td class="right num"><strong>' + p.qtyMade + '</strong> / ' + p.qtyRejected + '</td>' +
              '<td class="cell-sub">' + p.cementBags + ' bags cement · ' + p.msandCft + ' cft M-sand · ' + p.aggCft + ' cft agg</td>' +
              '<td>' + U.pill(p.stage) + '</td>' +
              '<td>' + U.pill(p.status) + '</td>' +
              '<td class="right">' +
                (canE && p.status === 'Approved' && p.stage === 'Curing' ? '<button class="btn btn-sm" data-action="mark-cured" data-id="' + p.id + '">' + U.esc(U.t('markCured')) + '</button> ' : '') +
                (canA && p.status === 'Pending' ? '<button class="btn btn-sm btn-success" data-action="approve-paver" data-id="' + p.id + '">Approve</button>' : '') +
              '</td>' +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table></div></div>';
  }

  /* Screen 13: Purchase Bills */
  function renderBills(user) {
    var s = window.HW.state;
    var canE = U.canEdit(user.role, 'bills');
    var unbilled = s.materialReceipts.filter(function (r) { return r.status === 'Approved' && r.stage === 'Received'; });

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_accounts')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_bills')) + '</h1></div>' +
        '<div class="page-actions">' +
          (canE ? '<button class="btn btn-primary" data-action="open-add-bill">' + U.icon('plus', 15) + ' ' + U.esc(U.t('addBill')) + '</button>' : '') +
        '</div>' +
      '</div>' +
      (unbilled.length > 0 ? '<div class="alert-banner">' + unbilled.length + ' approved receipt(s) waiting to be billed (' + unbilled.map(function (r) { return r.receiptNo; }).join(', ') + ').</div>' : '') +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Bill Number</th><th>Date</th><th>Supplier</th><th>Site</th><th>Receipt</th><th class="right">Total</th><th class="right">Paid</th><th class="right">Balance</th><th>Stage</th></tr></thead>' +
        '<tbody>' +
          s.purchaseBills.slice().reverse().map(function (b) {
            var paid = U.billPaidAmount(b.id);
            var bal = Number(b.total) - paid;
            var stage = bal <= 0 ? 'Paid' : 'Billed';
            var mismatch = Number(b.qtyBilled) !== Number(b.qtyOrdered);
            return '<tr class="clickable" data-action="view-bill" data-id="' + b.id + '">' +
              '<td><span class="cell-link">' + U.esc(b.billNo) + '</span>' + (mismatch ? ' <span class="pill pill-amber">Qty Mismatch</span>' : '') + '</td>' +
              '<td>' + U.formatDate(b.date) + '</td>' +
              '<td>' + U.esc(U.supplierName(b.supplierId)) + '</td>' +
              '<td>' + U.esc(U.siteName(b.siteId)) + '</td>' +
              '<td>' + U.esc(b.receiptNo) + '</td>' +
              '<td class="right num"><strong>' + U.formatINR(b.total) + '</strong></td>' +
              '<td class="right num">' + U.formatINR(paid) + '</td>' +
              '<td class="right num">' + U.formatINR(bal) + '</td>' +
              '<td>' + U.pill(stage) + '</td>' +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table></div></div>';
  }

  /* Screen 14: Suppliers & Payments */
  function renderSuppliers(user) {
    var s = window.HW.state;
    var hideAmounts = user.role === 'Office'; // Spec Page 4: Office Staff see no amounts on Suppliers
    var canE = U.canEdit(user.role, 'suppliers');

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_accounts')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_suppliers')) + '</h1></div>' +
        '<div class="page-actions">' +
          (canE ? '<button class="btn" data-action="open-add-supplier">' + U.icon('plus', 15) + ' Add Supplier</button>' : '') +
          (canE && !hideAmounts ? '<button class="btn btn-primary" data-action="open-record-payment">' + U.esc(U.t('recordPayment')) + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Supplier</th><th>Contact</th><th>GSTIN</th>' + (hideAmounts ? '' : '<th class="right">Billed</th><th class="right">Paid</th><th class="right">Balance</th>') + '</tr></thead>' +
        '<tbody>' +
          s.suppliers.map(function (sup) {
            var st = U.supplierStats(sup.id);
            return '<tr class="clickable" data-action="view-supplier" data-id="' + sup.id + '">' +
              '<td><span class="cell-link">' + U.esc(sup.name) + '</span></td>' +
              '<td>' + U.esc(sup.contact) + '</td>' +
              '<td class="num">' + U.esc(sup.gstin) + '</td>' +
              (hideAmounts ? '' :
                '<td class="right num">' + U.formatINR(st.opening + st.billed) + '</td>' +
                '<td class="right num">' + U.formatINR(st.paid) + '</td>' +
                '<td class="right num"><strong>' + U.formatINR(st.balance) + '</strong></td>') +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table></div></div>';
  }

  /* Screen 15: Site Cash */
  function renderSiteCash(user) {
    var s = window.HW.state;
    var isEng = user.role === 'Engineer';
    var engineers = s.users.filter(function (u) {
      return u.role === 'Engineer' && (!isEng || u.id === user.id);
    });
    var canE = U.canEdit(user.role, 'site_cash');
    var topups = s.cashTopups.filter(function (c) { return !isEng || c.engineerId === user.id; }).slice().reverse();

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_accounts')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_site_cash')) + '</h1></div>' +
        '<div class="page-actions">' +
          (isEng ? '<button class="btn btn-primary" data-action="open-add-request" data-reqtype="Cash">Request Top-up</button>' : '') +
          (canE ? '<button class="btn" data-action="open-reconcile-cash">' + U.esc(U.t('reconcile')) + '</button>' +
            '<button class="btn btn-primary" data-action="open-topup-cash">' + U.icon('plus', 15) + ' ' + U.esc(U.t('topUpCash')) + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="grid-2">' +
        engineers.map(function (eng) {
          var cs = U.engineerCashStats(eng.id);
          return '<div class="card section-card">' +
            '<div class="section-card-head"><div><h3 class="section-card-title">' + U.esc(eng.name) + '</h3><div class="section-card-sub">' + eng.sites.map(U.siteName).join(', ') + '</div></div><div class="kpi-value" style="font-size:20px">' + U.formatINR(cs.inHand) + '</div></div>' +
            '<div class="metric-recess" style="grid-template-columns:repeat(3,1fr)">' +
              '<div><div class="cell-sub">Cash Given</div><strong class="num">' + U.formatINR(cs.given) + '</strong></div>' +
              '<div><div class="cell-sub">Approved Spent</div><strong class="num">' + U.formatINR(cs.spent) + '</strong></div>' +
              '<div><div class="cell-sub">Advances Paid</div><strong class="num">' + U.formatINR(cs.advances) + '</strong></div>' +
            '</div>' +
          '</div>';
        }).join('') +
      '</div>' +
      '<div class="card table-card"><div class="table-scroll"><table>' +
        '<thead><tr><th>Date</th><th>Engineer</th><th>Site</th><th>Reference</th><th class="right">Top-up Amount</th></tr></thead>' +
        '<tbody>' +
          topups.map(function (c) {
            return '<tr><td>' + U.formatDate(c.date) + '</td><td><strong>' + U.esc(U.userName(c.engineerId)) + '</strong></td><td>' + U.esc(U.siteName(c.siteId)) + '</td><td>' + U.esc(c.reference) + '</td><td class="right num"><strong>' + U.formatINR(c.amount) + '</strong></td></tr>';
          }).join('') +
        '</tbody>' +
      '</table></div></div>';
  }

  /* Screen 16: Wages & Salaries */
  function renderWages(user) {
    var s = window.HW.state;
    var f = window.HW.filters.wages;
    var canE = U.canEdit(user.role, 'wages');
    var isMgr = user.role === 'Manager'; // Spec Page 4: Manager sees only their own salary
    var staffList = isMgr ? s.staffSalaries.filter(function (x) { return x.userId === user.id; }) : s.staffSalaries;

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_accounts')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_wages')) + '</h1></div>' +
        '<div class="page-actions">' +
          '<div class="segmented">' +
            '<button class="seg-btn ' + (f.tab === 'labour' ? 'active' : '') + '" data-filter-set="wages:tab:labour">Labour Wages</button>' +
            '<button class="seg-btn ' + (f.tab === 'staff' ? 'active' : '') + '" data-filter-set="wages:tab:staff">Staff Salaries</button>' +
          '</div>' +
          (canE && f.tab === 'labour' ? '<button class="btn btn-primary" data-action="open-add-wage-run">' + U.icon('plus', 15) + ' Generate Wage Run</button>' : '') +
        '</div>' +
      '</div>' +
      (f.tab === 'labour' ? (
        '<div class="card table-card"><div class="table-scroll"><table>' +
          '<thead><tr><th>Period &amp; Site</th><th>Worker</th><th class="right">Days / OT</th><th class="right">Rate</th><th class="right">Gross</th><th class="right">Advances</th><th class="right">Net Payable</th><th>Status</th>' + (canE ? '<th class="right">Action</th>' : '') + '</tr></thead>' +
          '<tbody>' +
            s.wageRuns.map(function (w) {
              var wk = U.workerById(w.workerId);
              return '<tr>' +
                '<td><div class="cell-title">' + U.esc(U.siteName(w.siteId)) + '</div><div class="cell-sub">' + U.esc(w.period) + '</div></td>' +
                '<td><strong>' + U.esc(wk ? wk.name : w.workerId) + '</strong></td>' +
                '<td class="right num">' + w.days + 'd · ' + w.overtime + 'h OT</td>' +
                '<td class="right num">' + U.formatINR(w.rate) + '</td>' +
                '<td class="right num">' + U.formatINR(w.gross) + '</td>' +
                '<td class="right num">' + U.formatINR(w.advances) + '</td>' +
                '<td class="right num"><strong>' + U.formatINR(w.net) + '</strong></td>' +
                '<td>' + U.pill(w.status) + '</td>' +
                (canE ? '<td class="right">' + (w.status === 'Pending' ? '<button class="btn btn-sm btn-primary" data-action="mark-wage-paid" data-id="' + w.id + '">Mark paid</button>' : U.formatDate(w.paidDate)) + '</td>' : '') +
              '</tr>';
            }).join('') +
          '</tbody>' +
        '</table></div></div>'
      ) : (
        '<div class="card table-card"><div class="table-scroll"><table>' +
          '<thead><tr><th>Name</th><th>Role</th><th>Month</th><th class="right">Monthly Salary</th><th>Paid Date</th><th>Status</th></tr></thead>' +
          '<tbody>' +
            staffList.map(function (st) {
              return '<tr><td><strong>' + U.esc(st.name) + '</strong></td><td>' + U.esc(st.role) + '</td><td>' + U.formatMonth(st.month) + '</td><td class="right num"><strong>' + U.formatINR(st.salary) + '</strong></td><td>' + U.formatDate(st.paidDate) + '</td><td>' + U.pill(st.status) + '</td></tr>';
            }).join('') +
          '</tbody>' +
        '</table></div></div>'
      ));
  }

  /* Screen 17: Vehicle & Interest Costs */
  function renderVehicleInterest(user) {
    var s = window.HW.state;
    var f = window.HW.filters.vehicle_interest;
    var hideInterest = user.role === 'Manager'; // Spec Page 4: Manager sees no interest
    if (hideInterest && f.tab === 'interest') f.tab = 'vehicle';
    var canE = U.canEdit(user.role, 'vehicle_interest');

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_accounts')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_vehicle_interest')) + '</h1></div>' +
        '<div class="page-actions">' +
          '<div class="segmented">' +
            '<button class="seg-btn ' + (f.tab === 'vehicle' ? 'active' : '') + '" data-filter-set="vehicle_interest:tab:vehicle">Vehicle Costs</button>' +
            (!hideInterest ? '<button class="seg-btn ' + (f.tab === 'interest' ? 'active' : '') + '" data-filter-set="vehicle_interest:tab:interest">Interest on Capital</button>' : '') +
          '</div>' +
          (canE && f.tab === 'vehicle' ? '<button class="btn btn-primary" data-action="open-add-vehicle-cost">' + U.icon('plus', 15) + ' Add Vehicle Cost</button>' : '') +
          (canE && f.tab === 'interest' ? '<button class="btn btn-primary" data-action="open-add-interest">' + U.icon('plus', 15) + ' Add Interest Entry</button>' : '') +
        '</div>' +
      '</div>' +
      (f.tab === 'vehicle' ? (
        '<div class="card table-card"><div class="table-scroll"><table>' +
          '<thead><tr><th>Date</th><th>Vehicle</th><th>Site</th><th>Type</th><th>Bill Ref</th><th class="right">Amount</th></tr></thead>' +
          '<tbody>' +
            s.vehicleCosts.slice().reverse().map(function (vc) {
              var v = U.vehicleById(vc.vehicleId);
              return '<tr><td>' + U.formatDate(vc.date) + '</td><td><strong>' + U.esc(v ? v.number : vc.vehicleId) + '</strong> · ' + U.esc(v ? v.type : '') + '</td><td>' + U.esc(U.siteName(vc.siteId)) + '</td><td>' + U.esc(vc.type) + '</td><td>' + U.esc(vc.billNo) + '</td><td class="right num"><strong>' + U.formatINR(vc.amount) + '</strong></td></tr>';
            }).join('') +
          '</tbody>' +
        '</table></div></div>'
      ) : (
        '<div class="card table-card"><div class="table-scroll"><table>' +
          '<thead><tr><th>Lender</th><th class="right">Principal</th><th class="right">Rate %</th><th>Month</th><th class="right">Interest Amount</th><th>Status</th></tr></thead>' +
          '<tbody>' +
            s.interestCosts.map(function (ic) {
              return '<tr><td><strong>' + U.esc(ic.lender) + '</strong></td><td class="right num">' + U.formatINR(ic.principal) + '</td><td class="right num">' + ic.rate + '%</td><td>' + U.formatMonth(ic.month) + '</td><td class="right num"><strong>' + U.formatINR(ic.interestAmount) + '</strong></td><td>' + U.pill(ic.status) + '</td></tr>';
            }).join('') +
          '</tbody>' +
        '</table></div></div>'
      ));
  }

  /* Screen 18: Month Close & Tally */
  function renderMonthClose(user) {
    var s = window.HW.state;
    var ym = window.HW.filters.month_close.month;
    var isLocked = s.lockedMonths.indexOf(ym) !== -1;
    var canE = U.canEdit(user.role, 'month_close');

    var pendExp = s.expenses.filter(function (e) { return e.date.slice(0, 7) === ym && e.status === 'Pending'; }).length;
    var pendRec = s.materialReceipts.filter(function (r) { return r.date.slice(0, 7) === ym && r.status === 'Pending'; }).length;
    var pendPav = s.paverProduction.filter(function (p) { return p.date.slice(0, 7) === ym && p.status === 'Pending'; }).length;
    var pendAll = pendExp + pendRec + pendPav;
    var unbilled = s.materialReceipts.filter(function (r) { return r.date.slice(0, 7) === ym && r.status === 'Approved' && r.stage === 'Received'; }).length;
    var missingBills = s.expenses.filter(function (e) { return e.date.slice(0, 7) === ym && !e.billPhoto; }).length;
    var monthBills = s.purchaseBills.filter(function (b) { return b.date.slice(0, 7) === ym; });
    var monthPays = s.supplierPayments.filter(function (p) { return p.date.slice(0, 7) === ym; });

    return '' +
      '<div class="card page-header-card">' +
        '<div><div class="page-section-kicker">' + U.esc(U.t('sec_accounts')) + '</div><h1 class="page-title">' + U.esc(U.t('scr_month_close')) + '</h1></div>' +
        '<div class="page-actions">' +
          '<button class="btn" data-action="export-tally-csv">' + U.icon('download', 14) + ' ' + U.esc(U.t('exportCsv')) + '</button>' +
          '<button class="btn" data-action="export-tally-xml">' + U.icon('download', 14) + ' ' + U.esc(U.t('exportTallyXml')) + '</button>' +
          (canE && !isLocked ? '<button class="btn btn-primary" data-action="lock-month">Lock ' + U.esc(U.formatMonth(ym)) + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="card filter-bar">' +
        '<label class="form-label" style="margin:0">Accounting Month:</label>' +
        '<input type="month" class="input" data-filter="month_close:month" value="' + U.esc(ym) + '" />' +
        (isLocked ? '<span class="pill pill-green">Month Locked</span>' : '<span class="pill pill-amber">Open for Entries</span>') +
      '</div>' +
      '<div class="kpi-grid-3">' +
        '<div class="kpi-card"><div class="kpi-label">Pending Approvals</div><div class="kpi-value" style="color:' + (pendAll > 0 ? 'var(--red-text)' : 'var(--green-text)') + '">' + pendAll + '</div><div class="kpi-sub">' + (pendAll > 0 ? 'Blocks month lock' : 'Clear to lock') + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Unbilled Receipts</div><div class="kpi-value">' + unbilled + '</div><div class="kpi-sub">Approved GRNs without bills</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Missing Bill Photos</div><div class="kpi-value">' + missingBills + '</div><div class="kpi-sub">Expenses missing voucher copy</div></div>' +
      '</div>' +
      '<div class="card section-card">' +
        '<div class="section-card-head"><h3 class="section-card-title">Ready for TallyPrime Export (' + U.formatMonth(ym) + ')</h3><span class="section-card-sub">' + monthBills.length + ' Purchase Vouchers · ' + monthPays.length + ' Payment Vouchers</span></div>' +
        '<div class="table-scroll"><table>' +
          '<thead><tr><th>Voucher Type</th><th>Number</th><th>Date</th><th>Party / Supplier</th><th class="right">Amount</th><th>Tally Status</th></tr></thead>' +
          '<tbody>' +
            monthBills.map(function (b) {
              return '<tr><td>Purchase</td><td><strong>' + U.esc(b.billNo) + '</strong></td><td>' + U.formatDate(b.date) + '</td><td>' + U.esc(U.supplierName(b.supplierId)) + '</td><td class="right num"><strong>' + U.formatINR(b.total) + '</strong></td><td>' + (b.exportedToTally ? '<span class="pill pill-green">Exported</span>' : '<span class="pill pill-grey">Pending Export</span>') + '</td></tr>';
            }).join('') +
            monthPays.map(function (p) {
              return '<tr><td>Payment</td><td><strong>' + U.esc(p.reference) + '</strong></td><td>' + U.formatDate(p.date) + '</td><td>' + U.esc(U.supplierName(p.supplierId)) + '</td><td class="right num"><strong>' + U.formatINR(p.amount) + '</strong></td><td>' + (p.exportedToTally ? '<span class="pill pill-green">Exported</span>' : '<span class="pill pill-grey">Pending Export</span>') + '</td></tr>';
            }).join('') +
          '</tbody>' +
        '</table></div>' +
      '</div>';
  }

  window.HW_SCREENS_STOCK_ACCOUNTS = {
    catalogue: renderCatalogue,
    receipts: renderReceipts,
    stock: renderStock,
    paver: renderPaver,
    bills: renderBills,
    suppliers: renderSuppliers,
    site_cash: renderSiteCash,
    wages: renderWages,
    vehicle_interest: renderVehicleInterest,
    month_close: renderMonthClose
  };
})();
