/* ============================================================================
 * 全学段 AI 互动学习乐园 · 统一云端家庭登录与全年级实时同步 SDK
 * - 自动识别后端地址：
 *   1) 在 edu.72-61-153-108.sslip.io 或 localhost/局域网访问 → 同源 /api/*
 *   2) 在 leyin-lin.github.io 访问 → 跨域 HTTPS 直连 https://edu.72-61-153-108.sslip.io/api/*
 *   3) 双击本地 file:// 打开 → 自动降级为离线模式
 * - 统一管理 k2(中班) / g2(二年级) / g4(四年级) / g7(初一) 会话与进度云端自动同步
 * ============================================================================ */
(function () {
  const CLOUD_ORIGIN = 'https://edu.72-61-153-108.sslip.io';
  const SESSION_KEY = 'edu_hub_cloud_session_v1';
  const G7_SESSION_KEY = 'grade7_bgh_session_v1';
  const RECENT_KEY = 'edu_hub_recent_accounts_v1';
  const LOCAL_OWNER_KEY = 'edu_hub_local_owner_v1';

  const GRADE_KEYS = {
    k2: { main: 'k2_preschool_sci_v1', v4: 'k2_preschool_v4_points' },
    g2: { main: 'g2_lego_edu_v2', v4: 'g2_lego_v4_points_mall' },
    g4: { main: 'g4_bs_pep_pdd_v1' }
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
    const h = window.location.hostname || '';
    if (
      h === 'edu.72-61-153-108.sslip.io' ||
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
    const res = await fetch(API_BASE + path, {
      ...opts,
      headers,
      cache: 'no-store'
    });
    const data = await res.json().catch(() => ({ ok: false, error: '服务器返回异常，请稍后重试' }));
    if (res.status === 401) {
      setSession(null);
    }
    if (!res.ok || data.ok === false) {
      throw new Error(data.error || `请求失败 (${res.status})`);
    }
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
    const map = GRADE_KEYS[grade];
    if (!map) return null;
    const out = {};
    let hasAny = false;
    Object.keys(map).forEach((slot) => {
      const raw = origGetItem.call(localStorage, map[slot]);
      if (raw) {
        try {
          out[slot] = JSON.parse(raw);
          hasAny = true;
        } catch (_) {}
      }
    });
    return hasAny ? out : null;
  }

  function writeLocalGradeBundle(grade, bundle) {
    const map = GRADE_KEYS[grade];
    if (!map) return;
    Object.keys(map).forEach((slot) => {
      const val = bundle && typeof bundle === 'object' ? bundle[slot] : null;
      if (val && typeof val === 'object') {
        origSetItem.call(localStorage, map[slot], JSON.stringify(val));
      } else {
        origRemoveItem.call(localStorage, map[slot]);
      }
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
        // Different child on same device: clear stale sibling data!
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

  /* ---- Attach transparent cloud sync to k2 / g2 / g4 pages ---- */
  function attachGrade(grade) {
    if (!GRADE_KEYS[grade] || !window.location.protocol.startsWith('http')) return;
    const watchedKeys = new Set(Object.values(GRADE_KEYS[grade]));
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
        owner.updatedAt[grade] = Number(d.updatedAt) || Math.floor(Date.now() / 1000);
        setLocalOwner(owner);
        setBadge(`☁️ ${sess.user?.displayName || '孩子'} · 已同步`, '学习进度与拼多多积分已自动同步到云端');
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

    // Intercept localStorage.setItem for this grade's state keys (only when value truly changes!)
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

    async function mountHeaderAndSync() {
      const headerBar =
        document.querySelector('.header-actions') ||
        document.querySelector('.header-right') ||
        document.querySelector('.header-stats');
      const sess = getSession();

      if (headerBar && !document.getElementById('edu-cloud-pill')) {
        const pill = document.createElement('a');
        pill.id = 'edu-cloud-pill';
        pill.href = '../index.html';
        pill.className = headerBar.classList.contains('header-actions') ? 'pill-btn pill-btn--mint' : 'stat-pill stat-pill--green';
        pill.style.textDecoration = 'none';
        if (sess && sess.user) {
          pill.textContent = sess.role === 'parent'
            ? `👨‍👩‍👧 ${sess.user.displayName} · 回总控台`
            : `☁️ ${sess.user.displayName} · 云端同步`;
        } else {
          pill.textContent = '🔑 家庭登录（云端同步）';
        }
        statusBadgeEl = pill;
        headerBar.appendChild(pill);
      }

      if (!sess || !sess.token) return;

      // Verify token & pull latest cloud state for child
      try {
        const ws = await getWorkspace();
        if (!ws || !ws.user) {
          setBadge('🔑 家庭登录（云端同步）');
          return;
        }
        if (ws.user.role === 'parent') {
          setBadge(`👨‍👩‍👧 ${ws.user.displayName} · 家长预览`);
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
          // Switching to a brand new child who has no cloud data yet -> clear previous sibling's local cache!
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
            // Guest who just logged in as a fresh child -> upload their current progress to cloud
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

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountHeaderAndSync);
    } else {
      mountHeaderAndSync();
    }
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
