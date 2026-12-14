/* ============================================================================
 * 初一（七年级上下册）生物·地理·历史 逆袭积分屋
 * 独立「家长版」+「孩子版」+ 家庭注册/登录/绑定双模式主引擎
 * ============================================================================ */
(function () {
  const AUTH = window.NP_G7_AUTH;
  const V6 = window.NP_G7_V6;
  const V11 = window.NP_G7_V11;
  const ALL_LESSONS = [
    ...(window.NP_BIO_LESSONS || []),
    ...(window.NP_GEO_LESSONS || []),
    ...(window.NP_HIS_LESSONS || [])
  ];

  const DIAGNOSTIC_G7 = [
    { id: 'dg1', subLabel: '🧬 生物(北师大) · 实验法与细胞', stem: '显微镜下物像偏在视野左上方，想移回中央，玻片应向哪个方向移动？', options: ['左上方（偏哪往哪移）', '右下方', '正下方'], answer: '左上方（偏哪往哪移）', weak: ['b1', 'b2'] },
    { id: 'dg2', subLabel: '🧬 生物(北师大) · 植物吸收与运输', stem: '环割果树枝条一圈树皮后，切口上方长出肥大节瘤，说明有机物由树皮韧皮部的什么管道自上而下运输？', options: ['筛管', '导管', '气孔'], answer: '筛管', weak: ['b3', 'b4', 'b5'] },
    { id: 'dg3', subLabel: '🧬 生物(北师大) · 人体循环与运动', stem: '手臂静脉注射消炎药，药物最先到达心脏的哪一个腔？', options: ['右心房', '左心房', '左心室'], answer: '右心房', weak: ['b6', 'b7', 'b8', 'b9', 'b10'] },
    { id: 'dg4', subLabel: '🌍 地理(人教) · 宇宙与经纬网', stem: '划分东、西两个半球的分界经线圈是？', options: ['20°W 和 160°E', '0° 和 180°', '20°E 和 160°W'], answer: '20°W 和 160°E', weak: ['g1', 'g2'] },
    { id: 'dg5', subLabel: '🌍 地理(人教) · 地图海底与气候', stem: '等高线地形图上，弯曲处向海拔高处凸出（易发育河流）的部位是？', options: ['山谷', '山脊', '陡崖'], answer: '山谷', weak: ['g3', 'g4', 'g5'] },
    { id: 'dg6', subLabel: '🌍 地理(人教) · 世界区域与极地', stem: '沟通太平洋与印度洋、被称为东亚“海上生命线”的海峡是？', options: ['马六甲海峡', '霍尔木兹海峡', '白令海峡'], answer: '马六甲海峡', weak: ['g6', 'g7', 'g8', 'g9', 'g10'] },
    { id: 'dg7', subLabel: '🏛️ 历史(统编) · 秦汉与魏晋', stem: '汉武帝采纳主父偃建议、和平削弱诸侯王势力加强中央集权的措施是？', options: ['推恩令', '分封制', '闭关政策'], answer: '推恩令', weak: ['h1', 'h2', 'h3', 'h4'] },
    { id: 'dg8', subLabel: '🏛️ 历史(统编) · 隋唐与宋元', stem: '元朝在历史上首次正式设置行政机构管辖台湾（澎湖和琉球），该机构是？', options: ['澎湖巡检司', '西域都护府', '军机处'], answer: '澎湖巡检司', weak: ['h5', 'h6'] },
    { id: 'dg9', subLabel: '🏛️ 历史(统编) · 明清边疆与专制', stem: '1662 年打败荷兰殖民者收复台湾的中考民族英雄是？', options: ['郑成功', '郑和', '戚继光'], answer: '郑成功', weak: ['h7', 'h8'] }
  ];

  const DEFAULT_REWARDS = [
    { id: 'nr1', icon: '🖍️', name: '拼多多莫兰迪刷题荧光笔 / 错题便利贴套装', yuan: 5, desc: '仅限拼多多 · 首日通关 1 课就能申请兑换！' },
    { id: 'nr2', icon: '🖊️', name: '拼多多高颜值顺滑中性笔礼盒 / 动漫金属徽章', yuan: 10, desc: '仅限拼多多 · 做笔记更有动力！' },
    { id: 'nr3', icon: '🧊', name: '拼多多磁力三阶竞速魔方 / 科学探秘杂志', yuan: 20, desc: '仅限拼多多 · 课间解压神器！' },
    { id: 'nr4', icon: '🏀', name: '拼多多标准 7 号篮球 / 运动无线耳机', yuan: 35, desc: '仅限拼多多 · 学玩两不误！' },
    { id: 'nr5', icon: '🤖', name: '拼多多机械科技拼装积木 / 高颜值动漫手办', yuan: 50, desc: '仅限拼多多 · 期中期末逆袭终极大奖！' }
  ];

  const ACHIEVEMENTS = [
    { id: 'a_diag', ico: '🩺', name: '三科排雷手', desc: '完成一次生地史温和摸底', bonus: 15, check: (s) => s.diagDone },
    { id: 'a_teach', ico: '🌱', name: '补差第一课', desc: '通关第 1 节基础教学课', bonus: 20, check: (s) => ALL_LESSONS.some((l) => l.track === 'teach' && s.mastered[l.id]) },
    { id: 'a_boost', ico: '🚀', name: '小中考突击手', desc: '通关第 1 节初中中考提高课', bonus: 25, check: (s) => ALL_LESSONS.some((l) => l.track === 'boost' && s.mastered[l.id]) },
    { id: 'a_exam', ico: '🎯', name: '考场高分星', desc: '综合考场拿到一次 ≥80 分', bonus: 20, check: (s) => s.highScoreExams >= 1 },
    { id: 'a_wrong', ico: '🔧', name: '错题终结者', desc: '攻克修好 3 道高频错题', bonus: 25, check: (s) => s.fixedCount >= 3 },
    { id: 'a_pdd', ico: '🛍️', name: '拼多多首兑奖', desc: '提交第 1 张拼多多兑换申请', bonus: 20, check: (s) => s.vouchers.length >= 1 },
    { id: 'a_six', ico: '🔥', name: '三科全面开花', desc: '累计通关 6 节生地史课程', bonus: 35, check: (s) => Object.keys(s.mastered).length >= 6 },
    { id: 'a_twelve', ico: '👑', name: '七年级小三门王者', desc: '累计通关 12 节课程', bonus: 50, check: (s) => Object.keys(s.mastered).length >= 12 },
    { id: 'a_pomo', ico: '🍅', name: '专注自习星', desc: '完成 1 次番茄专注自习', bonus: 15, check: (s) => (s.pomoCount || 0) >= 1 },
    { id: 'a_essay', ico: '📝', name: '压轴大题王', desc: '攻克 1 道中考压轴主观大题', bonus: 25, check: (s) => Object.keys(s.essaysSolved || {}).length >= 1 },
    { id: 'a_match', ico: '🔗', name: '闪电配对达人', desc: '通关 1 局连连看配对赛或闪电战≥30分', bonus: 20, check: (s) => (s.matchClears || 0) >= 1 || (s.bestBlitzScore || 0) >= 30 },
    { id: 'a_radio', ico: '🎧', name: '磨耳朵听学王', desc: '磨耳朵连播听完 3 节真人女声课', bonus: 20, check: (s) => (s.radioListened || 0) >= 3 }
  ];

  function makeDefaultWrongs() {
    const picks = [
      ['b2', 1], ['b4', 0], ['b7', 1],
      ['g1', 2], ['g3', 2], ['g4', 1],
      ['h2', 1], ['h3', 2], ['h6', 2]
    ];
    return picks.map(([lid, qIdx], i) => {
      const l = ALL_LESSONS.find((x) => x.id === lid);
      const q = l.practice[qIdx];
      return {
        id: 'dw_' + i, lessonId: lid, subjectLabel: l.subjectLabel, lessonTitle: l.title,
        stem: q.stem, options: q.options, answer: q.answer, hints: q.hints, explain: q.explain, fixed: false
      };
    });
  }

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function timeNowStr() {
    const d = new Date();
    return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
  function daysBetween(a, b) {
    if (!a || !b) return 0;
    return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
  }
  function shuffle(arr) {
    const c = [...arr];
    for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
    return c;
  }

  function makeDefaultChildProfile(name = '同学') {
    return {
      studentName: name,
      mode: 'catchup',
      points: 0,
      totalEarned: 0,
      eyeCareEnabled: true,
      diagDone: false,
      diagPaidDay: '',
      weakLessons: ['b1', 'b3', 'g1', 'g3', 'h1'],
      step1Paid: {},
      step2Paid: {},
      step3Paid: {},
      mastered: {},
      masteredDates: {},
      reviewPaidDay: {},
      dailyExamPaid: {},
      highScoreExams: 0,
      wrongs: makeDefaultWrongs(),
      fixedCount: 0,
      activeDays: [todayStr()],
      badges: {},
      vouchers: [],
      ledger: [],
      parentTasks: [],
      flashStatus: {},
      dailyFlashPaid: {},
      dictPaid: {},
      essaysSolved: {},
      focusMinutes: 0,
      pomoCount: 0,
      mainGoalId: 'nr1',
      weeklyContract: null,
      familyNotes: [],
      examHistory: [],
      examGoal: null,
      dailySprintPaid: {},
      radioListened: 0,
      dailyRadioPaid: {},
      matchClears: 0,
      dailyMatchPaid: {},
      bestBlitzScore: 0,
      dailyBlitzPaid: {}
    };
  }

  function hydrateChildProfile(raw, name) {
    const base = makeDefaultChildProfile(name);
    const merged = { ...base, ...(raw || {}), studentName: name || raw?.studentName || '同学' };
    if (!Array.isArray(merged.wrongs)) merged.wrongs = makeDefaultWrongs();
    if (!Array.isArray(merged.parentTasks)) merged.parentTasks = [];
    if (!Array.isArray(merged.activeDays)) merged.activeDays = [todayStr()];
    if (!Array.isArray(merged.vouchers)) merged.vouchers = [];
    if (!Array.isArray(merged.ledger)) merged.ledger = [];
    if (!Array.isArray(merged.familyNotes)) merged.familyNotes = [];
    if (!Array.isArray(merged.examHistory)) merged.examHistory = [];
    if (!merged.flashStatus || typeof merged.flashStatus !== 'object') merged.flashStatus = {};
    if (!merged.essaysSolved || typeof merged.essaysSolved !== 'object') merged.essaysSolved = {};
    return merged;
  }

  /* ---- Runtime Context ---- */
  let modeInfo = { mode: 'local', serverOnline: false, lanUrls: [] };
  let workspace = null; // Loaded from AUTH.getWorkspace()
  let currentUser = null;
  let state = makeDefaultChildProfile(); // Active child profile (in Child Edition)
  let familySettings = { pointsPerYuan: 10, customWishes: [] };

  // Child UI state
  let currentView = 'plan';
  let activeTerm = 'all';
  let activeSub = 'all';
  let activeTrack = 'all';
  let activeLessonId = 'b1';
  let activeStep = 1;
  let s2CurIdx = 0;
  let s3CurIdx = 0;
  let s3Solved = new Set();
  let diagSession = null;
  let examSession = null;

  // Parent UI state
  let parentView = 'overview';
  let selectedChildId = '';
  let resetTargetChildId = '';

  /* ---- Subtle Chime & Toast ---- */
  let audioCtx = null;
  function playChime(type) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      const now = audioCtx.currentTime;
      const notes = type === 'win' ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 659.25];
      notes.forEach((f, i) => {
        const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f, now + i * 0.085);
        g.gain.setValueAtTime(0.0001, now + i * 0.085);
        g.gain.exponentialRampToValueAtTime(0.1, now + i * 0.085 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.085 + 0.22);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(now + i * 0.085); o.stop(now + i * 0.085 + 0.24);
      });
    } catch (_) {}
  }

  let toastTimer = null;
  function notify(msg) {
    const t = document.getElementById('toast');
    const lr = document.getElementById('live-announcer');
    if (lr) lr.textContent = msg;
    if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3400);
  }

  /* ---- Modern Web Guidance: After-interaction ARIA validation sync ---- */
  (function initAriaValidation() {
    const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('selector(:user-invalid)');
    const dirty = new WeakMap();
    const linkError = (el, shown) => {
      const errorId = el.dataset?.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };
    const syncAria = (el) => {
      if (!el || !el.matches || !el.matches('input, select, textarea')) return;
      const invalid = supportsUserInvalid ? el.matches(':user-invalid') : (dirty.get(el)?.blurred && !el.validity.valid);
      if (!supportsUserInvalid && dirty.get(el)?.blurred) {
        el.classList.toggle('user-invalid-fallback', !el.validity.valid);
        el.classList.toggle('user-valid-fallback', el.validity.valid);
      }
      el.setAttribute('aria-invalid', invalid ? 'true' : 'false');
      linkError(el, Boolean(invalid));
    };
    document.querySelectorAll('input, select, textarea').forEach((el) => el.setAttribute('aria-invalid', 'false'));
    document.addEventListener('blur', (e) => {
      if (e.target.matches?.('input, select, textarea')) {
        const st = dirty.get(e.target) || { interacted: false, blurred: false };
        st.blurred = true; dirty.set(e.target, st);
        syncAria(e.target);
      }
    }, true);
    document.addEventListener('input', (e) => {
      if (e.target.matches?.('input, select, textarea')) {
        const st = dirty.get(e.target) || { interacted: false, blurred: false };
        st.interacted = true; dirty.set(e.target, st);
        syncAria(e.target);
      }
    });
    document.addEventListener('invalid', (e) => {
      dirty.set(e.target, { interacted: true, blurred: true });
      syncAria(e.target);
    }, true);
    document.addEventListener('reset', (e) => {
      setTimeout(() => {
        [...(e.target.elements || [])].forEach((el) => {
          dirty.delete(el);
          el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          if (el.matches?.('input, select, textarea')) { el.setAttribute('aria-invalid', 'false'); linkError(el, false); }
        });
      });
    }, true);
  })();

  /* ---- Password Visibility Toggles ---- */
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

  /* ---- Teacher Voice (Local OmniVoice MP3 + Web Speech Fallback) ---- */
  let curAudio = null;
  let speaking = false;
  function stopVoice() {
    speaking = false;
    if (curAudio) { try { curAudio.pause(); curAudio.currentTime = 0; } catch (_) {} curAudio = null; }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
    const pb = document.getElementById('cls-play-voice-btn');
    const sb = document.getElementById('cls-stop-voice-btn');
    if (pb) pb.textContent = '🎧 听老师大白话讲这课';
    if (sb) sb.hidden = true;
  }

  function playLessonVoice(lesson) {
    if (speaking) { stopVoice(); return; }
    stopVoice();
    const manifest = window.NP_G7_AUDIO_MANIFEST || {};
    const entry = manifest[lesson.id];
    const pb = document.getElementById('cls-play-voice-btn');
    const sb = document.getElementById('cls-stop-voice-btn');
    const badge = document.getElementById('cls-voice-badge');
    const setOn = (lbl) => {
      speaking = true;
      if (pb) pb.textContent = '🔊 老师正在讲课…';
      if (sb) sb.hidden = false;
      if (badge) badge.textContent = lbl;
    };
    if (entry && entry.file) {
      const a = new Audio(entry.file); curAudio = a;
      setOn('🎙️ 本机真人女声 MP3');
      a.onended = () => stopVoice();
      a.onerror = () => { curAudio = null; speakBrowser(lesson.teacherScript, setOn); };
      a.play().catch(() => { curAudio = null; speakBrowser(lesson.teacherScript, setOn); });
    } else {
      speakBrowser(lesson.teacherScript, setOn);
    }
  }

  function speakBrowser(txt, onStart) {
    if (!window.speechSynthesis) { notify('当前设备不支持语音播报，可直接阅读讲解！'); return; }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(txt);
      u.lang = 'zh-CN'; u.rate = 0.94;
      u.onend = () => stopVoice(); u.onerror = () => stopVoice();
      if (onStart) onStart('🔊 浏览器中文语音');
      window.speechSynthesis.speak(u);
    } catch (_) { stopVoice(); }
  }

  /* ==================== SCREEN SWITCHING & AUTH PORTAL ==================== */
  let loginRole = 'child';
  let regRole = 'parent';

  function showTopScreen(which) {
    stopVoice();
    V11?.stopRadio();
    V11?.stopBlitz();
    document.body.classList.toggle('is-auth-view', which === 'auth');
    document.getElementById('auth-screen').hidden = which !== 'auth';
    document.getElementById('child-app').hidden = which !== 'child';
    document.getElementById('parent-app').hidden = which !== 'parent';
  }

  function setAuthTab(tab) {
    const isLogin = tab === 'login';
    document.getElementById('tab-login').setAttribute('aria-selected', String(isLogin));
    document.getElementById('tab-register').setAttribute('aria-selected', String(!isLogin));
    document.getElementById('panel-login').hidden = !isLogin;
    document.getElementById('panel-register').hidden = isLogin;
    document.getElementById('login-err-banner').textContent = '';
    document.getElementById('reg-err-banner').textContent = '';
  }
  document.getElementById('tab-login').addEventListener('click', () => setAuthTab('login'));
  document.getElementById('tab-register').addEventListener('click', () => setAuthTab('register'));

  function setLoginRole(r) {
    loginRole = r;
    document.querySelectorAll('.login-role-btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === r)));
    const sb = document.getElementById('login-submit-btn');
    sb.className = `btn btn--lg ${r === 'parent' ? 'btn--purple' : 'btn--green'}`;
    sb.textContent = r === 'parent' ? '👨‍👩‍👧 登录进入家长版' : '🎓 登录进入孩子版';
    document.getElementById('login-err-banner').textContent = '';
  }
  document.querySelectorAll('.login-role-btn').forEach((b) => b.addEventListener('click', () => setLoginRole(b.dataset.role)));

  function setRegRole(r) {
    regRole = r;
    document.querySelectorAll('.reg-role-btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === r)));
    const isChild = r === 'child';
    document.getElementById('reg-child-extras').hidden = !isChild;
    document.getElementById('reg-name-lbl').textContent = isChild ? '孩子昵称（如：小明）' : '家长称呼（如：爸爸 / 妈妈）';
    document.getElementById('reg-name').placeholder = isChild ? '例如：小明 / 小雅' : '例如：爸爸 / 妈妈';
    document.getElementById('reg-username').placeholder = isChild ? '例如：xiaoming' : '例如：baba 或手机号';
    const sb = document.getElementById('reg-submit-btn');
    sb.className = `btn btn--lg ${isChild ? 'btn--green' : 'btn--purple'}`;
    sb.textContent = isChild ? '✨ 立即注册并进入孩子版' : '✨ 立即注册并进入家长版';
    document.getElementById('reg-err-banner').textContent = '';
  }
  document.querySelectorAll('.reg-role-btn').forEach((b) => b.addEventListener('click', () => setRegRole(b.dataset.role)));

  async function renderAuthPortal() {
    showTopScreen('auth');
    const badge = document.getElementById('auth-mode-badge');
    const hint = document.getElementById('auth-sync-hint');
    if (modeInfo.mode === 'cloud') {
      badge.textContent = '☁️ 云端网络家庭版（实时同步）';
      badge.className = 'pill-tag pill-tag--purple';
      hint.innerHTML = '☁️ <strong>云端网络同步已连接！</strong>家人用任意手机、平板或电脑打开本网站直接注册/登录，学习进度、家长布置任务与拼多多兑换审批全部<strong>云端自动实时同步</strong>，一家人与亲友家庭之间数据完全隔离！';
      const syncBtn = document.getElementById('auth-paste-sync-btn');
      if (syncBtn) syncBtn.hidden = true;
    } else if (modeInfo.serverOnline) {
      badge.textContent = '📡 家庭局域网同步已连接';
      badge.className = 'pill-tag pill-tag--purple';
      const lan = modeInfo.lanUrls.filter((u) => !u.includes('localhost'))[0] || modeInfo.lanUrls[0] || '';
      hint.innerHTML = `📡 <strong>多设备实时同步已就绪！</strong>孩子电脑与家长手机连同一 Wi-Fi 访问 <code>${lan}</code>，登录各自版本即可实时查看进度、布置任务与核销拼多多兑奖。`;
    } else if (modeInfo.mode === 'online') {
      badge.textContent = '🌐 在线畅学家庭版';
      badge.className = 'pill-tag pill-tag--blue';
      hint.innerHTML = '🌐 <strong>在线畅学模式已就绪！</strong>手机、平板、电脑打开网址就能随时学，数据安全留在各自设备中。如需家长手机与孩子平板跨端互通，登录后点「📋 复制微信同步码」发微信粘贴即可秒同步！';
    } else {
      badge.textContent = '💾 本机离线家庭版';
      badge.className = 'pill-tag pill-tag--green';
    }

    const accounts = await AUTH.listQuickAccounts();
    const box = document.getElementById('quick-accounts-box');
    const list = document.getElementById('quick-accounts-list');
    list.innerHTML = '';
    if (!accounts.length) {
      box.hidden = true;
      setAuthTab('register');
      return;
    }
    box.hidden = false;
    setAuthTab('login');
    accounts.forEach((a) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'quick-chip';
      b.textContent = `${a.role === 'parent' ? '👨‍👩‍👧 家长' : '🎓 孩子'} · ${a.displayName} (${a.username})`;
      b.addEventListener('click', () => {
        setLoginRole(a.role);
        document.getElementById('login-username').value = a.username;
        document.getElementById('login-password').value = '';
        document.getElementById('login-password').focus();
      });
      list.appendChild(b);
    });
  }

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('login-err-banner');
    errEl.textContent = '';
    try {
      await AUTH.login({
        role: loginRole,
        username: document.getElementById('login-username').value,
        password: document.getElementById('login-password').value
      });
      document.getElementById('login-password').value = '';
      await enterSignedInApp();
    } catch (err) {
      errEl.textContent = err.message || '登录失败';
    }
  });

  document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const errEl = document.getElementById('reg-err-banner');
    errEl.textContent = '';
    try {
      const displayName = document.getElementById('reg-name').value.trim();
      const user = await AUTH.register({
        role: regRole,
        displayName,
        username: document.getElementById('reg-username').value,
        password: document.getElementById('reg-password').value,
        gradeLabel: document.getElementById('reg-grade').value,
        familyCode: document.getElementById('reg-family-code').value,
        defaultChildProfile: regRole === 'child' ? makeDefaultChildProfile(displayName) : null
      });
      form.reset();
      document.getElementById('reg-grade').value = '七年级';
      playChime('win');
      notify(user.role === 'parent'
        ? `🎉 家长账号注册成功！您的专属家庭码：${user.familyCode}`
        : `🎉 孩子账号注册成功！欢迎 ${user.displayName} 开启生地史逆袭！`);
      await enterSignedInApp();
    } catch (err) {
      errEl.textContent = err.message || '注册失败';
    }
  });

  async function enterSignedInApp(keepParentView = false) {
    workspace = await AUTH.getWorkspace(makeDefaultChildProfile);
    if (!workspace || !workspace.user) {
      await renderAuthPortal();
      return;
    }
    currentUser = workspace.user;
    familySettings = workspace.familySettings || { pointsPerYuan: 10, customWishes: [] };

    if (currentUser.role === 'child') {
      state = hydrateChildProfile(workspace.profile, currentUser.displayName);
      markActiveToday();
      showTopScreen('child');
      renderChildHeader();
      showChildView('plan');
    } else {
      const children = workspace.children || [];
      if (!selectedChildId || !children.some((c) => c.id === selectedChildId)) {
        selectedChildId = children[0]?.id || '';
      }
      showTopScreen('parent');
      if (!keepParentView) showParentView('overview');
      renderParentApp();
    }
  }

  async function doLogout() {
    await AUTH.logout();
    workspace = null;
    currentUser = null;
    selectedChildId = '';
    notify('已退出当前账号，可切换孩子版或家长版登录。');
    await renderAuthPortal();
  }
  document.getElementById('child-logout-btn').addEventListener('click', doLogout);
  document.getElementById('parent-logout-btn').addEventListener('click', doLogout);

  /* ==================== CHILD EDITION ENGINE ==================== */
  function markActiveToday() {
    const t = todayStr();
    if (!state.activeDays.includes(t)) state.activeDays.push(t);
  }

  function saveChildState() {
    markActiveToday();
    renderChildHeader();
    if (currentUser && currentUser.role === 'child') {
      AUTH.saveChildProfile(currentUser.id, state).catch((e) => notify(`同步提醒：${e.message}`));
    }
  }

  function changePoints(delta, reason) {
    state.points = Math.max(0, state.points + delta);
    if (delta > 0) state.totalEarned += delta;
    state.ledger.unshift({ time: timeNowStr(), delta, reason });
    if (state.ledger.length > 80) state.ledger.length = 80;
    checkBadges();
    saveChildState();
  }

  function checkBadges() {
    ACHIEVEMENTS.forEach((a) => {
      if (!state.badges[a.id] && a.check(state)) {
        state.badges[a.id] = todayStr();
        state.points += a.bonus;
        state.totalEarned += a.bonus;
        state.ledger.unshift({ time: timeNowStr(), delta: a.bonus, reason: `🏅 解锁勋章【${a.name}】` });
        notify(`🏅 解锁勋章【${a.name}】！额外奖励 +${a.bonus} 积分！`);
      }
    });
  }

  function renderChildHeader() {
    const mCnt = ALL_LESSONS.filter((l) => state.mastered[l.id]).length;
    const pend = state.wrongs.filter((w) => !w.fixed).length;
    document.getElementById('stat-points').textContent = String(state.points);
    document.getElementById('stat-mastered').textContent = `${mCnt}/${ALL_LESSONS.length}`;
    document.getElementById('stat-wrongs').textContent = String(pend);
    const nb = document.getElementById('nav-wrong-badge');
    nb.textContent = String(pend); nb.hidden = pend === 0;
    document.getElementById('sub-wrong-cnt').textContent = String(pend);
    document.getElementById('child-user-pill').textContent = `${currentUser?.displayName || '孩子'} · 退出`;
    document.getElementById('welcome-title').textContent = `${currentUser?.displayName || '同学'}你好！初一生地史看图拆步就能逆袭！`;
    const bp = workspace?.boundParent;
    const bb = document.getElementById('child-bind-badge');
    bb.textContent = bp ? `👨‍👩‍👧 已绑定家长：${bp.displayName}` : '🔗 暂未绑定家长（可在兑奖页输入家庭码）';
    bb.className = `pill-tag ${bp ? 'pill-tag--green' : 'pill-tag--amber'}`;
    document.getElementById('child-hdr-sub').textContent = `${currentUser?.gradeLabel || '七年级'} · 北师大生物(10) · 2024人教地理(10) · 统编历史(8)`;
  }

  function showChildView(v) {
    stopVoice();
    if (v !== 'classroom') V11?.stopRadio();
    if (v !== 'exam') V11?.stopBlitz();
    currentView = v;
    ['plan', 'classroom', 'exam', 'mall'].forEach((name) => {
      document.getElementById(`view-${name}`).hidden = name !== v;
      const btn = document.getElementById(`nav-${name}`);
      if (name === v) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    if (v === 'plan') renderPlan();
    if (v === 'classroom') renderClassroom();
    if (v === 'exam') renderExamView();
    if (v === 'mall') renderChildMall();
  }

  document.querySelectorAll('.child-nav-btn').forEach((b) => b.addEventListener('click', () => showChildView(b.dataset.view)));
  document.getElementById('hdr-points-btn').addEventListener('click', () => showChildView('mall'));
  document.getElementById('hdr-mastered-btn').addEventListener('click', () => showChildView('plan'));
  document.getElementById('hdr-wrong-btn').addEventListener('click', () => { showChildView('exam'); setExamPane('wrongs'); });

  document.querySelectorAll('.term-btn').forEach((b) => {
    b.addEventListener('click', () => {
      activeTerm = b.dataset.term;
      document.querySelectorAll('.term-btn').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.term === activeTerm)));
      if (currentView === 'plan') renderPlan();
      if (currentView === 'classroom') renderClassroomSidebar();
    });
  });

  /* ---- Child View 1: Plan, Parent Tasks & Diagnostic ---- */
  function getRecommendedLesson() {
    const pool = ALL_LESSONS.filter((l) => activeTerm === 'all' || l.term === activeTerm);
    const todoTask = (state.parentTasks || []).find((t) => t.status === 'todo' && t.targetLessonId);
    if (todoTask) {
      const hit = pool.find((l) => l.id === todoTask.targetLessonId);
      if (hit) return hit;
    }
    for (const wid of state.weakLessons) {
      if (!state.mastered[wid]) {
        const hit = pool.find((l) => l.id === wid);
        if (hit) return hit;
      }
    }
    const trackPref = state.mode === 'boost' ? 'boost' : 'teach';
    return pool.find((l) => l.track === trackPref && !state.mastered[l.id]) || pool.find((l) => !state.mastered[l.id]) || ALL_LESSONS[0];
  }

  function findEbbinghausDue() {
    const today = todayStr();
    for (const l of ALL_LESSONS) {
      const last = state.masteredDates[l.id];
      if (!last || state.reviewPaidDay[l.id] === today) continue;
      const diff = daysBetween(last, today);
      if (diff >= 1) return { lesson: l, days: diff };
    }
    return null;
  }

  function renderChildParentTasks() {
    const banner = document.getElementById('child-tasks-banner');
    const host = document.getElementById('child-tasks-list');
    const tasks = (state.parentTasks || []).filter((t) => t.status === 'todo');
    if (!tasks.length) { banner.hidden = true; return; }
    banner.hidden = false;
    document.getElementById('child-tasks-cnt').textContent = `待完成 ${tasks.length} 项`;
    host.innerHTML = '';
    tasks.forEach((t) => {
      const l = ALL_LESSONS.find((x) => x.id === t.targetLessonId);
      const row = document.createElement('div');
      row.className = 'task-card';
      const left = document.createElement('div');
      left.innerHTML = `<strong>📌 ${t.title}</strong><div style="font-size:0.82rem; color:var(--text-muted);">${l ? `通关《${l.title}》自动打卡` : '线下完成后由家长在家长版确认打卡'} · 额外奖励 <strong style="color:var(--c-orange);">+${t.bonusPoints} 积分</strong></div>`;
      row.appendChild(left);
      if (l) {
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'btn btn--sm btn--purple'; btn.textContent = '🚀 立刻去完成';
        btn.addEventListener('click', () => openLesson(l.id));
        row.appendChild(btn);
      }
      host.appendChild(row);
    });
  }

  function renderPlan() {
    V11?.renderSprintPlanner();
    V6?.renderPraiseInboxChild();
    renderChildParentTasks();
    V6?.renderWeeklyContractChild();
    V6?.renderMainGoalBanner();
    V6?.updatePomoUI();
    document.querySelectorAll('.level-opt').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === state.mode)));
    document.querySelectorAll('.chip-sub').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sub === activeSub)));
    document.querySelectorAll('.chip-track').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.track === activeTrack)));

    const ebb = document.getElementById('ebbinghaus-bar');
    const due = findEbbinghausDue();
    if (due) {
      ebb.hidden = false; ebb.innerHTML = '';
      const d = document.createElement('div');
      d.innerHTML = `🔁 <strong>艾宾浩斯防遗忘提醒：</strong>《${due.lesson.title}》距上次通关已过 ${due.days} 天，复习一次再赚 <strong>+15 分</strong>！`;
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn btn--sm btn--blue'; btn.textContent = '🔁 立刻复习 (+15分)';
      btn.addEventListener('click', () => openLesson(due.lesson.id, 3));
      ebb.append(d, btn);
    } else { ebb.hidden = true; }

    const rec = getRecommendedLesson();
    const strip = document.getElementById('today-rec-strip'); strip.innerHTML = '';
    const left = document.createElement('div');
    left.innerHTML = `<strong>📅 今日最推荐第 1 课：</strong>${rec.icon} ${rec.title}（${rec.termLabel} · ${rec.trackLabel} · 通关 +${rec.track === 'boost' ? 40 : 30} 分）`;
    const go = document.createElement('button'); go.type = 'button'; go.className = 'btn btn--green btn--sm'; go.textContent = '🚀 立刻进入本课';
    go.addEventListener('click', () => openLesson(rec.id));
    strip.append(left, go);

    const grid = document.getElementById('course-map-grid'); grid.innerHTML = '';
    const list = ALL_LESSONS.filter((l) => {
      if (activeTerm !== 'all' && l.term !== activeTerm) return false;
      if (activeSub !== 'all' && l.subject !== activeSub) return false;
      if (activeTrack !== 'all' && l.track !== activeTrack) return false;
      return true;
    });
    if (!list.length) { grid.innerHTML = '<p class="muted-text">当前筛选暂无课程，点「全部 28 课 / 七年级全年」查看。</p>'; return; }
    list.forEach((l) => {
      const done = Boolean(state.mastered[l.id]);
      const weak = state.weakLessons.includes(l.id) && !done;
      const card = document.createElement('button'); card.type = 'button';
      card.className = `lesson-card${done ? ' lesson-card--done' : weak ? ' lesson-card--priority' : ''}`;
      card.innerHTML = `
        <div class="lesson-card-top">
          <span class="pill-tag ${l.track === 'boost' ? 'pill-tag--purple' : 'pill-tag--blue'}">${l.termLabel} · ${l.trackLabel}</span>
          <span class="pill-tag ${done ? 'pill-tag--green' : weak ? 'pill-tag--orange' : ''}">${done ? '✅ 已通关' : weak ? '🧡 优先补洞' : `+${l.track === 'boost' ? 40 : 30}分`}</span>
        </div>
        <span class="lesson-card-title">${l.icon} ${l.title}</span>
        <span class="lesson-card-pain">${l.painPoint}</span>
      `;
      card.addEventListener('click', () => openLesson(l.id));
      grid.appendChild(card);
    });
  }

  document.querySelectorAll('.level-opt').forEach((b) => b.addEventListener('click', () => { state.mode = b.dataset.mode; saveChildState(); renderPlan(); }));
  document.querySelectorAll('.chip-sub').forEach((b) => b.addEventListener('click', () => { activeSub = b.dataset.sub; renderPlan(); }));
  document.querySelectorAll('.chip-track').forEach((b) => b.addEventListener('click', () => { activeTrack = b.dataset.track; renderPlan(); }));
  document.getElementById('jump-rec-lesson-btn').addEventListener('click', () => openLesson(getRecommendedLesson().id));
  document.getElementById('jump-exam-btn').addEventListener('click', () => { showChildView('exam'); setExamPane('exam'); });

  function startDiagnostic() {
    diagSession = { pos: 0, weakSet: new Set(), ok: 0 };
    document.getElementById('diag-card').hidden = false;
    document.getElementById('diag-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    renderDiagQ();
  }
  function renderDiagQ() {
    const q = DIAGNOSTIC_G7[diagSession.pos];
    document.getElementById('diag-prog').textContent = `第 ${diagSession.pos + 1} / ${DIAGNOSTIC_G7.length} 题`;
    document.getElementById('diag-sub').textContent = q.subLabel;
    document.getElementById('diag-fill').style.width = `${Math.round((diagSession.pos / DIAGNOSTIC_G7.length) * 100)}%`;
    const host = document.getElementById('diag-stage'); host.innerHTML = '';
    const st = document.createElement('p'); st.className = 'q-stem'; st.textContent = q.stem;
    const grid = document.createElement('div'); grid.className = 'opt-grid';
    q.options.forEach((opt) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'opt-btn'; b.textContent = opt;
      b.addEventListener('click', () => {
        if (opt === q.answer) diagSession.ok++;
        else q.weak.forEach((w) => diagSession.weakSet.add(w));
        nextDiag();
      });
      grid.appendChild(b);
    });
    const sk = document.createElement('button'); sk.type = 'button'; sk.className = 'btn btn--amber';
    sk.textContent = '🙋 这块还没学/不太熟，帮我安排私教课（不扣分！）';
    sk.addEventListener('click', () => { q.weak.forEach((w) => diagSession.weakSet.add(w)); nextDiag(); });
    host.append(st, grid, sk);
  }
  function nextDiag() {
    diagSession.pos++;
    if (diagSession.pos < DIAGNOSTIC_G7.length) { renderDiagQ(); return; }
    state.diagDone = true;
    const arr = Array.from(diagSession.weakSet);
    state.weakLessons = arr.length ? arr : ['b3', 'g3', 'h8'];
    state.mode = diagSession.ok <= 5 ? 'catchup' : 'boost';
    const today = todayStr();
    let msg = '';
    if (state.diagPaidDay !== today) {
      state.diagPaidDay = today;
      changePoints(20, '完成初一生地史三科温和摸底');
      msg = '，奖励 +20 积分！';
    } else { checkBadges(); saveChildState(); }
    playChime('win');
    document.getElementById('diag-card').hidden = true;
    document.getElementById('plan-summary-text').textContent = `🎉 摸底完成！已为你标出 ${state.weakLessons.length} 节优先补洞课（🧡标签）！`;
    renderPlan();
    notify(`🩺 已生成专属初一生地史课表${msg}`);
  }
  document.getElementById('start-diag-btn').addEventListener('click', startDiagnostic);
  document.getElementById('cancel-diag-btn').addEventListener('click', () => { diagSession = null; document.getElementById('diag-card').hidden = true; });

  /* ---- Child View 2: Classroom ---- */
  function getActiveLesson() { return ALL_LESSONS.find((l) => l.id === activeLessonId) || ALL_LESSONS[0]; }
  function openLesson(id, step = 1) {
    activeLessonId = id; activeStep = step; s2CurIdx = 0; s3CurIdx = 0; s3Solved = new Set();
    showChildView('classroom');
  }

  function renderClassroomSidebar() {
    const q = (document.getElementById('cls-search').value || '').trim().toLowerCase();
    const host = document.getElementById('cls-lesson-list'); host.innerHTML = '';
    const list = ALL_LESSONS.filter((l) => {
      if (activeTerm !== 'all' && l.term !== activeTerm) return false;
      if (q && !`${l.title} ${l.painPoint} ${l.subjectLabel} ${l.memoryLine}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (!list.length) { host.textContent = '未找到匹配课程，清空搜索看看吧。'; return; }
    list.forEach((l) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'side-btn';
      if (l.id === activeLessonId) b.setAttribute('aria-current', 'true');
      const done = Boolean(state.mastered[l.id]);
      const weak = state.weakLessons.includes(l.id) && !done;
      b.innerHTML = `<span class="side-btn-top"><span>${l.icon} ${l.title}</span><span>${done ? '✅' : weak ? '🧡' : ''}</span></span><span class="side-btn-sub">${l.termLabel} · ${l.trackLabel} · ${l.subjectLabel}</span>`;
      b.addEventListener('click', () => { stopVoice(); activeLessonId = l.id; activeStep = 1; s2CurIdx = 0; s3CurIdx = 0; s3Solved = new Set(); renderClassroom(); });
      host.appendChild(b);
    });
  }

  function setStep(n) {
    activeStep = n;
    const l = getActiveLesson();
    [1, 2, 3, 4].forEach((k) => { document.getElementById(`cls-step-${k}`).hidden = k !== n; });
    document.querySelectorAll('.step-pill').forEach((p) => {
      const k = Number(p.dataset.step);
      if (k === n) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current');
      p.classList.toggle('is-done', Boolean((k === 1 && state.step1Paid[l.id]) || (k === 2 && state.step2Paid[l.id]) || (k >= 3 && state.mastered[l.id])));
    });
    if (n === 2) renderStep2(l);
    if (n === 3) renderStep3(l);
    if (n === 4) renderStep4(l);
  }

  function renderClassroom() {
    renderClassroomSidebar();
    const l = getActiveLesson();
    const tTag = document.getElementById('cls-track-tag');
    tTag.textContent = l.trackLabel; tTag.className = `pill-tag ${l.track === 'boost' ? 'pill-tag--purple' : 'pill-tag--green'}`;
    document.getElementById('cls-sub-tag').textContent = l.subjectLabel;
    document.getElementById('cls-term-tag').textContent = l.term === 'up' ? '七年级上册' : '七年级下册';
    document.getElementById('cls-status-tag').textContent = state.mastered[l.id] ? '✅ 已通关' : (l.track === 'boost' ? '🚀 通关+40分' : '🌱 通关+30分');
    document.getElementById('cls-title').textContent = `${l.icon} ${l.title}`;
    document.getElementById('cls-pain').textContent = l.painPoint;
    const manifest = window.NP_G7_AUDIO_MANIFEST || {};
    document.getElementById('cls-voice-badge').textContent = manifest[l.id] ? '🎙️ 本机真人女声 MP3' : '🔊 浏览器中文语音';

    document.getElementById('cls-teacher-script').textContent = l.teacherScript;
    const cGrid = document.getElementById('cls-concept-cards'); cGrid.innerHTML = '';
    l.conceptCards.forEach((c) => {
      const d = document.createElement('div'); d.className = 'concept-item';
      d.innerHTML = `<strong>💡 ${c.title}</strong><p>${c.text}</p>`;
      cGrid.appendChild(d);
    });
    document.getElementById('cls-widget-title').textContent = l.widgetTitle;
    window.NP_G7_WIDGETS.render(l.id, document.getElementById('cls-widget-stage'));
    document.getElementById('step1-done-btn').textContent = state.step1Paid[l.id] ? '✅ 进入第二步：3步手把手拆解 ➡' : '✅ 核心考点搞懂啦！进入第二步 (+10 分) ➡';
    setStep(activeStep);
  }

  document.getElementById('cls-search').addEventListener('input', renderClassroomSidebar);
  document.getElementById('cls-play-voice-btn').addEventListener('click', () => playLessonVoice(getActiveLesson()));
  document.getElementById('cls-stop-voice-btn').addEventListener('click', stopVoice);
  document.querySelectorAll('.step-pill').forEach((p) => p.addEventListener('click', () => setStep(Number(p.dataset.step))));

  document.getElementById('step1-done-btn').addEventListener('click', () => {
    const l = getActiveLesson();
    if (!state.step1Paid[l.id]) {
      state.step1Paid[l.id] = true;
      changePoints(10, `听懂核心课《${l.title}》`);
      playChime('ok'); notify('🌟 搞懂核心考点，收获 +10 积分！');
    }
    setStep(2);
  });

  function renderStep2(l) {
    document.getElementById('s2-intro-box').textContent = `📌 ${l.guided.intro}`;
    const total = l.guided.steps.length;
    document.getElementById('s2-prog-tag').textContent = `已完成 ${Math.min(s2CurIdx, total)} / ${total} 小步`;
    const host = document.getElementById('s2-steps-host'); host.innerHTML = '';
    document.getElementById('step2-next-btn').hidden = s2CurIdx < total;

    l.guided.steps.forEach((st, idx) => {
      if (idx > s2CurIdx) return;
      const done = idx < s2CurIdx;
      const box = document.createElement('div'); box.className = `gstep-card ${done ? 'gstep-card--done' : 'gstep-card--active'}`;
      const pr = document.createElement('p'); pr.className = 'gstep-prompt'; pr.textContent = `${done ? '✅ ' : '👉 '}${st.prompt}`;
      box.appendChild(pr);
      if (done) {
        const ok = document.createElement('p'); ok.style.margin = '0'; ok.style.color = '#15803d'; ok.style.fontWeight = '800';
        ok.textContent = `答案：${st.answer} —— ${st.praise}`;
        box.appendChild(ok);
      } else {
        const fb = document.createElement('div'); fb.hidden = true;
        const g = document.createElement('div'); g.className = 'opt-grid';
        st.options.forEach((opt) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'opt-btn'; b.textContent = opt;
          b.addEventListener('click', () => {
            if (opt === st.answer) {
              playChime('ok'); s2CurIdx++;
              if (s2CurIdx >= total && !state.step2Paid[l.id]) {
                state.step2Paid[l.id] = true;
                changePoints(15, `完成《${l.title}》3步手把手拆解`);
                notify('🤝 3步拆解过关！奖励 +15 积分！');
              }
              renderStep2(l);
            } else {
              b.classList.add('is-gentle-retry');
              fb.hidden = false; fb.className = 'fb-box fb-box--warm';
              fb.textContent = '💛 差一点，回看一眼上面的口诀再换一个选项试试！';
            }
          });
          g.appendChild(b);
        });
        box.append(g, fb);
      }
      host.appendChild(box);
    });
  }
  document.getElementById('step2-back-btn').addEventListener('click', () => setStep(1));
  document.getElementById('step2-next-btn').addEventListener('click', () => setStep(3));

  function addWrong(lesson, q, silent = false) {
    const ex = state.wrongs.find((w) => w.stem === q.stem);
    if (ex) { ex.fixed = false; if (!silent) saveChildState(); return; }
    state.wrongs.unshift({
      id: 'w_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      lessonId: lesson.id, subjectLabel: lesson.subjectLabel, lessonTitle: lesson.title,
      stem: q.stem, options: q.options, answer: q.answer, hints: q.hints || [], explain: q.explain, fixed: false
    });
    if (!silent) saveChildState();
  }

  function renderStep3(l) {
    const total = l.practice.length;
    const idx = Math.min(s3CurIdx, total - 1);
    const q = l.practice[idx];
    document.getElementById('s3-tier-tag').textContent = `第 ${idx + 1} / ${total} 题 · ${q.tierName}`;
    const fBtn = document.getElementById('step3-finish-btn');
    fBtn.hidden = s3Solved.size < total;
    const host = document.getElementById('s3-practice-host'); host.innerHTML = '';
    const st = document.createElement('p'); st.className = 'q-stem'; st.textContent = q.stem;

    let hLv = 0;
    const hBox = document.createElement('div'); hBox.className = 'hint-box'; hBox.hidden = true;
    const hBtn = document.createElement('button'); hBtn.type = 'button'; hBtn.className = 'btn btn--sm btn--amber'; hBtn.style.marginBottom = '0.65rem';
    hBtn.textContent = '💡 请老师给第 1 个小提示';
    hBtn.addEventListener('click', () => {
      if (hLv < q.hints.length) {
        hLv++; hBox.hidden = false;
        hBox.innerHTML = q.hints.slice(0, hLv).map((x) => `<div>🌟 ${x}</div>`).join('');
        hBtn.textContent = hLv < q.hints.length ? `💡 再给第 ${hLv + 1} 个提示` : '💛 已展开全部 3 级提示！';
      }
    });

    const g = document.createElement('div'); g.className = 'opt-grid';
    const fb = document.createElement('div'); fb.hidden = true;
    let solved = s3Solved.has(idx);
    q.options.forEach((opt) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'opt-btn'; b.textContent = opt;
      if (solved && opt === q.answer) b.classList.add('is-correct');
      b.addEventListener('click', () => {
        if (solved) return;
        if (opt === q.answer) {
          solved = true; s3Solved.add(idx); b.classList.add('is-correct'); playChime('ok');
          const pk = `${l.id}_${idx}`;
          let et = '';
          if (!state.step3Paid[pk]) { state.step3Paid[pk] = true; changePoints(10, `《${l.title}》阶梯练第 ${idx + 1} 题通关`); et = '（+10 积分！）'; }
          fb.hidden = false; fb.className = 'fb-box fb-box--ok'; fb.innerHTML = '';
          const p = document.createElement('p'); p.style.margin = '0 0 0.5rem'; p.textContent = `🎉 答对啦${et}！${q.explain}`;
          fb.appendChild(p);
          if (idx + 1 < total) {
            const nb = document.createElement('button'); nb.type = 'button'; nb.className = 'btn btn--sm btn--green';
            nb.textContent = `做下一题（第 ${idx + 2} / ${total} 题）➡`;
            nb.addEventListener('click', () => { s3CurIdx = idx + 1; renderStep3(l); });
            fb.appendChild(nb);
          } else { fBtn.hidden = false; }
        } else {
          b.classList.add('is-gentle-retry'); addWrong(l, q);
          fb.hidden = false; fb.className = 'fb-box fb-box--warm';
          fb.textContent = '💛 已收入错题攻坚营！点上面「💡 请老师给小提示」，看懂思路再选对一样拿分！';
        }
      });
      g.appendChild(b);
    });
    host.append(st, hBtn, hBox, g, fb);
  }

  document.getElementById('step3-back-btn').addEventListener('click', () => setStep(2));
  document.getElementById('step3-finish-btn').addEventListener('click', () => {
    const l = getActiveLesson();
    const today = todayStr();
    const bonus = l.track === 'boost' ? 40 : 30;
    if (!state.mastered[l.id]) {
      state.mastered[l.id] = true; state.masteredDates[l.id] = today;
      changePoints(bonus, `${l.track === 'boost' ? '🚀 中考提高' : '🌱 基础补差'}通关《${l.title}》`);
      playChime('win'); notify(`🏆 恭喜通关《${l.title}》！收获 +${bonus} 积分！`);
    } else if (state.reviewPaidDay[l.id] !== today && daysBetween(state.masteredDates[l.id], today) >= 1) {
      state.reviewPaidDay[l.id] = today; state.masteredDates[l.id] = today;
      changePoints(15, `🔁 艾宾浩斯复习巩固《${l.title}》`);
      playChime('win'); notify('🔁 艾宾浩斯复习成功！+15 积分！');
    }

    // Auto-complete any parent-assigned task linked to this lesson!
    (state.parentTasks || []).forEach((t) => {
      if (t.status === 'todo' && t.targetLessonId === l.id) {
        t.status = 'done';
        t.doneAt = timeNowStr();
        if (t.bonusPoints > 0) changePoints(t.bonusPoints, `📌 完成家长布置任务【${t.title}】`);
        else saveChildState();
        notify(`🎉 完成家长任务【${t.title}】！额外获赠 +${t.bonusPoints} 积分！`);
      }
    });

    V6?.checkWeeklyContractAuto();
    renderClassroomSidebar(); setStep(4);
  });

  function renderStep4(l) {
    const mCnt = ALL_LESSONS.filter((x) => state.mastered[x.id]).length;
    const rate = familySettings.pointsPerYuan || 10;
    document.getElementById('s4-title').textContent = `🎉 恭喜 ${currentUser?.displayName || '同学'} 通关《${l.title}》！`;
    document.getElementById('s4-desc').textContent = `已通关 ${mCnt} / ${ALL_LESSONS.length} 课，当前总积分 ${state.points} 分（折合拼多多 ¥${(state.points / rate).toFixed(1)} 预算）！`;
    document.getElementById('s4-memory-line').textContent = l.memoryLine;
  }
  document.getElementById('s4-next-btn').addEventListener('click', () => openLesson(getRecommendedLesson().id));
  document.getElementById('s4-exam-btn').addEventListener('click', () => { showChildView('exam'); setExamPane('exam'); });
  document.getElementById('s4-mall-btn').addEventListener('click', () => showChildView('mall'));

  /* ---- Child View 2 Subtabs (Classroom vs Flashcards/Dictation vs Radio/Cheat Wall) ---- */
  function setClsPane(pane) {
    document.getElementById('pane-cls-course').hidden = pane !== 'course';
    document.getElementById('pane-cls-flash').hidden = pane !== 'flash';
    document.getElementById('pane-cls-radio').hidden = pane !== 'radio';
    document.getElementById('sub-cls-course-btn').setAttribute('aria-pressed', String(pane === 'course'));
    document.getElementById('sub-cls-flash-btn').setAttribute('aria-pressed', String(pane === 'flash'));
    document.getElementById('sub-cls-radio-btn').setAttribute('aria-pressed', String(pane === 'radio'));
    if (pane !== 'radio') V11?.stopRadio();
    if (pane === 'flash') { V6?.renderFlashcards(); V6?.renderDictation(); }
    if (pane === 'radio') { V11?.renderRadioPlayer(); V11?.renderCheatWall(); }
  }
  document.getElementById('sub-cls-course-btn').addEventListener('click', () => setClsPane('course'));
  document.getElementById('sub-cls-flash-btn').addEventListener('click', () => setClsPane('flash'));
  document.getElementById('sub-cls-radio-btn').addEventListener('click', () => setClsPane('radio'));

  /* ---- Child View 3: Exam Hall, Capstone Essays, Match/Blitz Arcade & Mistakes Camp ---- */
  let examTimerHandle = null;
  let wrongSubFilter = 'all';
  function stopExamTimer() {
    if (examTimerHandle) { clearInterval(examTimerHandle); examTimerHandle = null; }
    const tm = document.getElementById('ex-live-timer');
    if (tm) tm.hidden = true;
  }

  function setExamPane(pane) {
    document.getElementById('pane-exam').hidden = pane !== 'exam';
    document.getElementById('pane-essays').hidden = pane !== 'essays';
    document.getElementById('pane-arcade').hidden = pane !== 'arcade';
    document.getElementById('pane-wrongs').hidden = pane !== 'wrongs';
    document.getElementById('sub-exam-btn').setAttribute('aria-pressed', String(pane === 'exam'));
    document.getElementById('sub-essay-btn').setAttribute('aria-pressed', String(pane === 'essays'));
    document.getElementById('sub-arcade-btn').setAttribute('aria-pressed', String(pane === 'arcade'));
    document.getElementById('sub-wrong-btn').setAttribute('aria-pressed', String(pane === 'wrongs'));
    if (pane !== 'arcade') V11?.stopBlitz();
    if (pane === 'essays') V6?.renderEssayArena();
    if (pane === 'arcade') { V11?.renderMatchGame(); V11?.renderBlitzGame(); }
    if (pane === 'wrongs') renderWrongs();
  }
  document.getElementById('sub-exam-btn').addEventListener('click', () => setExamPane('exam'));
  document.getElementById('sub-essay-btn').addEventListener('click', () => setExamPane('essays'));
  document.getElementById('sub-arcade-btn').addEventListener('click', () => setExamPane('arcade'));
  document.getElementById('sub-wrong-btn').addEventListener('click', () => setExamPane('wrongs'));
  document.querySelectorAll('.wr-sub-btn').forEach((b) => b.addEventListener('click', () => {
    wrongSubFilter = b.dataset.sub;
    document.querySelectorAll('.wr-sub-btn').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.sub === wrongSubFilter)));
    renderWrongs();
  }));

  function renderExamView() {
    const used = state.dailyExamPaid[todayStr()] || 0;
    document.getElementById('exam-cap-tag').textContent = `今日考场还可赚：${Math.max(0, 200 - used)} 积分`;
    renderWrongs();
  }

  function buildPaper(sub, term, cnt, mode) {
    const ls = ALL_LESSONS.filter((l) => (sub === 'all' || l.subject === sub) && (term === 'all' || l.term === term));
    const pool = [];
    ls.forEach((l) => l.practice.forEach((q) => {
      const canFill = mode === 'mixed' && Boolean(q.fillKeyword);
      pool.push({ lesson: l, q, type: 'choice' });
      if (canFill) pool.push({ lesson: l, q, type: 'fill' });
    }));
    const shuffled = shuffle(pool);
    const chosen = [];
    const usedStems = new Set();
    let fillCnt = 0;
    const maxFill = mode === 'mixed' ? Math.max(1, Math.floor(cnt * 0.35)) : 0;
    for (const item of shuffled) {
      if (chosen.length >= cnt) break;
      if (usedStems.has(item.q.stem)) continue;
      if (item.type === 'fill' && fillCnt >= maxFill) continue;
      usedStems.add(item.q.stem);
      if (item.type === 'fill') fillCnt++;
      chosen.push(item);
    }
    return chosen;
  }

  function renderExamQ() {
    const total = examSession.items.length;
    const item = examSession.items[examSession.pos];
    const q = item.q;
    document.getElementById('ex-live-prog').textContent = `第 ${examSession.pos + 1} / ${total} 题`;
    document.getElementById('ex-live-sub').textContent = `${item.lesson.termLabel} · ${item.lesson.subjectLabel}${item.type === 'fill' ? '（关键词默写）' : ''}`;
    document.getElementById('ex-live-ok').textContent = `已答对：${examSession.answers.filter((a) => a.ok).length} 题`;
    document.getElementById('ex-live-fill').style.width = `${Math.round((examSession.pos / total) * 100)}%`;

    const host = document.getElementById('ex-q-host'); host.innerHTML = '';
    const st = document.createElement('p'); st.className = 'q-stem';
    st.textContent = item.type === 'fill' ? `✍️【核心关键词填空】${q.stem}` : q.stem;
    host.appendChild(st);
    const fb = document.createElement('div'); fb.hidden = true;
    let locked = false;

    const record = (ok, userAns, rightAns) => {
      examSession.answers.push({ item, ok, userAns, rightAns });
      fb.hidden = false; fb.className = `fb-box ${ok ? 'fb-box--ok' : 'fb-box--warm'}`; fb.innerHTML = '';
      const p = document.createElement('p'); p.style.margin = '0 0 0.5rem';
      p.textContent = ok ? `✅ 回答正确！${q.explain}` : `💡 正确答案是「${rightAns}」。${q.explain}`;
      const nb = document.createElement('button'); nb.type = 'button'; nb.className = 'btn btn--sm btn--blue';
      nb.textContent = examSession.pos + 1 < total ? '下一题 ➡' : '🏆 交卷看成绩单';
      nb.addEventListener('click', () => {
        examSession.pos++;
        if (examSession.pos < total) renderExamQ(); else finishExam();
      });
      fb.append(p, nb);
    };

    if (item.type === 'choice') {
      const g = document.createElement('div'); g.className = 'opt-grid';
      shuffle(q.options).forEach((opt) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'opt-btn'; b.textContent = opt;
        b.addEventListener('click', () => {
          if (locked) return; locked = true;
          const ok = opt === q.answer;
          b.classList.add(ok ? 'is-correct' : 'is-gentle-retry');
          if (!ok) g.querySelectorAll('.opt-btn').forEach((x) => { if (x.textContent === q.answer) x.classList.add('is-correct'); });
          record(ok, opt, q.answer);
        });
        g.appendChild(b);
      });
      host.append(g, fb);
    } else {
      const form = document.createElement('form'); form.className = 'btn-row'; form.style.marginBottom = '0.6rem';
      const lbl = document.createElement('label');
      lbl.htmlFor = 'ex-fill-input'; lbl.className = 'visually-hidden'; lbl.textContent = '核心关键词填空答案';
      const inp = document.createElement('input');
      inp.type = 'text'; inp.id = 'ex-fill-input'; inp.name = 'exFillAnswer'; inp.className = 'fill-input';
      inp.placeholder = `输入核心关键词（共 ${q.fillKeyword.length} 个字）`;
      inp.autocomplete = 'off'; inp.autocapitalize = 'none'; inp.spellcheck = false;
      const sub = document.createElement('button'); sub.type = 'submit'; sub.className = 'btn btn--green'; sub.textContent = '提交判卷';
      form.addEventListener('submit', (e) => {
        e.preventDefault(); if (locked) return;
        const val = inp.value.trim(); if (!val) { notify('请先填写答案再提交！'); inp.focus(); return; }
        locked = true; inp.disabled = true; sub.disabled = true;
        const norm = (s) => s.replace(/[\s《》""''()（）]/g, '').toLowerCase();
        const ok = norm(val) === norm(q.fillKeyword) || norm(val) === norm(q.answer);
        record(ok, val, q.fillKeyword);
      });
      form.append(lbl, inp, sub); host.append(form, fb); inp.focus();
    }
  }

  function finishExam() {
    stopExamTimer();
    document.getElementById('exam-stage-card').hidden = true;
    document.getElementById('exam-res-card').hidden = false;
    const total = examSession.items.length;
    const okCnt = examSession.answers.filter((a) => a.ok).length;
    const pct = Math.round((okCnt / total) * 100);
    const bonus = pct >= 80 && okCnt >= 4 ? (examSession.isSim ? 40 : 30) : 0;
    if (pct >= 80) state.highScoreExams++;
    const fjRank = pct >= 90 ? 'A+ 卓越' : pct >= 80 ? 'A 优秀' : pct >= 70 ? 'B 良好' : pct >= 60 ? 'C 合格' : 'D 待补强';
    state.examHistory = state.examHistory || [];
    state.examHistory.push({ time: timeNowStr(), score: pct, rank: fjRank, mode: examSession.isSim ? '限时仿真卷' : '常规考场', total });
    if (state.examHistory.length > 20) state.examHistory = state.examHistory.slice(-20);
    const rawPts = okCnt * 10 + bonus;
    const day = todayStr();
    const used = state.dailyExamPaid[day] || 0;
    const earned = Math.min(rawPts, Math.max(0, 200 - used));
    if (earned > 0) {
      state.dailyExamPaid[day] = used + earned;
      changePoints(earned, `${examSession.isSim ? '⏱️ 限时仿真卷' : '🎯 生地史考场'} ${pct}分(${fjRank})`);
    } else { checkBadges(); saveChildState(); }
    playChime('win');

    document.getElementById('ex-res-score').textContent = `${pct} 分`;
    document.getElementById('ex-res-cnt').textContent = `${okCnt} / ${total}`;
    document.getElementById('ex-res-pts').textContent = rawPts === 0 ? '+0 分（先把错题收进错题营再战！）' : earned > 0 ? `+${earned} 分` : '+0 分（今日考场 200 分额度已满）';
    document.getElementById('ex-res-total').textContent = `${state.points} 分`;
    document.getElementById('ex-res-grade').textContent = `初中中考等级：${fjRank}`;

    const rev = document.getElementById('ex-res-review'); rev.innerHTML = '';
    const wrongs = [];
    examSession.answers.forEach((a, i) => {
      if (!a.ok) wrongs.push(a);
      const r = document.createElement('div'); r.className = `review-row ${a.ok ? 'review-row--ok' : 'review-row--err'}`;
      r.textContent = `${i + 1}. ${a.ok ? '✅' : '❌'} [${a.item.lesson.subjectLabel}] ${a.item.q.stem} → 你答：${a.userAns} ｜ 正解：${a.rightAns}`;
      rev.appendChild(r);
    });

    const sw = document.getElementById('ex-save-wrongs-btn');
    sw.hidden = wrongs.length === 0; sw.disabled = false;
    sw.textContent = `🔧 一键收录本场 ${wrongs.length} 道错题进错题营`;
    sw.onclick = () => {
      wrongs.forEach((w) => addWrong(w.item.lesson, w.item.q, true));
      saveChildState(); renderWrongs();
      sw.textContent = `已全部收录 ${wrongs.length} 道错题 ✓`; sw.disabled = true;
      notify(`🔧 已将 ${wrongs.length} 道错题收入错题攻坚营！`);
    };
    renderExamView();
  }

  function beginExam(isSim) {
    stopExamTimer();
    const items = buildPaper(
      isSim ? 'all' : document.getElementById('ex-subject').value,
      document.getElementById('ex-term').value,
      isSim ? 15 : (Number(document.getElementById('ex-count').value) || 10),
      isSim ? 'mixed' : document.getElementById('ex-mode').value
    );
    if (!items.length) { notify('当前筛选暂无题目，请放宽条件！'); return; }
    examSession = { items, pos: 0, answers: [], isSim };
    document.getElementById('exam-setup-card').hidden = true;
    document.getElementById('exam-res-card').hidden = true;
    document.getElementById('exam-stage-card').hidden = false;
    if (isSim) {
      let leftSec = 15 * 60;
      const tm = document.getElementById('ex-live-timer');
      tm.hidden = false;
      tm.textContent = '⏱️ 15:00';
      examTimerHandle = setInterval(() => {
        leftSec--;
        tm.textContent = `⏱️ ${String(Math.floor(leftSec / 60)).padStart(2, '0')}:${String(leftSec % 60).padStart(2, '0')}`;
        if (leftSec <= 0) { notify('⏰ 15分钟仿真模考时间到，已自动交卷！'); finishExam(); }
      }, 1000);
    }
    renderExamQ();
  }
  document.getElementById('start-exam-btn').addEventListener('click', () => beginExam(false));
  document.getElementById('start-sim-exam-btn').addEventListener('click', () => beginExam(true));
  document.getElementById('quit-exam-btn').addEventListener('click', () => { stopExamTimer(); document.getElementById('exam-stage-card').hidden = true; document.getElementById('exam-setup-card').hidden = false; });
  document.getElementById('ex-retry-btn').addEventListener('click', () => { document.getElementById('exam-res-card').hidden = true; document.getElementById('exam-setup-card').hidden = false; });
  document.getElementById('ex-go-mall-btn').addEventListener('click', () => showChildView('mall'));

  function renderWrongs() {
    const g = document.getElementById('wrong-grid'); g.innerHTML = '';
    const filtered = state.wrongs.filter((w) => {
      if (wrongSubFilter === 'all') return true;
      const l = ALL_LESSONS.find((x) => x.id === w.lessonId);
      return l ? l.subject === wrongSubFilter : true;
    });
    if (!filtered.length) { g.innerHTML = '<p class="muted-text">当前筛选暂无错题！</p>'; return; }
    filtered.forEach((w) => {
      const c = document.createElement('div'); c.className = `sapling-card${w.fixed ? ' sapling-card--grown' : ''}`;
      c.innerHTML = `<div class="lesson-card-top"><span class="pill-tag pill-tag--blue">${w.subjectLabel}</span><span class="pill-tag ${w.fixed ? 'pill-tag--green' : 'pill-tag--orange'}">${w.fixed ? '✅ 已攻克' : '🔧 待攻克'}</span></div><p style="margin:0; font-weight:800;">${w.stem}</p>`;
      const b = document.createElement('button'); b.type = 'button'; b.className = `btn btn--sm ${w.fixed ? '' : 'btn--green'}`;
      b.textContent = w.fixed ? '再复习' : '⚡ 重练攻克 (+20分)';
      b.addEventListener('click', () => openWrongDrill(w));
      c.appendChild(b); g.appendChild(c);
    });
  }

  function openWrongDrill(w) {
    const box = document.getElementById('wrong-drill-box'); box.hidden = false; box.innerHTML = '';
    const st = document.createElement('p'); st.className = 'q-stem'; st.textContent = `🔧 攻克错题：${w.stem}`;
    let hIdx = 0; const hBox = document.createElement('div'); hBox.className = 'hint-box'; hBox.hidden = true;
    const hBtn = document.createElement('button'); hBtn.type = 'button'; hBtn.className = 'btn btn--sm btn--amber'; hBtn.style.marginBottom = '0.6rem';
    hBtn.textContent = '💡 看老师提示';
    hBtn.addEventListener('click', () => {
      if (hIdx < (w.hints || []).length) { hIdx++; hBox.hidden = false; hBox.innerHTML = w.hints.slice(0, hIdx).map((x) => `<div>🌟 ${x}</div>`).join(''); }
    });
    const g = document.createElement('div'); g.className = 'opt-grid';
    const fb = document.createElement('div'); fb.hidden = true;
    w.options.forEach((opt) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'opt-btn'; b.textContent = opt;
      b.addEventListener('click', () => {
        if (opt === w.answer) {
          b.classList.add('is-correct'); playChime('win');
          if (!w.fixed) { w.fixed = true; state.fixedCount++; changePoints(20, `攻克错题（${w.lessonTitle}）`); notify('🏆 错题彻底修好！奖励 +20 积分！'); }
          fb.hidden = false; fb.className = 'fb-box fb-box--ok'; fb.textContent = `✅ 攻克成功！${w.explain}`;
          renderWrongs();
        } else {
          b.classList.add('is-gentle-retry'); fb.hidden = false; fb.className = 'fb-box fb-box--warm'; fb.textContent = '💛 再看一眼提示重新选！';
        }
      });
      g.appendChild(b);
    });
    const cl = document.createElement('button'); cl.type = 'button'; cl.className = 'btn btn--sm'; cl.style.marginTop = '0.6rem'; cl.textContent = '收起重练台';
    cl.addEventListener('click', () => { box.hidden = true; });
    box.append(st, hBtn, hBox, g, fb, cl);
  }
  document.getElementById('drill-wrongs-btn').addEventListener('click', () => {
    const next = state.wrongs.find((w) => !w.fixed);
    if (!next) { notify('🎉 所有错题都已攻克啦！'); return; }
    openWrongDrill(next);
  });

  /* ---- Child View 4: Mall (Apply Only - No Self-Approval!) & Binding ---- */
  function renderChildMall() {
    const rate = familySettings.pointsPerYuan || 10;
    document.getElementById('rw-cur-pts').textContent = `${state.points} 分`;
    document.getElementById('rw-cur-yuan').textContent = `¥ ${(state.points / rate).toFixed(1)}`;
    document.getElementById('rw-rate-lbl').textContent = `${rate} 积分 = 1 元`;

    const bg = document.getElementById('badges-grid'); bg.innerHTML = '';
    let uCnt = 0;
    ACHIEVEMENTS.forEach((a) => {
      const has = Boolean(state.badges[a.id]); if (has) uCnt++;
      const d = document.createElement('div'); d.className = `badge-tile${has ? ' badge-tile--unlocked' : ''}`;
      d.innerHTML = `<strong>${a.ico} ${a.name} ${has ? '✅' : '🔒'}</strong><span>${a.desc}（+${a.bonus}分）</span>`;
      bg.appendChild(d);
    });
    document.getElementById('badge-cnt-tag').textContent = `已点亮 ${uCnt} / ${ACHIEVEMENTS.length} 枚`;

    const rg = document.getElementById('rewards-grid'); rg.innerHTML = '';
    const wishes = familySettings.customWishes || [];
    [...DEFAULT_REWARDS, ...wishes].forEach((item) => {
      const need = item.pointsOverride || Math.round(item.yuan * rate);
      const can = state.points >= need;
      const c = document.createElement('div'); c.className = `reward-card${can ? ' reward-card--ready' : ''}`;
      c.innerHTML = `<div class="lesson-card-top"><span style="font-size:1.65rem;">${item.icon || '🎁'}</span><span class="pill-tag pill-tag--orange">仅限拼多多</span></div><strong>${item.name}</strong><span class="reward-price">¥ ${item.yuan} · 需 ${need} 分</span><span class="muted-text" style="margin:0; font-size:0.82rem;">${item.desc || ''}</span>`;
      const actRow = document.createElement('div'); actRow.className = 'btn-row'; actRow.style.marginTop = 'auto';
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = `btn btn--sm ${can ? 'btn--orange' : ''}`; btn.style.flex = '1'; btn.disabled = !can;
      btn.textContent = can ? '🛍️ 提交拼多多申请' : `还差 ${need - state.points} 分`;
      btn.addEventListener('click', () => {
        if (state.points < need) return;
        const vid = 'G7PDD' + String(Date.now()).slice(-5);
        state.vouchers.unshift({ id: vid, name: item.name, yuan: item.yuan, points: need, time: timeNowStr(), status: 'pending' });
        changePoints(-need, `提交拼多多兑换申请：${item.name}（¥${item.yuan}）`);
        playChime('win'); renderChildMall();
        notify(`🎫 兑换申请 ${vid} 已发送！请通知家长登录「家长版」审批下单！`);
      });
      const pinBtn = document.createElement('button'); pinBtn.type = 'button';
      const isGoal = state.mainGoalId === item.id;
      pinBtn.className = `btn btn--sm ${isGoal ? 'btn--green' : ''}`;
      pinBtn.textContent = isGoal ? '⭐ 主目标' : '☆ 设目标';
      pinBtn.addEventListener('click', () => {
        state.mainGoalId = item.id;
        saveChildState();
        renderChildMall();
        notify(`🎯 已把【${item.name}】置顶为首页拼多多主目标！`);
      });
      actRow.append(btn, pinBtn);
      c.appendChild(actRow); rg.appendChild(c);
    });

    const vh = document.getElementById('vouchers-host'); vh.innerHTML = '';
    if (!state.vouchers.length) {
      vh.innerHTML = '<p class="muted-text">暂无兑换申请，学完 1 课或考场达标就能提交拼多多申请啦！</p>';
    } else {
      state.vouchers.forEach((v) => {
        const d = document.createElement('div');
        d.className = `voucher-item${v.status === 'done' ? ' voucher-item--done' : ''}`;
        d.innerHTML = `<div class="lesson-card-top"><strong>${v.id} · ${v.name}</strong><span class="pill-tag ${v.status === 'done' ? 'pill-tag--green' : 'pill-tag--orange'}">${v.status === 'done' ? '✅ 家长已在拼多多下单' : '⏳ 等待家长审批核销'}</span></div><span style="font-size:0.84rem;">仅限拼多多 · 限额 ¥${v.yuan} · 扣 ${v.points} 分 · ${v.time}</span>`;
        vh.appendChild(d);
      });
    }

    const lh = document.getElementById('ledger-host'); lh.innerHTML = '';
    if (!state.ledger.length) lh.innerHTML = '<p class="muted-text">暂无流水记录，开始上课或考场闯关马上入账！</p>';
    else state.ledger.slice(0, 30).forEach((e) => {
      const r = document.createElement('div'); r.className = 'ledger-row';
      r.innerHTML = `<span>${e.time} · ${e.reason}</span><span class="${e.delta >= 0 ? 'ledger-plus' : 'ledger-minus'}">${e.delta >= 0 ? '+' : ''}${e.delta} 分</span>`;
      lh.appendChild(r);
    });

    const bp = workspace?.boundParent;
    document.getElementById('child-bind-status-text').textContent = bp
      ? `✅ 你已成功绑定到家长「${bp.displayName}」（家庭码 ${bp.familyCode}）！你的学习进度与拼多多申请会同步给家长。`
      : '当前尚未绑定家长：让家长登录「家长版」查看 6 位家庭码，填在下方点绑定即可同步进度和申请拼多多奖励！';
    document.getElementById('child-eye-toggle').checked = Boolean(state.eyeCareEnabled);
  }

  document.getElementById('child-bind-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const parent = await AUTH.bindChildToCode(document.getElementById('child-bind-code').value);
      document.getElementById('child-bind-code').value = '';
      notify(`🎉 已成功绑定到家长「${parent.displayName}」的家庭！`);
      await enterSignedInApp();
      showChildView('mall');
    } catch (err) {
      notify(`❌ ${err.message}`);
    }
  });
  document.getElementById('child-eye-toggle').addEventListener('change', (e) => {
    state.eyeCareEnabled = e.target.checked;
    saveChildState();
    notify(state.eyeCareEnabled ? '👀 已开启 20 分钟护眼提醒！' : '已暂停护眼提醒。');
  });

  document.getElementById('child-reply-note-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = document.getElementById('child-reply-note-input');
    const txt = inp.value.trim();
    if (!txt) { notify('请先写一句打卡心得再发送！'); inp.focus(); return; }
    state.familyNotes = state.familyNotes || [];
    state.familyNotes.unshift({ id: 'n_' + Date.now(), from: 'child', author: currentUser?.displayName || '孩子', text: txt, time: timeNowStr() });
    if (state.familyNotes.length > 30) state.familyNotes.length = 30;
    saveChildState();
    inp.value = '';
    playChime('ok');
    notify('💬 已发送学习打卡心得给家长版！');
  });

  /* ==================== PARENT EDITION ENGINE ==================== */
  function getSelectedChildUser() {
    return (workspace?.children || []).find((c) => c.id === selectedChildId) || null;
  }
  function getSelectedChildProfile() {
    const cu = getSelectedChildUser();
    if (!cu) return null;
    const raw = workspace?.profiles?.[cu.id];
    const hydrated = hydrateChildProfile(raw, cu.displayName);
    workspace.profiles[cu.id] = hydrated;
    return hydrated;
  }

  async function saveSelectedChildFromParent() {
    const cu = getSelectedChildUser();
    const prof = getSelectedChildProfile();
    if (!cu || !prof) return;
    await AUTH.saveChildProfile(cu.id, prof);
    renderParentApp();
  }

  function countAllPendingVouchers() {
    let total = 0;
    (workspace?.children || []).forEach((c) => {
      const p = hydrateChildProfile(workspace?.profiles?.[c.id], c.displayName);
      total += p.vouchers.filter((v) => v.status === 'pending').length;
    });
    return total;
  }

  function showParentView(v) {
    parentView = v;
    ['overview', 'mall', 'tasks', 'family'].forEach((name) => {
      document.getElementById(`pview-${name}`).hidden = name !== v;
      const btn = document.getElementById(`pnav-${name}`);
      if (name === v) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    renderParentActivePane();
  }

  document.querySelectorAll('.parent-nav-btn').forEach((b) => b.addEventListener('click', () => showParentView(b.dataset.pview)));

  function renderParentApp() {
    if (!currentUser || currentUser.role !== 'parent') return;
    document.getElementById('parent-hdr-code').textContent = currentUser.familyCode || '------';
    document.getElementById('parent-user-pill').textContent = `${currentUser.displayName} · 退出`;
    document.getElementById('p-empty-code').textContent = currentUser.familyCode || '------';
    document.getElementById('pf-code-big').textContent = currentUser.familyCode || '------';

    const totalPend = countAllPendingVouchers();
    const pb = document.getElementById('pnav-pending-badge');
    pb.textContent = String(totalPend); pb.hidden = totalPend === 0;

    // Render child switcher bar
    const chips = document.getElementById('parent-child-chips');
    chips.innerHTML = '';
    const children = workspace?.children || [];
    if (!children.length) {
      chips.innerHTML = '<span class="muted-text" style="margin:0;">暂无绑定孩子，请点击右侧「＋ 代建孩子账号」或分享 6 位家庭码</span>';
    } else {
      children.forEach((c) => {
        const prof = hydrateChildProfile(workspace.profiles[c.id], c.displayName);
        const pv = prof.vouchers.filter((v) => v.status === 'pending').length;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip-btn';
        b.setAttribute('aria-pressed', String(c.id === selectedChildId));
        b.textContent = `🎓 ${c.displayName}（${c.gradeLabel || '七年级'}${pv ? ` · ${pv}待审` : ''}）`;
        b.addEventListener('click', () => { selectedChildId = c.id; renderParentApp(); });
        chips.appendChild(b);
      });
    }

    renderParentActivePane();
  }

  function renderParentActivePane() {
    if (parentView === 'overview') renderParentOverview();
    if (parentView === 'mall') renderParentMall();
    if (parentView === 'tasks') renderParentTasks();
    if (parentView === 'family') renderParentFamily();
  }

  function renderParentOverview() {
    const cu = getSelectedChildUser();
    const prof = getSelectedChildProfile();
    document.getElementById('p-no-child-card').hidden = Boolean(cu);
    document.getElementById('p-overview-body').hidden = !cu;
    if (!cu || !prof) return;

    const rate = familySettings.pointsPerYuan || 10;
    const mCnt = ALL_LESSONS.filter((l) => prof.mastered[l.id]).length;
    const pendWrongs = prof.wrongs.filter((w) => !w.fixed).length;
    document.getElementById('po-title').textContent = `📊 ${cu.displayName}（${cu.gradeLabel}）初一生地史学情总览`;
    document.getElementById('po-mastered').textContent = `${mCnt} / ${ALL_LESSONS.length} 课`;
    document.getElementById('po-points').textContent = `${prof.points} 分 (¥${(prof.points / rate).toFixed(1)})`;
    document.getElementById('po-wrongs').textContent = `${prof.fixedCount} 已修 / ${pendWrongs} 待修`;
    document.getElementById('po-days').textContent = `${prof.focusMinutes || 0} 分钟 / ${prof.activeDays.length} 天`;

    // Gen 10 (v11.0): Parent Smart Diagnostic Prescription & Multi-Child Family Honor Roll
    if (V11) {
      V11.renderParentPrescription(prof, cu, async (weakLesson) => {
        prof.parentTasks.unshift({
          id: 'pt_' + Date.now(),
          title: `智能处方攻克《${weakLesson.title}》`,
          targetLessonId: weakLesson.id,
          bonusPoints: 30,
          createdAt: timeNowStr(), doneAt: '', status: 'todo'
        });
        await saveSelectedChildFromParent();
        playChime('win');
        notify(`⚡ 已按学情处方为 ${cu.displayName} 布置《${weakLesson.title}》（+30分）！`);
      });
      V11.renderFamilyLeaderboard(workspace?.children || [], workspace?.profiles || {}, hydrateChildProfile, (cid) => {
        selectedChildId = cid;
        renderParentApp();
      });
    }

    // Gen 5: 6-Axis Radar, 28-Cell Heatmap, Exam Trend Chart & Parent Praise Board
    const radarEl = document.getElementById('po-radar-host');
    if (radarEl && V6) radarEl.innerHTML = V6.renderRadarSvg(prof);
    const heatEl = document.getElementById('po-heatmap-host');
    if (heatEl && V6) {
      V6.renderHeatmap(heatEl, prof, (lesson) => {
        showParentView('tasks');
        document.getElementById('pt-lesson-select').value = lesson.id;
        notify(`已选中《${lesson.title}》，可直接点「发布给孩子」布置任务！`);
      });
    }
    const trendEl = document.getElementById('po-trend-host');
    if (trendEl && V6) trendEl.innerHTML = V6.renderExamTrendSvg(prof);
    if (V6) {
      V6.renderParentPraiseBoard(prof, async (txt) => {
        prof.familyNotes = prof.familyNotes || [];
        prof.familyNotes.unshift({ id: 'n_' + Date.now(), from: 'parent', author: currentUser?.displayName || '家长', text: txt, time: timeNowStr() });
        if (prof.familyNotes.length > 30) prof.familyNotes.length = 30;
        await saveSelectedChildFromParent();
        playChime('ok');
        notify(`💌 已向 ${cu.displayName} 发送温暖夸夸便签！`);
      });
    }

    const pl = document.getElementById('po-praise-list'); pl.innerHTML = '';
    const done = ALL_LESSONS.filter((l) => prof.mastered[l.id]);
    if (!done.length) {
      pl.innerHTML = `<div class="praise-card"><p class="praise-label">🌱 初一起步尊重式夸夸：</p><p class="praise-quote">“${cu.displayName}，初一突然多了生物、地理、历史三门新课不容易，你能用看图和拆步的方法主动攻克，比熬夜死背聪明得多！”</p></div>`;
    } else {
      done.slice(-3).reverse().forEach((l) => {
        const c = document.createElement('div'); c.className = 'praise-card';
        c.innerHTML = `<p class="praise-label">🏅 刚通关《${l.title}》可这样肯定孩子：</p><p class="praise-quote">“${l.parentPraise}”</p>`;
        pl.appendChild(c);
      });
    }

    const bars = document.getElementById('po-sub-bars'); bars.innerHTML = '';
    [['bio', '🧬 生物学 · 北师大版（10 课）'], ['geo', '🌍 地理 · 2024新版人教版（10 课）'], ['his', '🏛️ 历史 · 2024新版统编人教版（8 课）']].forEach(([k, lbl]) => {
      const subAll = ALL_LESSONS.filter((l) => l.subject === k);
      const subDone = subAll.filter((l) => prof.mastered[l.id]).length;
      const pct = Math.round((subDone / subAll.length) * 100);
      const d = document.createElement('div'); d.className = 'sub-bar-item';
      d.innerHTML = `<div class="sub-bar-hdr"><span>${lbl}</span><span>${subDone} / ${subAll.length}（${pct}%）</span></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>`;
      bars.appendChild(d);
    });

    const wl = document.getElementById('po-weak-list'); wl.innerHTML = '';
    const weaks = ALL_LESSONS.filter((l) => prof.weakLessons.includes(l.id) && !prof.mastered[l.id]);
    if (!weaks.length) {
      wl.innerHTML = '<span class="pill-tag pill-tag--green">🎉 摸底发现的薄弱课已全部攻克！</span>';
    } else {
      weaks.forEach((l) => {
        const s = document.createElement('span');
        s.className = 'pill-tag pill-tag--orange';
        s.textContent = `${l.icon} ${l.title}`;
        wl.appendChild(s);
      });
    }
  }

  function renderParentMall() {
    const rate = familySettings.pointsPerYuan || 10;
    document.getElementById('pm-rate-input').value = String(rate);

    const cu = getSelectedChildUser();
    const prof = getSelectedChildProfile();
    const vh = document.getElementById('pm-vouchers-host'); vh.innerHTML = '';
    if (!cu || !prof) {
      vh.innerHTML = '<p class="muted-text">请先在「🏠 家庭成员与同步」中代建或绑定孩子账号。</p>';
    } else if (!prof.vouchers.length) {
      vh.innerHTML = `<p class="muted-text">${cu.displayName} 暂无拼多多兑换申请，待孩子攒够积分提交后会自动出现在这里！</p>`;
    } else {
      prof.vouchers.forEach((v) => {
        const d = document.createElement('div');
        d.className = `voucher-item${v.status === 'done' ? ' voucher-item--done' : ''}`;
        d.innerHTML = `<div class="lesson-card-top"><strong>${v.id} · ${v.name}</strong><span class="pill-tag ${v.status === 'done' ? 'pill-tag--green' : 'pill-tag--orange'}">${v.status === 'done' ? '✅ 已核销下单' : '⏳ 待家长审批'}</span></div><span style="font-size:0.84rem;">申请人：${cu.displayName} · 仅限拼多多 · 限额 ¥${v.yuan} · 扣 ${v.points} 分 · ${v.time}</span>`;
        if (v.status === 'pending') {
          const row = document.createElement('div'); row.className = 'btn-row';
          const okBtn = document.createElement('button'); okBtn.type = 'button'; okBtn.className = 'btn btn--sm btn--green';
          okBtn.textContent = '✅ 确认已在拼多多下单核销';
          okBtn.addEventListener('click', async () => {
            v.status = 'done';
            v.approvedAt = timeNowStr();
            await saveSelectedChildFromParent();
            playChime('win');
            notify(`✅ 已核销 ${cu.displayName} 的拼多多兑换券 ${v.id}！`);
          });
          const rejBtn = document.createElement('button'); rejBtn.type = 'button'; rejBtn.className = 'btn btn--sm';
          rejBtn.textContent = '↩️ 驳回并退回积分';
          rejBtn.addEventListener('click', async () => {
            const idx = prof.vouchers.findIndex((x) => x.id === v.id);
            if (idx >= 0) {
              prof.vouchers.splice(idx, 1);
              prof.points += v.points;
              prof.ledger.unshift({ time: timeNowStr(), delta: v.points, reason: `家长驳回退回兑换券：${v.name}` });
              await saveSelectedChildFromParent();
              notify(`↩️ 已驳回并退回 ${v.points} 积分给 ${cu.displayName}！`);
            }
          });
          row.append(okBtn, rejBtn);
          d.appendChild(row);
        }
        vh.appendChild(d);
      });
    }

    const cs = document.getElementById('pm-contract-status');
    if (cs) {
      const prog = prof && V6 ? V6.getContractProgress(prof) : null;
      if (!prog) {
        cs.textContent = '未签订本周合约';
        cs.className = 'pill-tag pill-tag--amber';
      } else {
        cs.textContent = prog.claimed
          ? `🏆 已达标并领奖 +${prog.bonusPoints} 分`
          : `进行中：新课 ${prog.okL}/${prog.targetLessons} · 压轴 ${prog.okE}/${prog.targetEssays}（${prog.totalPct}%）`;
        cs.className = `pill-tag ${prog.claimed ? 'pill-tag--green' : 'pill-tag--blue'}`;
        document.getElementById('pmc-lessons').value = String(prog.targetLessons);
        document.getElementById('pmc-essays').value = String(prog.targetEssays);
        document.getElementById('pmc-bonus').value = String(prog.bonusPoints);
      }
    }

    const rg = document.getElementById('pm-rewards-grid'); rg.innerHTML = '';
    const customWishes = familySettings.customWishes || [];
    [...DEFAULT_REWARDS.map((r) => ({ ...r, isDefault: true })), ...customWishes.map((r) => ({ ...r, isDefault: false }))].forEach((item) => {
      const need = item.pointsOverride || Math.round(item.yuan * rate);
      const c = document.createElement('div'); c.className = 'reward-card';
      c.innerHTML = `<div class="lesson-card-top"><span style="font-size:1.55rem;">${item.icon || '🎁'}</span><span class="pill-tag pill-tag--orange">仅限拼多多</span></div><strong>${item.name}</strong><span class="reward-price">¥ ${item.yuan} · 需 ${need} 分</span><span class="muted-text" style="margin:0; font-size:0.82rem;">${item.desc || ''}</span>`;
      if (!item.isDefault) {
        const del = document.createElement('button'); del.type = 'button'; del.className = 'btn btn--sm'; del.style.marginTop = 'auto';
        del.textContent = '🗑️ 下架此自定义奖励';
        del.addEventListener('click', async () => {
          familySettings.customWishes = (familySettings.customWishes || []).filter((x) => x.id !== item.id);
          await AUTH.saveFamilySettings(familySettings);
          renderParentMall();
          notify(`已下架「${item.name}」`);
        });
        c.appendChild(del);
      }
      rg.appendChild(c);
    });
  }

  document.getElementById('pm-save-rate-btn').addEventListener('click', async () => {
    const val = Math.max(1, Math.min(100, Number(document.getElementById('pm-rate-input').value) || 10));
    familySettings.pointsPerYuan = val;
    await AUTH.saveFamilySettings(familySettings);
    renderParentApp();
    notify(`✅ 已将全家庭汇率更新为：${val} 积分 = 1 元！`);
  });

  document.getElementById('pm-bonus-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const cu = getSelectedChildUser();
    const prof = getSelectedChildProfile();
    if (!cu || !prof) { notify('请先绑定或代建孩子账号！'); return; }
    const delta = Number(document.getElementById('pm-bonus-delta').value);
    const reason = document.getElementById('pm-bonus-reason').value.trim();
    if (!delta || !reason) { notify('请填写分数变动和原因！'); return; }
    prof.points = Math.max(0, prof.points + delta);
    if (delta > 0) prof.totalEarned += delta;
    prof.ledger.unshift({ time: timeNowStr(), delta, reason: `家长表扬调整：${reason}` });
    if (prof.ledger.length > 80) prof.ledger.length = 80;
    await saveSelectedChildFromParent();
    document.getElementById('pm-bonus-reason').value = '';
    playChime('ok');
    notify(`🌟 已为 ${cu.displayName} 登记 ${delta > 0 ? '+' : ''}${delta} 积分！`);
  });

  document.getElementById('po-send-note-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const cu = getSelectedChildUser();
    const prof = getSelectedChildProfile();
    if (!cu || !prof) { notify('请先绑定或代建孩子账号！'); return; }
    const inp = document.getElementById('po-note-input');
    const txt = inp.value.trim();
    if (!txt) { notify('请写一句鼓励留言！'); inp.focus(); return; }
    prof.familyNotes = prof.familyNotes || [];
    prof.familyNotes.unshift({ id: 'n_' + Date.now(), from: 'parent', author: currentUser?.displayName || '家长', text: txt, time: timeNowStr() });
    if (prof.familyNotes.length > 30) prof.familyNotes.length = 30;
    inp.value = '';
    await saveSelectedChildFromParent();
    playChime('ok');
    notify(`💌 已发送夸夸便签给 ${cu.displayName}！`);
  });

  document.getElementById('pm-contract-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const cu = getSelectedChildUser();
    const prof = getSelectedChildProfile();
    if (!cu || !prof) { notify('请先绑定或代建孩子账号！'); return; }
    const targetLessons = Math.max(1, Math.min(15, Number(document.getElementById('pmc-lessons').value) || 3));
    const targetEssays = Math.max(0, Math.min(9, Number(document.getElementById('pmc-essays').value) || 0));
    const bonusPoints = Math.max(10, Math.min(500, Number(document.getElementById('pmc-bonus').value) || 60));
    prof.weeklyContract = {
      targetLessons, targetEssays, bonusPoints,
      baseLessons: Object.keys(prof.mastered || {}).length,
      baseEssays: Object.keys(prof.essaysSolved || {}).length,
      claimed: false, createdAt: todayStr()
    };
    await saveSelectedChildFromParent();
    playChime('win');
    notify(`🤝 已与 ${cu.displayName} 签订本周挑战合约（达标额外奖 +${bonusPoints} 分）！`);
  });

  function populateLessonDropdown() {
    const sel = document.getElementById('pt-lesson-select');
    sel.innerHTML = '<option value="">📝 自定义线下任务（由家长在下方手动点完成）</option>';
    ALL_LESSONS.forEach((l) => {
      const opt = document.createElement('option');
      opt.value = l.id;
      opt.textContent = `${l.termLabel} · ${l.subjectLabel} · ${l.title}`;
      sel.appendChild(opt);
    });
    if (ALL_LESSONS[0]) sel.value = ALL_LESSONS[0].id;
  }
  populateLessonDropdown();

  function renderParentTasks() {
    const cu = getSelectedChildUser();
    const prof = getSelectedChildProfile();
    const tl = document.getElementById('pt-task-list'); tl.innerHTML = '';
    const lh = document.getElementById('pt-ledger-host'); lh.innerHTML = '';
    if (!cu || !prof) {
      tl.innerHTML = '<p class="muted-text">请先绑定孩子后再布置任务。</p>';
      lh.innerHTML = '<p class="muted-text">暂无孩子流水。</p>';
      return;
    }

    if (!prof.parentTasks.length) {
      tl.innerHTML = `<p class="muted-text">尚未给 ${cu.displayName} 布置任务，可在上方选一节课立刻发布！</p>`;
    } else {
      prof.parentTasks.forEach((t) => {
        const done = t.status === 'done';
        const row = document.createElement('div');
        row.className = `task-card${done ? ' task-card--done' : ''}`;
        const info = document.createElement('div');
        info.innerHTML = `<strong>${done ? '✅' : '📌'} ${t.title}</strong><div style="font-size:0.82rem; color:var(--text-muted);">${done ? `已完成 (${t.doneAt || ''})` : '等待孩子完成'} · 额外奖 +${t.bonusPoints} 分</div>`;
        const btns = document.createElement('div'); btns.className = 'btn-row';
        if (!done) {
          const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn btn--sm btn--green';
          ok.textContent = '✅ 确认完成发分';
          ok.addEventListener('click', async () => {
            t.status = 'done'; t.doneAt = timeNowStr();
            if (t.bonusPoints > 0) {
              prof.points += t.bonusPoints; prof.totalEarned += t.bonusPoints;
              prof.ledger.unshift({ time: timeNowStr(), delta: t.bonusPoints, reason: `家长确认完成任务【${t.title}】` });
            }
            await saveSelectedChildFromParent();
            notify(`🎉 已确认完成并向 ${cu.displayName} 发放 +${t.bonusPoints} 积分！`);
          });
          btns.appendChild(ok);
        }
        const del = document.createElement('button'); del.type = 'button'; del.className = 'btn btn--sm';
        del.textContent = '删除';
        del.addEventListener('click', async () => {
          prof.parentTasks = prof.parentTasks.filter((x) => x.id !== t.id);
          await saveSelectedChildFromParent();
        });
        btns.appendChild(del);
        row.append(info, btns);
        tl.appendChild(row);
      });
    }

    if (!prof.ledger.length) lh.innerHTML = `<p class="muted-text">${cu.displayName} 暂无积分流水。</p>`;
    else prof.ledger.slice(0, 40).forEach((e) => {
      const r = document.createElement('div'); r.className = 'ledger-row';
      r.innerHTML = `<span>${e.time} · ${e.reason}</span><span class="${e.delta >= 0 ? 'ledger-plus' : 'ledger-minus'}">${e.delta >= 0 ? '+' : ''}${e.delta} 分</span>`;
      lh.appendChild(r);
    });
  }

  document.getElementById('pt-task-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const cu = getSelectedChildUser();
    const prof = getSelectedChildProfile();
    if (!cu || !prof) { notify('请先绑定或代建孩子账号！'); return; }
    const lid = document.getElementById('pt-lesson-select').value;
    const lesson = ALL_LESSONS.find((l) => l.id === lid);
    const customTitle = document.getElementById('pt-task-title').value.trim();
    const bonusPoints = Math.max(0, Math.min(200, Number(document.getElementById('pt-task-bonus').value) || 0));
    const title = customTitle || (lesson ? `通关《${lesson.title}》` : '完成今日课外复习打卡');
    prof.parentTasks.unshift({
      id: 'pt_' + Date.now(), title, targetLessonId: lid, bonusPoints,
      createdAt: timeNowStr(), doneAt: '', status: 'todo'
    });
    await saveSelectedChildFromParent();
    document.getElementById('pt-task-title').value = '';
    playChime('ok');
    notify(`📌 已发布任务给 ${cu.displayName}，孩子登录孩子版即可看到！`);
  });

  function renderParentFamily() {
    const pwUser = document.getElementById('pf-pw-username');
    if (pwUser) pwUser.value = currentUser?.username || '';
    const ml = document.getElementById('pf-members-list'); ml.innerHTML = '';
    const children = workspace?.children || [];
    if (!children.length) {
      ml.innerHTML = '<p class="muted-text">暂未绑定任何孩子，可在右侧直接帮孩子注册并自动绑定！</p>';
    } else {
      children.forEach((c) => {
        const prof = hydrateChildProfile(workspace.profiles[c.id], c.displayName);
        const mCnt = ALL_LESSONS.filter((l) => prof.mastered[l.id]).length;
        const pv = prof.vouchers.filter((v) => v.status === 'pending').length;
        const card = document.createElement('div');
        card.className = `member-card${c.id === selectedChildId ? ' member-card--active' : ''}`;
        const info = document.createElement('div');
        info.innerHTML = `<strong>🎓 ${c.displayName}（${c.gradeLabel || '七年级'}）</strong><div style="font-size:0.82rem; color:var(--text-muted);">登录账号：<code>${c.username}</code> · 通关 ${mCnt}/28 · 积分 ${prof.points} 分${pv ? ` · <strong>${pv} 张待审</strong>` : ''}</div>`;
        const btns = document.createElement('div'); btns.className = 'btn-row';
        const sw = document.createElement('button'); sw.type = 'button'; sw.className = 'btn btn--sm btn--blue'; sw.textContent = '查看学情';
        sw.addEventListener('click', () => { selectedChildId = c.id; showParentView('overview'); });
        const rp = document.createElement('button'); rp.type = 'button'; rp.className = 'btn btn--sm btn--purple'; rp.textContent = '🔑 重置密码';
        rp.addEventListener('click', () => {
          resetTargetChildId = c.id;
          document.getElementById('rcp-info').textContent = `正在为孩子「${c.displayName}」（账号：${c.username}）设置新密码：`;
          document.getElementById('rcp-new-pw').value = '';
          document.getElementById('reset-child-pw-dialog').showModal();
        });
        const ub = document.createElement('button'); ub.type = 'button'; ub.className = 'btn btn--sm'; ub.textContent = '解绑';
        ub.addEventListener('click', async () => {
          await AUTH.parentUnbindChild(c.id);
          notify(`已解除与「${c.displayName}」的绑定。`);
          await enterSignedInApp();
          showParentView('family');
        });
        btns.append(sw, rp, ub);
        card.append(info, btns);
        ml.appendChild(card);
      });
    }

    const sd = document.getElementById('pf-sync-desc');
    if (modeInfo.mode === 'cloud') {
      sd.innerHTML = '☁️ <strong>云端网络实时同步运行中！</strong>家长手机与孩子平板/电脑登录各自账号后自动云端互通，无需手动导入导出；也可随时导出本家庭 JSON 备份存档。';
    } else if (modeInfo.serverOnline) {
      const urls = modeInfo.lanUrls.join(' 或 ');
      sd.innerHTML = `📡 <strong>家庭局域网实时同步运行中！</strong>手机连同一 Wi-Fi 访问：<code>${urls}</code>，即可与电脑实时同步（数据安全存放在本机 <code>family-db.json</code>）。`;
    } else if (modeInfo.mode === 'online') {
      sd.innerHTML = '🌐 <strong>在线畅学模式（零费用、隐私不出设备）</strong>：家长手机与孩子平板/电脑跨端同步，点「📋 复制微信同步码」发给家人，另一端打开本网址粘贴即可秒同步全部账号、学情、任务与拼多多兑换券！';
    }
  }

  document.getElementById('pf-create-child-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      const name = document.getElementById('pf-c-name').value.trim();
      const child = await AUTH.parentCreateChild({
        displayName: name,
        gradeLabel: document.getElementById('pf-c-grade').value,
        username: document.getElementById('pf-c-user').value,
        password: document.getElementById('pf-c-pw').value,
        defaultChildProfile: makeDefaultChildProfile(name)
      });
      form.reset();
      document.getElementById('pf-c-grade').value = '七年级';
      selectedChildId = child.id;
      playChime('win');
      notify(`🎉 已代建孩子账号「${child.displayName}」（登录名：${child.username}）并自动绑定！`);
      await enterSignedInApp(true);
      showParentView('family');
    } catch (err) {
      notify(`❌ ${err.message}`);
    }
  });

  document.getElementById('pf-change-pw-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await AUTH.changeMyPassword(document.getElementById('pf-old-pw').value, document.getElementById('pf-new-pw').value);
      form.reset();
      notify('🔐 家长登录密码已更新成功！');
    } catch (err) {
      notify(`❌ ${err.message}`);
    }
  });

  document.getElementById('rcp-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await AUTH.parentResetChildPassword(resetTargetChildId, document.getElementById('rcp-new-pw').value);
      document.getElementById('reset-child-pw-dialog').close();
      notify('🔑 孩子的新密码已设置生效！');
    } catch (err) {
      notify(`❌ ${err.message}`);
    }
  });

  async function copyFamilyCode() {
    const code = currentUser?.familyCode || '';
    if (!code) return;
    try { if (navigator.clipboard) await navigator.clipboard.writeText(code); } catch (_) {}
    notify(`📋 家庭绑定码「${code}」已复制！让孩子注册孩子版时填入即可绑定。`);
  }
  document.getElementById('parent-copy-code-btn').addEventListener('click', copyFamilyCode);
  document.getElementById('pf-copy-btn').addEventListener('click', copyFamilyCode);
  document.getElementById('parent-refresh-btn').addEventListener('click', async () => {
    const keepView = parentView;
    await enterSignedInApp();
    showParentView(keepView);
    notify('🔄 已刷新孩子最新学习进度与拼多多申请！');
  });
  document.getElementById('parent-goto-add-child-btn').addEventListener('click', () => showParentView('family'));
  document.getElementById('p-empty-create-btn').addEventListener('click', () => showParentView('family'));
  document.getElementById('po-goto-mall-btn').addEventListener('click', () => showParentView('mall'));

  document.getElementById('po-print-btn').addEventListener('click', () => {
    const cu = getSelectedChildUser();
    const prof = getSelectedChildProfile();
    if (!cu || !prof) return;
    const sheet = document.getElementById('print-sheet');
    sheet.innerHTML = V11 ? V11.buildFullWeeklyPrintHtml(cu, prof) : '';
    window.print();
  });

  /* ---- Online WeChat Sync Code Helpers ---- */
  const syncDlg = document.getElementById('sync-code-dialog');
  const syncTa = document.getElementById('scd-textarea');
  const syncCopyBtn = document.getElementById('scd-copy-btn');
  const syncImpBtn = document.getElementById('scd-import-btn');

  async function openExportSyncDialog() {
    try {
      const code = await AUTH.exportSyncCode();
      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(code);
          copied = true;
        }
      } catch (_) {}
      document.getElementById('scd-h').textContent = '📋 家庭微信同步口令（已生成）';
      document.getElementById('scd-desc').textContent = copied
        ? '✅ 已自动复制到剪贴板！直接发到微信给家长/孩子，对方打开网址点「粘贴同步码」即可同步全部账号、任务与拼多多兑奖！'
        : '请点下方「一键复制口令」或长按全选复制，发到微信给家人，对方在网址中粘贴即可同步！';
      document.getElementById('scd-label').textContent = '请发给家人的同步口令';
      syncTa.value = code;
      syncTa.readOnly = true;
      syncCopyBtn.hidden = false;
      syncImpBtn.hidden = true;
      syncDlg.showModal();
      syncTa.select();
      if (copied) notify('📋 家庭微信同步码已复制！发给家人粘贴即可同步。');
    } catch (err) {
      notify(`❌ 生成同步码失败：${err.message}`);
    }
  }

  function openImportSyncDialog() {
    document.getElementById('scd-h').textContent = '📥 粘贴家庭微信同步口令';
    document.getElementById('scd-desc').innerHTML = '把从微信收到的 <code>G7SYNC:...</code> 同步码粘贴到下方，点「确认导入同步」即可把全部家庭账号、学习进度与拼多多申请同步到本机！';
    document.getElementById('scd-label').textContent = '粘贴收到的同步口令（以 G7SYNC: 开头）';
    syncTa.value = '';
    syncTa.readOnly = false;
    syncCopyBtn.hidden = true;
    syncImpBtn.hidden = false;
    syncDlg.showModal();
    syncTa.focus();
  }

  syncCopyBtn?.addEventListener('click', async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(syncTa.value);
      else { syncTa.select(); document.execCommand('copy'); }
      notify('📋 已复制家庭微信同步码！');
    } catch (_) {
      syncTa.select();
      notify('请手动长按或按 Ctrl+C 复制框内同步码！');
    }
  });

  document.getElementById('sync-code-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (syncImpBtn.hidden) { syncDlg.close(); return; }
    try {
      await AUTH.importSyncCode(syncTa.value);
      syncDlg.close();
      playChime('win');
      notify('✅ 家庭微信同步码导入成功！已同步最新账号与学习进度！');
      const sess = AUTH.getSession();
      if (sess) await enterSignedInApp();
      else await renderAuthPortal();
    } catch (err) {
      notify(`❌ ${err.message}`);
    }
  });

  document.getElementById('auth-paste-sync-btn')?.addEventListener('click', openImportSyncDialog);
  document.getElementById('pf-copy-sync-btn')?.addEventListener('click', openExportSyncDialog);
  document.getElementById('pf-paste-sync-btn')?.addEventListener('click', openImportSyncDialog);
  document.getElementById('child-copy-sync-btn')?.addEventListener('click', openExportSyncDialog);
  document.getElementById('child-paste-sync-btn')?.addEventListener('click', openImportSyncDialog);

  document.getElementById('pf-export-btn').addEventListener('click', async () => {
    try {
      const pkg = await AUTH.exportFamilyPackage();
      const blob = new Blob([JSON.stringify(pkg, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `初一家庭学习数据包-${todayStr()}.json`;
      a.click(); URL.revokeObjectURL(url);
      notify('💾 已导出完整家庭数据包！');
    } catch (err) { notify(`❌ ${err.message}`); }
  });
  document.getElementById('pf-import-file').addEventListener('change', (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = async () => {
      try {
        await AUTH.importFamilyPackage(JSON.parse(String(r.result)));
        notify('📂 家庭数据包导入成功，已同步最新进度！');
        await enterSignedInApp();
      } catch (err) { notify(`❌ 导入失败：${err.message}`); }
    };
    r.readAsText(f);
  });

  /* ==================== SHARED DIALOGS & WISH FORM ==================== */
  document.querySelectorAll('dialog').forEach((dlg) => {
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dlg.addEventListener('click', (e) => {
        if (e.target !== dlg) return;
        const r = dlg.getBoundingClientRect();
        if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) dlg.close();
      });
    }
  });
  document.querySelectorAll('[data-close-dialog]').forEach((b) => b.addEventListener('click', () => {
    const d = document.getElementById(b.dataset.closeDialog); if (d && d.open) d.close();
  }));

  const wishDlg = document.getElementById('wish-dialog');
  const wfY = document.getElementById('wf-yuan'); const wfP = document.getElementById('wf-pts');
  wfY.addEventListener('input', () => {
    const rate = familySettings.pointsPerYuan || 10;
    wfP.value = String(Math.round(Math.max(1, Number(wfY.value) || 0) * rate));
  });
  function openWishModal() {
    const rate = familySettings.pointsPerYuan || 10;
    document.getElementById('wish-form').reset();
    wfY.value = '20'; wfP.value = String(20 * rate);
    wishDlg.showModal();
  }
  document.getElementById('child-add-wish-btn').addEventListener('click', openWishModal);
  document.getElementById('parent-add-wish-btn').addEventListener('click', openWishModal);

  document.getElementById('wish-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('toyTitle') || '').trim();
    const yuan = Number(fd.get('yuan'));
    const pts = Number(fd.get('points'));
    if (!name || !yuan || !pts) { notify('请填写奖励名称、金额和积分！'); return; }
    familySettings.customWishes = familySettings.customWishes || [];
    familySettings.customWishes.push({
      id: 'cw_' + Date.now(), icon: '🎯', name, yuan, pointsOverride: pts,
      desc: String(fd.get('note') || '').trim() || `仅限拼多多选品，限额 ¥${yuan}`
    });
    await AUTH.saveFamilySettings(familySettings);
    wishDlg.close();
    if (currentUser?.role === 'child') renderChildMall();
    if (currentUser?.role === 'parent') renderParentMall();
    notify(`🛍️ 已加入家庭拼多多商城：【${name}（¥${yuan}）】！`);
  });

  setInterval(() => {
    if (!currentUser || currentUser.role !== 'child' || !state.eyeCareEnabled || document.querySelector('dialog[open]')) return;
    const eye = document.getElementById('eyecare-dialog'); if (eye) eye.showModal();
  }, 20 * 60 * 1000);

  /* ---- Boot & v6.0 Bridge Init + LAN Live Sync ---- */
  V6?.init({
    ALL_LESSONS,
    DEFAULT_REWARDS,
    getState: () => state,
    getFamilySettings: () => familySettings,
    todayStr,
    changePoints,
    saveChildState,
    playChime,
    notify,
    showChildView
  });

  V11?.init({
    ALL_LESSONS,
    getState: () => state,
    todayStr,
    daysBetween,
    shuffle,
    changePoints,
    saveChildState,
    playChime,
    notify,
    showChildView,
    openLesson,
    setExamPane,
    renderWrongs
  });

  // Gentle 15s LAN background refresh when server mode is active
  setInterval(async () => {
    if (!AUTH.isServerOnline() || !currentUser || document.querySelector('dialog[open]')) return;
    if (currentUser.role === 'child' && (examSession || diagSession || document.activeElement?.tagName === 'TEXTAREA' || document.activeElement?.tagName === 'INPUT')) return;
    try {
      const fresh = await AUTH.getWorkspace(makeDefaultChildProfile);
      if (!fresh || !fresh.user) return;
      if (currentUser.role === 'parent') {
        const oldPend = countAllPendingVouchers();
        workspace = fresh;
        familySettings = fresh.familySettings || familySettings;
        const newPend = countAllPendingVouchers();
        if (newPend > oldPend) notify(`🔔 收到孩子新的拼多多兑换申请（共 ${newPend} 条待审）！`);
        if (document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') renderParentApp();
      } else {
        const oldNotes = (state.familyNotes || []).length;
        const oldTasks = (state.parentTasks || []).length;
        const fp = hydrateChildProfile(fresh.profile, currentUser.displayName);
        if (fp.familyNotes.length > oldNotes || fp.parentTasks.length > oldTasks) {
          workspace = fresh;
          familySettings = fresh.familySettings || familySettings;
          state = fp;
          renderChildHeader();
          if (currentView === 'plan') renderPlan();
          notify('💌 家长刚发来了新的夸夸或学习任务，快看看吧！');
        }
      }
    } catch (_) {}
  }, 15000);

  (async function boot() {
    if ((window.location.hostname || '').toLowerCase().startsWith('g7.')) {
      document.querySelectorAll('a[href="../index.html"]').forEach((a) => { a.hidden = true; });
    }
    modeInfo = await AUTH.detectMode();
    const sess = AUTH.getSession();
    if (sess) await enterSignedInApp();
    else await renderAuthPortal();
  })();
})();
