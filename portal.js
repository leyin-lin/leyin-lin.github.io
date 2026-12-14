/* ============================================================================
 * 全学段 AI 互动学习乐园 · 网络家庭登录与家长全学段总控台逻辑
 * ============================================================================ */
(function () {
  const CLOUD = window.EDU_CLOUD;
  const GRADE_META = {
    k2: { icon: '🧸', name: '幼儿园中班', href: './k2/' },
    g2: { icon: '🧱', name: '小学二年级', href: './g2/' },
    g4: { icon: '🚀', name: '小学四年级', href: './g4/' },
    g7: { icon: '🧭', name: '初一七年级', href: './g7/' }
  };

  let cloudOnline = false;
  let workspace = null;
  let loginRole = 'child';
  let regRole = 'parent';
  let parentPane = 'overview';
  let resetTargetChildId = '';
  let toastTimer = null;

  function notify(msg) {
    const el = document.getElementById('portal-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3400);
  }

  /* ---- Light-dismiss dialog Safari fallback (Modern Web Guidance) ---- */
  document.querySelectorAll('dialog').forEach((dlg) => {
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dlg.addEventListener('click', (e) => {
        if (e.target !== dlg) return;
        const r = dlg.getBoundingClientRect();
        if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) dlg.close();
      });
    }
  });
  document.querySelectorAll('[data-close-dialog]').forEach((b) => {
    b.addEventListener('click', () => {
      const d = document.getElementById(b.dataset.closeDialog);
      if (d && d.open) d.close();
    });
  });

  /* ---- Password visibility toggle ---- */
  document.querySelectorAll('[data-toggle-pw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const inp = document.getElementById(btn.dataset.togglePw);
      if (!inp) return;
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      btn.setAttribute('aria-pressed', String(show));
      btn.textContent = show ? '🙈 隐藏' : '👁 显示';
    });
  });

  /* ---- Auth Tab & Role Toggles ---- */
  function setAuthTab(tab) {
    const isLogin = tab === 'login';
    document.getElementById('ptab-login').setAttribute('aria-selected', String(isLogin));
    document.getElementById('ptab-register').setAttribute('aria-selected', String(!isLogin));
    document.getElementById('ppanel-login').hidden = !isLogin;
    document.getElementById('ppanel-register').hidden = isLogin;
    document.getElementById('pl-err').textContent = '';
    document.getElementById('pr-err').textContent = '';
  }
  document.getElementById('ptab-login').addEventListener('click', () => setAuthTab('login'));
  document.getElementById('ptab-register').addEventListener('click', () => setAuthTab('register'));

  function setLoginRole(r) {
    loginRole = r;
    document.querySelectorAll('.login-role-opt').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === r)));
    const sb = document.getElementById('pl-submit');
    sb.className = `btn btn--full ${r === 'parent' ? 'btn--purple' : 'btn--green'}`;
    sb.textContent = r === 'parent' ? '👨‍👩‍👧 登录家长云端总控台' : '🎓 登录孩子账号';
    document.getElementById('pl-err').textContent = '';
  }
  document.querySelectorAll('.login-role-opt').forEach((b) => b.addEventListener('click', () => setLoginRole(b.dataset.role)));

  function setRegRole(r) {
    regRole = r;
    document.querySelectorAll('.reg-role-opt').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === r)));
    const isChild = r === 'child';
    document.getElementById('pr-child-extras').hidden = !isChild;
    document.getElementById('pr-name-lbl').textContent = isChild ? '孩子昵称（如：小宝 / 小明）' : '家长称呼（如：爸爸 / 妈妈）';
    document.getElementById('pr-name').placeholder = isChild ? '例如：小宝 / 大宝' : '例如：妈妈 / 爸爸';
    document.getElementById('pr-username').placeholder = isChild ? '例如：xiaobao01' : '例如：mama88 或手机号';
    const sb = document.getElementById('pr-submit');
    sb.className = `btn btn--full ${isChild ? 'btn--green' : 'btn--purple'}`;
    sb.textContent = isChild ? '✨ 立即注册孩子账号' : '✨ 立即注册并进入家长总控台';
    document.getElementById('pr-err').textContent = '';
  }
  document.querySelectorAll('.reg-role-opt').forEach((b) => b.addEventListener('click', () => setRegRole(b.dataset.role)));

  function renderRecentAccounts() {
    const list = CLOUD.getRecentAccounts();
    const box = document.getElementById('portal-recent-box');
    const host = document.getElementById('portal-recent-list');
    host.innerHTML = '';
    if (!list.length) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    list.forEach((a) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'quick-chip';
      b.textContent = `${a.role === 'parent' ? '👨‍👩‍👧 家长' : '🎓 孩子'} · ${a.displayName} (${a.username})`;
      b.addEventListener('click', () => {
        setAuthTab('login');
        setLoginRole(a.role === 'parent' ? 'parent' : 'child');
        document.getElementById('pl-username').value = a.username;
        document.getElementById('pl-password').value = '';
        document.getElementById('pl-password').focus();
      });
      host.appendChild(b);
    });
  }

  function showPortalMode(mode) {
    document.getElementById('portal-auth-section').hidden = mode !== 'auth';
    document.getElementById('portal-child-section').hidden = mode !== 'child';
    document.getElementById('portal-parent-section').hidden = mode !== 'parent';
    document.querySelectorAll('[data-grade-card]').forEach((c) => c.classList.remove('grade-card--highlight'));
    ['k2', 'g2', 'g4', 'g7'].forEach((g) => {
      const el = document.getElementById('gstat-' + g);
      if (el) el.hidden = true;
    });
  }

  function renderChildPortal() {
    showPortalMode('child');
    const u = workspace.user;
    const defG = GRADE_META[u.defaultGrade] ? u.defaultGrade : 'g2';
    const gm = GRADE_META[defG];

    document.getElementById('pc-welcome-title').textContent = `🎓 你好，${u.displayName}（${u.gradeLabel || gm.name}）`;
    const bp = workspace.boundParent;
    const bindPill = document.getElementById('pc-bind-pill');
    const bindBox = document.getElementById('pc-bind-box');
    if (bp) {
      bindPill.textContent = `🔗 已绑定家长：${bp.displayName}`;
      bindPill.className = 'pill pill--purple';
      bindBox.hidden = true;
    } else {
      bindPill.textContent = '未绑定家长（可随时输入家庭码绑定）';
      bindPill.className = 'pill pill--orange';
      bindBox.hidden = false;
    }

    const priBtn = document.getElementById('pc-primary-grade-btn');
    priBtn.href = gm.href;
    priBtn.textContent = `${gm.icon} 立即进入我的【${gm.name}】学习屋 →`;

    const hlCard = document.querySelector(`[data-grade-card="${defG}"]`);
    if (hlCard) hlCard.classList.add('grade-card--highlight');

    const summaries = workspace.gradeSummaries || {};
    ['k2', 'g2', 'g4', 'g7'].forEach((g) => {
      const el = document.getElementById('gstat-' + g);
      const s = summaries[g];
      if (!el) return;
      if (s && (s.points > 0 || s.mastered > 0 || (s.pendingVouchers && s.pendingVouchers.length))) {
        el.hidden = false;
        const pendTxt = s.pendingVouchers?.length ? ` · ⏳ ${s.pendingVouchers.length} 张兑奖待审` : '';
        el.textContent = `☁️ 云端记录：${s.extra || `通关 ${s.mastered}/${s.total}`} · 🪙 ${s.points} 积分${pendTxt}`;
      }
    });
  }

  function setParentPane(pane) {
    parentPane = pane;
    document.querySelectorAll('.pcon-tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.pane === pane)));
    ['overview', 'children', 'account'].forEach((p) => {
      const el = document.getElementById('pcon-pane-' + p);
      if (el) el.hidden = p !== pane;
    });
  }
  document.querySelectorAll('.pcon-tab').forEach((b) => b.addEventListener('click', () => setParentPane(b.dataset.pane)));

  function renderParentPortal() {
    showPortalMode('parent');
    const u = workspace.user;
    const children = workspace.children || [];
    const gradesMap = workspace.childrenGrades || {};

    document.getElementById('pp-welcome-title').textContent = `👋 欢迎，${u.displayName}！`;
    document.getElementById('pp-family-code').textContent = u.familyCode || '------';
    const pwUser = document.getElementById('pp-pw-user');
    if (pwUser) pwUser.value = u.username || '';

    let totalPend = 0;
    children.forEach((c) => {
      const cg = gradesMap[c.id] || {};
      ['k2', 'g2', 'g4', 'g7'].forEach((g) => {
        totalPend += (cg[g]?.pendingVouchers || []).length;
      });
    });
    const pb = document.getElementById('pp-pend-badge');
    pb.textContent = String(totalPend);
    pb.hidden = totalPend === 0;

    // 1. Overview cards
    const grid = document.getElementById('pp-children-grid');
    grid.innerHTML = '';
    const bonusWrap = document.getElementById('pp-bonus-wrap');
    const bonusSel = document.getElementById('ppb-child');
    bonusSel.innerHTML = '';

    if (!children.length) {
      bonusWrap.hidden = true;
      const empty = document.createElement('div');
      empty.className = 'child-card';
      empty.innerHTML = `
        <h3>👶 还没有绑定孩子账号</h3>
        <p class="muted">点上方「👶 代建与管理孩子账号」可以直接帮中班、二年级、四年级或初一的孩子创建专属登录账号；也可以把家庭码 <strong>${u.familyCode}</strong> 发给孩子注册绑定。</p>
      `;
      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'btn btn--purple btn--sm';
      goBtn.style.width = 'fit-content';
      goBtn.textContent = '＋ 立即代建第一个孩子账号';
      goBtn.addEventListener('click', () => setParentPane('children'));
      empty.appendChild(goBtn);
      grid.appendChild(empty);
    } else {
      bonusWrap.hidden = false;
      children.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = `${c.displayName}（${c.gradeLabel || '学生'}）`;
        bonusSel.appendChild(opt);

        const cg = gradesMap[c.id] || {};
        let sumPts = 0;
        const allPend = [];
        ['k2', 'g2', 'g4', 'g7'].forEach((g) => {
          const s = cg[g] || { points: 0, mastered: 0, total: 0, pendingVouchers: [] };
          sumPts += Number(s.points || 0);
          (s.pendingVouchers || []).forEach((v) => allPend.push({ ...v, grade: g }));
        });

        const card = document.createElement('article');
        card.className = 'child-card';
        card.innerHTML = `
          <div class="child-card-head">
            <div>
              <h3>🎓 ${c.displayName} <span class="pill pill--blue">${c.gradeLabel || '学生'}</span></h3>
              <p class="muted" style="font-size:0.82rem;">登录账号：<code>${c.username}</code> · 全学段累计可用积分：<strong>${sumPts} 分</strong></p>
            </div>
            ${allPend.length ? `<span class="pill pill--orange">⏳ ${allPend.length} 张待核销</span>` : '<span class="pill pill--green">✅ 无待审兑奖</span>'}
          </div>
        `;

        const mg = document.createElement('div');
        mg.className = 'mini-grade-grid';
        ['k2', 'g2', 'g4', 'g7'].forEach((g) => {
          const s = cg[g] || { points: 0, mastered: 0, total: 0, extra: '尚未开始' };
          const gm = GRADE_META[g];
          const box = document.createElement('div');
          box.className = 'mini-grade-box';
          const detail = s.updatedAt ? (s.extra || `已通关 ${s.mastered}/${s.total}`) : '尚未开始学习';
          box.innerHTML = `<strong>${gm.icon} ${gm.name}</strong><span>${detail}</span><span>🪙 ${s.points || 0} 积分</span>`;
          mg.appendChild(box);
        });
        card.appendChild(mg);

        if (allPend.length) {
          const vbox = document.createElement('div');
          vbox.className = 'voucher-box';
          vbox.innerHTML = '<strong style="color:#9a3412; font-size:0.88rem;">🎫 待家长审批的拼多多兑换券：</strong>';
          allPend.forEach((v) => {
            const gm = GRADE_META[v.grade];
            const vi = document.createElement('div');
            vi.className = 'voucher-item';
            vi.innerHTML = `
              <div><strong>${gm.icon} [${gm.name}] ${v.name}</strong>（仅限拼多多 ¥${v.yuan} · 扣 ${v.points} 分）</div>
              <div style="color:#64748b; font-size:0.78rem;">单号：${v.id} · ${v.time || ''}</div>
            `;
            const acts = document.createElement('div');
            acts.className = 'btn-row';
            const ok = document.createElement('button');
            ok.type = 'button';
            ok.className = 'btn btn--green btn--sm';
            ok.textContent = '✅ 确认已在拼多多下单核销';
            ok.addEventListener('click', () => handleVoucherAction(c.id, v.grade, v.id, 'approve', c.displayName, v.name));
            const rej = document.createElement('button');
            rej.type = 'button';
            rej.className = 'btn btn--sm';
            rej.textContent = '↩️ 驳回退分';
            rej.addEventListener('click', () => handleVoucherAction(c.id, v.grade, v.id, 'reject', c.displayName, v.name));
            acts.append(ok, rej);
            vi.appendChild(acts);
            vbox.appendChild(vi);
          });
          card.appendChild(vbox);
        }

        grid.appendChild(card);
      });
    }

    // 2. Members list
    const mlist = document.getElementById('pp-members-list');
    mlist.innerHTML = '';
    if (!children.length) {
      mlist.innerHTML = '<p class="muted">暂未绑定任何孩子账号，可在左侧表单直接帮孩子创建！</p>';
    } else {
      children.forEach((c) => {
        const row = document.createElement('div');
        row.className = 'member-row';
        const info = document.createElement('div');
        info.innerHTML = `<strong>🎓 ${c.displayName}（${c.gradeLabel || '学生'}）</strong><div class="muted" style="font-size:0.82rem;">登录名：<code>${c.username}</code> · 注册于 ${c.createdAt || ''}</div>`;
        const btns = document.createElement('div');
        btns.className = 'btn-row';
        const rp = document.createElement('button');
        rp.type = 'button';
        rp.className = 'btn btn--purple btn--sm';
        rp.textContent = '🔑 重置密码';
        rp.addEventListener('click', () => {
          resetTargetChildId = c.id;
          document.getElementById('prp-info').textContent = `正在为「${c.displayName}」（登录账号：${c.username}）设置新密码：`;
          document.getElementById('prp-new-pw').value = '';
          document.getElementById('portal-reset-pw-dialog').showModal();
        });
        const ub = document.createElement('button');
        ub.type = 'button';
        ub.className = 'btn btn--sm';
        ub.textContent = '解绑';
        ub.addEventListener('click', async () => {
          try {
            await CLOUD.apiFetch('/api/parent/unbind-child', { method: 'POST', body: JSON.stringify({ childId: c.id }) });
            notify(`已解除与「${c.displayName}」的绑定。`);
            await refreshWorkspace(true);
          } catch (err) { notify(`❌ ${err.message}`); }
        });
        btns.append(rp, ub);
        row.append(info, btns);
        mlist.appendChild(row);
      });
    }
  }

  async function handleVoucherAction(childId, grade, voucherId, action, childName, itemName) {
    try {
      await CLOUD.apiFetch('/api/parent/voucher-action', {
        method: 'POST',
        body: JSON.stringify({ childId, grade, voucherId, action })
      });
      notify(action === 'approve'
        ? `✅ 已核销 ${childName} 的拼多多兑换券【${itemName}】，孩子端自动更新！`
        : `↩️ 已驳回并退还积分给 ${childName}！`);
      await refreshWorkspace(true);
    } catch (err) {
      notify(`❌ ${err.message}`);
    }
  }

  async function refreshWorkspace(silent = false) {
    workspace = await CLOUD.getWorkspace();
    if (!workspace || !workspace.user) {
      showPortalMode('auth');
      renderRecentAccounts();
      return;
    }
    if (workspace.user.role === 'parent') {
      renderParentPortal();
    } else {
      CLOUD.hydrateChildStatesFromWorkspace(workspace);
      renderChildPortal();
    }
    if (!silent) notify('🔄 已同步云端最新家庭进度！');
  }

  /* ---- Form Handlers ---- */
  document.getElementById('portal-login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('pl-err');
    errEl.textContent = '';
    if (!cloudOnline) { errEl.textContent = '云端服务暂未连接，请刷新页面重试！'; return; }
    try {
      const u = await CLOUD.login({
        role: loginRole,
        username: document.getElementById('pl-username').value.trim(),
        password: document.getElementById('pl-password').value
      });
      document.getElementById('pl-password').value = '';
      notify(`🎉 欢迎回来，${u.displayName}！`);
      await refreshWorkspace(true);
    } catch (err) {
      errEl.textContent = err.message || '登录失败';
    }
  });

  document.getElementById('portal-register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const errEl = document.getElementById('pr-err');
    errEl.textContent = '';
    if (!cloudOnline) { errEl.textContent = '云端服务暂未连接，请刷新页面重试！'; return; }
    try {
      const defGrade = document.getElementById('pr-grade').value;
      const gm = GRADE_META[defGrade] || GRADE_META.g2;
      const u = await CLOUD.register({
        role: regRole,
        displayName: document.getElementById('pr-name').value.trim(),
        username: document.getElementById('pr-username').value.trim(),
        password: document.getElementById('pr-password').value,
        defaultGrade: regRole === 'child' ? defGrade : 'g7',
        gradeLabel: regRole === 'child' ? gm.name : '家长',
        familyCode: regRole === 'child' ? document.getElementById('pr-code').value.trim() : ''
      });
      form.reset();
      notify(u.role === 'parent'
        ? `🎉 家长账号注册成功！您的家庭绑定码：${u.familyCode}`
        : `🎉 孩子账号注册成功，欢迎 ${u.displayName}！`);
      await refreshWorkspace(true);
    } catch (err) {
      errEl.textContent = err.message || '注册失败';
    }
  });

  document.getElementById('pc-bind-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const code = document.getElementById('pc-bind-code').value.trim();
      const d = await CLOUD.apiFetch('/api/child/bind', { method: 'POST', body: JSON.stringify({ familyCode: code }) });
      document.getElementById('pc-bind-code').value = '';
      notify(`🎉 已成功绑定家长「${d.parent?.displayName || ''}」，进度与兑奖自动云端同步！`);
      await refreshWorkspace(true);
    } catch (err) {
      notify(`❌ ${err.message}`);
    }
  });

  document.getElementById('pp-create-child-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      const defGrade = document.getElementById('ppc-grade').value;
      const gm = GRADE_META[defGrade] || GRADE_META.g2;
      const d = await CLOUD.apiFetch('/api/parent/create-child', {
        method: 'POST',
        body: JSON.stringify({
          displayName: document.getElementById('ppc-name').value.trim(),
          username: document.getElementById('ppc-user').value.trim(),
          password: document.getElementById('ppc-pw').value,
          defaultGrade: defGrade,
          gradeLabel: gm.name
        })
      });
      form.reset();
      notify(`🎉 已代建孩子账号「${d.child.displayName}」（账号：${d.child.username}）并自动绑定！`);
      await refreshWorkspace(true);
    } catch (err) {
      notify(`❌ ${err.message}`);
    }
  });

  document.getElementById('pp-bonus-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const cid = document.getElementById('ppb-child').value;
      const grade = document.getElementById('ppb-grade').value;
      const delta = Number(document.getElementById('ppb-delta').value);
      const reason = document.getElementById('ppb-reason').value.trim();
      await CLOUD.apiFetch('/api/parent/bonus-points', {
        method: 'POST',
        body: JSON.stringify({ childId: cid, grade, delta, reason })
      });
      document.getElementById('ppb-reason').value = '';
      notify(`🌟 已云端发放 ${delta > 0 ? '+' : ''}${delta} 积分，孩子端自动入账！`);
      await refreshWorkspace(true);
    } catch (err) {
      notify(`❌ ${err.message}`);
    }
  });

  document.getElementById('portal-reset-pw-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await CLOUD.apiFetch('/api/parent/reset-child-password', {
        method: 'POST',
        body: JSON.stringify({ childId: resetTargetChildId, newPassword: document.getElementById('prp-new-pw').value })
      });
      document.getElementById('portal-reset-pw-dialog').close();
      notify('🔑 孩子的新密码已生效！');
    } catch (err) {
      notify(`❌ ${err.message}`);
    }
  });

  document.getElementById('pp-change-pw-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await CLOUD.apiFetch('/api/change-password', {
        method: 'POST',
        body: JSON.stringify({
          oldPassword: document.getElementById('pp-old-pw').value,
          newPassword: document.getElementById('pp-new-pw').value
        })
      });
      form.reset();
      notify('🔐 家长登录密码已更新成功！');
    } catch (err) {
      notify(`❌ ${err.message}`);
    }
  });

  document.getElementById('pp-export-btn').addEventListener('click', async () => {
    try {
      const d = await CLOUD.apiFetch('/api/export', { method: 'GET' });
      const blob = new Blob([JSON.stringify(d.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `全学段家庭云端备份-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      notify('💾 已导出本家庭专属云端备份文件！');
    } catch (err) {
      notify(`❌ ${err.message}`);
    }
  });

  document.getElementById('pp-copy-code-btn').addEventListener('click', async () => {
    const code = workspace?.user?.familyCode || '';
    if (!code) return;
    try { if (navigator.clipboard) await navigator.clipboard.writeText(code); } catch (_) {}
    notify(`📋 家庭码「${code}」已复制！发给孩子注册绑定即可。`);
  });

  async function doLogout() {
    await CLOUD.logout();
    workspace = null;
    showPortalMode('auth');
    renderRecentAccounts();
    notify('已安全退出当前账号，可切换其他家人登录。');
  }
  document.getElementById('pc-logout-btn').addEventListener('click', doLogout);
  document.getElementById('pp-logout-btn').addEventListener('click', doLogout);
  document.getElementById('pc-refresh-btn').addEventListener('click', () => refreshWorkspace(false));
  document.getElementById('pp-refresh-btn').addEventListener('click', () => refreshWorkspace(false));

  // Periodic gentle background refresh when parent is viewing dashboard
  setInterval(() => {
    if (!cloudOnline || !workspace || workspace.user?.role !== 'parent') return;
    if (document.querySelector('dialog[open]') || document.activeElement?.tagName === 'INPUT') return;
    refreshWorkspace(true);
  }, 20000);

  /* ---- Boot ---- */
  (async function boot() {
    const badge = document.getElementById('cloud-status-badge');
    const health = await CLOUD.checkHealth();
    cloudOnline = Boolean(health && health.ok);
    if (cloudOnline) {
      badge.textContent = '☁️ 云端网络家庭版已连接 · 跨设备实时同步';
      badge.className = 'status-badge status-badge--ok';
    } else {
      badge.textContent = '💾 离线预览模式（云端暂未连接，仍可直接点开学习）';
      badge.className = 'status-badge status-badge--warn';
    }

    renderRecentAccounts();
    if (cloudOnline && CLOUD.getSession()) {
      await refreshWorkspace(true);
    } else {
      showPortalMode('auth');
      if (!CLOUD.getRecentAccounts().length) setAuthTab('register');
    }
  })();
})();
