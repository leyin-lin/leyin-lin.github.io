/* ============================================================================
 * 全学段 AI 互动学习乐园 · 统一云端家庭登录与独立学段域名实时同步 SDK
 * - 自动识别后端地址：
 *   1) 在 *.72-61-153-108.sslip.io（edu / k2 / g2 / g4 / g7）或 localhost/局域网访问 → 同源 /api/*
 *   2) 在 leyin-lin.github.io 访问 → 跨域 HTTPS 直连 https://edu.72-61-153-108.sslip.io/api/*
 *   3) 双击本地 file:// 打开 → 自动降级为离线模式
 * - 支持独立年级域名（k2/g2/g4）站内直接注册/登录/多娃管理/家长跨端核销拼多多兑奖，无需跳转其他域名
 * ============================================================================ */
(function () {
  const CLOUD_ORIGIN = 'https://edu.72-61-153-108.sslip.io';
  const SESSION_KEY = 'edu_hub_cloud_session_v1';
  const G7_SESSION_KEY = 'grade7_bgh_session_v1';
  const RECENT_KEY = 'edu_hub_recent_accounts_v1';
  const LOCAL_OWNER_KEY = 'edu_hub_local_owner_v1';

  const GRADE_INFO = {
    k2: { icon: '🧸', label: '幼儿园中班', keys: { main: 'k2_preschool_sci_v1', v4: 'k2_preschool_v4_points' } },
    g2: { icon: '🧱', label: '小学二年级', keys: { main: 'g2_lego_edu_v2', v4: 'g2_lego_v4_points_mall' } },
    g4: { icon: '🚀', label: '小学四年级', keys: { main: 'g4_bs_pep_pdd_v1' } }
  };

  const ALL_GRADE_LS_KEYS = [
    'k2_preschool_sci_v1',
    'k2_preschool_v4_points',
    'g2_lego_edu_v2',
    'g2_lego_v4_points_mall',
    'g4_bs_pep_pdd_v1'
  ];

  const origSetItem = Storage.prototype.setItem;
  const origGetItem = Storage.prototype.getItem;
  const origRemoveItem = Storage.prototype.removeItem;

  function resolveApiBase() {
    if (!window.location.protocol.startsWith('http')) return '';
    const h = (window.location.hostname || '').toLowerCase();
    if (
      h === 'edu.72-61-153-108.sslip.io' ||
      h.endsWith('.72-61-153-108.sslip.io') ||
      h === 'localhost' ||
      h === '127.0.0.1' ||
      h === '::1' ||
      /^192\.168\.\d+\.\d+$/.test(h) ||
      /^10\.\d+\.\d+\.\d+$/.test(h) ||
      /^172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+$/.test(h)
    ) {
      return '';
    }
    return CLOUD_ORIGIN;
  }

  function isStandaloneGradeDomain(grade) {
    const h = (window.location.hostname || '').toLowerCase();
    return h.startsWith(grade + '.');
  }

  const API_BASE = resolveApiBase();

  function safeJsonParse(raw, fallback) {
    try { return raw ? JSON.parse(raw) : fallback; } catch (_) { return fallback; }
  }

  function getSession() {
    const s = safeJsonParse(origGetItem.call(localStorage, SESSION_KEY), null);
    if (s && s.token) return s;
    const g7 = safeJsonParse(origGetItem.call(localStorage, G7_SESSION_KEY), null);
    if (g7 && g7.token && !String(g7.token).startsWith('local_')) return g7;
    return null;
  }

  function setSession(sess) {
    if (!sess) {
      origRemoveItem.call(localStorage, SESSION_KEY);
      origRemoveItem.call(localStorage, G7_SESSION_KEY);
      return;
    }
    const clean = {
      token: sess.token,
      userId: sess.userId || sess.user?.id || '',
      role: sess.role || sess.user?.role || '',
      user: sess.user || null
    };
    origSetItem.call(localStorage, SESSION_KEY, JSON.stringify(clean));
    origSetItem.call(localStorage, G7_SESSION_KEY, JSON.stringify({
      userId: clean.userId,
      role: clean.role,
      token: clean.token
    }));
    if (clean.user && clean.user.username) {
      rememberRecentAccount(clean.user);
    }
  }

  function getRecentAccounts() {
    const list = safeJsonParse(origGetItem.call(localStorage, RECENT_KEY), []);
    return Array.isArray(list) ? list : [];
  }

  function rememberRecentAccount(user) {
    if (!user || !user.username) return;
    const list = getRecentAccounts().filter((x) => String(x.username || '').toLowerCase() !== String(user.username).toLowerCase());
    list.unshift({
      username: user.username,
      displayName: user.displayName || user.username,
      role: user.role || 'child',
      gradeLabel: user.gradeLabel || ''
    });
    if (list.length > 8) list.length = 8;
    try { origSetItem.call(localStorage, RECENT_KEY, JSON.stringify(list)); } catch (_) {}
  }

  function getLocalOwner() {
    return safeJsonParse(origGetItem.call(localStorage, LOCAL_OWNER_KEY), { userId: '', updatedAt: {} });
  }

  function setLocalOwner(owner) {
    try { origSetItem.call(localStorage, LOCAL_OWNER_KEY, JSON.stringify(owner)); } catch (_) {}
  }

  async function apiFetch(path, opts = {}) {
    const sess = getSession();
    const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    if (sess && sess.token) headers['X-Auth-Token'] = sess.token;
    const res = await fetch(API_BASE + path, { ...opts, headers, cache: 'no-store' });
    const data = await res.json().catch(() => ({ ok: false, error: '服务器返回异常，请稍后重试' }));
    if (res.status === 401) setSession(null);
    if (!res.ok || data.ok === false) throw new Error(data.error || `请求失败 (${res.status})`);
    return data;
  }

  async function checkHealth() {
    if (!window.location.protocol.startsWith('http')) return { ok: false, mode: 'local' };
    try {
      const res = await fetch(API_BASE + '/api/health', { cache: 'no-store' });
      if (!res.ok) return { ok: false, mode: 'offline' };
      const d = await res.json();
      return d && d.ok ? { ...d, apiBase: API_BASE } : { ok: false, mode: 'offline' };
    } catch (_) {
      return { ok: false, mode: 'offline' };
    }
  }

  function readLocalGradeBundle(grade) {
    const map = GRADE_INFO[grade]?.keys;
    if (!map) return null;
    const out = {};
    let hasAny = false;
    Object.keys(map).forEach((slot) => {
      const raw = origGetItem.call(localStorage, map[slot]);
      if (raw) {
        try { out[slot] = JSON.parse(raw); hasAny = true; } catch (_) {}
      }
    });
    return hasAny ? out : null;
  }

  function writeLocalGradeBundle(grade, bundle) {
    const map = GRADE_INFO[grade]?.keys;
    if (!map) return;
    Object.keys(map).forEach((slot) => {
      const val = bundle && typeof bundle === 'object' ? bundle[slot] : null;
      if (val && typeof val === 'object') origSetItem.call(localStorage, map[slot], JSON.stringify(val));
      else origRemoveItem.call(localStorage, map[slot]);
    });
  }

  function clearAllGradeLocalStorage() {
    ALL_GRADE_LS_KEYS.forEach((k) => origRemoveItem.call(localStorage, k));
  }

  function hydrateChildStatesFromWorkspace(workspace) {
    if (!workspace || !workspace.user || workspace.user.role !== 'child') return;
    const uid = workspace.user.id;
    const prevOwner = getLocalOwner();
    const sameUser = prevOwner.userId === uid;
    const serverStates = workspace.gradeStates || {};
    const nextUpdated = {};

    ['k2', 'g2', 'g4'].forEach((g) => {
      const srv = serverStates[g];
      if (srv && srv.state && typeof srv.state === 'object') {
        writeLocalGradeBundle(g, srv.state);
        nextUpdated[g] = Number(srv.updatedAt) || 0;
      } else {
        if (!sameUser) writeLocalGradeBundle(g, null);
        nextUpdated[g] = 0;
      }
    });
    setLocalOwner({ userId: uid, updatedAt: nextUpdated });
  }

  async function register(payload) {
    const d = await apiFetch('/api/register', { method: 'POST', body: JSON.stringify(payload) });
    setSession({ token: d.token, userId: d.user.id, role: d.user.role, user: d.user });
    return d.user;
  }

  async function login(payload) {
    const d = await apiFetch('/api/login', { method: 'POST', body: JSON.stringify(payload) });
    setSession({ token: d.token, userId: d.user.id, role: d.user.role, user: d.user });
    return d.user;
  }

  async function logout() {
    try { await apiFetch('/api/logout', { method: 'POST', body: '{}' }); } catch (_) {}
    setSession(null);
    clearAllGradeLocalStorage();
    setLocalOwner({ userId: '', updatedAt: {} });
  }

  async function getWorkspace() {
    const sess = getSession();
    if (!sess) return null;
    try {
      const d = await apiFetch('/api/workspace', { method: 'GET' });
      if (d.workspace?.user) {
        setSession({ ...sess, userId: d.workspace.user.id, role: d.workspace.user.role, user: d.workspace.user });
      }
      return d.workspace;
    } catch (_) {
      return null;
    }
  }

  /* ---- Scoped CSS + Self-Contained Standalone Family Auth & Parent Modal ---- */
  function injectCloudModalStyles() {
    if (document.getElementById('edu-cloud-modal-css')) return;
    const st = document.createElement('style');
    st.id = 'edu-cloud-modal-css';
    st.textContent = `
      html.edu-standalone-mode a[href="../index.html"] { display: none !important; }
      #edu-standalone-auth-dlg {
        width: min(560px, calc(100vw - 1.25rem));
        max-height: min(88vh, 760px);
        padding: 0;
        border: 2px solid #cbd5e1;
        border-radius: 20px;
        background: #ffffff;
        color: #0f172a;
        font-family: "PingFang SC", "Microsoft YaHei UI", system-ui, sans-serif;
        box-shadow: 0 24px 60px rgba(15,23,42,0.28);
        overflow: hidden;
      }
      #edu-standalone-auth-dlg::backdrop { background: rgba(15,23,42,0.52); backdrop-filter: blur(2px); }
      .ec-head { display:flex; align-items:center; justify-content:space-between; gap:0.5rem; padding:0.9rem 1.05rem; background:linear-gradient(135deg,#eff6ff,#f5f3ff); border-bottom:1px solid #e2e8f0; }
      .ec-head h2 { margin:0; font-size:1.08rem; line-height:1.3; color:#0f172a; }
      .ec-body { padding:1rem 1.05rem; overflow-y:auto; max-height:calc(min(88vh, 760px) - 62px); }
      .ec-tabs { display:grid; grid-template-columns:1fr 1fr; gap:0.4rem; background:#e2e8f0; padding:0.28rem; border-radius:12px; margin-bottom:0.85rem; }
      .ec-tab { min-height:40px; border:0; border-radius:9px; background:transparent; color:#334155; font:inherit; font-weight:800; font-size:0.9rem; cursor:pointer; }
      .ec-tab[aria-selected="true"] { background:#fff; color:#0f172a; box-shadow:0 2px 6px rgba(15,23,42,0.08); }
      .ec-roles { display:grid; grid-template-columns:1fr 1fr; gap:0.5rem; margin-bottom:0.8rem; }
      .ec-role { padding:0.55rem 0.65rem; border-radius:12px; border:2px solid #cbd5e1; background:#fff; color:#0f172a; font:inherit; font-weight:800; font-size:0.88rem; cursor:pointer; text-align:left; }
      .ec-role span { display:block; font-size:0.75rem; font-weight:600; color:#475569; margin-top:0.1rem; }
      .ec-role[aria-pressed="true"] { border-color:#7c3aed; background:#f5f3ff; }
      .ec-fg { display:flex; flex-direction:column; gap:0.25rem; margin-bottom:0.7rem; }
      .ec-fg label { font-size:0.84rem; font-weight:800; color:#334155; }
      .ec-fg input, .ec-fg select { width:100%; min-height:42px; padding:0.45rem 0.7rem; border-radius:10px; border:1.5px solid #cbd5e1; font:inherit; font-size:0.94rem; color:#0f172a; background:#fff; box-sizing:border-box; }
      .ec-row2 { display:grid; grid-template-columns:1fr 1fr; gap:0.55rem; }
      .ec-btnrow { display:flex; flex-wrap:wrap; gap:0.45rem; align-items:center; }
      .ec-btn { display:inline-flex; align-items:center; justify-content:center; min-height:40px; padding:0.4rem 0.85rem; border-radius:11px; border:1.5px solid #cbd5e1; background:#fff; color:#0f172a; font:inherit; font-weight:800; font-size:0.88rem; cursor:pointer; }
      .ec-btn--sm { min-height:36px; padding:0.3rem 0.65rem; font-size:0.82rem; }
      .ec-btn--full { width:100%; min-height:44px; font-size:0.95rem; }
      .ec-btn--green { background:linear-gradient(135deg,#22c55e,#16a34a); border-color:transparent; color:#fff; }
      .ec-btn--blue { background:linear-gradient(135deg,#3b82f6,#2563eb); border-color:transparent; color:#fff; }
      .ec-btn--purple { background:linear-gradient(135deg,#8b5cf6,#7c3aed); border-color:transparent; color:#fff; }
      .ec-err { margin:0 0 0.55rem; color:#dc2626; font-size:0.84rem; font-weight:800; min-height:1em; }
      .ec-msg { margin:0 0 0.65rem; padding:0.5rem 0.7rem; border-radius:10px; background:#ecfdf5; border:1px solid #86efac; color:#166534; font-size:0.84rem; font-weight:700; }
      .ec-card { background:#f8fafc; border:1.5px solid #e2e8f0; border-radius:13px; padding:0.75rem; margin-bottom:0.75rem; }
      .ec-code { display:inline-block; padding:0.12rem 0.5rem; border-radius:8px; background:#ede9fe; color:#5b21b6; font-family:monospace; font-size:1.02rem; font-weight:900; letter-spacing:0.08em; }
      .ec-vitem { background:#fff7ed; border:1.5px solid #fdba74; border-radius:11px; padding:0.6rem; margin-top:0.45rem; font-size:0.84rem; display:flex; flex-direction:column; gap:0.35rem; }
      .ec-chips { display:flex; flex-wrap:wrap; gap:0.4rem; margin-top:0.4rem; }
      .ec-chip { min-height:34px; padding:0.25rem 0.6rem; border-radius:999px; border:1.5px solid #cbd5e1; background:#fff; font:inherit; font-size:0.8rem; font-weight:700; cursor:pointer; }
      @media (max-width: 520px) { .ec-row2, .ec-roles { grid-template-columns:1fr; } }
    `;
    document.head.appendChild(st);
  }

  function createStandaloneModal(grade, onStateChanged) {
    injectCloudModalStyles();
    let dlg = document.getElementById('edu-standalone-auth-dlg');
    if (dlg) return dlg;

    const gm = GRADE_INFO[grade] || { icon: '🎓', label: '学习屋' };
    dlg = document.createElement('dialog');
    dlg.id = 'edu-standalone-auth-dlg';
    dlg.setAttribute('closedby', 'any');
    dlg.setAttribute('aria-labelledby', 'ec-dlg-title');
    dlg.innerHTML = `
      <div class="ec-head">
        <h2 id="ec-dlg-title">${gm.icon} ${gm.label} · 家庭云端账号</h2>
        <button type="button" id="ec-close-btn" class="ec-btn ec-btn--sm">关闭</button>
      </div>
      <div class="ec-body" id="ec-modal-body"></div>
    `;
    document.body.appendChild(dlg);

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dlg.addEventListener('click', (e) => {
        if (e.target !== dlg) return;
        const r = dlg.getBoundingClientRect();
        if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) dlg.close();
      });
    }
    dlg.querySelector('#ec-close-btn').addEventListener('click', () => dlg.close());

    let activeTab = 'login';
    let loginRole = 'child';
    let regRole = 'parent';
    let flashMsg = '';

    async function renderModal() {
      const body = dlg.querySelector('#ec-modal-body');
      body.innerHTML = '<p style="margin:0; color:#475569;">☁️ 正在读取云端家庭账号信息…</p>';
      const ws = await getWorkspace();
      body.innerHTML = '';

      if (flashMsg) {
        const fm = document.createElement('div');
        fm.className = 'ec-msg';
        fm.textContent = flashMsg;
        body.appendChild(fm);
        flashMsg = '';
      }

      if (!ws || !ws.user) {
        renderGuestAuth(body);
      } else if (ws.user.role === 'child') {
        renderChildPanel(body, ws);
      } else {
        renderParentPanel(body, ws);
      }
    }

    function renderGuestAuth(body) {
      const intro = document.createElement('p');
      intro.style.cssText = 'margin:0 0 0.7rem; font-size:0.86rem; color:#475569;';
      intro.textContent = `登录家庭账号后，${gm.label}的学习进度、错题和拼多多兑换券将自动云端同步，手机/平板/电脑随时无缝切换！`;
      body.appendChild(intro);

      const tabs = document.createElement('div');
      tabs.className = 'ec-tabs';
      tabs.setAttribute('role', 'tablist');
      tabs.innerHTML = `
        <button type="button" role="tab" class="ec-tab" data-tab="login" aria-selected="${activeTab === 'login'}">🔑 账号登录</button>
        <button type="button" role="tab" class="ec-tab" data-tab="register" aria-selected="${activeTab === 'register'}">✨ 新用户注册</button>
      `;
      tabs.querySelectorAll('.ec-tab').forEach((b) => b.addEventListener('click', () => {
        activeTab = b.dataset.tab;
        renderModal();
      }));
      body.appendChild(tabs);

      if (activeTab === 'login') {
        const roles = document.createElement('div');
        roles.className = 'ec-roles';
        roles.innerHTML = `
          <button type="button" class="ec-role" data-role="child" aria-pressed="${loginRole === 'child'}">🎓 我是孩子<span>自动云端保存学习与积分</span></button>
          <button type="button" class="ec-role" data-role="parent" aria-pressed="${loginRole === 'parent'}">👨‍👩‍👧 我是家长<span>查进度 · 代建账号 · 核销拼多多</span></button>
        `;
        roles.querySelectorAll('.ec-role').forEach((b) => b.addEventListener('click', () => {
          loginRole = b.dataset.role;
          renderModal();
        }));
        body.appendChild(roles);

        const form = document.createElement('form');
        form.innerHTML = `
          <div class="ec-fg"><label for="ec-lu">登录账号</label><input type="text" id="ec-lu" name="username" autocomplete="username" spellcheck="false" autocapitalize="none" required minlength="2" maxlength="24" placeholder="输入登录账号"></div>
          <div class="ec-fg"><label for="ec-lp">登录密码</label><input type="password" id="ec-lp" name="password" autocomplete="current-password" required minlength="4" maxlength="32" placeholder="输入登录密码"></div>
          <p class="ec-err" id="ec-lerr" role="alert"></p>
          <button type="submit" class="ec-btn ec-btn--full ${loginRole === 'parent' ? 'ec-btn--purple' : 'ec-btn--green'}">${loginRole === 'parent' ? '👨‍👩‍👧 登录家长管理' : '🎓 登录开始学习'}</button>
        `;
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const err = form.querySelector('#ec-lerr');
          err.textContent = '';
          try {
            const u = await login({
              role: loginRole,
              username: form.querySelector('#ec-lu').value.trim(),
              password: form.querySelector('#ec-lp').value
            });
            if (u.role === 'child') {
              const newWs = await getWorkspace();
              if (newWs) hydrateChildStatesFromWorkspace(newWs);
              dlg.close();
              window.location.reload();
              return;
            }
            flashMsg = `🎉 欢迎回来，${u.displayName}！`;
            onStateChanged && onStateChanged();
            renderModal();
          } catch (ex) { err.textContent = ex.message || '登录失败'; }
        });
        body.appendChild(form);

        const recents = getRecentAccounts();
        if (recents.length) {
          const rbox = document.createElement('div');
          rbox.style.marginTop = '0.75rem';
          rbox.innerHTML = '<div style="font-size:0.8rem; font-weight:800; color:#475569;">⚡ 本设备最近登录过的账号：</div>';
          const chips = document.createElement('div');
          chips.className = 'ec-chips';
          recents.forEach((a) => {
            const c = document.createElement('button');
            c.type = 'button';
            c.className = 'ec-chip';
            c.textContent = `${a.role === 'parent' ? '👨‍👩‍👧' : '🎓'} ${a.displayName} (${a.username})`;
            c.addEventListener('click', () => {
              loginRole = a.role === 'parent' ? 'parent' : 'child';
              renderModal().then(() => {
                const inp = dlg.querySelector('#ec-lu');
                if (inp) inp.value = a.username;
                dlg.querySelector('#ec-lp')?.focus();
              });
            });
            chips.appendChild(c);
          });
          rbox.appendChild(chips);
          body.appendChild(rbox);
        }
      } else {
        const roles = document.createElement('div');
        roles.className = 'ec-roles';
        roles.innerHTML = `
          <button type="button" class="ec-role" data-role="parent" aria-pressed="${regRole === 'parent'}">👨‍👩‍👧 注册家长账号<span>自动生成 6 位专属家庭码</span></button>
          <button type="button" class="ec-role" data-role="child" aria-pressed="${regRole === 'child'}">🎓 注册孩子账号<span>可填家庭码立即绑定爸妈</span></button>
        `;
        roles.querySelectorAll('.ec-role').forEach((b) => b.addEventListener('click', () => {
          regRole = b.dataset.role;
          renderModal();
        }));
        body.appendChild(roles);

        const isChild = regRole === 'child';
        const form = document.createElement('form');
        form.innerHTML = `
          <div class="ec-fg"><label for="ec-rn">${isChild ? '孩子昵称（如：小宝）' : '家长称呼（如：妈妈 / 爸爸）'}</label><input type="text" id="ec-rn" name="displayName" autocomplete="name" required maxlength="16" placeholder="${isChild ? '例如：小宝' : '例如：妈妈'}"></div>
          <div class="ec-row2">
            <div class="ec-fg"><label for="ec-ru">设置登录账号（2–24位）</label><input type="text" id="ec-ru" name="username" autocomplete="username" spellcheck="false" autocapitalize="none" required minlength="2" maxlength="24" placeholder="${isChild ? '例如：xiaobao01' : '例如：mama88'}"></div>
            <div class="ec-fg"><label for="ec-rp">设置密码（至少4位）</label><input type="password" id="ec-rp" name="new-password" autocomplete="new-password" required minlength="4" maxlength="32" placeholder="4 位以上密码"></div>
          </div>
          ${isChild ? '<div class="ec-fg"><label for="ec-rc">家长 6 位家庭码（选填）</label><input type="text" id="ec-rc" name="familyCode" autocomplete="off" spellcheck="false" autocapitalize="characters" maxlength="8" placeholder="如：JT8A2K，可先留空"></div>' : ''}
          <p class="ec-err" id="ec-rerr" role="alert"></p>
          <button type="submit" class="ec-btn ec-btn--full ${isChild ? 'ec-btn--green' : 'ec-btn--purple'}">${isChild ? '✨ 注册孩子账号并开始学习' : '✨ 注册家长账号并生成家庭码'}</button>
        `;
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const err = form.querySelector('#ec-rerr');
          err.textContent = '';
          try {
            const u = await register({
              role: regRole,
              displayName: form.querySelector('#ec-rn').value.trim(),
              username: form.querySelector('#ec-ru').value.trim(),
              password: form.querySelector('#ec-rp').value,
              defaultGrade: grade,
              gradeLabel: isChild ? gm.label : '家长',
              familyCode: isChild ? (form.querySelector('#ec-rc')?.value.trim() || '') : ''
            });
            if (u.role === 'child') {
              const newWs = await getWorkspace();
              if (newWs) hydrateChildStatesFromWorkspace(newWs);
              dlg.close();
              window.location.reload();
              return;
            }
            flashMsg = `🎉 家长注册成功！您的家庭绑定码：${u.familyCode}`;
            onStateChanged && onStateChanged();
            renderModal();
          } catch (ex) { err.textContent = ex.message || '注册失败'; }
        });
        body.appendChild(form);
      }
    }

    function renderChildPanel(body, ws) {
      const u = ws.user;
      const bp = ws.boundParent;
      const card = document.createElement('div');
      card.className = 'ec-card';
      card.innerHTML = `
        <strong style="font-size:1rem;">🎓 ${u.displayName}（${u.gradeLabel || gm.label}）</strong>
        <p style="margin:0.3rem 0; font-size:0.85rem; color:#475569;">登录账号：<code>${u.username}</code> · ☁️ 云端自动同步已开启</p>
        <p style="margin:0; font-size:0.85rem; color:${bp ? '#166534' : '#9a3412'}; font-weight:700;">${bp ? `🔗 已绑定家长：${bp.displayName}（进度与拼多多兑奖实时互通）` : '尚未绑定家长账号，可在下方输入家长 6 位家庭码绑定！'}</p>
      `;
      body.appendChild(card);

      if (!bp) {
        const bf = document.createElement('form');
        bf.className = 'ec-card';
        bf.innerHTML = `
          <div class="ec-fg"><label for="ec-bind-code">输入家长 6 位家庭码</label><input type="text" id="ec-bind-code" name="familyCode" autocomplete="off" spellcheck="false" autocapitalize="characters" maxlength="8" required placeholder="如：JT8A2K"></div>
          <p class="ec-err" id="ec-berr" role="alert"></p>
          <button type="submit" class="ec-btn ec-btn--purple ec-btn--sm">🔗 立即绑定家长</button>
        `;
        bf.addEventListener('submit', async (e) => {
          e.preventDefault();
          const err = bf.querySelector('#ec-berr'); err.textContent = '';
          try {
            const d = await apiFetch('/api/child/bind', { method: 'POST', body: JSON.stringify({ familyCode: bf.querySelector('#ec-bind-code').value.trim() }) });
            flashMsg = `🎉 已绑定家长「${d.parent?.displayName || ''}」！`;
            renderModal();
          } catch (ex) { err.textContent = ex.message; }
        });
        body.appendChild(bf);
      }

      const acts = document.createElement('div');
      acts.className = 'ec-btnrow';
      const ref = document.createElement('button');
      ref.type = 'button'; ref.className = 'ec-btn ec-btn--blue ec-btn--sm'; ref.textContent = '🔄 刷新云端最新进度';
      ref.addEventListener('click', () => { dlg.close(); window.location.reload(); });
      const lo = document.createElement('button');
      lo.type = 'button'; lo.className = 'ec-btn ec-btn--sm'; lo.textContent = '🚪 退出 / 切换账号';
      lo.addEventListener('click', async () => { await logout(); dlg.close(); window.location.reload(); });
      acts.append(ref, lo);
      body.appendChild(acts);
    }

    function renderParentPanel(body, ws) {
      const u = ws.user;
      const children = ws.children || [];
      const gradesMap = ws.childrenGrades || {};

      const top = document.createElement('div');
      top.className = 'ec-card';
      top.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.45rem;">
          <div>
            <strong>👨‍👩‍👧 ${u.displayName}（家长管理）</strong>
            <div style="font-size:0.84rem; color:#475569; margin-top:0.2rem;">6 位家庭绑定码：<span class="ec-code">${u.familyCode}</span></div>
          </div>
          <div class="ec-btnrow">
            <button type="button" id="ec-copy-fc" class="ec-btn ec-btn--purple ec-btn--sm">📋 复制家庭码</button>
            <button type="button" id="ec-pref" class="ec-btn ec-btn--blue ec-btn--sm">🔄 刷新</button>
            <button type="button" id="ec-plo" class="ec-btn ec-btn--sm">🚪 退出</button>
          </div>
        </div>
      `;
      top.querySelector('#ec-copy-fc').addEventListener('click', async () => {
        try { if (navigator.clipboard) await navigator.clipboard.writeText(u.familyCode); } catch (_) {}
        flashMsg = `📋 已复制家庭绑定码：${u.familyCode}`;
        renderModal();
      });
      top.querySelector('#ec-pref').addEventListener('click', () => renderModal());
      top.querySelector('#ec-plo').addEventListener('click', async () => { await logout(); onStateChanged && onStateChanged(); renderModal(); });
      body.appendChild(top);

      // Children list & THIS grade's progress + Pinduoduo vouchers
      const cSec = document.createElement('div');
      cSec.className = 'ec-card';
      cSec.innerHTML = `<strong style="display:block; margin-bottom:0.45rem;">📊 孩子在【${gm.label}】的实时进度与拼多多兑奖</strong>`;
      if (!children.length) {
        cSec.innerHTML += '<p style="margin:0; font-size:0.84rem; color:#475569;">还没有绑定孩子账号，直接在下方代建一个孩子账号吧！</p>';
      } else {
        children.forEach((c) => {
          const s = (gradesMap[c.id] || {})[grade] || { points: 0, mastered: 0, total: 0, extra: '尚未开始', pendingVouchers: [] };
          const row = document.createElement('div');
          row.style.cssText = 'padding:0.55rem; background:#fff; border:1px solid #cbd5e1; border-radius:11px; margin-bottom:0.5rem;';
          row.innerHTML = `
            <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.35rem;">
              <strong>🎓 ${c.displayName}（账号：<code>${c.username}</code>）</strong>
              <span style="font-weight:800; color:#ea580c;">🪙 ${s.points || 0} 积分</span>
            </div>
            <div style="font-size:0.82rem; color:#475569; margin-top:0.2rem;">${s.updatedAt ? s.extra : '尚未在此年级开始学习'}</div>
          `;
          (s.pendingVouchers || []).forEach((v) => {
            const vi = document.createElement('div');
            vi.className = 'ec-vitem';
            vi.innerHTML = `<div><strong>🎫 ${v.name}</strong>（仅限拼多多 ¥${v.yuan} · 扣 ${v.points} 分）</div>`;
            const btns = document.createElement('div');
            btns.className = 'ec-btnrow';
            const ok = document.createElement('button');
            ok.type = 'button'; ok.className = 'ec-btn ec-btn--green ec-btn--sm'; ok.textContent = '✅ 确认拼多多已下单核销';
            ok.addEventListener('click', async () => {
              await apiFetch('/api/parent/voucher-action', { method: 'POST', body: JSON.stringify({ childId: c.id, grade, voucherId: v.id, action: 'approve' }) });
              flashMsg = `✅ 已核销 ${c.displayName} 的拼多多兑换券【${v.name}】！`;
              renderModal();
            });
            const rj = document.createElement('button');
            rj.type = 'button'; rj.className = 'ec-btn ec-btn--sm'; rj.textContent = '↩️ 驳回退分';
            rj.addEventListener('click', async () => {
              await apiFetch('/api/parent/voucher-action', { method: 'POST', body: JSON.stringify({ childId: c.id, grade, voucherId: v.id, action: 'reject' }) });
              flashMsg = `↩️ 已驳回并退还积分给 ${c.displayName}！`;
              renderModal();
            });
            btns.append(ok, rj);
            vi.appendChild(btns);
            row.appendChild(vi);
          });
          cSec.appendChild(row);
        });

        // Quick bonus form for THIS grade
        const bf = document.createElement('form');
        bf.style.cssText = 'margin-top:0.6rem; padding-top:0.55rem; border-top:1px dashed #cbd5e1;';
        bf.innerHTML = `
          <strong style="display:block; font-size:0.86rem; margin-bottom:0.4rem;">🌟 家长云端表扬加减分（直达${gm.label}积分）</strong>
          <div class="ec-row2">
            <div class="ec-fg"><label for="ec-bc">选择孩子</label><select id="ec-bc">${children.map((c) => `<option value="${c.id}">${c.displayName}</option>`).join('')}</select></div>
            <div class="ec-fg"><label for="ec-bd">分值（正加负减）</label><input type="number" id="ec-bd" value="20" required></div>
          </div>
          <div class="ec-fg"><label for="ec-br">表扬原因</label><input type="text" id="ec-br" autocomplete="off" required placeholder="如：今天表现真棒 +20分"></div>
          <button type="submit" class="ec-btn ec-btn--green ec-btn--sm">✅ 确认发分</button>
        `;
        bf.addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            await apiFetch('/api/parent/bonus-points', {
              method: 'POST',
              body: JSON.stringify({
                childId: bf.querySelector('#ec-bc').value,
                grade,
                delta: Number(bf.querySelector('#ec-bd').value),
                reason: bf.querySelector('#ec-br').value.trim()
              })
            });
            flashMsg = '🌟 云端加分已发放，孩子刷新自动入账！';
            renderModal();
          } catch (ex) { flashMsg = '❌ ' + ex.message; renderModal(); }
        });
        cSec.appendChild(bf);
      }
      body.appendChild(cSec);

      // Quick create child form for THIS grade
      const cf = document.createElement('form');
      cf.className = 'ec-card';
      cf.innerHTML = `
        <strong style="display:block; margin-bottom:0.45rem;">👶 一键代建孩子账号（自动绑定到您名下）</strong>
        <div class="ec-row2">
          <div class="ec-fg"><label for="ec-cn">孩子昵称</label><input type="text" id="ec-cn" required maxlength="16" placeholder="如：小宝"></div>
          <div class="ec-fg"><label for="ec-cu">登录账号（2–24位）</label><input type="text" id="ec-cu" spellcheck="false" autocapitalize="none" required minlength="2" maxlength="24" placeholder="如：xiaobao01"></div>
        </div>
        <div class="ec-fg"><label for="ec-cp">孩子初始密码（至少4位）</label><input type="text" id="ec-cp" required minlength="4" maxlength="32" placeholder="如：123456"></div>
        <p class="ec-err" id="ec-cerr" role="alert"></p>
        <button type="submit" class="ec-btn ec-btn--purple ec-btn--sm">✨ 创建并自动绑定该孩子</button>
      `;
      cf.addEventListener('submit', async (e) => {
        e.preventDefault();
        const err = cf.querySelector('#ec-cerr'); err.textContent = '';
        try {
          const d = await apiFetch('/api/parent/create-child', {
            method: 'POST',
            body: JSON.stringify({
              displayName: cf.querySelector('#ec-cn').value.trim(),
              username: cf.querySelector('#ec-cu').value.trim(),
              password: cf.querySelector('#ec-cp').value,
              defaultGrade: grade,
              gradeLabel: gm.label
            })
          });
          flashMsg = `🎉 已代建「${d.child.displayName}」（登录账号：${d.child.username}）并自动绑定！`;
          renderModal();
        } catch (ex) { err.textContent = ex.message; }
      });
      body.appendChild(cf);
    }

    dlg._openModal = () => {
      dlg.showModal();
      renderModal();
    };
    return dlg;
  }

  /* ---- Attach transparent cloud sync + standalone auth button to k2 / g2 / g4 ---- */
  function attachGrade(grade) {
    if (!GRADE_INFO[grade] || !window.location.protocol.startsWith('http')) return;
    const standalone = isStandaloneGradeDomain(grade);
    if (standalone) {
      document.documentElement.classList.add('edu-standalone-mode');
      injectCloudModalStyles();
    }

    const watchedKeys = new Set(Object.values(GRADE_INFO[grade].keys));
    let saveTimer = null;
    let isHydrating = false;
    let readyToPush = false;
    let statusBadgeEl = null;

    function setBadge(text, title) {
      if (!statusBadgeEl) return;
      statusBadgeEl.textContent = text;
      if (title) statusBadgeEl.title = title;
    }

    async function pushCurrentToCloud(useKeepalive = false) {
      const sess = getSession();
      if (!sess || sess.role !== 'child' || !sess.token) return;
      const bundle = readLocalGradeBundle(grade);
      if (!bundle) return;
      const payload = JSON.stringify({ state: bundle });
      if (useKeepalive) {
        try {
          fetch(API_BASE + '/api/grade-state/' + grade, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Auth-Token': sess.token },
            body: payload,
            keepalive: true
          }).catch(() => {});
        } catch (_) {}
        return;
      }
      try {
        setBadge('☁️ 同步中…');
        const d = await apiFetch('/api/grade-state/' + grade, { method: 'POST', body: payload });
        const owner = getLocalOwner();
        owner.userId = sess.userId;
        owner.updatedAt = owner.updatedAt || {};
        owner.updatedAt[grade] = Number(d.updatedAt) || Date.now();
        setLocalOwner(owner);
        setBadge(`☁️ ${sess.user?.displayName || '孩子'} · 已同步`, '学习进度与拼多多积分已自动同步到云端（点击管理账号）');
      } catch (_) {
        setBadge('☁️ 离线暂存', '网络波动，已暂存本机，联网后自动同步');
      }
    }

    function schedulePush() {
      if (isHydrating || !readyToPush) return;
      const sess = getSession();
      if (!sess || sess.role !== 'child') return;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => { pushCurrentToCloud(false); }, 650);
    }

    // Intercept localStorage.setItem ONLY when watched key's value genuinely changes
    Storage.prototype.setItem = function (k, v) {
      const key = String(k);
      const isWatched = this === localStorage && watchedKeys.has(key);
      const prev = isWatched ? origGetItem.call(localStorage, key) : null;
      origSetItem.call(this, k, v);
      if (isWatched && prev !== String(v)) {
        schedulePush();
      }
    };

    window.addEventListener('pagehide', () => {
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; pushCurrentToCloud(true); }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && saveTimer) {
        clearTimeout(saveTimer); saveTimer = null; pushCurrentToCloud(true);
      }
    });

    function refreshPillLabel() {
      const sess = getSession();
      if (sess && sess.user) {
        setBadge(
          sess.role === 'parent'
            ? `👨‍👩‍👧 ${sess.user.displayName} · 家长管理`
            : `☁️ ${sess.user.displayName} · 已同步`
        );
      } else {
        setBadge('🔑 家庭登录 / 注册');
      }
    }

    async function mountHeaderAndSync() {
      const headerBar =
        document.querySelector('.header-actions') ||
        document.querySelector('.header-right') ||
        document.querySelector('.header-stats');
      const sess = getSession();

      if (headerBar && !document.getElementById('edu-cloud-pill')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'edu-cloud-pill';
        btn.className = headerBar.classList.contains('header-actions') ? 'pill-btn pill-btn--mint' : 'stat-pill stat-pill--green';
        btn.setAttribute('aria-label', '打开家庭云端账号登录与家长管理');
        statusBadgeEl = btn;
        refreshPillLabel();
        const modal = createStandaloneModal(grade, refreshPillLabel);
        btn.addEventListener('click', () => modal._openModal());
        headerBar.appendChild(btn);
      }

      if (!sess || !sess.token) return;

      try {
        const ws = await getWorkspace();
        if (!ws || !ws.user) {
          setBadge('🔑 家庭登录 / 注册');
          return;
        }
        if (ws.user.role === 'parent') {
          setBadge(`👨‍👩‍👧 ${ws.user.displayName} · 家长管理`);
          return;
        }
        const uid = ws.user.id;
        const owner = getLocalOwner();
        const srvRes = await apiFetch('/api/grade-state/' + grade, { method: 'GET' });
        const srvUpd = Number(srvRes.updatedAt) || 0;
        const locUpd = owner.userId === uid ? (Number(owner.updatedAt?.[grade]) || 0) : 0;
        const reloadGuardKey = `edu_reloaded_${grade}_${uid}_${srvUpd}`;

        if (srvRes.state && (owner.userId !== uid || srvUpd > locUpd)) {
          isHydrating = true;
          writeLocalGradeBundle(grade, srvRes.state);
          const nextOwner = owner.userId === uid ? owner : { userId: uid, updatedAt: {} };
          nextOwner.updatedAt = nextOwner.updatedAt || {};
          nextOwner.updatedAt[grade] = srvUpd;
          setLocalOwner(nextOwner);
          isHydrating = false;
          if (!sessionStorage.getItem(reloadGuardKey)) {
            sessionStorage.setItem(reloadGuardKey, '1');
            window.location.reload();
            return;
          }
          readyToPush = true;
          setBadge(`☁️ ${ws.user.displayName} · 已同步`, '学习进度与拼多多积分已自动同步到云端');
        } else if (!srvRes.state && owner.userId !== uid) {
          const hadPrev = owner.userId && owner.userId !== uid;
          if (hadPrev) {
            isHydrating = true;
            writeLocalGradeBundle(grade, null);
            setLocalOwner({ userId: uid, updatedAt: { [grade]: 0 } });
            isHydrating = false;
            if (!sessionStorage.getItem(reloadGuardKey)) {
              sessionStorage.setItem(reloadGuardKey, '1');
              window.location.reload();
              return;
            }
            readyToPush = true;
          } else {
            setLocalOwner({ userId: uid, updatedAt: { ...(owner.updatedAt || {}), [grade]: 0 } });
            readyToPush = true;
            await pushCurrentToCloud(false);
          }
        } else {
          readyToPush = true;
          setBadge(`☁️ ${ws.user.displayName} · 已同步`, '学习进度与拼多多积分已自动同步到云端');
        }
      } catch (_) {
        readyToPush = true;
        setBadge('☁️ 离线暂存');
      }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountHeaderAndSync);
    else mountHeaderAndSync();
  }

  window.EDU_CLOUD = {
    CLOUD_ORIGIN,
    API_BASE,
    getSession,
    setSession,
    getRecentAccounts,
    rememberRecentAccount,
    apiFetch,
    checkHealth,
    register,
    login,
    logout,
    getWorkspace,
    hydrateChildStatesFromWorkspace,
    attachGrade
  };
})();
