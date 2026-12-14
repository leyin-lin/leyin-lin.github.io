/* ============================================================================
 * 初一生地史逆袭积分屋 · 家庭账号认证与双模式同步引擎
 * - 离线单机模式（直接双击 index.html / file://）：纯浏览器 localStorage，零网络报错
 * - 家庭局域网同步模式（启动家庭局域网同步版.bat / http://）：家长手机与孩子电脑同 Wi-Fi 实时同步
 * - 密码全程采用随机盐 + SHA-256 哈希，不存明文密码（纯 JS 实现兼容 file:// 非安全上下文）
 * ============================================================================ */

window.NP_G7_AUTH = (function () {
  const DB_KEY = 'grade7_bgh_family_db_v1';
  const SESSION_KEY = 'grade7_bgh_session_v1';
  const CLOUD_SESSION_KEY = 'edu_hub_cloud_session_v1';
  const RECENT_KEY = 'edu_hub_recent_accounts_v1';
  const CLOUD_ORIGIN = 'https://edu.72-61-153-108.sslip.io';
  let serverOnline = false;
  let apiBase = '';

  /* ---- Pure-JS SHA-256 (works identically on file:// and https://) ---- */
  function sha256(str) {
    const bytes = new TextEncoder().encode(String(str));
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const bitLen = bytes.length * 8;
    const totalLen = Math.ceil((bytes.length + 9) / 64) * 64;
    const buf = new Uint8Array(totalLen);
    buf.set(bytes);
    buf[bytes.length] = 0x80;
    const view = new DataView(buf.buffer);
    view.setUint32(totalLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(totalLen - 4, bitLen >>> 0, false);

    const w = new Uint32Array(64);
    for (let off = 0; off < totalLen; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
        const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return H.map((x) => x.toString(16).padStart(8, '0')).join('');
  }

  function randomHex(len = 16) {
    const arr = new Uint8Array(Math.ceil(len / 2));
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(arr);
    else for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('').slice(0, len);
  }

  function hashPassword(password, salt) {
    return sha256(`g7_bgh_v1:${salt}:${password}`);
  }

  function genFamilyCode(existingCodes) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    for (let k = 0; k < 50; k++) {
      let code = 'JT';
      for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
      if (!existingCodes.has(code)) return code;
    }
    return 'JT' + String(Date.now()).slice(-4);
  }

  function normUsername(u) {
    return String(u || '').trim().toLowerCase();
  }

  function safeUser(u) {
    return {
      id: u.id,
      role: u.role,
      username: u.username,
      displayName: u.displayName,
      gradeLabel: u.gradeLabel || '七年级',
      familyCode: u.familyCode || '',
      boundParentId: u.boundParentId || '',
      createdAt: u.createdAt || ''
    };
  }

  function makeEmptyFamilySettings() {
    return { pointsPerYuan: 10, customWishes: [] };
  }

  function loadLocalDb() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) return { version: 1, users: [], familySettings: {}, childProfiles: {} };
      const parsed = JSON.parse(raw);
      return {
        version: 1,
        users: Array.isArray(parsed.users) ? parsed.users : [],
        familySettings: parsed.familySettings && typeof parsed.familySettings === 'object' ? parsed.familySettings : {},
        childProfiles: parsed.childProfiles && typeof parsed.childProfiles === 'object' ? parsed.childProfiles : {}
      };
    } catch (_) {
      return { version: 1, users: [], familySettings: {}, childProfiles: {} };
    }
  }

  function saveLocalDb(db) {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (_) {}
  }

  function getSession() {
    try {
      const cRaw = localStorage.getItem(CLOUD_SESSION_KEY);
      if (cRaw) {
        const cs = JSON.parse(cRaw);
        if (cs && cs.token) return cs;
      }
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  function rememberRecent(u) {
    if (!u || !u.username) return;
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      const clean = (Array.isArray(arr) ? arr : []).filter((x) => normUsername(x.username) !== normUsername(u.username));
      clean.unshift({ username: u.username, displayName: u.displayName || u.username, role: u.role || 'child', gradeLabel: u.gradeLabel || '' });
      if (clean.length > 8) clean.length = 8;
      localStorage.setItem(RECENT_KEY, JSON.stringify(clean));
    } catch (_) {}
  }

  function setSession(sess, userObj) {
    try {
      if (!sess) {
        localStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(CLOUD_SESSION_KEY);
      } else {
        localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
        if (!String(sess.token || '').startsWith('local_')) {
          localStorage.setItem(CLOUD_SESSION_KEY, JSON.stringify({ ...sess, user: userObj || sess.user || null }));
        }
        if (userObj) rememberRecent(userObj);
      }
    } catch (_) {}
  }

  async function apiFetch(path, opts = {}) {
    const sess = getSession();
    const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    if (sess && sess.token) headers['X-Auth-Token'] = sess.token;
    const res = await fetch(apiBase + path, { ...opts, headers, cache: 'no-store' });
    const data = await res.json().catch(() => ({ ok: false, error: '服务器返回格式异常' }));
    if (res.status === 401) setSession(null);
    if (!res.ok || data.ok === false) throw new Error(data.error || `请求失败 (${res.status})`);
    return data;
  }

  function isSameOriginApiHost() {
    const h = window.location.hostname || '';
    return (
      h === 'edu.72-61-153-108.sslip.io' ||
      h.endsWith('.72-61-153-108.sslip.io') ||
      h === 'localhost' ||
      h === '127.0.0.1' ||
      h === '::1' ||
      /^192\.168\.\d+\.\d+$/.test(h) ||
      /^10\.\d+\.\d+\.\d+$/.test(h) ||
      /^172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+$/.test(h)
    );
  }

  async function detectMode() {
    if (!window.location.protocol.startsWith('http')) {
      serverOnline = false;
      apiBase = '';
      return { mode: 'local', serverOnline: false };
    }
    apiBase = isSameOriginApiHost() ? '' : CLOUD_ORIGIN;
    try {
      const res = await fetch(apiBase + '/api/health', { cache: 'no-store' });
      if (res.ok) {
        const d = await res.json();
        if (d && d.ok) {
          serverOnline = true;
          if (d.mode === 'cloud') {
            return { mode: 'cloud', serverOnline: true, apiBase };
          }
          return { mode: 'lan', serverOnline: true, lanUrls: d.lanUrls || [] };
        }
      }
    } catch (_) {}
    serverOnline = false;
    return { mode: 'online', serverOnline: false };
  }

  async function listQuickAccounts() {
    if (serverOnline) {
      try {
        const d = await apiFetch('/api/public-accounts', { method: 'GET' });
        if (Array.isArray(d.accounts) && d.accounts.length) return d.accounts;
      } catch (_) {}
      try {
        const raw = localStorage.getItem(RECENT_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (_) { return []; }
    }
    const db = loadLocalDb();
    return db.users.map((u) => ({
      username: u.username,
      displayName: u.displayName,
      role: u.role,
      gradeLabel: u.gradeLabel || ''
    }));
  }

  async function register({ role, displayName, username, password, gradeLabel, familyCode, defaultChildProfile }) {
    const cleanRole = role === 'parent' ? 'parent' : 'child';
    const cleanName = String(displayName || '').trim();
    const cleanUser = String(username || '').trim();
    const cleanPass = String(password || '');
    const cleanCode = String(familyCode || '').trim().toUpperCase();
    if (!cleanName) throw new Error('请填写称呼或昵称！');
    if (cleanUser.length < 2 || cleanUser.length > 24) throw new Error('登录账号长度需在 2–24 个字符之间！');
    if (cleanPass.length < 4 || cleanPass.length > 32) throw new Error('密码长度请设为 4–32 位！');

    if (serverOnline) {
      const d = await apiFetch('/api/register', {
        method: 'POST',
        body: JSON.stringify({ role: cleanRole, displayName: cleanName, username: cleanUser, password: cleanPass, gradeLabel, defaultGrade: 'g7', familyCode: cleanCode, defaultChildProfile })
      });
      setSession({ userId: d.user.id, role: d.user.role, token: d.token }, d.user);
      return d.user;
    }

    const db = loadLocalDb();
    const key = normUsername(cleanUser);
    if (db.users.some((u) => normUsername(u.username) === key)) {
      throw new Error('这个登录账号已被注册，请换一个或直接登录！');
    }

    let boundParentId = '';
    if (cleanRole === 'child' && cleanCode) {
      const parent = db.users.find((u) => u.role === 'parent' && u.familyCode === cleanCode);
      if (!parent) throw new Error(`未找到家庭绑定码「${cleanCode}」，请核对家长端显示的 6 位代码（或先留空注册后再绑定）！`);
      boundParentId = parent.id;
    }

    const salt = randomHex(16);
    const uid = (cleanRole === 'parent' ? 'p_' : 'c_') + randomHex(10);
    const existingCodes = new Set(db.users.map((u) => u.familyCode).filter(Boolean));
    const user = {
      id: uid,
      role: cleanRole,
      username: cleanUser,
      displayName: cleanName,
      gradeLabel: cleanRole === 'child' ? (String(gradeLabel || '七年级').trim() || '七年级') : '家长',
      salt,
      passwordHash: hashPassword(cleanPass, salt),
      familyCode: cleanRole === 'parent' ? genFamilyCode(existingCodes) : '',
      boundParentId,
      createdAt: new Date().toISOString().slice(0, 10)
    };
    db.users.push(user);
    if (cleanRole === 'parent') {
      db.familySettings[uid] = makeEmptyFamilySettings();
    } else {
      db.childProfiles[uid] = defaultChildProfile ? { ...defaultChildProfile, studentName: cleanName } : {};
      if (!boundParentId) db.familySettings[uid] = makeEmptyFamilySettings();
    }
    saveLocalDb(db);
    setSession({ userId: uid, role: cleanRole, token: 'local_' + uid });
    return safeUser(user);
  }

  async function login({ role, username, password }) {
    const cleanUser = String(username || '').trim();
    const cleanPass = String(password || '');
    if (!cleanUser || !cleanPass) throw new Error('请输入账号和密码！');

    if (serverOnline) {
      const d = await apiFetch('/api/login', {
        method: 'POST',
        body: JSON.stringify({ role, username: cleanUser, password: cleanPass })
      });
      setSession({ userId: d.user.id, role: d.user.role, token: d.token }, d.user);
      return d.user;
    }

    const db = loadLocalDb();
    const key = normUsername(cleanUser);
    const u = db.users.find((x) => normUsername(x.username) === key);
    if (!u) throw new Error('未找到该账号，请先注册或检查拼写！');
    if (role && u.role !== role) {
      throw new Error(u.role === 'parent' ? '这是「家长版」账号，请切换到上方「我是家长」登录！' : '这是「孩子版」账号，请切换到上方「我是孩子」登录！');
    }
    if (hashPassword(cleanPass, u.salt) !== u.passwordHash) {
      throw new Error('密码不正确！孩子如忘记密码，可请家长在家长版一键重置。');
    }
    setSession({ userId: u.id, role: u.role, token: 'local_' + u.id });
    return safeUser(u);
  }

  async function logout() {
    if (serverOnline) {
      try { await apiFetch('/api/logout', { method: 'POST', body: '{}' }); } catch (_) {}
    }
    setSession(null);
  }

  async function getWorkspace(defaultProfileFactory) {
    const sess = getSession();
    if (!sess) return null;
    if (serverOnline) {
      try {
        const d = await apiFetch('/api/workspace', { method: 'GET' });
        return d.workspace;
      } catch (_) {
        setSession(null);
        return null;
      }
    }

    const db = loadLocalDb();
    const u = db.users.find((x) => x.id === sess.userId);
    if (!u) { setSession(null); return null; }

    if (u.role === 'child') {
      const parent = u.boundParentId ? db.users.find((x) => x.id === u.boundParentId && x.role === 'parent') : null;
      const settingsOwner = parent ? parent.id : u.id;
      const familySettings = { ...makeEmptyFamilySettings(), ...(db.familySettings[settingsOwner] || {}) };
      const rawProf = db.childProfiles[u.id] || {};
      const profile = defaultProfileFactory ? { ...defaultProfileFactory(u.displayName), ...rawProf, studentName: u.displayName } : rawProf;
      return {
        user: safeUser(u),
        boundParent: parent ? safeUser(parent) : null,
        familySettings,
        profile
      };
    }

    const children = db.users.filter((x) => x.role === 'child' && x.boundParentId === u.id).map(safeUser);
    const profiles = {};
    children.forEach((c) => {
      const raw = db.childProfiles[c.id] || {};
      profiles[c.id] = defaultProfileFactory ? { ...defaultProfileFactory(c.displayName), ...raw, studentName: c.displayName } : raw;
    });
    const familySettings = { ...makeEmptyFamilySettings(), ...(db.familySettings[u.id] || {}) };
    return {
      user: safeUser(u),
      familySettings,
      children,
      profiles
    };
  }

  async function saveChildProfile(childId, profile) {
    if (serverOnline) {
      await apiFetch('/api/child-profile', {
        method: 'POST',
        body: JSON.stringify({ childId, profile })
      });
      return;
    }
    const db = loadLocalDb();
    db.childProfiles[childId] = profile;
    saveLocalDb(db);
  }

  async function saveFamilySettings(settings) {
    if (serverOnline) {
      await apiFetch('/api/family-settings', {
        method: 'POST',
        body: JSON.stringify({ settings })
      });
      return;
    }
    const sess = getSession();
    if (!sess) return;
    const db = loadLocalDb();
    const u = db.users.find((x) => x.id === sess.userId);
    if (!u) return;
    const owner = u.role === 'parent' ? u.id : (u.boundParentId || u.id);
    db.familySettings[owner] = { ...makeEmptyFamilySettings(), ...settings };
    saveLocalDb(db);
  }

  async function bindChildToCode(code) {
    const cleanCode = String(code || '').trim().toUpperCase();
    if (!cleanCode) throw new Error('请输入家长版提供的 6 位家庭绑定码！');
    if (serverOnline) {
      const d = await apiFetch('/api/child/bind', { method: 'POST', body: JSON.stringify({ familyCode: cleanCode }) });
      return d.parent;
    }
    const sess = getSession();
    const db = loadLocalDb();
    const child = db.users.find((x) => x.id === sess?.userId && x.role === 'child');
    if (!child) throw new Error('当前登录状态无效！');
    const parent = db.users.find((x) => x.role === 'parent' && x.familyCode === cleanCode);
    if (!parent) throw new Error(`未找到家庭绑定码「${cleanCode}」，请检查是否输错！`);
    child.boundParentId = parent.id;
    saveLocalDb(db);
    return safeUser(parent);
  }

  async function parentCreateChild({ displayName, username, password, gradeLabel, defaultChildProfile }) {
    const cleanName = String(displayName || '').trim();
    const cleanUser = String(username || '').trim();
    const cleanPass = String(password || '');
    if (!cleanName || cleanUser.length < 2 || cleanPass.length < 4) {
      throw new Error('请填写孩子昵称、登录账号（至少2位）和初始密码（至少4位）！');
    }
    if (serverOnline) {
      const d = await apiFetch('/api/parent/create-child', {
        method: 'POST',
        body: JSON.stringify({ displayName: cleanName, username: cleanUser, password: cleanPass, gradeLabel, defaultChildProfile })
      });
      return d.child;
    }
    const sess = getSession();
    const db = loadLocalDb();
    const parent = db.users.find((x) => x.id === sess?.userId && x.role === 'parent');
    if (!parent) throw new Error('仅家长账号可代建孩子账号！');
    const key = normUsername(cleanUser);
    if (db.users.some((x) => normUsername(x.username) === key)) {
      throw new Error('该孩子账号已被占用，请换一个账号名！');
    }
    const salt = randomHex(16);
    const cid = 'c_' + randomHex(10);
    const child = {
      id: cid,
      role: 'child',
      username: cleanUser,
      displayName: cleanName,
      gradeLabel: String(gradeLabel || '七年级').trim() || '七年级',
      salt,
      passwordHash: hashPassword(cleanPass, salt),
      familyCode: '',
      boundParentId: parent.id,
      createdAt: new Date().toISOString().slice(0, 10)
    };
    db.users.push(child);
    db.childProfiles[cid] = defaultChildProfile ? { ...defaultChildProfile, studentName: cleanName } : {};
    saveLocalDb(db);
    return safeUser(child);
  }

  async function parentResetChildPassword(childId, newPassword) {
    const cleanPass = String(newPassword || '');
    if (cleanPass.length < 4 || cleanPass.length > 32) throw new Error('新密码需 4–32 位！');
    if (serverOnline) {
      await apiFetch('/api/parent/reset-child-password', {
        method: 'POST',
        body: JSON.stringify({ childId, newPassword: cleanPass })
      });
      return;
    }
    const sess = getSession();
    const db = loadLocalDb();
    const child = db.users.find((x) => x.id === childId && x.role === 'child' && x.boundParentId === sess?.userId);
    if (!child) throw new Error('未找到该绑定孩子！');
    child.salt = randomHex(16);
    child.passwordHash = hashPassword(cleanPass, child.salt);
    saveLocalDb(db);
  }

  async function parentUnbindChild(childId) {
    if (serverOnline) {
      await apiFetch('/api/parent/unbind-child', { method: 'POST', body: JSON.stringify({ childId }) });
      return;
    }
    const sess = getSession();
    const db = loadLocalDb();
    const child = db.users.find((x) => x.id === childId && x.role === 'child' && x.boundParentId === sess?.userId);
    if (child) {
      child.boundParentId = '';
      saveLocalDb(db);
    }
  }

  async function changeMyPassword(oldPassword, newPassword) {
    if (String(newPassword || '').length < 4) throw new Error('新密码至少需要 4 位！');
    if (serverOnline) {
      await apiFetch('/api/change-password', { method: 'POST', body: JSON.stringify({ oldPassword, newPassword }) });
      return;
    }
    const sess = getSession();
    const db = loadLocalDb();
    const u = db.users.find((x) => x.id === sess?.userId);
    if (!u) throw new Error('登录状态无效！');
    if (hashPassword(String(oldPassword || ''), u.salt) !== u.passwordHash) throw new Error('原密码不正确！');
    u.salt = randomHex(16);
    u.passwordHash = hashPassword(String(newPassword), u.salt);
    saveLocalDb(db);
  }

  async function exportFamilyPackage() {
    if (serverOnline) {
      const d = await apiFetch('/api/export', { method: 'GET' });
      return d.data;
    }
    return loadLocalDb();
  }

  async function importFamilyPackage(pkg) {
    if (!pkg || !Array.isArray(pkg.users)) throw new Error('家庭数据包格式不正确！');
    if (serverOnline) {
      await apiFetch('/api/import', { method: 'POST', body: JSON.stringify({ data: pkg }) });
      return;
    }
    saveLocalDb({
      version: 1,
      users: pkg.users,
      familySettings: pkg.familySettings || {},
      childProfiles: pkg.childProfiles || {}
    });
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function base64ToUtf8(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  async function exportSyncCode() {
    const pkg = await exportFamilyPackage();
    return 'G7SYNC:' + utf8ToBase64(JSON.stringify(pkg));
  }

  async function importSyncCode(rawCode) {
    const cleaned = String(rawCode || '').trim().replace(/\s+/g, '');
    if (!cleaned.startsWith('G7SYNC:')) {
      throw new Error('同步口令格式不对，请确保完整粘贴以 G7SYNC: 开头的内容！');
    }
    let pkg;
    try {
      pkg = JSON.parse(base64ToUtf8(cleaned.slice(7)));
    } catch (_) {
      throw new Error('同步口令解析失败，可能复制不完整，请重新复制再试！');
    }
    await importFamilyPackage(pkg);
    return pkg;
  }

  return {
    isServerOnline: () => serverOnline,
    detectMode,
    listQuickAccounts,
    register,
    login,
    logout,
    getSession,
    getWorkspace,
    saveChildProfile,
    saveFamilySettings,
    bindChildToCode,
    parentCreateChild,
    parentResetChildPassword,
    parentUnbindChild,
    changeMyPassword,
    exportFamilyPackage,
    importFamilyPackage,
    exportSyncCode,
    importSyncCode
  };
})();
