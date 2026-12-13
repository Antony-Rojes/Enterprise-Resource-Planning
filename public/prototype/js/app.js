/* Headway ERP — Main Router, Shell, Drawers, Modals & Event Engine */
(function () {
  var U = window.HW_UTILS;

  window.HW = {
    lang: 'en',
    currentUser: null,
    sidebarCollapsed: false,
    mobileSidebarOpen: false,
    profileMenuOpen: false,
    state: window.HW_DATA.createInitialState(),
    filters: {
      expenses: { search: '', site: 'all', status: 'all', from: '', to: '' },
      attendance: { tab: 'attendance', siteId: 'S1', date: '2026-12-12' },
      catalogue: { catId: 'all' },
      stock: { tab: 'balance', site: 'all', search: '' },
      wages: { tab: 'labour' },
      vehicle_interest: { tab: 'vehicle' },
      month_close: { month: '2026-12' },
      approvals: { tab: 'expenses' },
      transfers: { tab: 'All' },
      reports: { site: 'all', category: 'all', from: '', to: '', drillSite: '' },
      documents: { tab: 'all' },
      history: { search: '' }
    }
  };

  var ALL_SCREENS = Object.assign({}, window.HW_SCREENS_CORE, window.HW_SCREENS_STOCK_ACCOUNTS, window.HW_SCREENS_MGMT_ADMIN);

  function routeName() {
    var h = (window.location.hash || '#/login').replace(/^#\/?/, '').split('?')[0];
    return h || 'login';
  }

  function go(route) {
    window.location.hash = '#/' + route;
  }

  function closeDrawer() {
    document.getElementById('drawer-root').innerHTML = '';
  }

  function openDrawer(title, bodyHtml, actionsHtml, footerHtml) {
    var root = document.getElementById('drawer-root');
    root.innerHTML = '' +
      '<div class="drawer-backdrop" id="drawer-backdrop">' +
        '<div class="drawer-panel">' +
          '<div class="drawer-header"><h2 class="drawer-title">' + U.esc(title) + '</h2><button class="btn btn-icon" data-action="close-drawer">' + U.icon('x', 16) + '</button></div>' +
          (actionsHtml ? '<div class="drawer-actions-bar">' + actionsHtml + '</div>' : '') +
          '<div class="drawer-body">' + bodyHtml + '</div>' +
          (footerHtml ? '<div class="drawer-footer">' + footerHtml + '</div>' : '') +
        '</div>' +
      '</div>';
  }

  function closeModal() {
    document.getElementById('modal-root').innerHTML = '';
  }

  function openConfirm(title, text, requireReason, onConfirm) {
    var root = document.getElementById('modal-root');
    root.innerHTML = '' +
      '<div class="modal-backdrop">' +
        '<div class="modal-card">' +
          '<h3 class="modal-title">' + U.esc(title) + '</h3>' +
          '<p class="modal-text">' + U.esc(text) + '</p>' +
          (requireReason ? '<div class="form-group"><label class="form-label">Reason (required)</label><textarea id="modal-reason" class="textarea" placeholder="Enter reason..."></textarea><div id="modal-err" class="form-error" style="display:none">Reason is required.</div></div>' : '') +
          '<div class="modal-actions">' +
            '<button class="btn" id="modal-cancel">' + U.esc(U.t('cancel')) + '</button>' +
            '<button class="btn btn-primary" id="modal-ok">' + U.esc(U.t('confirm')) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.getElementById('modal-cancel').onclick = closeModal;
    document.getElementById('modal-ok').onclick = function () {
      var reasonVal = '';
      if (requireReason) {
        reasonVal = (document.getElementById('modal-reason').value || '').trim();
        if (!reasonVal) {
          document.getElementById('modal-err').style.display = 'block';
          return;
        }
      }
      closeModal();
      onConfirm(reasonVal);
    };
  }

  function render() {
    var r = routeName();
    var app = document.getElementById('app');

    if (!window.HW.currentUser) {
      if (r === 'forgot') {
        app.innerHTML = ALL_SCREENS.forgot();
      } else {
        app.innerHTML = ALL_SCREENS.login();
      }
      bindAuthForms();
      return;
    }

    if (r === 'login' || r === 'forgot') {
      r = 'dashboard';
      window.location.hash = '#/dashboard';
    }

    var user = window.HW.currentUser;
    var meta = U.SCREEN_META[r];

    // Visible sections & screens for role
    var visibleSections = U.SECTIONS.filter(function (sec) {
      return sec.screens.some(function (sid) { return U.canAccess(user.role, sid); });
    });

    var currentSectionId = meta ? meta.section : 'home';
    var currentSectionObj = visibleSections.find(function (x) { return x.id === currentSectionId; }) || visibleSections[0];
    var leftScreens = currentSectionObj ? currentSectionObj.screens.filter(function (sid) { return U.canAccess(user.role, sid); }) : [];

    var bodyHtml = '';
    if (!meta || !U.canAccess(user.role, r)) {
      bodyHtml = '' +
        '<div class="card section-card empty-state" style="margin-top:20px">' +
          '<div class="empty-state-title">' + U.esc(U.t('noAccessTitle')) + '</div>' +
          '<p>' + U.esc(U.t('noAccessDesc')) + '</p>' +
          '<button class="btn btn-primary" data-nav="dashboard" style="margin-top:10px">' + U.esc(U.t('backToDashboard')) + '</button>' +
        '</div>';
    } else {
      bodyHtml = ALL_SCREENS[r](user);
    }

    app.innerHTML = '' +
      '<header class="topbar">' +
        '<div class="topbar-left">' +
          '<button class="mobile-menu-btn" data-action="toggle-mobile-sidebar" aria-label="Menu">' + U.icon('menu', 18) + '</button>' +
          '<div class="brand-lockup" data-nav="dashboard">' +
            '<span class="brand-word">headway</span>' +
            '<span class="brand-badge">ERP</span>' +
          '</div>' +
        '</div>' +
        '<nav class="topbar-nav">' +
          visibleSections.map(function (sec) {
            var firstScr = sec.screens.find(function (sid) { return U.canAccess(user.role, sid); });
            var active = currentSectionObj && sec.id === currentSectionObj.id;
            return '<button class="topbar-tab ' + (active ? 'active' : '') + '" data-nav="' + firstScr + '">' + U.esc(U.t(sec.labelKey)) + '</button>';
          }).join('') +
        '</nav>' +
        '<div class="topbar-right">' +
          '<button class="profile-pill" data-action="toggle-profile-menu">' +
            '<span class="user-icon">' + U.icon('user', 15) + '</span>' +
            '<span>' + U.esc(user.name) + '</span>' +
            U.icon('chevronDown', 14) +
          '</button>' +
          (window.HW.profileMenuOpen ? (
            '<div class="profile-menu">' +
              '<div class="profile-menu-head">' +
                '<div class="profile-menu-name">' + U.esc(user.name) + '</div>' +
                '<div class="profile-menu-email">' + U.esc(user.email) + '</div>' +
                '<div class="profile-menu-role">' + U.esc(user.role) + '</div>' +
              '</div>' +
              '<div class="lang-row">' +
                '<span class="lang-label">' + U.esc(U.t('language')) + '</span>' +
                '<div class="lang-switch">' +
                  '<button class="lang-btn ' + (window.HW.lang === 'en' ? 'active' : '') + '" data-action="set-lang" data-lang="en">English</button>' +
                  '<button class="lang-btn ' + (window.HW.lang === 'ta' ? 'active' : '') + '" data-action="set-lang" data-lang="ta">தமிழ்</button>' +
                '</div>' +
              '</div>' +
              '<button class="signout-btn" data-action="signout">' + U.esc(U.t('signOut')) + '</button>' +
            '</div>'
          ) : '') +
        '</div>' +
      '</header>' +
      '<div class="shell">' +
        '<aside class="sidebar ' + (window.HW.sidebarCollapsed ? 'collapsed' : '') + ' ' + (window.HW.mobileSidebarOpen ? 'mobile-open' : '') + '">' +
          '<div>' +
            '<div class="sidebar-section-label">' + U.esc(currentSectionObj ? U.t(currentSectionObj.labelKey) : '') + '</div>' +
            '<nav class="sidebar-nav">' +
              leftScreens.map(function (sid) {
                var sm = U.SCREEN_META[sid];
                return '<button class="side-item ' + (r === sid ? 'active' : '') + '" data-nav="' + sid + '" title="' + U.esc(U.t(sm.labelKey)) + '">' +
                  U.icon(sm.icon, 16) +
                  '<span class="nav-label">' + U.esc(U.t(sm.labelKey)) + '</span>' +
                '</button>';
              }).join('') +
            '</nav>' +
          '</div>' +
          '<button class="collapse-btn" data-action="toggle-sidebar">' +
            U.icon('collapse', 15) +
            '<span class="collapse-label">' + U.esc(window.HW.sidebarCollapsed ? U.t('expand') : U.t('collapse')) + '</span>' +
          '</button>' +
        '</aside>' +
        '<main class="main-content"><div class="container">' + bodyHtml + '</div></main>' +
      '</div>';

    bindInlineForms();
  }

  function bindAuthForms() {
    var lf = document.getElementById('login-form');
    if (lf) {
      var pwBtn = document.getElementById('toggle-pw-btn');
      var pwInput = document.getElementById('login-password');
      if (pwBtn && pwInput) {
        pwBtn.onclick = function () {
          var isPw = pwInput.type === 'password';
          pwInput.type = isPw ? 'text' : 'password';
          pwBtn.textContent = isPw ? 'Hide' : 'Show';
        };
      }
      lf.onsubmit = function (ev) {
        ev.preventDefault();
        var email = (document.getElementById('login-email').value || '').trim().toLowerCase();
        var pw = document.getElementById('login-password').value || '';
        var err = document.getElementById('login-error');
        var found = window.HW.state.users.find(function (u) { return u.email.toLowerCase() === email; });
        if (!found || found.password !== pw) {
          err.textContent = 'Invalid email or password.';
          err.style.display = 'block';
          return;
        }
        if (found.status !== 'Active') {
          err.textContent = 'This user account is disabled. Contact the Owner.';
          err.style.display = 'block';
          return;
        }
        window.HW.currentUser = found;
        window.HW.profileMenuOpen = false;
        U.toast('Signed in as ' + found.name + ' (' + found.role + ')');
        go('dashboard');
      };
    }

    var ff = document.getElementById('forgot-form');
    if (ff) {
      ff.onsubmit = function (ev) {
        ev.preventDefault();
        var step2 = document.getElementById('fp-step2');
        var err = document.getElementById('fp-error');
        var email = (document.getElementById('fp-email').value || '').trim().toLowerCase();
        var user = window.HW.state.users.find(function (u) { return u.email.toLowerCase() === email; });
        if (!user) {
          err.textContent = 'No account found with that email.';
          err.style.display = 'block';
          return;
        }
        if (step2.style.display === 'none') {
          err.style.display = 'none';
          step2.style.display = 'block';
          document.getElementById('fp-submit').textContent = U.t('resetPassword');
          U.toast('Reset code sent (demo code: 123456)');
          return;
        }
        var code = (document.getElementById('fp-code').value || '').trim();
        var npw = document.getElementById('fp-newpw').value || '';
        var cpw = document.getElementById('fp-confirmpw').value || '';
        if (code !== '123456') {
          err.textContent = 'Invalid reset code. Use 123456.';
          err.style.display = 'block';
          return;
        }
        if (npw.length < 6 || npw !== cpw) {
          err.textContent = 'Passwords must match and be at least 6 characters.';
          err.style.display = 'block';
          return;
        }
        user.password = npw;
        U.toast('Password updated. Please sign in.');
        go('login');
      };
    }
  }

  function bindInlineForms() {
    var attForm = document.getElementById('attendance-save-form');
    if (attForm) {
      attForm.onsubmit = function (ev) {
        ev.preventDefault();
        var f = window.HW.filters.attendance;
        if (U.isMonthLocked(f.date)) return U.toast('Month is locked. Cannot modify attendance.', true);
        var workers = window.HW.state.workers.filter(function (w) { return w.siteId === f.siteId && w.active; });
        workers.forEach(function (w) {
          var st = attForm.querySelector('[name="att_status_' + w.id + '"]').value;
          var ot = Number(attForm.querySelector('[name="att_ot_' + w.id + '"]').value || 0);
          var ex = window.HW.state.attendance.find(function (a) { return a.siteId === f.siteId && a.date === f.date && a.workerId === w.id; });
          if (ex) { ex.status = st; ex.overtime = ot; }
          else window.HW.state.attendance.push({ id: 'AT-' + (window.HW.state.attendance.length + 10), date: f.date, siteId: f.siteId, workerId: w.id, status: st, overtime: ot });
        });
        U.toast('Attendance saved for ' + U.siteName(f.siteId));
        render();
      };
    }

    var compForm = document.getElementById('company-setup-form');
    if (compForm) {
      compForm.onsubmit = function (ev) {
        ev.preventDefault();
        var fd = new FormData(compForm);
        var c = window.HW.state.company;
        c.name = fd.get('name');
        c.domain = fd.get('domain');
        c.defaultLanguage = fd.get('defaultLanguage');
        c.otMultiplier = Number(fd.get('otMultiplier') || 2);
        c.autoApproveLimit = Number(fd.get('autoApproveLimit') || 500);
        c.managerApprovalLimit = Number(fd.get('managerApprovalLimit') || 25000);
        U.toast('Company setup saved.');
        render();
      };
    }
  }

  /* Drawer & Action Handlers */
  function openExpenseForm(existing) {
    var user = window.HW.currentUser;
    var s = window.HW.state;
    var sites = U.visibleSites(user, false);
    var siteOpts = sites.map(function (st) { return '<option value="' + st.id + '"' + (existing && existing.siteId === st.id ? ' selected' : '') + '>' + U.esc(st.name) + '</option>'; }).join('');
    var cats = ['Tea and snacks', 'Food', 'Miscellaneous', 'Government-related', 'Purchase', 'Vehicle'];
    var vehOpts = '<option value="">None</option>' + s.vehicles.map(function (v) { return '<option value="' + v.id + '"' + (existing && existing.vehicleId === v.id ? ' selected' : '') + '>' + U.esc(v.number + ' · ' + v.type) + '</option>'; }).join('');

    var html = '<form id="exp-form" style="display:flex;flex-direction:column;gap:12px">' +
      '<div class="form-row-2">' +
        '<div class="form-group"><label class="form-label">Site *</label><select class="select" name="siteId" required>' + siteOpts + '</select></div>' +
        '<div class="form-group"><label class="form-label">Date *</label><input type="date" class="input" name="date" value="' + U.esc(existing ? existing.date : s.today) + '" required /></div>' +
      '</div>' +
      '<div class="form-row-2">' +
        '<div class="form-group"><label class="form-label">Category *</label><select class="select" name="category">' + cats.map(function (c) { return '<option' + (existing && existing.category === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label class="form-label">Payment Source *</label><select class="select" name="paymentSource">' +
          ['Site Cash', 'HO Direct', 'Reimbursement'].map(function (ps) { return '<option' + (existing && existing.paymentSource === ps ? ' selected' : '') + '>' + ps + '</option>'; }).join('') +
        '</select></div>' +
      '</div>' +
      '<div class="form-row-2">' +
        '<div class="form-group"><label class="form-label">Amount (₹) *</label><input type="number" min="1" step="1" class="input" name="amount" value="' + (existing ? existing.amount : '') + '" required /></div>' +
        '<div class="form-group"><label class="form-label">People Count</label><input type="number" min="1" class="input" name="people" value="' + (existing ? existing.people : 1) + '" /></div>' +
      '</div>' +
      '<div class="form-group"><label class="form-label">Paid To *</label><input class="input" name="paidTo" value="' + U.esc(existing ? existing.paidTo : '') + '" placeholder="Vendor or person name" required /></div>' +
      '<div class="form-group"><label class="form-label">Vehicle (if Vehicle category)</label><select class="select" name="vehicleId">' + vehOpts + '</select></div>' +
      '<div class="form-group"><label class="form-label">Note</label><textarea class="textarea" name="note" placeholder="Purpose or details">' + U.esc(existing ? existing.note : '') + '</textarea></div>' +
      (existing && existing.status === 'Approved' ? '<div class="form-group"><label class="form-label">Edit Reason (required for approved entries) *</label><input class="input" name="editReason" required placeholder="Why are you editing an approved entry?" /></div>' : '') +
      '<div class="form-group"><label class="form-label">Bill Photo (optional)</label><input type="file" id="exp-photo-input" accept="image/*" class="input" style="padding-top:6px" /><div id="exp-photo-prev" style="margin-top:6px"></div></div>' +
      '<div id="exp-form-err" class="form-error" style="display:none"></div>' +
      '<button type="submit" class="btn btn-primary">' + (existing ? 'Save &amp; Resubmit' : 'Save Expense') + '</button>' +
    '</form>';

    openDrawer(existing ? 'Edit Expense ' + existing.id : 'Add Daily Expense', html);

    var uploadedName = existing ? existing.billPhoto : '';
    var fileIn = document.getElementById('exp-photo-input');
    if (fileIn) {
      fileIn.onchange = function () {
        if (fileIn.files && fileIn.files[0]) {
          uploadedName = fileIn.files[0].name;
          document.getElementById('exp-photo-prev').innerHTML = '<div class="photo-preview"><img src="' + U.svgDataUrl(uploadedName) + '" alt="Bill preview"/></div>';
        }
      };
    }

    document.getElementById('exp-form').onsubmit = function (ev) {
      ev.preventDefault();
      var fd = new FormData(ev.target);
      var date = fd.get('date');
      var amount = Number(fd.get('amount'));
      var paidTo = (fd.get('paidTo') || '').trim();
      var err = document.getElementById('exp-form-err');
      if (U.isMonthLocked(date)) { err.textContent = 'Selected month is locked.'; err.style.display = 'block'; return; }
      if (!paidTo || amount <= 0) { err.textContent = 'Enter a valid recipient and amount.'; err.style.display = 'block'; return; }

      // Auto-approval rule with daily split-entry cap guard
      var autoToday = s.expenses.filter(function (e) {
        return e.enteredBy === user.id && e.date === date && e.approverId === 'SYSTEM';
      }).reduce(function (a, b) { return a + Number(b.amount); }, 0);
      var canAuto = amount <= s.company.autoApproveLimit && (autoToday + amount) <= s.company.dailyAutoApproveCap;
      var newStatus = canAuto ? 'Approved' : 'Pending';
      var approver = canAuto ? 'SYSTEM' : '';

      if (existing) {
        var oldAmt = existing.amount;
        if (existing.status === 'Approved') {
          var reason = (fd.get('editReason') || '').trim();
          if (!reason) { err.textContent = 'Reason required to edit an approved entry.'; err.style.display = 'block'; return; }
          U.logHistory(user, existing.id, 'amount', oldAmt, amount, reason);
        }
        existing.siteId = fd.get('siteId');
        existing.date = date;
        existing.category = fd.get('category');
        existing.paymentSource = fd.get('paymentSource');
        existing.amount = amount;
        existing.people = Number(fd.get('people') || 1);
        existing.paidTo = paidTo;
        existing.vehicleId = fd.get('vehicleId');
        existing.note = fd.get('note');
        existing.billPhoto = uploadedName;
        existing.status = newStatus;
        existing.approverId = approver;
        existing.reason = canAuto ? 'Auto-approved ≤ ₹500' : '';
        U.toast('Expense updated (' + newStatus + ').');
      } else {
        s.expenses.push({
          id: 'EX-' + (s.expenses.length + 101),
          date: date,
          siteId: fd.get('siteId'),
          category: fd.get('category'),
          paidTo: paidTo,
          amount: amount,
          people: Number(fd.get('people') || 1),
          vehicleId: fd.get('vehicleId'),
          paymentSource: fd.get('paymentSource'),
          note: fd.get('note'),
          billPhoto: uploadedName,
          enteredBy: user.id,
          status: newStatus,
          approverId: approver,
          reason: canAuto ? 'Auto-approved ≤ ₹500' : ''
        });
        U.toast(canAuto ? 'Expense auto-approved (≤ ₹500).' : 'Expense submitted for approval.');
      }
      closeDrawer();
      render();
    };
  }

  function viewExpenseDrawer(id) {
    var s = window.HW.state;
    var user = window.HW.currentUser;
    var e = s.expenses.find(function (x) { return x.id === id; });
    if (!e) return;

    var canA = U.canApprove(user.role, 'expenses') && e.status === 'Pending' && e.enteredBy !== user.id;
    if (user.role === 'Manager' && Number(e.amount) > s.company.managerApprovalLimit) canA = false;
    var canResend = e.enteredBy === user.id && (e.status === 'Returned' || e.status === 'Approved');

    var actions = '';
    if (canA) {
      actions += '<button class="btn btn-sm btn-success" data-action="approve-expense" data-id="' + e.id + '">Approve</button>' +
        '<button class="btn btn-sm" data-action="return-expense" data-id="' + e.id + '">Return</button>' +
        '<button class="btn btn-sm btn-danger-outline" data-action="reject-expense" data-id="' + e.id + '">Reject</button>';
    }
    if (canResend) {
      actions += '<button class="btn btn-sm btn-primary" data-action="edit-expense" data-id="' + e.id + '">' + (e.status === 'Returned' ? 'Correct &amp; Resend' : 'Edit (Logged)') + '</button>';
    }

    var body = '' +
      '<div class="detail-kv">' +
        '<div class="detail-k">Status</div><div class="detail-v">' + U.pill(e.status) + '</div>' +
        '<div class="detail-k">Site</div><div class="detail-v">' + U.esc(U.siteName(e.siteId)) + '</div>' +
        '<div class="detail-k">Date</div><div class="detail-v">' + U.formatDate(e.date) + '</div>' +
        '<div class="detail-k">Category</div><div class="detail-v">' + U.esc(e.category) + '</div>' +
        '<div class="detail-k">Payment Source</div><div class="detail-v">' + U.esc(e.paymentSource) + '</div>' +
        '<div class="detail-k">Paid To</div><div class="detail-v">' + U.esc(e.paidTo) + '</div>' +
        '<div class="detail-k">Amount</div><div class="detail-v num">' + U.formatINR(e.amount) + '</div>' +
        '<div class="detail-k">Entered By</div><div class="detail-v">' + U.esc(U.userName(e.enteredBy)) + '</div>' +
        '<div class="detail-k">Note</div><div class="detail-v">' + U.esc(e.note || '—') + '</div>' +
        (e.reason ? '<div class="detail-k">Remark</div><div class="detail-v">' + U.esc(e.reason) + '</div>' : '') +
      '</div>' +
      (e.billPhoto ? '<div class="photo-preview"><img src="' + U.svgDataUrl(e.billPhoto) + '" alt="Bill preview"/><div class="cell-sub" style="margin-top:6px">' + U.esc(e.billPhoto) + '</div></div>' : '<div class="desc-strip card">No bill photo attached.</div>');

    openDrawer('Expense ' + e.id, body, actions);
  }

  function viewReceiptDrawer(id) {
    var s = window.HW.state;
    var user = window.HW.currentUser;
    var r = s.materialReceipts.find(function (x) { return x.id === id; });
    if (!r) return;
    var canA = U.canApprove(user.role, 'receipts') && r.status === 'Pending' && r.enteredBy !== user.id;

    var actions = canA ? (
      '<button class="btn btn-sm btn-success" data-action="approve-receipt" data-id="' + r.id + '">Approve &amp; Add Stock</button>' +
      '<button class="btn btn-sm" data-action="return-receipt" data-id="' + r.id + '">Return</button>' +
      '<button class="btn btn-sm btn-danger-outline" data-action="reject-receipt" data-id="' + r.id + '">Reject</button>'
    ) : '';

    var body = '' +
      '<div class="detail-kv">' +
        '<div class="detail-k">Receipt No.</div><div class="detail-v">' + U.esc(r.receiptNo) + '</div>' +
        '<div class="detail-k">Status / Stage</div><div class="detail-v">' + U.pill(r.status) + ' ' + U.pill(r.stage) + '</div>' +
        '<div class="detail-k">Site</div><div class="detail-v">' + U.esc(U.siteName(r.siteId)) + '</div>' +
        '<div class="detail-k">Supplier</div><div class="detail-v">' + U.esc(U.supplierName(r.supplierId)) + '</div>' +
        '<div class="detail-k">Challan / Vehicle</div><div class="detail-v">' + U.esc(r.challanNo) + ' · ' + U.esc(r.vehicleNo) + '</div>' +
        '<div class="detail-k">Condition</div><div class="detail-v">' + U.esc(r.condition) + (r.shortageNote ? ' (' + U.esc(r.shortageNote) + ')' : '') + '</div>' +
      '</div>' +
      '<div class="card section-card"><div class="kpi-label">Material Lines</div>' +
        r.lines.map(function (ln) {
          var m = U.materialById(ln.materialId);
          return '<div style="padding:6px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between"><span>' + U.esc(m ? m.name + ' (' + m.spec + ')' : ln.materialId) + '</span><strong class="num">' + ln.qty + ' ' + U.esc(m ? m.unit : '') + '</strong></div>';
        }).join('') +
      '</div>' +
      (r.photo ? '<div class="photo-preview"><img src="' + U.svgDataUrl(r.photo) + '" alt="Challan"/></div>' : '');

    openDrawer('Receipt ' + r.receiptNo, body, actions);
  }

  /* Global Click Delegation */
  document.addEventListener('click', function (ev) {
    var target = ev.target.closest('[data-nav],[data-action],[data-filter-set]');
    if (!target) {
      if (window.HW.profileMenuOpen && !ev.target.closest('.topbar-right')) {
        window.HW.profileMenuOpen = false;
        render();
      }
      return;
    }

    var nav = target.getAttribute('data-nav');
    if (nav) {
      window.HW.mobileSidebarOpen = false;
      window.HW.profileMenuOpen = false;
      go(nav);
      return;
    }

    var fset = target.getAttribute('data-filter-set');
    if (fset) {
      var parts = fset.split(':');
      window.HW.filters[parts[0]][parts[1]] = parts[2];
      render();
      return;
    }

    var act = target.getAttribute('data-action');
    var id = target.getAttribute('data-id');
    var s = window.HW.state;
    var user = window.HW.currentUser;

    if (act === 'set-lang') {
      window.HW.lang = target.getAttribute('data-lang');
      render();
    } else if (act === 'fill-demo') {
      document.getElementById('login-email').value = target.getAttribute('data-email');
      document.getElementById('login-password').value = 'Demo@123';
    } else if (act === 'toggle-profile-menu') {
      window.HW.profileMenuOpen = !window.HW.profileMenuOpen;
      render();
    } else if (act === 'toggle-sidebar') {
      window.HW.sidebarCollapsed = !window.HW.sidebarCollapsed;
      render();
    } else if (act === 'toggle-mobile-sidebar') {
      window.HW.mobileSidebarOpen = !window.HW.mobileSidebarOpen;
      render();
    } else if (act === 'signout') {
      window.HW.currentUser = null;
      window.HW.profileMenuOpen = false;
      closeDrawer();
      go('login');
      U.toast('Signed out.');
    } else if (act === 'close-drawer') {
      closeDrawer();
    } else if (act === 'reset-filter') {
      var scope = target.getAttribute('data-scope');
      window.HW.filters[scope] = { search: '', site: 'all', status: 'all', from: '', to: '' };
      render();
    } else if (act === 'open-add-expense') {
      openExpenseForm(null);
    } else if (act === 'edit-expense') {
      openExpenseForm(s.expenses.find(function (x) { return x.id === id; }));
    } else if (act === 'view-expense') {
      viewExpenseDrawer(id);
    } else if (act === 'approve-expense') {
      var ex = s.expenses.find(function (x) { return x.id === id; });
      if (ex && ex.enteredBy !== user.id) {
        ex.status = 'Approved';
        ex.approverId = user.id;
        U.logHistory(user, ex.id, 'status', 'Pending', 'Approved', 'Approved by ' + user.name);
        closeDrawer();
        U.toast('Expense ' + ex.id + ' approved.');
        render();
      }
    } else if (act === 'return-expense' || act === 'reject-expense') {
      var newSt = act === 'return-expense' ? 'Returned' : 'Rejected';
      openConfirm(newSt + ' Expense', 'Provide a clear reason for ' + newSt.toLowerCase() + 'ing this entry.', true, function (reason) {
        var item = s.expenses.find(function (x) { return x.id === id; });
        item.status = newSt;
        item.reason = reason;
        U.logHistory(user, item.id, 'status', 'Pending', newSt, reason);
        closeDrawer();
        U.toast('Expense ' + newSt.toLowerCase() + '.');
        render();
      });
    } else if (act === 'open-add-advance') {
      var fAtt = window.HW.filters.attendance;
      var wOpts = s.workers.filter(function (w) { return w.siteId === fAtt.siteId && w.active; }).map(function (w) {
        return '<option value="' + w.id + '">' + U.esc(w.name) + '</option>';
      }).join('');
      openDrawer('Add Worker Advance', '<form id="adv-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-group"><label class="form-label">Worker *</label><select class="select" name="workerId">' + wOpts + '</select></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Amount (₹) *</label><input type="number" min="1" class="input" name="amount" required /></div>' +
        '<div class="form-group"><label class="form-label">Payment Mode</label><select class="select" name="paymentMode"><option>Site Cash</option><option>HO Bank</option></select></div></div>' +
        '<div class="form-group"><label class="form-label">Reason *</label><input class="input" name="reason" required /></div>' +
        '<label style="display:flex;align-items:center;gap:8px;font-size:13px"><input type="checkbox" name="received" checked /> Worker received cash</label>' +
        '<button type="submit" class="btn btn-primary">Save Advance</button></form>');
      document.getElementById('adv-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        s.advances.push({ id: 'ADV-' + (s.advances.length + 101), date: fAtt.date, siteId: fAtt.siteId, workerId: fd.get('workerId'), amount: Number(fd.get('amount')), reason: fd.get('reason'), paymentMode: fd.get('paymentMode'), received: !!fd.get('received'), enteredBy: user.id });
        closeDrawer(); U.toast('Advance recorded.'); render();
      };
    } else if (act === 'open-add-progress') {
      var sitesP = U.visibleSites(user, false);
      var attCount = function (sid) {
        return s.attendance.filter(function (a) { return a.siteId === sid && a.date === s.today && a.status !== 'Absent'; }).length;
      };
      openDrawer('Add Daily Progress', '<form id="prog-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Site *</label><select class="select" id="prog-site" name="siteId">' + sitesP.map(function (x) { return '<option value="' + x.id + '">' + U.esc(x.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label class="form-label">Date *</label><input type="date" class="input" name="date" value="' + s.today + '" required /></div></div>' +
        '<div class="form-group"><label class="form-label">Work Done *</label><input class="input" name="workDone" required placeholder="e.g. WMM laying Ch 0+550 to 0+700" /></div>' +
        '<div class="form-group"><label class="form-label">BOQ Reference</label><input class="input" name="boqItem" placeholder="e.g. BOQ-1.3 Wet Mix Macadam" /></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Quantity *</label><input type="number" step="0.1" class="input" name="qty" required /></div>' +
        '<div class="form-group"><label class="form-label">Unit</label><input class="input" name="unit" value="cum" /></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Workers Present (from Attendance)</label><input type="number" id="prog-workers" class="input" name="workersPresent" value="' + attCount(sitesP[0].id) + '" /></div>' +
        '<div class="form-group"><label class="form-label">Weather</label><select class="select" name="weather"><option>Clear</option><option>Cloudy</option><option>Rain</option></select></div></div>' +
        '<div class="form-group"><label class="form-label">Delays</label><input class="input" name="delays" value="None" /></div>' +
        '<div class="form-group"><label class="form-label">Next Day Plan</label><input class="input" name="nextPlan" required /></div>' +
        '<button type="submit" class="btn btn-primary">Save Progress</button></form>');
      document.getElementById('prog-site').onchange = function (e) { document.getElementById('prog-workers').value = attCount(e.target.value); };
      document.getElementById('prog-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        s.progressReports.push({ id: 'PR-' + (s.progressReports.length + 101), date: fd.get('date'), siteId: fd.get('siteId'), workDone: fd.get('workDone'), boqItem: fd.get('boqItem'), qty: Number(fd.get('qty')), unit: fd.get('unit'), workersPresent: Number(fd.get('workersPresent')), weather: fd.get('weather'), delays: fd.get('delays'), nextPlan: fd.get('nextPlan'), photo: '', enteredBy: user.id });
        closeDrawer(); U.toast('Progress report saved.'); render();
      };
    } else if (act === 'view-progress') {
      var pr = s.progressReports.find(function (x) { return x.id === id; });
      if (pr) openDrawer('Progress Report ' + pr.id, '<div class="detail-kv"><div class="detail-k">Site</div><div class="detail-v">' + U.esc(U.siteName(pr.siteId)) + '</div><div class="detail-k">Date</div><div class="detail-v">' + U.formatDate(pr.date) + '</div><div class="detail-k">Work Done</div><div class="detail-v">' + U.esc(pr.workDone) + '</div><div class="detail-k">Quantity</div><div class="detail-v">' + pr.qty + ' ' + U.esc(pr.unit) + '</div><div class="detail-k">Workers Present</div><div class="detail-v">' + pr.workersPresent + '</div><div class="detail-k">Delays</div><div class="detail-v">' + U.esc(pr.delays) + '</div><div class="detail-k">Next Plan</div><div class="detail-v">' + U.esc(pr.nextPlan) + '</div></div>');
    } else if (act === 'open-add-request') {
      var defType = target.getAttribute('data-reqtype') || 'Material';
      var sitesR = U.visibleSites(user, false);
      openDrawer('New Request', '<form id="req-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Type *</label><select class="select" name="type"><option' + (defType === 'Material' ? ' selected' : '') + '>Material</option><option' + (defType === 'Vehicle' ? ' selected' : '') + '>Vehicle</option><option' + (defType === 'Cash' ? ' selected' : '') + '>Cash</option></select></div>' +
        '<div class="form-group"><label class="form-label">Site *</label><select class="select" name="siteId">' + sitesR.map(function (x) { return '<option value="' + x.id + '">' + U.esc(x.name) + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="form-group"><label class="form-label">Item / Vehicle Type / Cash Description *</label><input class="input" name="itemOrType" required placeholder="e.g. Site Cash Top-up or Cement 100 bags" /></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Quantity or Amount (₹) *</label><input type="number" min="1" class="input" name="qtyOrAmount" required /></div>' +
        '<div class="form-group"><label class="form-label">Needed By *</label><input type="date" class="input" name="neededBy" value="' + s.today + '" required /></div></div>' +
        '<div class="form-group"><label class="form-label">Reason *</label><textarea class="textarea" name="reason" required></textarea></div>' +
        '<button type="submit" class="btn btn-primary">Submit Request</button></form>');
      document.getElementById('req-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        s.requests.push({ id: 'REQ-' + (s.requests.length + 201), date: s.today, siteId: fd.get('siteId'), type: fd.get('type'), itemOrType: fd.get('itemOrType'), qtyOrAmount: Number(fd.get('qtyOrAmount')), neededBy: fd.get('neededBy'), reason: fd.get('reason'), status: 'Pending', remark: '', enteredBy: user.id });
        closeDrawer(); U.toast('Request submitted.'); render();
      };
    } else if (act === 'view-request') {
      var rq = s.requests.find(function (x) { return x.id === id; });
      if (!rq) return;
      var canAR = (user.role === 'Owner' || (user.role === 'Manager' && (rq.type !== 'Cash' || rq.qtyOrAmount <= s.company.managerApprovalLimit))) && rq.status === 'Pending';
      var acts = canAR ? '<button class="btn btn-sm btn-success" data-action="approve-req" data-id="' + rq.id + '">Approve</button><button class="btn btn-sm btn-danger-outline" data-action="reject-req" data-id="' + rq.id + '">Reject</button>' : '';
      openDrawer('Request ' + rq.id, '<div class="detail-kv"><div class="detail-k">Status</div><div class="detail-v">' + U.pill(rq.status) + '</div><div class="detail-k">Type</div><div class="detail-v">' + U.esc(rq.type) + '</div><div class="detail-k">Site</div><div class="detail-v">' + U.esc(U.siteName(rq.siteId)) + '</div><div class="detail-k">Details</div><div class="detail-v">' + U.esc(rq.itemOrType) + '</div><div class="detail-k">Amount / Qty</div><div class="detail-v">' + (rq.type === 'Cash' ? U.formatINR(rq.qtyOrAmount) : rq.qtyOrAmount) + '</div><div class="detail-k">Needed By</div><div class="detail-v">' + U.formatDate(rq.neededBy) + '</div><div class="detail-k">Reason</div><div class="detail-v">' + U.esc(rq.reason) + '</div>' + (rq.remark ? '<div class="detail-k">Remark</div><div class="detail-v">' + U.esc(rq.remark) + '</div>' : '') + '</div>', acts);
    } else if (act === 'approve-req') {
      var rqA = s.requests.find(function (x) { return x.id === id; });
      rqA.status = 'Approved'; rqA.remark = 'Approved by ' + user.name;
      closeDrawer(); U.toast('Request approved.'); render();
    } else if (act === 'reject-req') {
      openConfirm('Reject Request', 'Enter reason for rejecting request.', true, function (reason) {
        var rqR = s.requests.find(function (x) { return x.id === id; });
        rqR.status = 'Rejected'; rqR.remark = reason;
        closeDrawer(); U.toast('Request rejected.'); render();
      });
    } else if (act === 'open-add-vehicle-log') {
      var sitesV = U.visibleSites(user, false);
      var siteIdsV = U.allowedSiteIds(user);
      var vehOptsV = s.vehicles.filter(function (v) { return siteIdsV.indexOf(v.siteId) !== -1; }).map(function (v) { return '<option value="' + v.id + '">' + U.esc(v.number + ' · ' + v.type) + '</option>'; }).join('');
      openDrawer('Log Vehicle Trip / Hours', '<form id="vlog-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Site *</label><select class="select" name="siteId">' + sitesV.map(function (x) { return '<option value="' + x.id + '">' + U.esc(x.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label class="form-label">Vehicle *</label><select class="select" name="vehicleId">' + vehOptsV + '</select></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Driver *</label><input class="input" name="driver" required /></div>' +
        '<div class="form-group"><label class="form-label">Unit</label><select class="select" name="unit"><option value="km">km</option><option value="hrs">hrs</option></select></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Start Reading *</label><input type="number" step="0.1" class="input" name="start" required /></div>' +
        '<div class="form-group"><label class="form-label">End Reading *</label><input type="number" step="0.1" class="input" name="end" required /></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Trips</label><input type="number" min="0" class="input" name="trips" value="1" /></div>' +
        '<div class="form-group"><label class="form-label">Fuel Issued (Ltrs)</label><input type="number" min="0" class="input" name="fuel" value="0" /></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">From</label><input class="input" name="from" /></div>' +
        '<div class="form-group"><label class="form-label">To</label><input class="input" name="to" /></div></div>' +
        '<div class="form-group"><label class="form-label">Work Done &amp; Load</label><input class="input" name="workDone" required /></div>' +
        '<label style="display:flex;align-items:center;gap:8px;font-size:13px"><input type="checkbox" name="breakdown" /> Vehicle breakdown occurred</label>' +
        '<div class="form-group"><label class="form-label">Breakdown Note (if any)</label><input class="input" name="breakdownNote" /></div>' +
        '<div id="vlog-err" class="form-error" style="display:none"></div>' +
        '<button type="submit" class="btn btn-primary">Save Vehicle Log</button></form>');
      document.getElementById('vlog-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        var st = Number(fd.get('start')), en = Number(fd.get('end'));
        if (en < st) {
          var err = document.getElementById('vlog-err');
          err.textContent = 'End reading cannot be less than Start reading.'; err.style.display = 'block'; return;
        }
        var bd = !!fd.get('breakdown');
        var vid = fd.get('vehicleId');
        if (bd) {
          var vObj = U.vehicleById(vid);
          if (vObj) vObj.status = 'Broken Down';
        }
        s.vehicleLogs.push({ id: 'VL-' + (s.vehicleLogs.length + 101), date: s.today, siteId: fd.get('siteId'), vehicleId: vid, driver: fd.get('driver'), start: st, end: en, total: +(en - st).toFixed(1), unit: fd.get('unit'), trips: Number(fd.get('trips') || 0), load: fd.get('workDone'), from: fd.get('from'), to: fd.get('to'), workDone: fd.get('workDone'), idleHours: 0, breakdown: bd, breakdownNote: fd.get('breakdownNote') || '', fuel: Number(fd.get('fuel') || 0), photo: '', enteredBy: user.id });
        closeDrawer(); U.toast(bd ? 'Breakdown logged & flagged on Manager Dashboard.' : 'Vehicle log saved.'); render();
      };
    } else if (act === 'view-vehicle-log') {
      var vl = s.vehicleLogs.find(function (x) { return x.id === id; });
      if (vl) {
        var veh = U.vehicleById(vl.vehicleId);
        openDrawer('Vehicle Log ' + vl.id, '<div class="detail-kv"><div class="detail-k">Vehicle</div><div class="detail-v">' + U.esc(veh ? veh.number : vl.vehicleId) + '</div><div class="detail-k">Site</div><div class="detail-v">' + U.esc(U.siteName(vl.siteId)) + '</div><div class="detail-k">Driver</div><div class="detail-v">' + U.esc(vl.driver) + '</div><div class="detail-k">Reading</div><div class="detail-v">' + vl.start + ' → ' + vl.end + ' (' + vl.total + ' ' + vl.unit + ')</div><div class="detail-k">Route</div><div class="detail-v">' + U.esc((vl.from || '—') + ' to ' + (vl.to || '—')) + '</div><div class="detail-k">Work Done</div><div class="detail-v">' + U.esc(vl.workDone) + '</div><div class="detail-k">Breakdown</div><div class="detail-v">' + (vl.breakdown ? U.pill('Broken Down') + ' ' + U.esc(vl.breakdownNote) : 'No') + '</div></div>');
      }
    } else if (act === 'open-add-category') {
      openDrawer('Add Material Category', '<form id="cat-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-group"><label class="form-label">Category Name *</label><input class="input" name="name" required /></div>' +
        '<div class="form-group"><label class="form-label">Sub-Category *</label><input class="input" name="sub" required /></div>' +
        '<button type="submit" class="btn btn-primary">Add Category</button></form>');
      document.getElementById('cat-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        s.categories.push({ id: 'C' + (s.categories.length + 1), name: fd.get('name'), subCategories: [fd.get('sub')], active: true });
        closeDrawer(); U.toast('Category added.'); render();
      };
    } else if (act === 'open-add-material' || act === 'edit-material') {
      var mat = act === 'edit-material' ? U.materialById(id) : null;
      openDrawer(mat ? 'Edit Material' : 'Add Material Item', '<form id="mat-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-group"><label class="form-label">Category *</label><select class="select" name="categoryId">' + s.categories.map(function (c) { return '<option value="' + c.id + '"' + (mat && mat.categoryId === c.id ? ' selected' : '') + '>' + U.esc(c.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label class="form-label">Sub-Category *</label><input class="input" name="subCategory" value="' + U.esc(mat ? mat.subCategory : '') + '" required /></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Item Name *</label><input class="input" name="name" value="' + U.esc(mat ? mat.name : '') + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Specification / Size *</label><input class="input" name="spec" value="' + U.esc(mat ? mat.spec : '') + '" required placeholder="e.g. 16 mm Fe500D" /></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Unit *</label><input class="input" name="unit" value="' + U.esc(mat ? mat.unit : 'bags') + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Default GST %</label><input type="number" class="input" name="gstRate" value="' + (mat ? mat.gstRate : 18) + '" /></div></div>' +
        '<div class="form-group"><label class="form-label">HSN Code</label><input class="input" name="hsn" value="' + U.esc(mat ? mat.hsn : '') + '" /></div>' +
        '<button type="submit" class="btn btn-primary">Save Item</button></form>');
      document.getElementById('mat-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        if (mat) {
          mat.categoryId = fd.get('categoryId'); mat.subCategory = fd.get('subCategory'); mat.name = fd.get('name'); mat.spec = fd.get('spec'); mat.unit = fd.get('unit'); mat.gstRate = Number(fd.get('gstRate') || 18); mat.hsn = fd.get('hsn');
        } else {
          s.materials.push({ id: 'M' + (s.materials.length + 1), categoryId: fd.get('categoryId'), subCategory: fd.get('subCategory'), name: fd.get('name'), spec: fd.get('spec'), unit: fd.get('unit'), hsn: fd.get('hsn'), gstRate: Number(fd.get('gstRate') || 18), minStock: 50, active: true });
        }
        closeDrawer(); U.toast('Material catalogue updated.'); render();
      };
    } else if (act === 'toggle-material') {
      var mt = U.materialById(id);
      if (mt) { mt.active = !mt.active; U.toast(mt.name + (mt.active ? ' enabled.' : ' disabled.')); render(); }
    } else if (act === 'open-add-receipt') {
      var sitesRc = U.visibleSites(user, true);
      var matOpts = s.materials.filter(function (m) { return m.active; }).map(function (m) { return '<option value="' + m.id + '">' + U.esc(m.name + ' (' + m.spec + ') · ' + m.unit) + '</option>'; }).join('');
      var supOpts = s.suppliers.map(function (sp) { return '<option value="' + sp.id + '">' + U.esc(sp.name) + '</option>'; }).join('');
      openDrawer('Receive Material (GRN)', '<form id="rec-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Site *</label><select class="select" name="siteId">' + sitesRc.map(function (x) { return '<option value="' + x.id + '">' + U.esc(x.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label class="form-label">Date *</label><input type="date" class="input" name="date" value="' + s.today + '" required /></div></div>' +
        '<div class="form-group"><label class="form-label">Supplier *</label><select class="select" name="supplierId">' + supOpts + '</select></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Material *</label><select class="select" name="materialId">' + matOpts + '</select></div>' +
        '<div class="form-group"><label class="form-label">Quantity Received *</label><input type="number" min="1" class="input" name="qty" required /></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Challan Number *</label><input class="input" name="challanNo" required placeholder="e.g. DC-1042" /></div>' +
        '<div class="form-group"><label class="form-label">Vehicle Number *</label><input class="input" name="vehicleNo" required placeholder="TN-38-..." /></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Condition</label><select class="select" name="condition"><option>Good</option><option>Shortage</option><option>Damaged</option></select></div>' +
        '<div class="form-group"><label class="form-label">Shortage / Damage Note</label><input class="input" name="shortageNote" /></div></div>' +
        '<button type="submit" class="btn btn-primary">Submit Receipt</button></form>');
      document.getElementById('rec-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        var dt = fd.get('date');
        if (U.isMonthLocked(dt)) return U.toast('Month is locked.', true);
        var rNo = 'GRN-' + (s.materialReceipts.length + 301);
        s.materialReceipts.push({ id: 'MR-' + (s.materialReceipts.length + 301), receiptNo: rNo, date: dt, siteId: fd.get('siteId'), supplierId: fd.get('supplierId'), lines: [{ materialId: fd.get('materialId'), qty: Number(fd.get('qty')) }], challanNo: fd.get('challanNo'), vehicleNo: fd.get('vehicleNo'), condition: fd.get('condition'), shortageNote: fd.get('shortageNote'), photo: 'Challan_' + fd.get('challanNo') + '.svg', status: 'Pending', stage: 'Received', enteredBy: user.id });
        closeDrawer(); U.toast('Material receipt ' + rNo + ' submitted for approval.'); render();
      };
    } else if (act === 'view-receipt') {
      viewReceiptDrawer(id);
    } else if (act === 'approve-receipt') {
      var rec = s.materialReceipts.find(function (x) { return x.id === id; });
      if (rec && rec.enteredBy !== user.id) {
        rec.status = 'Approved';
        rec.lines.forEach(function (ln) {
          var newBal = U.stockBalance(rec.siteId, ln.materialId) + Number(ln.qty);
          s.stockLedger.push({ id: 'SL-' + (s.stockLedger.length + 1), date: rec.date, type: 'Receipt', siteId: rec.siteId, materialId: ln.materialId, qtyDelta: Number(ln.qty), balance: newBal, ref: rec.receiptNo, user: user.name, note: 'Approved GRN ' + rec.challanNo });
        });
        U.logHistory(user, rec.receiptNo, 'status', 'Pending', 'Approved', 'Approved & added to Stock Ledger');
        closeDrawer(); U.toast('Receipt approved & stock added.'); render();
      }
    } else if (act === 'return-receipt' || act === 'reject-receipt') {
      var stR = act === 'return-receipt' ? 'Returned' : 'Rejected';
      openConfirm(stR + ' Receipt', 'Provide reason.', true, function (reason) {
        var r2 = s.materialReceipts.find(function (x) { return x.id === id; });
        r2.status = stR; r2.shortageNote = reason;
        closeDrawer(); U.toast('Receipt ' + stR.toLowerCase() + '.'); render();
      });
    } else if (act === 'open-record-usage' || act === 'open-stock-correction') {
      var isCorr = act === 'open-stock-correction';
      var sitesU = U.visibleSites(user, true);
      var matOptsU = s.materials.map(function (m) { return '<option value="' + m.id + '">' + U.esc(m.name + ' (' + m.spec + ')') + '</option>'; }).join('');
      openDrawer(isCorr ? 'Stock Correction' : 'Record Material Usage', '<form id="usage-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-group"><label class="form-label">Site *</label><select class="select" name="siteId">' + sitesU.map(function (x) { return '<option value="' + x.id + '">' + U.esc(x.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label class="form-label">Material *</label><select class="select" name="materialId">' + matOptsU + '</select></div>' +
        '<div class="form-group"><label class="form-label">' + (isCorr ? 'Adjustment Qty (+/-) *' : 'Quantity Used *') + '</label><input type="number" class="input" name="qty" required /></div>' +
        '<div class="form-group"><label class="form-label">' + (isCorr ? 'Correction Reason *' : 'Work Area *') + '</label><input class="input" name="note" required /></div>' +
        '<div id="usage-err" class="form-error" style="display:none"></div>' +
        '<button type="submit" class="btn btn-primary">Save Movement</button></form>');
      document.getElementById('usage-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        var sid = fd.get('siteId'), mid = fd.get('materialId');
        var q = Number(fd.get('qty'));
        var delta = isCorr ? q : -Math.abs(q);
        var cur = U.stockBalance(sid, mid);
        if (cur + delta < 0) {
          var err = document.getElementById('usage-err');
          err.textContent = 'Cannot allow negative stock balance (Available: ' + cur + ').'; err.style.display = 'block'; return;
        }
        s.stockLedger.push({ id: 'SL-' + (s.stockLedger.length + 1), date: s.today, type: isCorr ? 'Correction' : 'Usage', siteId: sid, materialId: mid, qtyDelta: delta, balance: cur + delta, ref: isCorr ? 'ADJ' : 'USE', user: user.name, note: fd.get('note') });
        if (isCorr) U.logHistory(user, 'STOCK-' + mid, 'balance', cur, cur + delta, fd.get('note'));
        closeDrawer(); U.toast('Stock ledger updated.'); render();
      };
    } else if (act === 'open-add-paver') {
      openDrawer('Enter Paver Production', '<form id="pav-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Date *</label><input type="date" class="input" name="date" value="' + s.today + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Model (PB-01 to PB-08) *</label><select class="select" name="modelId">' + s.paverModels.map(function (m) { return '<option value="' + m.id + '">' + U.esc(m.name) + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Quantity Made *</label><input type="number" min="1" class="input" name="qtyMade" required /></div>' +
        '<div class="form-group"><label class="form-label">Rejected</label><input type="number" min="0" class="input" name="qtyRejected" value="0" /></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Cement Used (bags) *</label><input type="number" min="1" class="input" name="cementBags" required /></div>' +
        '<div class="form-group"><label class="form-label">M-Sand Used (cft) *</label><input type="number" min="1" class="input" name="msandCft" required /></div></div>' +
        '<div class="form-group"><label class="form-label">Coarse Aggregate 12mm (cft) *</label><input type="number" min="1" class="input" name="aggCft" required /></div>' +
        '<button type="submit" class="btn btn-primary">Submit Production</button></form>');
      document.getElementById('pav-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        s.paverProduction.push({ id: 'PP-' + (s.paverProduction.length + 101), date: fd.get('date'), modelId: fd.get('modelId'), qtyMade: Number(fd.get('qtyMade')), qtyRejected: Number(fd.get('qtyRejected') || 0), cementBags: Number(fd.get('cementBags')), msandCft: Number(fd.get('msandCft')), aggCft: Number(fd.get('aggCft')), pigmentKg: 0, status: 'Pending', stage: 'Curing', enteredBy: user.id, approverId: '' });
        closeDrawer(); U.toast('Paver batch logged for Manager approval.'); render();
      };
    } else if (act === 'approve-paver') {
      var pp = s.paverProduction.find(function (x) { return x.id === id; });
      if (pp) {
        if (U.stockBalance('SP', 'M1') < pp.cementBags || U.stockBalance('SP', 'M11') < pp.msandCft || U.stockBalance('SP', 'M9') < pp.aggCft) {
          return U.toast('Insufficient raw material at Paver Unit!', true);
        }
        pp.status = 'Approved'; pp.approverId = user.id;
        s.stockLedger.push({ id: 'SL-' + (s.stockLedger.length + 1), date: pp.date, type: 'Paver Usage', siteId: 'SP', materialId: 'M1', qtyDelta: -pp.cementBags, balance: U.stockBalance('SP', 'M1') - pp.cementBags, ref: pp.id, user: user.name, note: pp.modelId });
        s.stockLedger.push({ id: 'SL-' + (s.stockLedger.length + 1), date: pp.date, type: 'Paver Usage', siteId: 'SP', materialId: 'M11', qtyDelta: -pp.msandCft, balance: U.stockBalance('SP', 'M11') - pp.msandCft, ref: pp.id, user: user.name, note: pp.modelId });
        s.stockLedger.push({ id: 'SL-' + (s.stockLedger.length + 1), date: pp.date, type: 'Paver Usage', siteId: 'SP', materialId: 'M9', qtyDelta: -pp.aggCft, balance: U.stockBalance('SP', 'M9') - pp.aggCft, ref: pp.id, user: user.name, note: pp.modelId });
        U.toast('Paver batch approved; raw materials deducted & blocks added to Curing.');
        render();
      }
    } else if (act === 'reject-paver') {
      openConfirm('Reject Paver Batch', 'Provide rejection reason.', true, function (reason) {
        var ppR = s.paverProduction.find(function (x) { return x.id === id; });
        ppR.status = 'Rejected';
        U.logHistory(user, ppR.id, 'status', 'Pending', 'Rejected', reason);
        U.toast('Batch rejected.'); render();
      });
    } else if (act === 'mark-cured') {
      var pc = s.paverProduction.find(function (x) { return x.id === id; });
      if (pc) { pc.stage = 'Ready'; U.toast('Batch moved to Ready Stock.'); render(); }
    } else if (act === 'open-paver-dispatch') {
      var statsP = U.paverStats().filter(function (x) { return x.ready > 0; });
      openDrawer('Dispatch Paver Blocks to Site', '<form id="disp-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-group"><label class="form-label">Model (Ready Stock) *</label><select class="select" name="modelId">' + statsP.map(function (st) { return '<option value="' + st.model.id + '">' + U.esc(st.model.name) + ' (Ready: ' + st.ready + ')</option>'; }).join('') + '</select></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Quantity *</label><input type="number" min="1" class="input" name="qty" required /></div>' +
        '<div class="form-group"><label class="form-label">Destination Site *</label><select class="select" name="siteId">' + s.sites.filter(function (x) { return !x.isPaverUnit; }).map(function (x) { return '<option value="' + x.id + '">' + U.esc(x.name) + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="form-group"><label class="form-label">Vehicle *</label><select class="select" name="vehicleId">' + s.vehicles.map(function (v) { return '<option value="' + v.id + '">' + U.esc(v.number + ' · ' + v.type) + '</option>'; }).join('') + '</select></div>' +
        '<div id="disp-err" class="form-error" style="display:none"></div>' +
        '<button type="submit" class="btn btn-primary">Confirm Dispatch</button></form>');
      document.getElementById('disp-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        var mid = fd.get('modelId'), q = Number(fd.get('qty'));
        var avail = U.paverStats().find(function (x) { return x.model.id === mid; });
        if (!avail || q > avail.ready) {
          var err = document.getElementById('disp-err');
          err.textContent = 'Dispatch quantity exceeds ready stock.'; err.style.display = 'block'; return;
        }
        s.paverDispatches.push({ id: 'PD-' + (s.paverDispatches.length + 101), date: s.today, modelId: mid, qty: q, siteId: fd.get('siteId'), vehicleId: fd.get('vehicleId'), confirmedBySite: true });
        closeDrawer(); U.toast('Dispatched ' + q + ' blocks to ' + U.siteName(fd.get('siteId')) + '.'); render();
      };
    } else if (act === 'open-add-bill') {
      var unbilledR = s.materialReceipts.filter(function (r) { return r.status === 'Approved' && r.stage === 'Received'; });
      if (unbilledR.length === 0) return U.toast('No approved unbilled receipts available.', true);
      var firstR = unbilledR[0];
      var firstMat = U.materialById(firstR.lines[0].materialId);
      var firstQty = firstR.lines[0].qty;
      openDrawer('Add Purchase Bill', '<form id="bill-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-group"><label class="form-label">Choose Approved Receipt *</label><select class="select" id="bill-rec" name="receiptId">' +
          unbilledR.map(function (r) {
            var m = U.materialById(r.lines[0].materialId);
            return '<option value="' + r.id + '">' + U.esc(r.receiptNo + ' · ' + U.supplierName(r.supplierId) + ' · ' + U.siteName(r.siteId) + ' (' + r.lines[0].qty + ' ' + (m ? m.unit : '') + ')') + '</option>';
          }).join('') +
        '</select></div>' +
        '<div id="bill-auto-meta" class="detail-kv"><div class="detail-k">Supplier</div><div class="detail-v" id="bm-sup">' + U.esc(U.supplierName(firstR.supplierId)) + '</div><div class="detail-k">Site</div><div class="detail-v" id="bm-site">' + U.esc(U.siteName(firstR.siteId)) + '</div><div class="detail-k">Material</div><div class="detail-v" id="bm-mat">' + U.esc(firstMat ? firstMat.name : '') + '</div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Bill Number *</label><input class="input" name="billNo" required placeholder="e.g. SBC-2026-1042" /></div>' +
        '<div class="form-group"><label class="form-label">Bill Date *</label><input type="date" class="input" name="date" value="' + s.today + '" required /></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Billed Quantity *</label><input type="number" class="input" id="bill-qty" name="qtyBilled" value="' + firstQty + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Rate per Unit (₹) *</label><input type="number" step="0.01" class="input" id="bill-rate" name="rate" required /></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">GST % *</label><input type="number" class="input" id="bill-gst" name="gstRate" value="18" required /></div>' +
        '<div class="form-group"><label class="form-label">Calculated Bill Total</label><div id="bill-total-preview" class="kpi-value" style="font-size:20px;padding-top:6px">₹0</div></div></div>' +
        '<div id="bill-mismatch-warn" class="alert-banner" style="display:none">Quantity mismatch against receipt!</div>' +
        '<button type="submit" class="btn btn-primary">Save Purchase Bill</button></form>');

      var recSel = document.getElementById('bill-rec');
      var qtyIn = document.getElementById('bill-qty');
      var rateIn = document.getElementById('bill-rate');
      var gstIn = document.getElementById('bill-gst');
      var calcPreview = function () {
        var rObj = s.materialReceipts.find(function (x) { return x.id === recSel.value; });
        var qO = rObj ? rObj.lines[0].qty : 0;
        var qB = Number(qtyIn.value || 0);
        var rt = Number(rateIn.value || 0);
        var gs = Number(gstIn.value || 0);
        var base = qB * rt;
        var tot = Math.round(base * (1 + gs / 100));
        document.getElementById('bill-total-preview').textContent = U.formatINR(tot);
        document.getElementById('bill-mismatch-warn').style.display = qB !== qO ? 'flex' : 'none';
      };
      recSel.onchange = function () {
        var rObj = s.materialReceipts.find(function (x) { return x.id === recSel.value; });
        if (!rObj) return;
        var m = U.materialById(rObj.lines[0].materialId);
        document.getElementById('bm-sup').textContent = U.supplierName(rObj.supplierId);
        document.getElementById('bm-site').textContent = U.siteName(rObj.siteId);
        document.getElementById('bm-mat').textContent = m ? m.name : '';
        qtyIn.value = rObj.lines[0].qty;
        calcPreview();
      };
      qtyIn.oninput = rateIn.oninput = gstIn.oninput = calcPreview;
      document.getElementById('bill-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        var rObj = s.materialReceipts.find(function (x) { return x.id === fd.get('receiptId'); });
        if (!rObj || rObj.status !== 'Approved' || rObj.stage !== 'Received') return U.toast('Receipt cannot be billed.', true);
        var dt = fd.get('date');
        if (U.isMonthLocked(dt)) return U.toast('Month is locked.', true);
        var qB = Number(fd.get('qtyBilled')), rt = Number(fd.get('rate')), gs = Number(fd.get('gstRate'));
        var base = Math.round(qB * rt), gstAmt = Math.round(base * gs / 100), total = base + gstAmt;
        var m = U.materialById(rObj.lines[0].materialId);
        s.purchaseBills.push({ id: 'PBILL-' + (s.purchaseBills.length + 401), billNo: fd.get('billNo'), date: dt, supplierId: rObj.supplierId, siteId: rObj.siteId, receiptId: rObj.id, receiptNo: rObj.receiptNo, materialName: m ? m.name : '', qtyOrdered: rObj.lines[0].qty, qtyBilled: qB, rate: rt, baseAmount: base, gstRate: gs, gstAmount: gstAmt, tdsAmount: 0, total: total, billPhoto: 'Bill_' + fd.get('billNo') + '.svg', exportedToTally: false });
        rObj.stage = 'Billed';
        closeDrawer(); U.toast('Purchase Bill saved (' + U.formatINR(total) + ').'); render();
      };
    } else if (act === 'view-bill') {
      var b = s.purchaseBills.find(function (x) { return x.id === id; });
      if (b) {
        var pd = U.billPaidAmount(b.id);
        openDrawer('Purchase Bill ' + b.billNo, '<div class="detail-kv"><div class="detail-k">Supplier</div><div class="detail-v">' + U.esc(U.supplierName(b.supplierId)) + '</div><div class="detail-k">Site</div><div class="detail-v">' + U.esc(U.siteName(b.siteId)) + '</div><div class="detail-k">Receipt</div><div class="detail-v">' + U.esc(b.receiptNo) + '</div><div class="detail-k">Qty / Rate</div><div class="detail-v num">' + b.qtyBilled + ' × ' + U.formatINR(b.rate) + '</div><div class="detail-k">GST (' + b.gstRate + '%)</div><div class="detail-v num">' + U.formatINR(b.gstAmount) + '</div><div class="detail-k">Total</div><div class="detail-v num">' + U.formatINR(b.total) + '</div><div class="detail-k">Paid / Balance</div><div class="detail-v num">' + U.formatINR(pd) + ' / ' + U.formatINR(b.total - pd) + '</div></div>');
      }
    } else if (act === 'view-supplier') {
      var sup = s.suppliers.find(function (x) { return x.id === id; });
      if (!sup) return;
      var hideAmt = user.role === 'Office';
      var sBills = s.purchaseBills.filter(function (x) { return x.supplierId === sup.id; });
      var sPays = s.supplierPayments.filter(function (x) { return x.supplierId === sup.id; });
      var stS = U.supplierStats(sup.id);
      openDrawer(sup.name, '<div class="detail-kv"><div class="detail-k">Contact</div><div class="detail-v">' + U.esc(sup.contact) + '</div><div class="detail-k">GSTIN</div><div class="detail-v">' + U.esc(sup.gstin) + '</div>' + (hideAmt ? '' : '<div class="detail-k">Balance Due</div><div class="detail-v num">' + U.formatINR(stS.balance) + '</div>') + '</div>' +
        (hideAmt ? '<div class="desc-strip card">Financial amounts are hidden for Office Staff.</div>' :
          '<div class="card section-card"><div class="kpi-label">Bills &amp; Payments</div>' +
          sBills.map(function (x) { return '<div style="padding:6px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between"><span>Bill ' + U.esc(x.billNo) + ' (' + U.formatDate(x.date) + ')</span><strong class="num">+' + U.formatINR(x.total) + '</strong></div>'; }).join('') +
          sPays.map(function (x) { return '<div style="padding:6px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between"><span>Payment ' + U.esc(x.reference) + ' (' + U.esc(x.mode) + ')</span><strong class="num" style="color:var(--green-text)">-' + U.formatINR(x.amount) + '</strong></div>'; }).join('') +
          '</div>'),
        (!hideAmt && U.canEdit(user.role, 'suppliers') ? '<button class="btn btn-sm btn-primary" data-action="open-record-payment" data-id="' + sup.id + '">Record Payment</button>' : ''));
    } else if (act === 'open-add-supplier') {
      openDrawer('Add Supplier', '<form id="sup-form" style="display:flex;flex-direction:column;gap:12px"><div class="form-group"><label class="form-label">Supplier Name *</label><input class="input" name="name" required /></div><div class="form-group"><label class="form-label">Contact &amp; City *</label><input class="input" name="contact" required /></div><div class="form-group"><label class="form-label">GSTIN *</label><input class="input" name="gstin" required /></div><div class="form-group"><label class="form-label">Opening Balance (₹)</label><input type="number" class="input" name="opening" value="0" /></div><button type="submit" class="btn btn-primary">Save Supplier</button></form>');
      document.getElementById('sup-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        s.suppliers.push({ id: 'SUP' + (s.suppliers.length + 1), name: fd.get('name'), contact: fd.get('contact'), gstin: fd.get('gstin'), openingBalance: Number(fd.get('opening') || 0) });
        closeDrawer(); U.toast('Supplier added.'); render();
      };
    } else if (act === 'open-record-payment') {
      var unpaidBills = s.purchaseBills.filter(function (b) {
        var bal = b.total - U.billPaidAmount(b.id);
        return bal > 0 && (!id || b.supplierId === id);
      });
      if (unpaidBills.length === 0) return U.toast('No unpaid bills available.', true);
      openDrawer('Record Supplier Payment', '<form id="pay-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-group"><label class="form-label">Select Bill *</label><select class="select" name="billId">' +
          unpaidBills.map(function (b) {
            var bal = b.total - U.billPaidAmount(b.id);
            return '<option value="' + b.id + '">' + U.esc(b.billNo + ' · ' + U.supplierName(b.supplierId)) + ' (Due: ' + U.formatINR(bal) + ')</option>';
          }).join('') +
        '</select></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Amount (₹) *</label><input type="number" min="1" class="input" name="amount" required /></div>' +
        '<div class="form-group"><label class="form-label">Date *</label><input type="date" class="input" name="date" value="' + s.today + '" required /></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Mode</label><select class="select" name="mode"><option>NEFT</option><option>RTGS</option><option>UPI</option><option>Cheque</option><option>Cash</option></select></div>' +
        '<div class="form-group"><label class="form-label">UTR / Reference *</label><input class="input" name="reference" required placeholder="UTR-..." /></div></div>' +
        '<div id="pay-err" class="form-error" style="display:none"></div>' +
        '<button type="submit" class="btn btn-primary">Record Payment</button></form>');
      document.getElementById('pay-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        var bObj = s.purchaseBills.find(function (x) { return x.id === fd.get('billId'); });
        var amt = Number(fd.get('amount'));
        var supDue = U.supplierStats(bObj.supplierId).balance;
        if (amt > supDue) {
          var err = document.getElementById('pay-err');
          err.textContent = 'Cannot allow overpayment (Supplier balance: ' + U.formatINR(supDue) + ').'; err.style.display = 'block'; return;
        }
        s.supplierPayments.push({ id: 'SPAY-' + (s.supplierPayments.length + 501), date: fd.get('date'), supplierId: bObj.supplierId, billId: bObj.id, billNo: bObj.billNo, amount: amt, mode: fd.get('mode'), reference: fd.get('reference'), exportedToTally: false });
        var recObj = s.materialReceipts.find(function (r) { return r.id === bObj.receiptId; });
        if (recObj && (bObj.total - U.billPaidAmount(bObj.id)) <= 0) recObj.stage = 'Paid';
        closeDrawer(); U.toast('Payment recorded (' + U.formatINR(amt) + ').'); render();
      };
    } else if (act === 'open-topup-cash') {
      var engs = s.users.filter(function (u) { return u.role === 'Engineer' && u.status === 'Active'; });
      openDrawer('Top Up Site Cash', '<form id="topup-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-group"><label class="form-label">Engineer *</label><select class="select" name="engineerId">' + engs.map(function (u) { return '<option value="' + u.id + '">' + U.esc(u.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label class="form-label">Site *</label><select class="select" name="siteId">' + s.sites.filter(function (x) { return !x.isPaverUnit; }).map(function (x) { return '<option value="' + x.id + '">' + U.esc(x.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Amount (₹) *</label><input type="number" min="1" class="input" name="amount" required /></div>' +
        '<div class="form-group"><label class="form-label">Date *</label><input type="date" class="input" name="date" value="' + s.today + '" required /></div></div>' +
        '<div class="form-group"><label class="form-label">Reference *</label><input class="input" name="reference" required placeholder="IMPS / Cash Voucher" /></div>' +
        '<button type="submit" class="btn btn-primary">Add Top-up</button></form>');
      document.getElementById('topup-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        s.cashTopups.push({ id: 'CT-' + (s.cashTopups.length + 101), date: fd.get('date'), engineerId: fd.get('engineerId'), siteId: fd.get('siteId'), amount: Number(fd.get('amount')), reference: fd.get('reference'), linkedRequestId: '' });
        closeDrawer(); U.toast('Site cash topped up.'); render();
      };
    } else if (act === 'open-reconcile-cash') {
      var engsR = s.users.filter(function (u) { return u.role === 'Engineer'; });
      var sysBal = U.engineerCashStats(engsR[0].id).inHand;
      openDrawer('Reconcile Site Cash', '<form id="recash-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-group"><label class="form-label">Engineer</label><select class="select" id="rc-eng" name="engineerId">' + engsR.map(function (u) { return '<option value="' + u.id + '">' + U.esc(u.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="detail-kv"><div class="detail-k">System Balance</div><div class="detail-v num" id="rc-sys">' + U.formatINR(sysBal) + '</div><div class="detail-k">Difference</div><div class="detail-v num" id="rc-diff">₹0</div></div>' +
        '<div class="form-group"><label class="form-label">Counted Physical Cash (₹) *</label><input type="number" id="rc-counted" class="input" name="counted" value="' + sysBal + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Note</label><input class="input" name="note" placeholder="Verification remark" /></div>' +
        '<button type="submit" class="btn btn-primary">Save Reconciliation</button></form>');
      var updateRc = function () {
        var bVal = U.engineerCashStats(document.getElementById('rc-eng').value).inHand;
        var cnt = Number(document.getElementById('rc-counted').value || 0);
        document.getElementById('rc-sys').textContent = U.formatINR(bVal);
        document.getElementById('rc-diff').textContent = U.formatINR(cnt - bVal);
      };
      document.getElementById('rc-eng').onchange = updateRc;
      document.getElementById('rc-counted').oninput = updateRc;
      document.getElementById('recash-form').onsubmit = function (e) {
        e.preventDefault();
        U.logHistory(user, 'CASH-RECON', 'counted', document.getElementById('rc-sys').textContent, U.formatINR(document.getElementById('rc-counted').value), 'Cash reconciliation');
        closeDrawer(); U.toast('Cash reconciliation logged.'); render();
      };
    } else if (act === 'mark-wage-paid') {
      var wg = s.wageRuns.find(function (x) { return x.id === id; });
      if (wg) { wg.status = 'Paid'; wg.paidDate = s.today; U.toast('Wages marked paid.'); render(); }
    } else if (act === 'open-add-wage-run') {
      openDrawer('Generate Labour Wage Run', '<form id="wage-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-group"><label class="form-label">Worker *</label><select class="select" name="workerId">' + s.workers.filter(function (w) { return w.active; }).map(function (w) { return '<option value="' + w.id + '">' + U.esc(w.name + ' · ' + U.siteName(w.siteId) + ' (' + U.formatINR(w.dailyRate) + '/d)') + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Days Worked *</label><input type="number" step="0.5" min="0.5" class="input" name="days" value="6" required /></div>' +
        '<div class="form-group"><label class="form-label">Overtime Hours</label><input type="number" step="0.5" min="0" class="input" name="overtime" value="0" /></div></div>' +
        '<div class="form-group"><label class="form-label">Advances to Deduct (₹)</label><input type="number" min="0" class="input" name="advances" value="0" /></div>' +
        '<button type="submit" class="btn btn-primary">Create Wage Entry</button></form>');
      document.getElementById('wage-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        var wk = U.workerById(fd.get('workerId'));
        var calc = U.computeWorkerWage(wk, fd.get('days'), fd.get('overtime'), fd.get('advances'));
        s.wageRuns.push({ id: 'WG-' + (s.wageRuns.length + 101), period: '2026-12-08 to 2026-12-12', siteId: wk.siteId, workerId: wk.id, days: Number(fd.get('days')), overtime: Number(fd.get('overtime')), rate: wk.dailyRate, gross: calc.gross, advances: calc.advances, net: calc.net, status: 'Pending', paidDate: '' });
        closeDrawer(); U.toast('Wage run created (Net: ' + U.formatINR(calc.net) + ').'); render();
      };
    } else if (act === 'open-add-vehicle-cost') {
      openDrawer('Add Vehicle Cost', '<form id="vc-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-group"><label class="form-label">Vehicle *</label><select class="select" name="vehicleId">' + s.vehicles.map(function (v) { return '<option value="' + v.id + '">' + U.esc(v.number + ' · ' + v.type) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Site *</label><select class="select" name="siteId">' + s.sites.filter(function (x) { return !x.isPaverUnit; }).map(function (x) { return '<option value="' + x.id + '">' + U.esc(x.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label class="form-label">Type *</label><select class="select" name="type"><option>Rent</option><option>Service</option><option>Repair</option><option>Maintenance</option></select></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Amount (₹) *</label><input type="number" min="1" class="input" name="amount" required /></div>' +
        '<div class="form-group"><label class="form-label">Bill Ref *</label><input class="input" name="billNo" required /></div></div>' +
        '<button type="submit" class="btn btn-primary">Save Vehicle Cost</button></form>');
      document.getElementById('vc-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        s.vehicleCosts.push({ id: 'VC-' + (s.vehicleCosts.length + 101), date: s.today, vehicleId: fd.get('vehicleId'), siteId: fd.get('siteId'), type: fd.get('type'), amount: Number(fd.get('amount')), billNo: fd.get('billNo') });
        closeDrawer(); U.toast('Vehicle cost added.'); render();
      };
    } else if (act === 'open-add-interest') {
      openDrawer('Add Working Capital Interest', '<form id="ic-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-group"><label class="form-label">Lender *</label><input class="input" name="lender" required /></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Principal (₹) *</label><input type="number" class="input" name="principal" required /></div>' +
        '<div class="form-group"><label class="form-label">Rate % *</label><input type="number" step="0.1" class="input" name="rate" required /></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Month *</label><input type="month" class="input" name="month" value="2026-12" required /></div>' +
        '<div class="form-group"><label class="form-label">Interest Amount (₹) *</label><input type="number" class="input" name="interestAmount" required /></div></div>' +
        '<button type="submit" class="btn btn-primary">Save Interest</button></form>');
      document.getElementById('ic-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        s.interestCosts.push({ id: 'IC-' + (s.interestCosts.length + 101), lender: fd.get('lender'), principal: Number(fd.get('principal')), rate: Number(fd.get('rate')), month: fd.get('month'), interestAmount: Number(fd.get('interestAmount')), status: 'Pending' });
        closeDrawer(); U.toast('Interest entry recorded.'); render();
      };
    } else if (act === 'export-tally-csv') {
      var ym = window.HW.filters.month_close.month;
      var lines = ['VoucherType,Number,Date,Party,Site,Total'];
      s.purchaseBills.filter(function (b) { return b.date.slice(0, 7) === ym; }).forEach(function (b) {
        lines.push(['Purchase', b.billNo, b.date, U.supplierName(b.supplierId), U.siteName(b.siteId), b.total].join(','));
      });
      s.supplierPayments.filter(function (p) { return p.date.slice(0, 7) === ym; }).forEach(function (p) {
        lines.push(['Payment', p.reference, p.date, U.supplierName(p.supplierId), '', p.amount].join(','));
      });
      U.downloadFile('Headway_Tally_' + ym + '.csv', lines.join('\n'), 'text/csv;charset=utf-8');
      U.toast('CSV exported for ' + U.formatMonth(ym));
    } else if (act === 'export-tally-xml') {
      var ymX = window.HW.filters.month_close.month;
      var bs = s.purchaseBills.filter(function (b) { return b.date.slice(0, 7) === ymX; });
      var ps = s.supplierPayments.filter(function (p) { return p.date.slice(0, 7) === ymX; });
      var xml = U.buildTallyXml(bs, ps, s.company.name);
      bs.forEach(function (b) { b.exportedToTally = true; });
      ps.forEach(function (p) { p.exportedToTally = true; });
      U.downloadFile('Headway_TallyPrime_' + ymX + '.xml', xml, 'application/xml;charset=utf-8');
      U.toast('TallyPrime XML vouchers exported.');
      render();
    } else if (act === 'lock-month') {
      var ymL = window.HW.filters.month_close.month;
      var pend = s.expenses.filter(function (e) { return e.date.slice(0, 7) === ymL && e.status === 'Pending'; }).length +
        s.materialReceipts.filter(function (r) { return r.date.slice(0, 7) === ymL && r.status === 'Pending'; }).length +
        s.paverProduction.filter(function (p) { return p.date.slice(0, 7) === ymL && p.status === 'Pending'; }).length;
      if (pend > 0) return U.toast('Cannot lock month while ' + pend + ' approval(s) are pending.', true);
      openConfirm('Lock Month ' + U.formatMonth(ymL), 'No entries or edits dated in this month will be allowed once locked.', false, function () {
        s.lockedMonths.push(ymL);
        U.toast(U.formatMonth(ymL) + ' locked.');
        render();
      });
    } else if (act === 'open-add-transfer') {
      openDrawer('New Transfer', '<form id="tr-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-group"><label class="form-label">Transfer Type *</label><select class="select" id="tr-tab" name="tab"><option>Vehicle</option><option>Material</option><option>Engineer</option></select></div>' +
        '<div class="form-group"><label class="form-label">What or Who *</label><input class="input" name="item" required placeholder="Vehicle No, Material, or Engineer Name" /></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">From Site *</label><select class="select" name="fromSite">' + s.sites.map(function (x) { return '<option value="' + x.id + '">' + U.esc(x.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label class="form-label">To Site *</label><select class="select" name="toSite">' + s.sites.map(function (x) { return '<option value="' + x.id + '">' + U.esc(x.name) + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Date *</label><input type="date" class="input" name="date" value="' + s.today + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Quantity (if Material)</label><input type="number" class="input" name="qty" value="1" /></div></div>' +
        '<div class="form-group"><label class="form-label">Reason *</label><input class="input" name="reason" required /></div>' +
        '<button type="submit" class="btn btn-primary">Record Transfer</button></form>');
      document.getElementById('tr-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        s.transfers.push({ id: 'TR-' + (s.transfers.length + 101), date: fd.get('date'), tab: fd.get('tab'), item: fd.get('item'), qty: Number(fd.get('qty') || 1), fromSite: fd.get('fromSite'), toSite: fd.get('toSite'), reason: fd.get('reason'), status: fd.get('tab') === 'Engineer' ? 'Received' : 'In-Transit', receivedDate: fd.get('tab') === 'Engineer' ? fd.get('date') : '' });
        closeDrawer(); U.toast('Transfer logged.'); render();
      };
    } else if (act === 'confirm-transfer-receive') {
      var trObj = s.transfers.find(function (x) { return x.id === id; });
      if (trObj) { trObj.status = 'Received'; trObj.receivedDate = s.today; U.toast('Transfer marked received at destination.'); render(); }
    } else if (act === 'view-vehicle-entries') {
      var vid = target.getAttribute('data-vid'), sidV = target.getAttribute('data-sid');
      var vehO = U.vehicleById(vid);
      var vCosts = s.vehicleCosts.filter(function (v) { return v.vehicleId === vid && v.siteId === sidV; });
      var vExps = s.expenses.filter(function (e) { return e.vehicleId === vid && e.siteId === sidV && e.status === 'Approved'; });
      openDrawer((vehO ? vehO.number : vid) + ' · ' + U.siteName(sidV),
        vCosts.map(function (c) { return '<div style="padding:8px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between"><span>' + U.formatDate(c.date) + ' · ' + U.esc(c.type) + ' (' + U.esc(c.billNo) + ')</span><strong class="num">' + U.formatINR(c.amount) + '</strong></div>'; }).join('') +
        vExps.map(function (e) { return '<div style="padding:8px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between"><span>' + U.formatDate(e.date) + ' · ' + U.esc(e.paidTo) + '</span><strong class="num">' + U.formatINR(e.amount) + '</strong></div>'; }).join(''));
    } else if (act === 'export-report-csv') {
      var rRows = ['Site,Expenses,PurchaseBills,GrossWages,VehicleCosts,TotalSpend'];
      U.visibleSites(user, false).forEach(function (st) {
        var sp = U.siteSpendBreakdown(st.id);
        rRows.push([st.name, sp.expenses, sp.bills, sp.wages, sp.vehicles, sp.total].join(','));
      });
      U.downloadFile('Headway_Site_Spend_Report.csv', rRows.join('\n'), 'text/csv;charset=utf-8');
      U.toast('Site Spend Report CSV downloaded.');
    } else if (act === 'open-add-site' || act === 'edit-site') {
      var stEdit = act === 'edit-site' ? s.sites.find(function (x) { return x.id === id; }) : null;
      var engOptsS = s.users.filter(function (u) { return u.role === 'Engineer'; }).map(function (u) { return '<option value="' + u.id + '"' + (stEdit && stEdit.engineerId === u.id ? ' selected' : '') + '>' + U.esc(u.name) + '</option>'; }).join('');
      openDrawer(stEdit ? 'Edit Site' : 'Add Site', '<form id="site-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Code *</label><input class="input" name="code" value="' + U.esc(stEdit ? stEdit.code : 'HW-S0' + s.sites.length) + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Start Date *</label><input type="date" class="input" name="startDate" value="' + U.esc(stEdit ? stEdit.startDate : s.today) + '" required /></div></div>' +
        '<div class="form-group"><label class="form-label">Site Name *</label><input class="input" name="name" value="' + U.esc(stEdit ? stEdit.name : '') + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Location *</label><input class="input" name="location" value="' + U.esc(stEdit ? stEdit.location : '') + '" required /></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Tender Value (₹) *</label><input type="number" class="input" name="tenderValue" value="' + (stEdit ? stEdit.tenderValue : 2500000) + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Site Engineer</label><select class="select" name="engineerId">' + engOptsS + '</select></div></div>' +
        '<button type="submit" class="btn btn-primary">Save Site</button></form>');
      document.getElementById('site-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        if (stEdit) {
          stEdit.code = fd.get('code'); stEdit.name = fd.get('name'); stEdit.location = fd.get('location'); stEdit.tenderValue = Number(fd.get('tenderValue')); stEdit.startDate = fd.get('startDate'); stEdit.engineerId = fd.get('engineerId');
        } else {
          s.sites.push({ id: 'S' + (s.sites.length + 1), code: fd.get('code'), name: fd.get('name'), location: fd.get('location'), tenderValue: Number(fd.get('tenderValue')), startDate: fd.get('startDate'), status: 'Active', engineerId: fd.get('engineerId'), isPaverUnit: false, budgetCost: Math.round(Number(fd.get('tenderValue')) * 0.85) });
        }
        closeDrawer(); U.toast('Site saved.'); render();
      };
    } else if (act === 'close-site') {
      var stC = s.sites.find(function (x) { return x.id === id; });
      if (stC) { stC.status = 'Closed'; U.toast(stC.name + ' closed.'); render(); }
    } else if (act === 'open-ra-bills') {
      openDrawer('Government RA Bills & Retention', '<div class="table-scroll"><table><thead><tr><th>Bill No</th><th>Site</th><th class="right">Certified</th><th class="right">Retention</th><th class="right">Net Recd</th><th>Status</th></tr></thead><tbody>' +
        s.raBills.map(function (r) { return '<tr><td><strong>' + U.esc(r.billNo) + '</strong></td><td>' + U.esc(U.siteName(r.siteId)) + '</td><td class="right num">' + U.formatINR(r.grossCertified) + '</td><td class="right num">' + U.formatINR(r.retention) + '</td><td class="right num">' + U.formatINR(r.netReceived) + '</td><td>' + U.pill(r.status) + '</td></tr>'; }).join('') +
      '</tbody></table></div>');
    } else if (act === 'open-add-user' || act === 'edit-user') {
      var ue = act === 'edit-user' ? s.users.find(function (x) { return x.id === id; }) : null;
      var siteBoxes = s.sites.filter(function (x) { return !x.isPaverUnit; }).map(function (st) {
        var chk = ue && ue.sites.indexOf(st.id) !== -1 ? ' checked' : '';
        return '<label style="display:flex;align-items:center;gap:6px;font-size:13px"><input type="checkbox" name="sites" value="' + st.id + '"' + chk + ' /> ' + U.esc(st.name) + '</label>';
      }).join('');
      openDrawer(ue ? 'Edit User' : 'Add User', '<form id="user-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Full Name *</label><input class="input" name="name" value="' + U.esc(ue ? ue.name : '') + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Phone *</label><input class="input" name="phone" value="' + U.esc(ue ? ue.phone : '') + '" required /></div></div>' +
        '<div class="form-group"><label class="form-label">Email *</label><input type="email" class="input" name="email" value="' + U.esc(ue ? ue.email : '') + '" required /></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Role *</label><select class="select" name="role">' + ['Engineer', 'Manager', 'Accountant', 'Office', 'Owner'].map(function (rl) { return '<option' + (ue && ue.role === rl ? ' selected' : '') + '>' + rl + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label class="form-label">Password *</label><input type="text" class="input" name="password" value="' + U.esc(ue ? ue.password : 'Demo@123') + '" required /></div></div>' +
        '<div class="form-group"><label class="form-label">Assigned Sites (for Engineers)</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' + siteBoxes + '</div></div>' +
        '<button type="submit" class="btn btn-primary">Save User</button></form>');
      document.getElementById('user-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        var chosenSites = fd.getAll('sites');
        if (ue) {
          ue.name = fd.get('name'); ue.phone = fd.get('phone'); ue.email = fd.get('email'); ue.role = fd.get('role'); ue.password = fd.get('password'); ue.sites = chosenSites;
        } else {
          s.users.push({ id: 'U' + (s.users.length + 1), name: fd.get('name'), email: fd.get('email'), phone: fd.get('phone'), role: fd.get('role'), sites: chosenSites, siteStartDates: {}, password: fd.get('password'), status: 'Active', monthlySalary: 35000 });
        }
        closeDrawer(); U.toast('User saved and ready to sign in.'); render();
      };
    } else if (act === 'toggle-user') {
      var tu = s.users.find(function (x) { return x.id === id; });
      if (tu) {
        if (tu.role === 'Owner' && tu.status === 'Active') {
          var activeOwners = s.users.filter(function (x) { return x.role === 'Owner' && x.status === 'Active'; }).length;
          if (activeOwners <= 1) return U.toast('Cannot disable the last active Owner.', true);
        }
        tu.status = tu.status === 'Active' ? 'Disabled' : 'Active';
        U.toast(tu.name + ' is now ' + tu.status + '.'); render();
      }
    } else if (act === 'open-add-vehicle') {
      openDrawer('Add Vehicle', '<form id="veh-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Vehicle Number *</label><input class="input" name="number" required placeholder="TN-38-..." /></div>' +
        '<div class="form-group"><label class="form-label">Type *</label><input class="input" name="type" required placeholder="Tipper / JCB / Tractor" /></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Ownership</label><select class="select" name="ownership"><option>Owned</option><option>Rented</option></select></div>' +
        '<div class="form-group"><label class="form-label">Rent Amount (₹)</label><input type="number" class="input" name="rentAmount" value="0" /></div></div>' +
        '<div class="form-group"><label class="form-label">Current Site *</label><select class="select" name="siteId">' + s.sites.filter(function (x) { return !x.isPaverUnit; }).map(function (x) { return '<option value="' + x.id + '">' + U.esc(x.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Insurance Due</label><input type="date" class="input" name="insuranceDue" value="2027-06-01" /></div>' +
        '<div class="form-group"><label class="form-label">Fitness Due</label><input type="date" class="input" name="fitnessDue" value="2027-06-01" /></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Permit Due</label><input type="date" class="input" name="permitDue" value="2027-06-01" /></div>' +
        '<div class="form-group"><label class="form-label">Service Due</label><input type="date" class="input" name="serviceDue" value="2027-03-01" /></div></div>' +
        '<button type="submit" class="btn btn-primary">Save Vehicle</button></form>');
      document.getElementById('veh-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        s.vehicles.push({ id: 'V' + (s.vehicles.length + 1), number: fd.get('number'), type: fd.get('type'), ownership: fd.get('ownership'), rentAmount: Number(fd.get('rentAmount') || 0), siteId: fd.get('siteId'), status: 'Active', insuranceDue: fd.get('insuranceDue'), fitnessDue: fd.get('fitnessDue'), permitDue: fd.get('permitDue'), serviceDue: fd.get('serviceDue') });
        closeDrawer(); U.toast('Vehicle added.'); render();
      };
    } else if (act === 'open-add-worker') {
      openDrawer('Add Worker', '<form id="wk-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Name *</label><input class="input" name="name" required /></div>' +
        '<div class="form-group"><label class="form-label">Trade *</label><input class="input" name="trade" required placeholder="Mason / Helper" /></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Daily Rate (₹) *</label><input type="number" class="input" name="dailyRate" required value="850" /></div>' +
        '<div class="form-group"><label class="form-label">Type</label><select class="select" name="type"><option>Direct</option><option>Contractor</option></select></div></div>' +
        '<div class="form-row-2"><div class="form-group"><label class="form-label">Site *</label><select class="select" name="siteId">' + s.sites.filter(function (x) { return !x.isPaverUnit; }).map(function (x) { return '<option value="' + x.id + '">' + U.esc(x.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label class="form-label">Welfare Reg. No.</label><input class="input" name="welfareNo" placeholder="Optional" /></div></div>' +
        '<button type="submit" class="btn btn-primary">Save Worker</button></form>');
      document.getElementById('wk-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        s.workers.push({ id: 'W' + (s.workers.length + 1), name: fd.get('name'), trade: fd.get('trade'), dailyRate: Number(fd.get('dailyRate')), type: fd.get('type'), siteId: fd.get('siteId'), welfareNo: fd.get('welfareNo'), active: true });
        closeDrawer(); U.toast('Worker added.'); render();
      };
    } else if (act === 'open-upload-doc') {
      openDrawer('Upload Document', '<form id="doc-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-group"><label class="form-label">Type *</label><select class="select" name="type"><option>Purchase Bill</option><option>Expense Voucher</option><option>Vehicle Fitness</option><option>Tender / NOC</option></select></div>' +
        '<div class="form-group"><label class="form-label">Linked Entry (e.g. EX-105 or Bill No) *</label><input class="input" name="linkedEntry" required /></div>' +
        '<div class="form-group"><label class="form-label">File Name *</label><input class="input" name="fileName" required placeholder="Voucher_Scan.jpg" /></div>' +
        '<button type="submit" class="btn btn-primary">Upload</button></form>');
      document.getElementById('doc-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        s.documents.push({ id: 'DOC-' + (s.documents.length + 101), type: fd.get('type'), linkedEntry: fd.get('linkedEntry'), fileName: fd.get('fileName'), uploadedBy: user.name, date: s.today });
        var expMatch = s.expenses.find(function (x) { return x.id === fd.get('linkedEntry'); });
        if (expMatch) expMatch.billPhoto = fd.get('fileName');
        closeDrawer(); U.toast('Document uploaded.'); render();
      };
    } else if (act === 'view-doc') {
      var doc = s.documents.find(function (x) { return x.id === id; });
      if (doc) openDrawer(doc.fileName, '<div class="photo-preview"><img src="' + U.svgDataUrl(doc.fileName) + '" alt="Document"/></div><div class="detail-kv"><div class="detail-k">Type</div><div class="detail-v">' + U.esc(doc.type) + '</div><div class="detail-k">Linked Entry</div><div class="detail-v">' + U.esc(doc.linkedEntry) + '</div><div class="detail-k">Uploaded By</div><div class="detail-v">' + U.esc(doc.uploadedBy) + '</div></div>');
    } else if (act === 'sa-run-backup') {
      s.systemHealth.backups.unshift({ id: 'BK-' + (902 + s.systemHealth.backups.length), date: s.today + ' 09:15', size: '18.6 MB', status: 'Verified' });
      s.systemHealth.lastBackup = 'Just now';
      U.toast('Backup snapshot completed and verified.');
      render();
    } else if (act === 'sa-restore-test') {
      U.toast('Restore test passed: checksums verified in 1.2s.');
    } else if (act === 'open-add-support') {
      openDrawer('Request Support Access', '<form id="supacc-form" style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-group"><label class="form-label">Reason *</label><textarea class="textarea" name="reason" required></textarea></div>' +
        '<div class="form-group"><label class="form-label">Scope *</label><select class="select" name="scope"><option>Read-only Accounts & Change History</option><option>Read-only All Modules</option><option>Configuration Audit</option></select></div>' +
        '<div class="form-group"><label class="form-label">Duration</label><select class="select" name="duration"><option>2 hours</option><option>4 hours</option><option>24 hours</option></select></div>' +
        '<button type="submit" class="btn btn-primary">Send Request to Owner</button></form>');
      document.getElementById('supacc-form').onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        s.supportRequests.unshift({ id: 'SR-' + (s.supportRequests.length + 101), date: s.today, reason: fd.get('reason'), scope: fd.get('scope'), duration: fd.get('duration'), status: 'Pending', expiry: 'Pending Owner approval' });
        closeDrawer(); U.toast('Support access requested. Owner can approve from Dashboard.'); render();
      };
    } else if (act === 'owner-support-approve' || act === 'owner-support-reject') {
      var sr = s.supportRequests.find(function (x) { return x.id === id; });
      if (sr) {
        sr.status = act === 'owner-support-approve' ? 'Approved' : 'Rejected';
        sr.expiry = sr.status === 'Approved' ? '12 Dec 2026, 20:00' : 'Denied';
        U.toast('Support access ' + sr.status.toLowerCase() + '.');
        render();
      }
    } else if (act === 'view-support-summary') {
      var srV = s.supportRequests.find(function (x) { return x.id === id; });
      if (srV) openDrawer('Approved Support Scope (' + srV.id + ')', '<div class="detail-kv"><div class="detail-k">Scope</div><div class="detail-v">' + U.esc(srV.scope) + '</div><div class="detail-k">Expiry</div><div class="detail-v">' + U.esc(srV.expiry) + '</div><div class="detail-k">Active Sites</div><div class="detail-v">' + s.sites.length + '</div><div class="detail-k">Purchase Bills</div><div class="detail-v">' + s.purchaseBills.length + '</div></div>', '<button class="btn btn-sm btn-danger-outline" data-action="end-support-session" data-id="' + srV.id + '">End Session</button>');
    } else if (act === 'end-support-session') {
      var srE = s.supportRequests.find(function (x) { return x.id === id; });
      if (srE) { srE.status = 'Expired'; closeDrawer(); U.toast('Support session ended.'); render(); }
    }
  });

  /* Filter Inputs Delegation */
  document.addEventListener('input', function (ev) {
    var attr = ev.target.getAttribute('data-filter');
    if (!attr) return;
    var p = attr.split(':');
    window.HW.filters[p[0]][p[1]] = ev.target.value;
    render();
    // Restore focus for search inputs
    var same = document.querySelector('[data-filter="' + attr + '"]');
    if (same && same.tagName === 'INPUT' && same.type !== 'date' && same.type !== 'month') {
      same.focus();
      var len = same.value.length;
      if (same.setSelectionRange) same.setSelectionRange(len, len);
    }
  });

  document.addEventListener('change', function (ev) {
    var attr = ev.target.getAttribute('data-filter');
    if (!attr) return;
    var p = attr.split(':');
    window.HW.filters[p[0]][p[1]] = ev.target.value;
    render();
  });

  window.addEventListener('hashchange', render);
  render();
})();
