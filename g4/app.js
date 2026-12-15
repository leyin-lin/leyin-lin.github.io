(() => {
  'use strict';

  const STORAGE_KEY = 'g4_bs_pep_pdd_v1';

  /* ---- Updated Points Rules (Existing points in storage are NEVER deducted!) ---- */
  const PTS_CORRECT = 2;          // 答对 +2 分/题
  const PTS_HINT_CORRECT = 1;     // 用单词小提示答对 +1 分/题（半价并自动收错题营）
  const PTS_EXAM_HIGH_BONUS = 5;  // 考场正确率≥80%额外奖 +5 分
  const PTS_UNIT_MASTERY = 10;    // 首次掌握单元 +10 分/单元
  const PTS_MISTAKE_FIXED = 3;    // 修好错题（连对2次）+3 分/题
  const DAILY_EXAM_CAP = 80;      // 每日考场积分上限

  const READ_BUFFER_MS = 2000;    // 2 秒审题轻缓冲
  const WRONG_DIGEST_MS = 3000;   // 错题 3 秒讲解消化门禁

  const DEFAULT_PDD_CATALOG = [
    { id: 'pdd_10', icon: '🧩', name: '10元拼多多小玩具券', yuan: 10, desc: '仅限拼多多：文具盲盒、魔方、9.9元积木小人仔、科学小实验包', builtin: true },
    { id: 'pdd_20', icon: '🏎️', name: '20元拼多多益智玩具券', yuan: 20, desc: '仅限拼多多：拼装小模型、磁力片补充包、益智桌游', builtin: true },
    { id: 'pdd_30', icon: '🚀', name: '30元拼多多探索玩具券', yuan: 30, desc: '仅限拼多多：遥控小车、中盒兼容积木、航天拼接套组', builtin: true },
    { id: 'pdd_50', icon: '🤖', name: '50元拼多多精品玩具券', yuan: 50, desc: '仅限拼多多：大型机械积木套装、显微镜/科学实验大礼盒', builtin: true },
    { id: 'pdd_100', icon: '🏆', name: '100元拼多多超级梦想大奖', yuan: 100, desc: '仅限拼多多：孩子心愿单里的旗舰积木或遥控大模型大奖！', builtin: true }
  ];

  const EXTRA_EN_GLOSSARY = {
    would: '想要/愿意', like: '喜欢/想要', please: '请', some: '一些', can: '会/能够',
    what: '什么', where: '在哪里', when: '什么时候', who: '谁', how: '怎样',
    many: '多少（可数）', much: '多少（不可数/价格）', favorite: '最喜欢的',
    subject: '学科', subjects: '学科', today: '今天', every: '每一', morning: '早上',
    afternoon: '下午', evening: '晚上', night: '夜晚', always: '总是', usually: '通常',
    often: '经常', sometimes: '有时', never: '从不', because: '因为', before: '在……之前',
    after: '在……之后', behind: '在……后面', beside: '在……旁边', between: '在……之间',
    under: '在……下面', near: '在……附近', weather: '天气', season: '季节',
    spring: '春天', summer: '夏天', autumn: '秋天', winter: '冬天',
    second: '第二', first: '第一', third: '第三', floor: '楼层',
    welcome: '欢迎/不客气', thank: '感谢', sorry: '对不起', excuse: '打扰/劳驾',
    playing: '正在玩/打球', running: '正在跑', swimming: '正在游泳', reading: '正在读',
    eating: '正在吃', drinking: '正在喝', writing: '正在写', drawing: '正在画',
    friend: '朋友', family: '家庭', teacher: '老师', student: '学生',
    breakfast: '早餐', lunch: '午餐', dinner: '晚餐', yesterday: '昨天', tomorrow: '明天'
  };

  function todayStr() { return new Date().toISOString().slice(0, 10); }
  function nowTimeStr() {
    const d = new Date();
    return `${d.toISOString().slice(5, 10)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
  function shuffle(arr) {
    const c = [...arr];
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    return c;
  }

  function makeDefaultLearnedUnits(mastered = {}) {
    const learned = {};
    // Default first 4 units of Grade 4 Up for each subject + any already-mastered units
    ['eu1', 'eu2', 'eu3', 'eu4', 'cu1', 'cu2', 'cu3', 'cu4', 'mu1', 'mu2', 'mu3', 'mu4'].forEach((id) => {
      learned[id] = true;
    });
    Object.keys(mastered || {}).forEach((id) => {
      if (mastered[id]) learned[id] = true;
    });
    return learned;
  }

  function createDefaultState() {
    return {
      points: 0,
      pointsPerYuan: 10,
      parentPin: '1234',
      mastered: {},
      rewardedUnits: {},
      unitCorrectCount: {},
      dailyQuizPaid: {},
      dailyExamPaid: {},
      learnedUnits: makeDefaultLearnedUnits({}),
      wordMemory: {},
      customWishes: [],
      vouchers: [],
      ledger: [],
      mistakes: window.G4_DEFAULT_MISTAKES.map((m) => ({ ...m, options: [...m.options] }))
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object' && Array.isArray(p.mistakes)) {
          const existingIds = new Set(p.mistakes.map((x) => x.id));
          const mergedMistakes = [...p.mistakes];
          window.G4_DEFAULT_MISTAKES.forEach((dm) => {
            if (!existingIds.has(dm.id)) mergedMistakes.push({ ...dm, options: [...dm.options] });
          });
          const mastered = p.mastered || {};
          const learnedUnits = (p.learnedUnits && typeof p.learnedUnits === 'object' && Object.keys(p.learnedUnits).length)
            ? p.learnedUnits
            : makeDefaultLearnedUnits(mastered);
          return {
            points: Number(p.points) || 0,
            pointsPerYuan: Math.max(1, Number(p.pointsPerYuan) || 10),
            parentPin: String(p.parentPin || '1234'),
            mastered,
            rewardedUnits: p.rewardedUnits || {},
            unitCorrectCount: p.unitCorrectCount || {},
            dailyQuizPaid: p.dailyQuizPaid || {},
            dailyExamPaid: p.dailyExamPaid || {},
            learnedUnits,
            wordMemory: (p.wordMemory && typeof p.wordMemory === 'object') ? p.wordMemory : {},
            customWishes: Array.isArray(p.customWishes) ? p.customWishes : [],
            vouchers: Array.isArray(p.vouchers) ? p.vouchers : [],
            ledger: Array.isArray(p.ledger) ? p.ledger : [],
            mistakes: mergedMistakes
          };
        }
      }
    } catch (err) {}
    return createDefaultState();
  }

  let state = loadState();
  let activeTerm = 'all';
  let activeExamSub = 'exam'; // 'exam' | 'mistakes'
  let activeExamSubject = 'english'; // strictly synced with top subject bar & select
  let activeChineseId = 'cu1';
  let activeChineseLessonKey = null;
  let activeChineseQuizIdx = 0;
  let activeMathId = 'mu1';
  let activeMathQuiz = null;
  let activeEnglishId = 'eu1';
  let activeEnglishQuizIdx = 0;
  let activeEnglishSpellIdx = 0;
  let drillQueue = [];
  let drillPos = 0;
  let verifyingVoucherId = null;
  let examSession = null;

  /* ---- Active Timer Registry (prevents timer leaks when switching tabs/questions) ---- */
  const activeTimers = new Set();
  function addManagedInterval(fn, ms) {
    const id = setInterval(fn, ms);
    activeTimers.add({ kind: 'i', id });
    return id;
  }
  function addManagedTimeout(fn, ms) {
    const id = setTimeout(() => {
      activeTimers.forEach((t) => { if (t.id === id) activeTimers.delete(t); });
      fn();
    }, ms);
    activeTimers.add({ kind: 't', id });
    return id;
  }
  function clearManagedTimers() {
    activeTimers.forEach((t) => {
      if (t.kind === 'i') clearInterval(t.id);
      else clearTimeout(t.id);
    });
    activeTimers.clear();
  }

  /* ---- Build Local English Vocabulary Glossary (0 Paid API) ---- */
  const EN_GLOSSARY = (() => {
    const map = { ...EXTRA_EN_GLOSSARY };
    (window.G4_ENGLISH_UNITS || []).forEach((u) => {
      (u.words || []).forEach((w) => {
        const key = String(w.en || '').trim().toLowerCase();
        if (key) map[key] = w.cn;
      });
    });
    return map;
  })();

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (err) {}
    renderHeaderStats();
  }

  let toastTimer = null;
  function notify(msg) {
    const live = document.getElementById('live-status');
    const toast = document.getElementById('toast');
    if (live) { live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 30); }
    if (toast) {
      toast.textContent = msg;
      toast.classList.add('is-shown');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('is-shown'), 3200);
    }
  }

  function changePoints(delta, reason) {
    state.points = Math.max(0, state.points + delta);
    state.ledger.unshift({ time: nowTimeStr(), delta, reason });
    if (state.ledger.length > 140) state.ledger.length = 140;
    saveState();
    renderMap();
    renderMall();
    updateExamDailyCapTag();
  }

  function getUnitsBySubject(sub) {
    if (sub === 'english') return window.G4_ENGLISH_UNITS || [];
    if (sub === 'chinese') return window.G4_CHINESE_UNITS || [];
    if (sub === 'math') return window.G4_MATH_UNITS || [];
    return [];
  }

  function getAllOfficialUnits() {
    return [...window.G4_CHINESE_UNITS, ...window.G4_MATH_UNITS, ...window.G4_ENGLISH_UNITS];
  }

  function isUnitLearned(unitId) {
    return Boolean(state.learnedUnits && state.learnedUnits[unitId]);
  }

  function countLearned(sub, term = 'all') {
    return getUnitsBySubject(sub).filter((u) => isUnitLearned(u.id) && (term === 'all' || u.term === term)).length;
  }

  function renderHeaderStats() {
    const pending = state.mistakes.filter((m) => (m.repairCount || 0) < 2).length;
    const allUnits = getAllOfficialUnits();
    const done = allUnits.filter((u) => state.mastered[u.id]).length;
    document.getElementById('stat-points').textContent = String(state.points);
    document.getElementById('stat-pending').textContent = String(pending);
    document.getElementById('stat-mastered').textContent = `${done}/${allUnits.length}`;
    document.getElementById('tab-mistake-badge').textContent = String(pending);
    const subCnt = document.getElementById('subtab-pending-cnt');
    if (subCnt) subCnt.textContent = String(pending);
  }

  /* ==================== NATURAL VOICE (CHINESE MP3 + FREE ENGLISH WEB SPEECH) ==================== */
  const chAudio = new Audio();
  chAudio.preload = 'metadata';
  let zhVoices = [];
  let enVoices = [];

  function refreshVoices() {
    try {
      if (!('speechSynthesis' in window) || !window.speechSynthesis.getVoices) return;
      const all = window.speechSynthesis.getVoices() || [];
      zhVoices = all
        .filter((v) => (v.lang || '').toLowerCase().startsWith('zh') || /chinese|xiaoyi|xiaoxiao|tingting|huihui/i.test(v.name))
        .sort((a, b) => (/natural|neural|online/i.test(b.name) ? 100 : 0) - (/natural|neural|online/i.test(a.name) ? 100 : 0));
      enVoices = all
        .filter((v) => (v.lang || '').toLowerCase().startsWith('en'))
        .sort((a, b) => {
          const sc = (v) => (/natural|neural|online|aria|jenny|samantha/i.test(v.name) ? 100 : 0) + (/en-us/i.test(v.lang) ? 10 : 0);
          return sc(b) - sc(a);
        });
    } catch (_) {}
  }
  try {
    if ('speechSynthesis' in window) {
      refreshVoices();
      if (window.speechSynthesis.addEventListener) {
        window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
      }
    }
  } catch (_) {}

  function hasLocalAudio(key) {
    const m = window.G4_AUDIO_MANIFEST || {};
    return Boolean(m[key] && m[key].file);
  }

  function stopVoice() {
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (_) {}
    try { if (!chAudio.paused || chAudio.currentTime > 0) { chAudio.pause(); chAudio.currentTime = 0; } } catch (_) {}
    updateVoiceUI(false);
  }

  function updateVoiceUI(playing) {
    const readBtn = document.getElementById('ch-read-btn');
    const stopBtn = document.getElementById('ch-stop-btn');
    const info = document.getElementById('ch-voice-info');
    if (!readBtn) return;
    const key = activeChineseLessonKey ? `${activeChineseId}__${activeChineseLessonKey}` : activeChineseId;
    if (hasLocalAudio(key)) {
      const meta = window.G4_AUDIO_MANIFEST[key];
      info.textContent = `🎙️ 本机真人感配音（${meta.duration}秒）`;
      readBtn.textContent = playing ? '⏸ 暂停朗读' : '▶ 朗读课文';
    } else {
      info.textContent = activeChineseLessonKey ? '🔊 单课实时朗读（切回全单元听本机录音）' : '🔊 浏览器朗读';
      readBtn.textContent = playing ? '🔊 朗读中…' : '▶ 朗读本课';
    }
    stopBtn.hidden = !playing;
  }

  function speakBrowser(text, lang, onDone) {
    try {
      if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
        if (onDone) onDone();
        return;
      }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text || ''));
      u.lang = lang || 'zh-CN';
      u.rate = lang && lang.startsWith('en') ? 0.88 : 0.96;
      const pool = lang && lang.startsWith('en') ? enVoices : zhVoices;
      if (pool[0]) u.voice = pool[0];
      u.onend = () => { if (onDone) onDone(); };
      u.onerror = () => { if (onDone) onDone(); };
      window.speechSynthesis.speak(u);
    } catch (_) {
      if (onDone) onDone();
    }
  }

  function speakEnglish(text) {
    stopVoice();
    speakBrowser(text, 'en-US');
  }

  function toggleReadChinese() {
    const view = getActiveChineseView();
    if (!view) return;
    const key = view.audioKey;
    if (hasLocalAudio(key)) {
      const src = window.G4_AUDIO_MANIFEST[key].file;
      if (chAudio.dataset.key !== key) { chAudio.pause(); chAudio.src = src; chAudio.dataset.key = key; chAudio.currentTime = 0; }
      if (!chAudio.paused) { chAudio.pause(); updateVoiceUI(false); }
      else {
        try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (_) {}
        chAudio.play().then(() => updateVoiceUI(true)).catch(() => {
          updateVoiceUI(true);
          speakBrowser(view.paragraphs.join(' '), 'zh-CN', () => updateVoiceUI(false));
        });
      }
      return;
    }
    try {
      if ('speechSynthesis' in window && window.speechSynthesis.speaking) { stopVoice(); return; }
    } catch (_) {}
    updateVoiceUI(true);
    speakBrowser(view.paragraphs.join(' '), 'zh-CN', () => updateVoiceUI(false));
  }
  chAudio.addEventListener('ended', () => updateVoiceUI(false));

  /* ==================== ANTI-BLIND-GUESS HELPERS (2s READ BUFFER & 3s WRONG DIGEST) ==================== */
  function attachReadBuffer(host, lockTargets, onUnlocked) {
    const bar = document.createElement('div');
    bar.className = 'read-buffer-bar';
    const shownAt = Date.now();
    let secLeft = Math.ceil(READ_BUFFER_MS / 1000);
    let readLocked = true;
    bar.textContent = `👀 先读完题再选哦…（${secLeft} 秒后解锁作答，拒绝盲点）`;

    const applyLockClass = (locked) => {
      lockTargets.forEach((el) => {
        if (!el) return;
        el.classList.toggle('is-reading-lock', locked);
        el.setAttribute('aria-disabled', locked ? 'true' : 'false');
      });
    };
    applyLockClass(true);

    const tick = addManagedInterval(() => {
      const remainMs = READ_BUFFER_MS - (Date.now() - shownAt);
      if (remainMs <= 0) {
        clearInterval(tick);
        readLocked = false;
        applyLockClass(false);
        bar.className = 'read-buffer-bar is-ready';
        bar.textContent = '✅ 审题完成！选定提交后本题目即锁定（一锤定音）';
        if (onUnlocked) onUnlocked();
      } else {
        bar.textContent = `👀 先读完题再选哦…（${Math.ceil(remainMs / 1000)} 秒后解锁作答）`;
      }
    }, 200);

    host.prepend(bar);
    return {
      isReadLocked: () => readLocked,
      getElapsedSec: () => Math.max(0.1, (Date.now() - shownAt) / 1000),
      clear: () => clearInterval(tick)
    };
  }

  function applyWrongDigestGate(btn, finalLabel) {
    let secLeft = Math.ceil(WRONG_DIGEST_MS / 1000);
    btn.disabled = true;
    btn.textContent = `📖 先看懂讲解哦（${secLeft} 秒）`;
    const started = Date.now();
    const tick = addManagedInterval(() => {
      const rem = WRONG_DIGEST_MS - (Date.now() - started);
      if (rem <= 0) {
        clearInterval(tick);
        btn.disabled = false;
        btn.textContent = `✅ 我记住了，${finalLabel}`;
      } else {
        btn.textContent = `📖 先看懂讲解哦（${Math.ceil(rem / 1000)} 秒）`;
      }
    }, 200);
  }

  /* ==================== SMART ENGLISH KEYWORD HINT (NEVER LEAKS ANSWER!) ==================== */
  function buildEnglishWordHint(q) {
    const ansLower = String(q.answer || '').trim().toLowerCase();
    const unit = (window.G4_ENGLISH_UNITS || []).find((u) => u.id === q.unitId);
    const clues = [];
    const seen = new Set();

    // Scan English words inside stem (NOT giving away the answer itself!)
    const stemWords = (String(q.stem || '').match(/[A-Za-z]{2,}/g) || []);
    for (const rawW of stemWords) {
      const w = rawW.toLowerCase();
      if (seen.has(w)) continue;
      if (w === ansLower || ansLower.includes(w)) continue;
      const cn = EN_GLOSSARY[w];
      if (!cn) continue;
      // Avoid leaking if the Chinese answer IS this exact meaning!
      if (cn === String(q.answer || '').trim() || String(q.answer || '').includes(cn)) continue;
      seen.add(w);
      clues.push(`${rawW} = ${cn}`);
      if (clues.length >= 4) break;
    }

    // If options contain English words (and stem was Chinese), give gentle non-answer context
    const parts = [];
    if (unit) parts.push(`所属主题：${unit.unitNo} ${unit.cn}`);
    if (clues.length) {
      parts.push(`关键单词词义：${clues.join(' ｜ ')}`);
    } else if (unit) {
      // Mask target word in an example sentence from this unit without revealing answer letters
      const targetWord = (unit.words || []).find((w) => w.en.toLowerCase() === ansLower || w.cn === q.answer);
      if (targetWord && targetWord.ex) {
        const maskedEx = targetWord.ex.replace(new RegExp(targetWord.en, 'gi'), '_____');
        parts.push(`课文例句语境：「${maskedEx}」（想一想横线上填什么意思哦）`);
      } else {
        const safeSamples = (unit.words || [])
          .filter((w) => w.en.toLowerCase() !== ansLower && w.cn !== q.answer)
          .slice(0, 3)
          .map((w) => `${w.en}(${w.cn})`);
        if (safeSamples.length) parts.push(`同单元伙伴词参考：${safeSamples.join('、')}`);
      }
    }
    if (q.kind === 'input' && ansLower) {
      parts.push(`拼写结构提醒：共 ${ansLower.length} 个字母，别漏掉字母顺序哦！`);
    }
    return parts.join('；') || '先读懂句子里的关键词和礼貌/语法搭配，再排除明显不对的选项哦！';
  }

  /* ==================== TABS, SUBTABS & SUBJECT LOCKING ==================== */
  const tabBtns = Array.from(document.querySelectorAll('[role="tab"][data-tab]'));
  const tabPanels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

  function subjectNameCN(sub) {
    if (sub === 'english') return '英语·仁爱版';
    if (sub === 'chinese') return '语文·人教版';
    if (sub === 'math') return '数学·北师大版';
    return '语数英全科综合';
  }

  function updateLearnedSummaryUI() {
    const enC = countLearned('english');
    const chC = countLearned('chinese');
    const maC = countLearned('math');
    const mapSum = document.getElementById('map-learned-summary');
    if (mapSum) mapSum.textContent = `📌 学到哪考哪：英语已学 ${enC}/24 · 语文 ${chC}/16 · 数学 ${maC}/14`;

    const exTerm = document.getElementById('ex-term')?.value || 'all';
    const exStatus = document.getElementById('ex-learned-status');
    const exHint = document.getElementById('ex-learned-hint');
    if (exStatus) {
      if (activeExamSubject === 'all') {
        const eT = countLearned('english', exTerm);
        const cT = countLearned('chinese', exTerm);
        const mT = countLearned('math', exTerm);
        exStatus.textContent = `📌 本场仅从已学单元抽题：英语 ${eT} 单元 + 语文 ${cT} 单元 + 数学 ${mT} 单元`;
      } else {
        const totalSub = getUnitsBySubject(activeExamSubject).filter((u) => exTerm === 'all' || u.term === exTerm).length;
        const cntSub = countLearned(activeExamSubject, exTerm);
        exStatus.textContent = `📌 本场严格锁定【${subjectNameCN(activeExamSubject)}】：仅从已勾选的 ${cntSub} / ${totalSub} 个已学单元抽题！`;
      }
    }
    if (exHint) {
      const hardCnt = Object.values(state.wordMemory || {}).filter((x) => x && x.status === 'hard').length;
      exHint.textContent = activeExamSubject === 'english'
        ? `💡 考前先点右侧「1 分钟单词速背」（当前 ${hardCnt} 个不熟词优先复习），正确率翻倍！`
        : '点右侧「⚙️ 勾选已学单元」可随时按学校教学进度勾选“学到第几单元”！';
    }
  }

  function setExamSubject(sub, resetActivePaper = true) {
    const valid = ['english', 'chinese', 'math', 'all'].includes(sub) ? sub : 'english';
    activeExamSubject = valid;
    if (resetActivePaper) {
      clearManagedTimers();
      examSession = null;
      document.getElementById('exam-stage-card').hidden = true;
      document.getElementById('exam-result-card').hidden = true;
      document.getElementById('exam-setup-card').hidden = false;
    }
    document.querySelectorAll('.ex-sub-pill').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.exSub === valid));
    });
    const sel = document.getElementById('ex-subject');
    if (sel && sel.value !== valid) sel.value = valid;
    const lockBanner = document.getElementById('ex-lock-banner');
    if (lockBanner) {
      lockBanner.textContent = valid === 'all'
        ? '当前模式：🌟 语数英全科混合'
        : `当前锁定：仅考【${subjectNameCN(valid)}】（绝不串科）`;
    }
    updateLearnedSummaryUI();
  }

  function setExamSubView(which) {
    activeExamSub = which;
    document.getElementById('subtab-exam-btn').setAttribute('aria-pressed', String(which === 'exam'));
    document.getElementById('subtab-mistakes-btn').setAttribute('aria-pressed', String(which === 'mistakes'));
    document.getElementById('view-exam-hall').hidden = which !== 'exam';
    document.getElementById('view-mistakes-hall').hidden = which !== 'mistakes';
    if (which === 'mistakes') renderMistakes();
    if (which === 'exam') {
      updateExamDailyCapTag();
      updateLearnedSummaryUI();
    }
  }

  function activateTab(name, focusTab = false) {
    stopVoice();
    clearManagedTimers();
    // If leaving or re-entering exam without an explicit ongoing paper, ensure clean setup view
    if (name !== 'exam' && examSession) {
      examSession = null;
      document.getElementById('exam-stage-card').hidden = true;
      document.getElementById('exam-result-card').hidden = true;
      document.getElementById('exam-setup-card').hidden = false;
    }
    tabBtns.forEach((b) => {
      const sel = b.dataset.tab === name;
      b.setAttribute('aria-selected', String(sel));
      b.tabIndex = sel ? 0 : -1;
      if (sel && focusTab) b.focus();
    });
    tabPanels.forEach((p) => { p.hidden = p.id !== `panel-${name}`; });
    if (name === 'map') renderMap();
    if (name === 'exam') setExamSubView(activeExamSub);
    if (name === 'chinese') renderChineseAll();
    if (name === 'math') renderMathAll();
    if (name === 'english') renderEnglishAll();
    if (name === 'mall') renderMall();
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  function jumpToSubjectExam(sub) {
    activeExamSub = 'exam';
    setExamSubject(sub, true);
    activateTab('exam');
    notify(`🎯 已严格锁定【${subjectNameCN(sub)}】考场（默认 20 题，仅抽已学单元）！`);
  }

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tab));
    btn.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight') next = (idx + 1) % tabBtns.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + tabBtns.length) % tabBtns.length;
      if (next !== null) { e.preventDefault(); activateTab(tabBtns[next].dataset.tab, true); }
    });
  });

  document.getElementById('subtab-exam-btn').addEventListener('click', () => setExamSubView('exam'));
  document.getElementById('subtab-mistakes-btn').addEventListener('click', () => setExamSubView('mistakes'));

  // Top Exam Subject Lock Pills & Dropdown Sync
  document.querySelectorAll('.ex-sub-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      setExamSubject(btn.dataset.exSub, true);
      notify(`✅ 已切换到【${subjectNameCN(activeExamSubject)}】，已清空旧题状态！`);
    });
  });
  document.getElementById('ex-subject').addEventListener('change', (e) => {
    setExamSubject(e.target.value, true);
  });
  document.getElementById('ex-term').addEventListener('change', () => updateLearnedSummaryUI());

  // Clickable Subject Cards on Map + Quick Subject Exam Buttons Everywhere
  document.querySelectorAll('[data-jump-subject]').forEach((btn) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.jumpSubject));
  });
  document.querySelectorAll('[data-quick-exam]').forEach((btn) => {
    btn.addEventListener('click', () => jumpToSubjectExam(btn.dataset.quickExam));
  });

  document.querySelectorAll('.term-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopVoice();
      activeTerm = btn.dataset.term;
      document.querySelectorAll('.term-btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.term === activeTerm)));
      const ft = document.getElementById('f-term'); if (ft) ft.value = activeTerm;
      const et = document.getElementById('ex-term'); if (et) et.value = activeTerm;
      const cl = getFilteredChinese();
      if (cl.length && !cl.some((u) => u.id === activeChineseId)) { activeChineseId = cl[0].id; activeChineseLessonKey = null; activeChineseQuizIdx = 0; }
      const ml = getFilteredMath();
      if (ml.length && !ml.some((u) => u.id === activeMathId)) activeMathId = ml[0].id;
      const el = getFilteredEnglish();
      if (el.length && !el.some((u) => u.id === activeEnglishId)) { activeEnglishId = el[0].id; activeEnglishQuizIdx = 0; activeEnglishSpellIdx = 0; }
      renderMap(); renderChineseAll(); renderMathAll(); renderEnglishAll(); renderMistakes(); updateLearnedSummaryUI();
      notify(`已切换视图：${activeTerm === 'all' ? '四年级全年' : activeTerm === 'up' ? '四年级上册' : '四年级下册'}`);
    });
  });

  document.getElementById('hdr-points-btn').addEventListener('click', () => activateTab('mall'));
  document.getElementById('map-go-mall-btn').addEventListener('click', () => activateTab('mall'));
  document.getElementById('map-go-exam-btn').addEventListener('click', () => { activeExamSub = 'exam'; activateTab('exam'); });
  document.getElementById('hdr-pending-btn').addEventListener('click', () => {
    document.getElementById('f-status').value = 'pending';
    activeExamSub = 'mistakes';
    activateTab('exam');
  });
  document.getElementById('hdr-mastered-btn').addEventListener('click', () => activateTab('map'));

  /* ==================== KNOWLEDGE MASTERY & UPDATED POINTS ==================== */
  function awardQuizPoint(unitId, label, usedHint = false) {
    state.unitCorrectCount[unitId] = (state.unitCorrectCount[unitId] || 0) + 1;
    // Automatically mark unit as learned when child practices it
    if (unitId && !state.learnedUnits[unitId]) state.learnedUnits[unitId] = true;

    const key = `${todayStr()}_${unitId}`;
    const paidToday = state.dailyQuizPaid[key] || 0;
    const pts = usedHint ? PTS_HINT_CORRECT : PTS_CORRECT;
    if (paidToday < 3) {
      state.dailyQuizPaid[key] = paidToday + 1;
      changePoints(pts, usedHint ? `用提示答对闯关题（${label}，半价）` : `答对闯关题（${label}）`);
      notify(usedHint
        ? `💡 +${pts} 积分（使用提示半价鼓励，并已自动收入错题营方便复考）！`
        : `🪙 +${pts} 积分！答对啦，继续稳扎稳打攒拼多多心愿！`);
    } else {
      saveState();
      notify('🎉 答对啦！（本单元今日单题积分已满 3 次，去考场或探索新单元赚更多积分吧！）');
    }
    if (state.unitCorrectCount[unitId] >= 2 && !state.mastered[unitId]) {
      claimUnitMastery(unitId, label, true);
    }
    updateMasterBtns();
  }

  function claimUnitMastery(unitId, label, auto = false) {
    if (state.mastered[unitId]) { notify(`⭐ 这个单元已经验收掌握并领过 +${PTS_UNIT_MASTERY} 积分啦！`); return; }
    if (!auto && (state.unitCorrectCount[unitId] || 0) < 1) {
      notify(`💡 请先答对本单元至少 1 道闯关题再点验收，真正学会就能领 +${PTS_UNIT_MASTERY} 积分哦！`);
      return;
    }
    state.mastered[unitId] = true;
    state.learnedUnits[unitId] = true;
    if (!state.rewardedUnits[unitId]) {
      state.rewardedUnits[unitId] = true;
      changePoints(PTS_UNIT_MASTERY, `掌握单元通关奖（${label}）`);
      notify(`🏆 恭喜掌握【${label}】！首次通关奖励 +${PTS_UNIT_MASTERY} 积分！`);
    } else {
      saveState(); renderMap();
    }
    renderChineseSidebar(); renderMathSidebar(); renderEnglishSidebar(); updateMasterBtns(); updateLearnedSummaryUI();
  }

  function updateMasterBtns() {
    const cb = document.getElementById('ch-master-btn');
    if (cb) cb.textContent = state.mastered[activeChineseId] ? '⭐ 本单元已掌握' : `🏆 验收掌握 (+${PTS_UNIT_MASTERY}分)`;
    const mb = document.getElementById('ma-master-btn');
    if (mb) mb.textContent = state.mastered[activeMathId] ? '⭐ 本单元已掌握' : `🏆 验收掌握 (+${PTS_UNIT_MASTERY}分)`;
    const eb = document.getElementById('en-master-btn');
    if (eb) eb.textContent = state.mastered[activeEnglishId] ? '⭐ 本单元已掌握' : `🏆 验收掌握 (+${PTS_UNIT_MASTERY}分)`;
  }

  /* ==================== TAB 0: PROGRESS MAP ==================== */
  function getAllCatalogItems() {
    const rate = state.pointsPerYuan;
    const builtins = DEFAULT_PDD_CATALOG.map((it) => ({ ...it, points: it.yuan * rate }));
    const customs = state.customWishes.map((w) => ({ ...w, points: Number(w.pointsOverride) || Math.round(w.yuan * rate), builtin: false }));
    return [...builtins, ...customs].sort((a, b) => a.points - b.points);
  }

  function renderMap() {
    const chList = window.G4_CHINESE_UNITS.filter((u) => activeTerm === 'all' || u.term === activeTerm);
    const maList = window.G4_MATH_UNITS.filter((u) => activeTerm === 'all' || u.term === activeTerm);
    const enList = window.G4_ENGLISH_UNITS.filter((u) => activeTerm === 'all' || u.term === activeTerm);
    const allShown = [...chList, ...maList, ...enList];
    const doneCnt = allShown.filter((u) => state.mastered[u.id]).length;
    document.getElementById('map-progress-tag').textContent = `已掌握 ${doneCnt} / ${allShown.length} 单元`;

    const items = getAllCatalogItems();
    const nextToy = items.find((it) => it.points > state.points) || items[items.length - 1];
    const pct = nextToy ? Math.min(100, Math.round((state.points / nextToy.points) * 100)) : 100;
    const remain = nextToy ? Math.max(0, nextToy.points - state.points) : 0;
    document.getElementById('map-goal-desc').textContent = remain === 0
      ? `🎉 积分已达 ${state.points} 分！快去商城兑换【${nextToy.name}（¥${nextToy.yuan} · 仅限拼多多）】吧！`
      : `当前 ${state.points} 积分 · 距下一档【${nextToy.name}（¥${nextToy.yuan} · 仅限拼多多）】还差 ${remain} 分（${pct}%）！`;
    document.getElementById('map-goal-bar').setAttribute('aria-valuenow', String(pct));
    document.getElementById('map-goal-fill').style.width = `${pct}%`;

    updateLearnedSummaryUI();

    const buildGrid = (gridId, cntId, list, labelFn, subFn, badgeTxt, onPick) => {
      const learnedInList = list.filter((u) => isUnitLearned(u.id)).length;
      document.getElementById(cntId).textContent = `已学 ${learnedInList}/${list.length} 单元`;
      const g = document.getElementById(gridId); g.innerHTML = '';
      list.forEach((u) => {
        const done = !!state.mastered[u.id];
        const learned = isUnitLearned(u.id);
        const tile = document.createElement('button'); tile.type = 'button';
        tile.className = `map-tile${done ? ' map-tile--done' : ''}`;
        const t = document.createElement('span'); t.className = 'map-tile-title'; t.textContent = labelFn(u);
        const s = document.createElement('span'); s.className = 'map-tile-sub'; s.textContent = subFn(u);
        const f = document.createElement('span'); f.className = 'map-tile-foot';
        const l1 = document.createElement('span');
        l1.textContent = done ? '⭐ 已掌握' : (learned ? `✅ 已学 · 闯关(+${PTS_UNIT_MASTERY}分)` : '⬜ 未学 · 点进预习');
        const l2 = document.createElement('span'); l2.textContent = `${badgeTxt} ➡`;
        f.append(l1, l2);
        tile.append(t, s, f);
        tile.addEventListener('click', () => onPick(u));
        g.appendChild(tile);
      });
    };

    buildGrid('map-chinese-grid', 'map-ch-cnt', chList, (u) => `${u.icon} ${u.unitNo} · ${u.theme}`, (u) => u.lessons.slice(0, 3).join(' / '), '人教版', (u) => {
      activeChineseId = u.id; activeChineseLessonKey = null; activeChineseQuizIdx = 0; activateTab('chinese');
    });
    buildGrid('map-math-grid', 'map-ma-cnt', maList, (u) => `${u.icon} ${u.unitNo} · ${u.name}`, (u) => u.keywords, '北师大版', (u) => {
      activeMathId = u.id; activateTab('math');
    });
    buildGrid('map-english-grid', 'map-en-cnt', enList, (u) => `${u.icon} ${u.unitNo} · ${u.name}`, (u) => `${u.cn} · ${u.words.slice(0, 3).map((w) => w.en).join(', ')}`, '仁爱版', (u) => {
      activeEnglishId = u.id; activeEnglishQuizIdx = 0; activeEnglishSpellIdx = 0; activateTab('english');
    });
  }

  /* ==================== LEARNED UNITS SCOPE PICKER MODAL (学到哪考哪) ==================== */
  const luDlg = document.getElementById('learned-units-dialog');
  let luActiveSub = 'english';

  function renderLearnedUnitsModal() {
    const units = getUnitsBySubject(luActiveSub);
    document.querySelectorAll('.lu-tab-btn').forEach((b) => {
      b.setAttribute('aria-selected', String(b.dataset.luSub === luActiveSub));
    });

    // Populate "Up to Unit N" quick picker
    const sel = document.getElementById('lu-upto-select');
    sel.innerHTML = '';
    units.forEach((u, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx + 1);
      const label = u.name ? `${u.unitNo} · ${u.cn || u.name}` : `${u.unitNo} · ${u.theme}`;
      opt.textContent = `已学到第 ${idx + 1} 个（${label}）`;
      sel.appendChild(opt);
    });
    const curCnt = units.filter((u) => isUnitLearned(u.id)).length;
    if (curCnt > 0 && curCnt <= units.length) sel.value = String(curCnt);
    document.getElementById('lu-checked-cnt').textContent = `已勾选 ${curCnt} / ${units.length} 单元`;

    const grid = document.getElementById('lu-unit-grid');
    grid.innerHTML = '';
    units.forEach((u) => {
      const checked = isUnitLearned(u.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lu-unit-chk';
      btn.setAttribute('aria-pressed', String(checked));
      const top = document.createElement('strong');
      top.innerHTML = `<span>${u.icon} ${u.unitNo}</span><span>${checked ? '✅' : '⬜'}</span>`;
      const sub = document.createElement('span');
      sub.textContent = u.cn || u.theme || u.name || '';
      btn.append(top, sub);
      btn.addEventListener('click', () => {
        if (state.learnedUnits[u.id]) delete state.learnedUnits[u.id];
        else state.learnedUnits[u.id] = true;
        saveState();
        renderLearnedUnitsModal();
        updateLearnedSummaryUI();
        renderMap();
      });
      grid.appendChild(btn);
    });
  }

  function openLearnedUnitsModal(sub) {
    luActiveSub = ['english', 'chinese', 'math'].includes(sub)
      ? sub
      : (activeExamSubject === 'all' ? 'english' : activeExamSubject);
    renderLearnedUnitsModal();
    luDlg.showModal();
  }

  document.querySelectorAll('.lu-tab-btn').forEach((b) => {
    b.addEventListener('click', () => { luActiveSub = b.dataset.luSub; renderLearnedUnitsModal(); });
  });
  document.getElementById('lu-apply-upto-btn').addEventListener('click', () => {
    const n = Number(document.getElementById('lu-upto-select').value) || 1;
    const units = getUnitsBySubject(luActiveSub);
    units.forEach((u, idx) => {
      if (idx < n) state.learnedUnits[u.id] = true;
      else delete state.learnedUnits[u.id];
    });
    saveState();
    renderLearnedUnitsModal();
    updateLearnedSummaryUI();
    renderMap();
    notify(`✅ 已设置【${subjectNameCN(luActiveSub)}】为前 ${n} 个已学单元！`);
  });
  document.getElementById('lu-sel-up').addEventListener('click', () => {
    getUnitsBySubject(luActiveSub).forEach((u) => {
      if (u.term === 'up') state.learnedUnits[u.id] = true;
      else delete state.learnedUnits[u.id];
    });
    saveState(); renderLearnedUnitsModal(); updateLearnedSummaryUI(); renderMap();
    notify(`✅ 已勾选【${subjectNameCN(luActiveSub)}】全部四年级上册单元！`);
  });
  document.getElementById('lu-sel-down').addEventListener('click', () => {
    getUnitsBySubject(luActiveSub).forEach((u) => {
      if (u.term === 'down') state.learnedUnits[u.id] = true;
      else delete state.learnedUnits[u.id];
    });
    saveState(); renderLearnedUnitsModal(); updateLearnedSummaryUI(); renderMap();
    notify(`✅ 已勾选【${subjectNameCN(luActiveSub)}】全部四年级下册单元！`);
  });
  document.getElementById('lu-sel-all').addEventListener('click', () => {
    getUnitsBySubject(luActiveSub).forEach((u) => { state.learnedUnits[u.id] = true; });
    saveState(); renderLearnedUnitsModal(); updateLearnedSummaryUI(); renderMap();
    notify(`✅ 已勾选【${subjectNameCN(luActiveSub)}】全年全部单元！`);
  });

  document.getElementById('map-open-learned-btn').addEventListener('click', () => openLearnedUnitsModal('english'));
  document.getElementById('ex-open-learned-btn').addEventListener('click', () => openLearnedUnitsModal(activeExamSubject));
  document.querySelectorAll('[data-open-learned]').forEach((b) => {
    b.addEventListener('click', () => openLearnedUnitsModal(b.dataset.openLearned));
  });

  /* ==================== 1-MINUTE ENGLISH WORD SPEED FLASHCARDS MODAL ==================== */
  const wfDlg = document.getElementById('word-flash-dialog');
  let wfDeck = [];
  let wfIdx = 0;
  let wfMode = 'card'; // 'card' | 'list'
  let wfTimerId = null;
  let wfSeconds = 60;
  let wfRevealed = false;

  function stopWfTimer() {
    if (wfTimerId) { clearInterval(wfTimerId); wfTimerId = null; }
  }

  function updateWfTimerDisplay() {
    const tag = document.getElementById('wf-timer-tag');
    if (!tag) return;
    const mm = String(Math.floor(wfSeconds / 60)).padStart(2, '0');
    const ss = String(wfSeconds % 60).padStart(2, '0');
    tag.textContent = wfSeconds > 0 ? `⏱️ ${mm}:${ss}` : '🎉 1分钟速背达成！';
  }

  function startWfTimer(reset = false) {
    stopWfTimer();
    if (reset) wfSeconds = 60;
    updateWfTimerDisplay();
    wfTimerId = setInterval(() => {
      if (!wfDlg.open) { stopWfTimer(); return; }
      if (wfSeconds > 0) {
        wfSeconds -= 1;
        updateWfTimerDisplay();
        if (wfSeconds === 0) {
          stopWfTimer();
          notify('🎉 考前 1 分钟单词速背完成啦！现在去答题考场超顺手！');
        }
      }
    }, 1000);
  }

  function getLearnedEnglishUnits() {
    return (window.G4_ENGLISH_UNITS || []).filter((u) => isUnitLearned(u.id));
  }

  function wordMemKey(unitId, en) { return `${unitId}:${String(en || '').toLowerCase()}`; }

  function getWordMemStatus(unitId, en) {
    const rec = state.wordMemory[wordMemKey(unitId, en)];
    return rec ? rec.status : 'new';
  }

  function buildWfDeck(scopeVal) {
    const learnedUnits = getLearnedEnglishUnits();
    const targetUnits = scopeVal === 'all'
      ? learnedUnits
      : learnedUnits.filter((u) => u.id === scopeVal);
    const items = [];
    targetUnits.forEach((u) => {
      (u.words || []).forEach((w) => {
        const status = getWordMemStatus(u.id, w.en);
        items.push({ unitId: u.id, unitNo: u.unitNo, unitCn: u.cn, ...w, status });
      });
    });
    // Prioritize: hard (再记一次) FIRST -> new SECOND -> known LAST
    const rank = { hard: 0, new: 1, known: 2 };
    items.sort((a, b) => rank[a.status] - rank[b.status]);
    return items;
  }

  function renderWfView() {
    const scopeVal = document.getElementById('wf-scope-select').value || 'all';
    const cardStage = document.getElementById('wf-card-stage');
    const listStage = document.getElementById('wf-list-stage');
    document.getElementById('wf-mode-card').setAttribute('aria-pressed', String(wfMode === 'card'));
    document.getElementById('wf-mode-list').setAttribute('aria-pressed', String(wfMode === 'list'));
    cardStage.hidden = wfMode !== 'card';
    listStage.hidden = wfMode !== 'list';

    if (wfMode === 'list') {
      listStage.innerHTML = '';
      const learnedUnits = getLearnedEnglishUnits();
      const targetUnits = scopeVal === 'all' ? learnedUnits : learnedUnits.filter((u) => u.id === scopeVal);
      if (!targetUnits.length) {
        listStage.innerHTML = '<p style="font-weight:700; color:var(--text-muted);">还没有勾选已学英语单元哦，点左下角「⚙️ 调整已学单元」先勾选吧！</p>';
        return;
      }
      targetUnits.forEach((u) => {
        const gBox = document.createElement('div');
        gBox.className = 'wf-group-box';
        const h4 = document.createElement('h4');
        h4.textContent = `${u.icon} ${u.unitNo} · ${u.name}（${u.cn}）`;
        const grid = document.createElement('div');
        grid.className = 'wf-list-grid';
        // Put hard words first inside each unit group too
        const rank = { hard: 0, new: 1, known: 2 };
        const sortedWords = [...u.words].sort((a, b) => rank[getWordMemStatus(u.id, a.en)] - rank[getWordMemStatus(u.id, b.en)]);
        sortedWords.forEach((w) => {
          const st = getWordMemStatus(u.id, w.en);
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `wf-mini-word${st === 'hard' ? ' wf-mini-word--hard' : st === 'known' ? ' wf-mini-word--known' : ''}`;
          const badge = st === 'hard' ? '🔥' : st === 'known' ? '✅' : '🔊';
          b.innerHTML = `<strong><span>${w.en}</span><span>${badge}</span></strong><span>${w.cn}</span>`;
          b.addEventListener('click', () => speakEnglish(w.en));
          grid.appendChild(b);
        });
        gBox.append(h4, grid);
        listStage.appendChild(gBox);
      });
      return;
    }

    // Card mode
    if (!wfDeck.length) {
      document.getElementById('wf-fc-en').textContent = '请先勾选已学英语单元';
      document.getElementById('wf-fc-ph').textContent = '';
      document.getElementById('wf-fc-cn').textContent = '点左下角「⚙️ 调整已学单元」勾选后就能速背单词啦！';
      document.getElementById('wf-fc-ex').textContent = '';
      document.getElementById('wf-prog-tag').textContent = '0 / 0 词';
      return;
    }

    if (wfIdx >= wfDeck.length) wfIdx = 0;
    const item = wfDeck[wfIdx];
    const st = getWordMemStatus(item.unitId, item.en);
    const hardCnt = wfDeck.filter((x) => getWordMemStatus(x.unitId, x.en) === 'hard').length;
    const knownCnt = wfDeck.filter((x) => getWordMemStatus(x.unitId, x.en) === 'known').length;

    document.getElementById('wf-prog-tag').textContent = `第 ${wfIdx + 1} / ${wfDeck.length} 词`;
    document.getElementById('wf-hard-tag').textContent = `🔥 不熟待记：${hardCnt} 词`;
    document.getElementById('wf-known-tag').textContent = `✅ 已认识：${knownCnt} 词`;
    document.getElementById('wf-fc-unit').textContent = `${item.unitNo} · ${item.unitCn}`;
    const stTag = document.getElementById('wf-fc-status');
    stTag.textContent = st === 'hard' ? '🔥 重点再记' : st === 'known' ? '✅ 已认识' : '🆕 新词';
    stTag.className = `tag ${st === 'hard' ? 'tag--orange' : st === 'known' ? 'tag--green' : 'tag--gold'}`;

    document.getElementById('wf-fc-en').textContent = item.en;
    document.getElementById('wf-fc-ph').textContent = item.ph || '';
    document.getElementById('wf-fc-cn').textContent = item.cn;
    document.getElementById('wf-fc-ex').textContent = item.ex || '';

    const hideCn = document.getElementById('wf-hide-cn-chk').checked && !wfRevealed;
    document.getElementById('wf-fc-cn-box').hidden = hideCn;
    document.getElementById('wf-reveal-btn').hidden = !hideCn;
  }

  function openWordFlashModal(preferredUnitId = 'all') {
    const learnedUnits = getLearnedEnglishUnits();
    if (!learnedUnits.length) {
      notify('💡 请先勾选至少 1 个已学英语单元，再开始速背单词哦！');
      openLearnedUnitsModal('english');
      return;
    }
    const sel = document.getElementById('wf-scope-select');
    sel.innerHTML = '';
    const totalWords = learnedUnits.reduce((sum, u) => sum + (u.words || []).length, 0);
    const allOpt = document.createElement('option');
    allOpt.value = 'all';
    allOpt.textContent = `📚 全部已学英语单元（${learnedUnits.length} 单元 · ${totalWords} 词）`;
    sel.appendChild(allOpt);
    learnedUnits.forEach((u) => {
      const opt = document.createElement('option');
      opt.value = u.id;
      opt.textContent = `${u.icon} ${u.unitNo} · ${u.cn}（${u.words.length} 词）`;
      sel.appendChild(opt);
    });
    sel.value = (preferredUnitId !== 'all' && learnedUnits.some((u) => u.id === preferredUnitId)) ? preferredUnitId : 'all';

    wfMode = 'card';
    wfDeck = buildWfDeck(sel.value);
    wfIdx = 0;
    wfRevealed = false;
    renderWfView();
    wfDlg.showModal();
    startWfTimer(true);
  }

  wfDlg.addEventListener('close', () => { stopWfTimer(); stopVoice(); });
  document.getElementById('wf-scope-select').addEventListener('change', (e) => {
    wfDeck = buildWfDeck(e.target.value);
    wfIdx = 0;
    wfRevealed = false;
    renderWfView();
  });
  document.getElementById('wf-mode-card').addEventListener('click', () => { wfMode = 'card'; renderWfView(); });
  document.getElementById('wf-mode-list').addEventListener('click', () => { wfMode = 'list'; renderWfView(); });
  document.getElementById('wf-timer-reset').addEventListener('click', () => startWfTimer(true));
  document.getElementById('wf-hide-cn-chk').addEventListener('change', () => { wfRevealed = false; renderWfView(); });
  document.getElementById('wf-reveal-btn').addEventListener('click', () => { wfRevealed = true; renderWfView(); });

  const speakCurrentWfWord = () => {
    const item = wfDeck[wfIdx];
    if (item) speakEnglish(item.en);
  };
  document.getElementById('wf-speak-word-btn').addEventListener('click', speakCurrentWfWord);
  document.getElementById('wf-speak-btn').addEventListener('click', speakCurrentWfWord);
  document.getElementById('wf-speak-ex-btn').addEventListener('click', () => {
    const item = wfDeck[wfIdx];
    if (item && item.ex) speakEnglish(item.ex);
  });

  document.getElementById('wf-mark-hard-btn').addEventListener('click', () => {
    const item = wfDeck[wfIdx];
    if (!item) return;
    const k = wordMemKey(item.unitId, item.en);
    const prev = state.wordMemory[k] || { reviews: 0 };
    state.wordMemory[k] = { status: 'hard', reviews: prev.reviews + 1, lastSeen: Date.now() };
    item.status = 'hard';
    saveState();
    speakEnglish(item.en);
    // Re-queue this hard word near the front (2 cards later) so it comes back right away!
    if (wfDeck.length > 2) {
      const [moved] = wfDeck.splice(wfIdx, 1);
      const insertAt = Math.min(wfDeck.length, wfIdx + 2);
      wfDeck.splice(insertAt, 0, moved);
    } else {
      wfIdx = (wfIdx + 1) % wfDeck.length;
    }
    wfRevealed = false;
    renderWfView();
    updateLearnedSummaryUI();
    notify(`🔁 已把「${item.en}」标为重点再记，稍后优先再考一次！`);
  });

  document.getElementById('wf-mark-known-btn').addEventListener('click', () => {
    const item = wfDeck[wfIdx];
    if (!item) return;
    const k = wordMemKey(item.unitId, item.en);
    const prev = state.wordMemory[k] || { reviews: 0 };
    state.wordMemory[k] = { status: 'known', reviews: prev.reviews + 1, lastSeen: Date.now() };
    item.status = 'known';
    saveState();
    wfIdx = (wfIdx + 1) % wfDeck.length;
    wfRevealed = false;
    renderWfView();
    updateLearnedSummaryUI();
  });

  document.getElementById('wf-edit-units-btn').addEventListener('click', () => {
    wfDlg.close();
    openLearnedUnitsModal('english');
  });
  document.getElementById('wf-start-en-exam-btn').addEventListener('click', () => {
    wfDlg.close();
    jumpToSubjectExam('english');
  });

  document.getElementById('map-open-flash-btn').addEventListener('click', () => openWordFlashModal('all'));
  document.getElementById('ex-open-flash-btn').addEventListener('click', () => openWordFlashModal('all'));
  document.getElementById('ex-res-flash-btn').addEventListener('click', () => openWordFlashModal('all'));
  document.getElementById('en-open-flash-btn').addEventListener('click', () => openWordFlashModal(isUnitLearned(activeEnglishId) ? activeEnglishId : 'all'));

  /* ==================== TAB 1A: COMPREHENSIVE EXAM ARENA (20Q + STRICT SUBJECT & LEARNED LOCK) ==================== */
  function updateExamDailyCapTag() {
    const tag = document.getElementById('exam-daily-cap-tag');
    if (!tag) return;
    const used = state.dailyExamPaid[todayStr()] || 0;
    const left = Math.max(0, DAILY_EXAM_CAP - used);
    tag.textContent = `今日考场还可赚：${left} / ${DAILY_EXAM_CAP} 积分`;
  }

  function makeHintMask(word) {
    const w = word.trim();
    if (w.length <= 2) return w[0] + '_';
    return w[0] + ' ' + '_ '.repeat(w.length - 2) + w[w.length - 1];
  }

  function pickDistractors(allItems, excludeVal, need = 3) {
    const uniq = Array.from(new Set(allItems.filter((x) => x && x !== excludeVal)));
    return shuffle(uniq).slice(0, need);
  }

  function buildChinesePoolForUnits(units) {
    const pool = [];
    const allUnits = window.G4_CHINESE_UNITS || [];
    const allTips = [];
    const allLessons = [];
    allUnits.forEach((u) => {
      (u.keywords || []).forEach((k) => { if (k.tip) allTips.push(k.tip); });
      Object.values(u.lessonDetails || {}).forEach((d) => {
        (d.keywords || []).forEach((k) => { if (k.tip) allTips.push(k.tip); });
      });
      (u.lessons || []).forEach((l) => { if (!l.includes('语文园地') && !l.includes('习作')) allLessons.push(l); });
    });

    units.forEach((u) => {
      // 1. Hand-crafted unit quizzes
      (u.quizzes || []).forEach((q) => {
        pool.push({
          kind: 'choice', subject: 'chinese', term: u.term, unitId: u.id, unit: `${u.unitNo}（人教语文）`,
          stem: q.stem, options: shuffle(q.options), answer: q.answer, explain: q.explain
        });
      });

      // 2. Keyword comprehension questions (unit + single-lesson details)
      const unitKws = [...(u.keywords || [])];
      Object.values(u.lessonDetails || {}).forEach((d) => {
        (d.keywords || []).forEach((k) => unitKws.push(k));
      });
      unitKws.forEach((kw) => {
        const dists = pickDistractors(allTips, kw.tip, 3);
        if (dists.length === 3) {
          pool.push({
            kind: 'choice', subject: 'chinese', term: u.term, unitId: u.id, unit: `${u.unitNo} 核心考点（人教语文）`,
            stem: `【语文核心考点】关于 ${u.unitNo} 中的「${kw.word}」，下面哪一项理解最准确？`,
            options: shuffle([kw.tip, ...dists]),
            answer: kw.tip,
            explain: `${u.unitNo} 重点「${kw.word}」：${kw.tip}`
          });
        }
      });

      // 3. Lesson-to-unit theme recognition
      const realLessons = (u.lessons || []).filter((l) => !l.includes('语文园地') && !l.includes('习作'));
      const otherLessons = allLessons.filter((l) => !u.lessons.includes(l));
      realLessons.slice(0, 2).forEach((les) => {
        const dists = pickDistractors(otherLessons, les, 3);
        if (dists.length === 3) {
          pool.push({
            kind: 'choice', subject: 'chinese', term: u.term, unitId: u.id, unit: `${u.unitNo} 单元课文（人教语文）`,
            stem: `【单元课文辨识】下列哪篇课文属于「${u.unitNo} · ${u.theme}」？`,
            options: shuffle([les, ...dists]),
            answer: les,
            explain: `《${les}》收录在人教版 ${u.unitNo}（主题：${u.theme}）！`
          });
        }
      });
    });
    return pool;
  }

  function buildEnglishPoolForUnits(units, mode) {
    const pool = [];
    const allUnits = window.G4_ENGLISH_UNITS || [];
    const allCn = [];
    const allEn = [];
    const allDlgCn = [];
    allUnits.forEach((u) => {
      (u.words || []).forEach((w) => { allCn.push(w.cn); allEn.push(w.en); });
      (u.dialogues || []).forEach((d) => { if (d.cn) allDlgCn.push(d.cn); });
    });

    units.forEach((u) => {
      // 1. Hand-crafted unit grammar/expression quizzes
      (u.quizzes || []).forEach((q) => {
        pool.push({
          kind: 'choice', subject: 'english', term: u.term, unitId: u.id, unit: `${u.unitNo} ${u.name}（仁爱英语）`,
          stem: q.stem, options: shuffle(q.options), answer: q.answer, explain: q.explain,
          speakEn: q.answer.match(/^[A-Za-z0-9\s',.?!-]+$/) ? q.answer : ''
        });
      });

      // 2. Word EN -> CN meaning choice
      (u.words || []).forEach((w) => {
        const distsCn = pickDistractors(allCn, w.cn, 3);
        if (distsCn.length === 3) {
          pool.push({
            kind: 'choice', subject: 'english', term: u.term, unitId: u.id, unit: `${u.unitNo} 核心词汇（仁爱英语）`,
            stem: `【仁爱词汇】英语单词 “${w.en}” ${w.ph} 在本单元中的中文意思是？`,
            options: shuffle([w.cn, ...distsCn]),
            answer: w.cn,
            explain: `${w.en} ${w.ph} = ${w.cn}，例句：${w.ex}`,
            speakEn: w.en
          });
        }
        // 3. Word CN -> EN choice
        const distsEn = pickDistractors(allEn, w.en, 3);
        if (distsEn.length === 3) {
          pool.push({
            kind: 'choice', subject: 'english', term: u.term, unitId: u.id, unit: `${u.unitNo} 看中文选词（仁爱英语）`,
            stem: `【看中文选英文】下面哪个仁爱版四年级单词表示「${w.cn}」？`,
            options: shuffle([w.en, ...distsEn]),
            answer: w.en,
            explain: `「${w.cn}」对应的英语单词是 ${w.en} ${w.ph}，例句：${w.ex}`,
            speakEn: '' // do not spoil by speaking the answer word before answering!
          });
        }
      });

      // 4. Dialogue comprehension choice
      (u.dialogues || []).forEach((d) => {
        const distsDlg = pickDistractors(allDlgCn, d.cn, 3);
        if (distsDlg.length === 3) {
          pool.push({
            kind: 'choice', subject: 'english', term: u.term, unitId: u.id, unit: `${u.unitNo} 情景对话（仁爱英语）`,
            stem: `【课本情景对话】“${d.en}” 这组对话对应的中文意思是？`,
            options: shuffle([d.cn, ...distsDlg]),
            answer: d.cn,
            explain: `${d.en} → ${d.cn}`,
            speakEn: d.en.replace(/[AB]:/g, '')
          });
        }
      });

      // 5. Spelling input (balanced ratio in mixed mode)
      if (mode === 'mixed') {
        const spellCandidates = shuffle((u.words || []).filter((w) => /^[A-Za-z]+$/.test(w.en))).slice(0, 2);
        spellCandidates.forEach((w) => {
          pool.push({
            kind: 'input', subject: 'english', term: u.term, unitId: u.id, unit: `${u.unitNo} 单词拼写（仁爱英语）`,
            stem: `【英语单词拼写】请根据中文意思和读音拼出仁爱版单词：「${w.cn}」 ${w.ph}（首尾字母提示：${makeHintMask(w.en)}）`,
            options: [], answer: w.en, explain: `正确拼写：${w.en}（${w.cn}），例句：${w.ex}`,
            speakEn: w.en, caseInsensitive: true
          });
        });
      }
    });
    return pool;
  }

  function buildMathPoolForUnits(units, count, mode) {
    const pool = [];
    if (!units.length) return pool;
    const seen = new Set();
    const target = Math.max(count + 8, 28);
    for (let i = 0; i < target * 4 && pool.length < target; i++) {
      const u = units[i % units.length];
      const q = window.G4_MATH_QUIZ_GEN.generate(u.id);
      if (seen.has(q.stem)) continue;
      seen.add(q.stem);
      const isPureNum = mode === 'mixed' && pool.length % 4 === 1 && /^-?\d+(?:\.\d+)?$/.test(q.answer);
      pool.push({
        kind: isPureNum ? 'input' : 'choice', subject: 'math', term: u.term, unitId: u.id, unit: `${u.unitNo} ${u.name}（北师大数学）`,
        stem: isPureNum ? `【数学填空答题】${q.stem}` : q.stem,
        options: isPureNum ? [] : shuffle(q.options),
        answer: q.answer, explain: q.explain
      });
    }
    return pool;
  }

  function buildExamPaper(subject, term, count, mode) {
    const matchLearnedAndTerm = (u) => isUnitLearned(u.id) && (term === 'all' || u.term === term);
    let pool = [];

    if (subject === 'chinese') {
      pool = buildChinesePoolForUnits((window.G4_CHINESE_UNITS || []).filter(matchLearnedAndTerm));
    } else if (subject === 'english') {
      pool = buildEnglishPoolForUnits((window.G4_ENGLISH_UNITS || []).filter(matchLearnedAndTerm), mode);
    } else if (subject === 'math') {
      pool = buildMathPoolForUnits((window.G4_MATH_UNITS || []).filter(matchLearnedAndTerm), count, mode);
    } else {
      // 'all' mixed mode: balanced pull from learned units of all 3 subjects
      const perSub = Math.ceil(count / 3) + 3;
      const chP = shuffle(buildChinesePoolForUnits((window.G4_CHINESE_UNITS || []).filter(matchLearnedAndTerm))).slice(0, perSub);
      const enP = shuffle(buildEnglishPoolForUnits((window.G4_ENGLISH_UNITS || []).filter(matchLearnedAndTerm), mode)).slice(0, perSub);
      const maP = shuffle(buildMathPoolForUnits((window.G4_MATH_UNITS || []).filter(matchLearnedAndTerm), perSub, mode)).slice(0, perSub);
      pool = [...chP, ...enP, ...maP];
    }

    // Hard subject lock guarantee: NEVER leak another subject when single subject is selected!
    if (subject !== 'all') {
      pool = pool.filter((q) => q.subject === subject);
    }

    // Prioritize grammar/reading quizzes first, then vocabulary/expanded questions, keeping spelling capped to ~25%
    const picked = [];
    const seen = new Set();
    let inputCnt = 0;
    const maxInputs = mode === 'mixed' ? Math.max(3, Math.floor(count * 0.25)) : 0;

    for (const item of shuffle(pool)) {
      if (picked.length >= count) break;
      if (seen.has(item.stem)) continue;
      if (item.kind === 'input' && inputCnt >= maxInputs) continue;
      seen.add(item.stem);
      if (item.kind === 'input') inputCnt += 1;
      // Fresh option shuffle per paper
      picked.push(item.kind === 'choice' ? { ...item, options: shuffle(item.options) } : item);
    }

    // If mixed spelling cap left room, top up with remaining unique questions
    if (picked.length < count) {
      for (const item of shuffle(pool)) {
        if (picked.length >= count) break;
        if (seen.has(item.stem)) continue;
        seen.add(item.stem);
        picked.push(item.kind === 'choice' ? { ...item, options: shuffle(item.options) } : item);
      }
    }
    return picked;
  }

  function renderExamQuestion() {
    clearManagedTimers();
    if (!examSession) return;
    const { questions, pos, answers } = examSession;
    const q = questions[pos];
    const okSoFar = answers.filter((a) => a.ok).length;
    document.getElementById('ex-live-prog').textContent = `第 ${pos + 1} / ${questions.length} 题`;
    document.getElementById('ex-live-badge').textContent = q.unit;
    document.getElementById('ex-live-score').textContent = `已答对：${okSoFar} 题`;
    document.getElementById('ex-live-fill').style.width = `${Math.round((pos / questions.length) * 100)}%`;

    const host = document.getElementById('ex-question-host');
    host.innerHTML = '';

    const stem = document.createElement('p'); stem.className = 'quiz-q'; stem.textContent = q.stem;
    host.appendChild(stem);

    // Helper row: English pronunciation + 💡 Word Hint Button (English questions)
    let usedHint = false;
    const hintBox = document.createElement('div');
    hintBox.className = 'hint-card';
    hintBox.hidden = true;

    const toolRow = document.createElement('div');
    toolRow.className = 'btn-row';
    toolRow.style.marginBottom = '0.65rem';
    let hasTool = false;

    if (q.speakEn) {
      hasTool = true;
      const spBtn = document.createElement('button');
      spBtn.type = 'button'; spBtn.className = 'btn btn--sm btn--blue';
      spBtn.textContent = '🔊 听英语发音';
      spBtn.addEventListener('click', () => speakEnglish(q.speakEn));
      toolRow.appendChild(spBtn);
    }

    let hintBtn = null;
    if (q.subject === 'english') {
      hasTool = true;
      hintBtn = document.createElement('button');
      hintBtn.type = 'button';
      hintBtn.className = 'btn btn--sm btn--yellow';
      hintBtn.textContent = `💡 单词小提示（答对得 +${PTS_HINT_CORRECT} 分）`;
      hintBtn.addEventListener('click', () => {
        if (locked) return;
        usedHint = true;
        hintBtn.disabled = true;
        hintBtn.textContent = '💡 已查看提示（答对 +1 分并自动收错题营）';
        hintBox.hidden = false;
        hintBox.textContent = `💡 单词小提示：${buildEnglishWordHint(q)}（用提示答对得 +${PTS_HINT_CORRECT} 分，系统会自动收录到错题营方便下次独立复考哦！）`;
      });
      toolRow.appendChild(hintBtn);
    }

    if (hasTool) host.appendChild(toolRow);
    host.appendChild(hintBox);

    const fb = document.createElement('div'); fb.hidden = true;
    let locked = false;
    const lockTargets = [];
    let readCtrl = null;

    const recordAndProceed = (ok, userAns) => {
      if (readCtrl) readCtrl.clear();
      if (hintBtn) hintBtn.disabled = true;
      const elapsedSec = readCtrl ? readCtrl.getElapsedSec() : 5;
      examSession.answers.push({ q, ok, userAns, usedHint, elapsedSec });

      // Auto-save to Mistake Workshop when hint was used OR answered wrong!
      if (usedHint || !ok) {
        addMistakeIfNew({
          unitId: q.unitId, term: q.term, subject: q.subject, unit: q.unit,
          stem: q.stem, wrongAns: ok ? '（用提示答对）' : userAns, answer: q.answer,
          options: q.options || [],
          reason: usedHint ? '用英语提示答对（需巩固）' : '考场错题',
          explain: q.explain
        }, true);
        saveState();
      }

      fb.hidden = false;
      fb.className = `fb-box ${ok ? 'fb-box--ok' : 'fb-box--err'}`;
      fb.innerHTML = '';
      const p = document.createElement('p'); p.style.margin = '0 0 0.55rem';
      if (ok) {
        p.textContent = usedHint
          ? `💡 用提示答对啦（+${PTS_HINT_CORRECT} 分，已自动收入错题营方便复考）！${q.explain}`
          : `🎉 答对啦（+${PTS_CORRECT} 分）！${q.explain}`;
      } else {
        p.textContent = `💡 正确答案是「${q.answer}」。${q.explain}（已自动收入错题营）`;
      }
      const nextLabel = pos + 1 < questions.length ? '下一题 ➡' : '📊 交卷看成绩并结算积分！';
      const nb = document.createElement('button'); nb.type = 'button'; nb.className = 'btn btn--sm btn--blue';
      nb.textContent = nextLabel;
      nb.addEventListener('click', () => {
        if (nb.disabled) return;
        if (pos + 1 < questions.length) {
          examSession.pos += 1;
          renderExamQuestion();
        } else {
          finishExamSession();
        }
      });
      if (!ok) applyWrongDigestGate(nb, nextLabel);
      fb.append(p, nb);
    };

    if (q.kind === 'choice') {
      const grid = document.createElement('div'); grid.className = 'opt-grid';
      shuffle(q.options).forEach((opt) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'opt-btn'; b.textContent = opt;
        lockTargets.push(b);
        b.addEventListener('click', () => {
          if (locked) return;
          if (readCtrl && readCtrl.isReadLocked()) {
            notify('👀 别着急，先把题目读完再选哦～');
            return;
          }
          locked = true;
          const ok = opt === q.answer;
          b.classList.add(ok ? 'is-correct' : 'is-wrong');
          grid.querySelectorAll('.opt-btn').forEach((x) => {
            x.disabled = true;
            if (!ok && x.textContent === q.answer) x.classList.add('is-correct');
          });
          recordAndProceed(ok, opt);
        });
        grid.appendChild(b);
      });
      host.append(grid, fb);
    } else {
      const form = document.createElement('form'); form.className = 'btn-row'; form.style.marginBottom = '0.65rem';
      const inp = document.createElement('input');
      inp.type = 'text'; inp.id = 'ex-answer-input'; inp.name = 'ex-answer'; inp.className = 'spell-input';
      inp.setAttribute('aria-label', q.subject === 'english' ? '英文单词拼写答案' : '考场填空答案');
      inp.placeholder = q.subject === 'english' ? '输入英文单词拼写' : '输入数字答案';
      inp.autocomplete = 'off'; inp.autocapitalize = 'none'; inp.spellcheck = false;
      const sub = document.createElement('button'); sub.type = 'submit'; sub.className = 'btn btn--green'; sub.textContent = '提交判卷';
      lockTargets.push(sub);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (locked) return;
        if (readCtrl && readCtrl.isReadLocked()) {
          notify('👀 别着急，先看清题目再提交哦～');
          return;
        }
        const val = inp.value.trim();
        if (!val) { notify('请先写下答案再提交哦！'); inp.focus(); return; }
        locked = true;
        inp.disabled = true; sub.disabled = true;
        const ok = q.caseInsensitive
          ? val.toLowerCase() === q.answer.toLowerCase()
          : val.replace(/\s+/g, '') === q.answer.replace(/\s+/g, '');
        recordAndProceed(ok, val);
      });
      form.append(inp, sub);
      host.append(form, fb);
    }

    readCtrl = attachReadBuffer(host, lockTargets, () => {
      const inp = document.getElementById('ex-answer-input');
      if (inp && !inp.disabled) inp.focus();
    });
  }

  function finishExamSession() {
    clearManagedTimers();
    document.getElementById('exam-stage-card').hidden = true;
    document.getElementById('exam-result-card').hidden = false;

    const total = examSession.questions.length;
    const correct = examSession.answers.filter((a) => a.ok).length;
    const pct = Math.round((correct / total) * 100);
    const totalSec = examSession.answers.reduce((sum, a) => sum + (Number(a.elapsedSec) || 0), 0);
    const avgSec = total ? (totalSec / total) : 0;

    // Anti-blind-guess soft guard: avg < 4s/question AND accuracy < 40%
    const isBlindGuess = avgSec < 4.0 && pct < 40;
    const guardBanner = document.getElementById('ex-guard-banner');
    let earned = 0;
    let rawPts = 0;

    if (isBlindGuess) {
      guardBanner.hidden = false;
      guardBanner.textContent = `🌱 检测到本场答题太快啦（平均每题仅 ${avgSec.toFixed(1)} 秒，正确率 ${pct}%），像在蒙答案哦～本场暂不计入可兑玩具积分，先点下方「⚡ 背 1 分钟单词」熟悉一下，再认真考一次赚满积分吧！`;
    } else {
      guardBanner.hidden = true;
      const basePts = examSession.answers.reduce((sum, a) => {
        if (!a.ok) return sum;
        return sum + (a.usedHint ? PTS_HINT_CORRECT : PTS_CORRECT);
      }, 0);
      const bonus = (pct >= 80 && correct >= Math.ceil(total * 0.5)) ? PTS_EXAM_HIGH_BONUS : 0;
      rawPts = basePts + bonus;

      const day = todayStr();
      const usedToday = state.dailyExamPaid[day] || 0;
      const remainCap = Math.max(0, DAILY_EXAM_CAP - usedToday);
      earned = Math.min(rawPts, remainCap);
      if (earned > 0) {
        state.dailyExamPaid[day] = usedToday + earned;
        changePoints(earned, `考场【${subjectNameCN(examSession.subject)}】${pct}分（对${correct}/${total}${bonus ? `，含高分奖+${PTS_EXAM_HIGH_BONUS}` : ''}）`);
      }
    }

    document.getElementById('ex-res-score').textContent = `${pct} 分 (${avgSec.toFixed(1)}秒/题)`;
    document.getElementById('ex-res-correct').textContent = `${correct} / ${total}`;
    document.getElementById('ex-res-points').textContent = isBlindGuess
      ? '+0 分（过快蒙题保护，不计积分）'
      : rawPts === 0
        ? '+0 分（先复习错题再战！）'
        : earned > 0
          ? `+${earned} 分`
          : `+0 分（今日考场 ${DAILY_EXAM_CAP} 分额度已满）`;
    document.getElementById('ex-res-total-pts').textContent = `${state.points} 分`;
    document.getElementById('ex-res-grade').textContent = isBlindGuess
      ? '🌱 放慢节奏认真审题哦'
      : pct === 100
        ? '👑 满分学霸！'
        : pct >= 80
          ? `🏆 优秀通关 (+${PTS_EXAM_HIGH_BONUS}高分奖)`
          : pct >= 60
            ? '👍 及格继续加油'
            : '💪 先背单词看错题再战！';

    const rev = document.getElementById('ex-res-review'); rev.innerHTML = '';
    const wrongs = [];
    examSession.answers.forEach((a, i) => {
      if (!a.ok) wrongs.push(a);
      const row = document.createElement('div');
      row.className = `review-row ${a.ok ? 'review-row--ok' : 'review-row--err'}`;
      const hintNote = a.usedHint ? (a.ok ? '（用提示+1分·已收错题营）' : '（用提示·已收错题营）') : '';
      row.textContent = `${i + 1}. ${a.ok ? '✅' : '❌'} [${a.q.unit}] ${a.q.stem} → 你的答案：${a.userAns}${hintNote} ｜ 正确答案：${a.q.answer}`;
      rev.appendChild(row);
    });

    // Wrong answers were already auto-saved during the exam; show confirmation cleanly
    const saveWBtn = document.getElementById('ex-save-wrongs-btn');
    saveWBtn.hidden = wrongs.length === 0;
    saveWBtn.disabled = true;
    saveWBtn.textContent = `✅ 本场 ${wrongs.length} 道错题已自动收入错题营`;
    renderMistakes();
  }

  document.getElementById('start-exam-btn').addEventListener('click', () => {
    const sub = activeExamSubject;
    const term = document.getElementById('ex-term').value;
    const cnt = Number(document.getElementById('ex-count').value) || 20;
    const mode = document.getElementById('ex-mode').value;
    const questions = buildExamPaper(sub, term, cnt, mode);
    if (!questions.length) {
      notify(`💡 当前【${subjectNameCN(sub)}】下没有勾选已学单元，先勾选学到第几单元再开考哦！`);
      openLearnedUnitsModal(sub === 'all' ? 'english' : sub);
      return;
    }
    examSession = { subject: sub, questions, pos: 0, answers: [] };
    document.getElementById('exam-setup-card').hidden = true;
    document.getElementById('exam-result-card').hidden = true;
    document.getElementById('exam-stage-card').hidden = false;
    renderExamQuestion();
  });

  document.getElementById('quit-exam-btn').addEventListener('click', () => {
    clearManagedTimers();
    examSession = null;
    document.getElementById('exam-stage-card').hidden = true;
    document.getElementById('exam-result-card').hidden = true;
    document.getElementById('exam-setup-card').hidden = false;
  });

  document.getElementById('ex-retry-btn').addEventListener('click', () => {
    clearManagedTimers();
    examSession = null;
    document.getElementById('exam-result-card').hidden = true;
    document.getElementById('exam-setup-card').hidden = false;
  });

  document.getElementById('ex-go-mall-btn').addEventListener('click', () => activateTab('mall'));

  /* ==================== TAB 2: CHINESE ==================== */
  function getFilteredChinese() {
    const q = (document.getElementById('ch-search')?.value || '').trim().toLowerCase();
    return window.G4_CHINESE_UNITS.filter((u) => {
      if (activeTerm !== 'all' && u.term !== activeTerm) return false;
      if (q && !`${u.unitNo} ${u.theme} ${u.lessons.join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }
  function getActiveChinese() { return window.G4_CHINESE_UNITS.find((u) => u.id === activeChineseId) || window.G4_CHINESE_UNITS[0]; }
  function getActiveChineseView() {
    const u = getActiveChinese(); if (!u) return null;
    if (activeChineseLessonKey && u.lessonDetails && u.lessonDetails[activeChineseLessonKey]) {
      const d = u.lessonDetails[activeChineseLessonKey];
      const isGarden = activeChineseLessonKey.includes('语文园地') || activeChineseLessonKey.includes('习作');
      return { isOverview: false, isGarden, title: `${isGarden ? '🌼' : '📖'} ${activeChineseLessonKey}`, badge: d.badge || u.unitNo, paragraphs: d.paragraphs, keywords: d.keywords || u.keywords, audioKey: `${u.id}__${activeChineseLessonKey}` };
    }
    return { isOverview: true, isGarden: false, title: u.featuredTitle, badge: u.unitNo, paragraphs: u.paragraphs, keywords: u.keywords, audioKey: u.id };
  }

  function renderChineseSidebar() {
    const host = document.getElementById('ch-unit-list'); host.innerHTML = '';
    const list = getFilteredChinese();
    if (!list.length) { host.textContent = '未找到匹配的语文单元。'; return; }
    list.forEach((u) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'unit-btn';
      if (u.id === activeChineseId) b.setAttribute('aria-current', 'true');
      const top = document.createElement('span'); top.className = 'unit-btn-top';
      top.innerHTML = `<span>${u.icon} ${u.unitNo}</span><span>${state.mastered[u.id] ? '⭐' : (isUnitLearned(u.id) ? '✅' : '')}</span>`;
      const sub = document.createElement('span'); sub.className = 'unit-btn-sub'; sub.textContent = `${u.theme} · ${u.lessons[0]}`;
      b.append(top, sub);
      b.addEventListener('click', () => { stopVoice(); activeChineseId = u.id; activeChineseLessonKey = null; activeChineseQuizIdx = 0; renderChineseAll(); });
      host.appendChild(b);
    });
  }

  function renderChineseAll() {
    renderChineseSidebar();
    const u = getActiveChinese(); const view = getActiveChineseView(); if (!u || !view) return;
    const titleEl = document.getElementById('ch-title'); titleEl.innerHTML = '';
    const s = document.createElement('span'); s.textContent = view.title;
    const tag = document.createElement('span'); tag.className = `tag ${view.isGarden ? 'tag--purple' : 'tag--blue'}`; tag.textContent = view.badge;
    titleEl.append(s, tag);

    const pills = document.getElementById('ch-lesson-pills'); pills.innerHTML = '';
    const ovLi = document.createElement('li');
    const ovBtn = document.createElement('button'); ovBtn.type = 'button'; ovBtn.className = 'pill-lesson-btn pill-lesson-btn--over';
    ovBtn.textContent = '📚 全单元精读'; ovBtn.setAttribute('aria-pressed', String(activeChineseLessonKey === null));
    ovBtn.addEventListener('click', () => { stopVoice(); activeChineseLessonKey = null; renderChineseAll(); });
    ovLi.appendChild(ovBtn); pills.appendChild(ovLi);

    u.lessons.forEach((name) => {
      const li = document.createElement('li');
      const btn = document.createElement('button'); btn.type = 'button';
      const isG = name.includes('语文园地') || name.includes('习作');
      btn.className = `pill-lesson-btn${isG ? ' pill-lesson-btn--garden' : ''}`;
      btn.textContent = name; btn.setAttribute('aria-pressed', String(activeChineseLessonKey === name));
      btn.addEventListener('click', () => { stopVoice(); activeChineseLessonKey = name; renderChineseAll(); });
      li.appendChild(btn); pills.appendChild(li);
    });

    updateVoiceUI(false);
    const pBox = document.getElementById('ch-passage'); pBox.innerHTML = '';
    view.paragraphs.forEach((txt) => { const p = document.createElement('p'); p.textContent = txt; pBox.appendChild(p); });

    const kwList = document.getElementById('ch-keywords'); const kwExp = document.getElementById('ch-kw-explain');
    kwList.innerHTML = ''; kwExp.hidden = true;
    (view.keywords || []).forEach((item, idx) => {
      const li = document.createElement('li');
      const b = document.createElement('button'); b.type = 'button'; b.className = 'kw-btn';
      b.textContent = item.word; b.setAttribute('aria-pressed', String(idx === 0));
      b.addEventListener('click', () => {
        kwList.querySelectorAll('.kw-btn').forEach((x) => x.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', 'true'); kwExp.hidden = false; kwExp.textContent = `💡 ${item.word}：${item.tip}`;
      });
      li.appendChild(b); kwList.appendChild(li);
      if (idx === 0) { kwExp.hidden = false; kwExp.textContent = `💡 ${item.word}：${item.tip}`; }
    });

    document.getElementById('ch-lab-title').textContent = u.labLabel || '🔬 语文考点互动台';
    window.G4_LABS.renderChinese(u.labId, document.getElementById('ch-lab-stage'), u);

    const q = u.quizzes[activeChineseQuizIdx % u.quizzes.length];
    document.getElementById('ch-quiz-prog').textContent = `第 ${(activeChineseQuizIdx % u.quizzes.length) + 1} / ${u.quizzes.length} 题`;
    renderQuizWidget(document.getElementById('ch-quiz-host'), q, { term: u.term, subject: 'chinese', unit: `${u.unitNo}（人教版）`, unitId: u.id }, () => {
      activeChineseQuizIdx = (activeChineseQuizIdx + 1) % u.quizzes.length; renderChineseAll();
    });
    updateMasterBtns();
  }

  document.getElementById('ch-search').addEventListener('input', renderChineseSidebar);
  document.getElementById('ch-read-btn').addEventListener('click', toggleReadChinese);
  document.getElementById('ch-stop-btn').addEventListener('click', stopVoice);
  document.getElementById('ch-master-btn').addEventListener('click', () => { const u = getActiveChinese(); claimUnitMastery(u.id, `${u.unitNo} ${u.theme}`); });

  /* ==================== TAB 3: MATH (BS EDITION) ==================== */
  function getFilteredMath() {
    const q = (document.getElementById('ma-search')?.value || '').trim().toLowerCase();
    return window.G4_MATH_UNITS.filter((u) => {
      if (activeTerm !== 'all' && u.term !== activeTerm) return false;
      if (q && !`${u.unitNo} ${u.name} ${u.keywords}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }
  function getActiveMath() { return window.G4_MATH_UNITS.find((u) => u.id === activeMathId) || window.G4_MATH_UNITS[0]; }

  function renderMathSidebar() {
    const host = document.getElementById('ma-unit-list'); host.innerHTML = '';
    const list = getFilteredMath();
    if (!list.length) { host.textContent = '未找到匹配的北师大数学单元。'; return; }
    list.forEach((u) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'unit-btn';
      if (u.id === activeMathId) b.setAttribute('aria-current', 'true');
      const top = document.createElement('span'); top.className = 'unit-btn-top';
      top.innerHTML = `<span>${u.icon} ${u.unitNo}</span><span>${state.mastered[u.id] ? '⭐' : (isUnitLearned(u.id) ? '✅' : '')}</span>`;
      const sub = document.createElement('span'); sub.className = 'unit-btn-sub'; sub.textContent = u.name;
      b.append(top, sub);
      b.addEventListener('click', () => { activeMathId = u.id; renderMathAll(); });
      host.appendChild(b);
    });
  }

  function renderMathQuiz() {
    const u = getActiveMath();
    activeMathQuiz = window.G4_MATH_QUIZ_GEN.generate(u.id);
    document.getElementById('ma-quiz-unit').textContent = `${u.unitNo} · ${u.name}`;
    document.getElementById('ma-trap-note').textContent = u.trap;
    renderQuizWidget(document.getElementById('ma-quiz-host'), activeMathQuiz, { term: u.term, subject: 'math', unit: `${u.unitNo.split('·')[0].trim()} · ${u.name}（北师大）`, unitId: u.id }, renderMathQuiz);
  }

  function renderMathAll() {
    renderMathSidebar();
    const u = getActiveMath();
    window.G4_LABS.renderMath(u.id, document.getElementById('ma-lab-card'));
    renderMathQuiz();
    updateMasterBtns();
  }

  document.getElementById('ma-search').addEventListener('input', renderMathSidebar);
  document.getElementById('ma-new-quiz-btn').addEventListener('click', renderMathQuiz);
  document.getElementById('ma-master-btn').addEventListener('click', () => { const u = getActiveMath(); claimUnitMastery(u.id, `${u.unitNo} ${u.name}`); });

  /* ==================== TAB 4: ENGLISH (REN'AI 24 UNITS) ==================== */
  function getFilteredEnglish() {
    const q = (document.getElementById('en-search')?.value || '').trim().toLowerCase();
    return window.G4_ENGLISH_UNITS.filter((u) => {
      if (activeTerm !== 'all' && u.term !== activeTerm) return false;
      if (q && !`${u.unitNo} ${u.name} ${u.cn} ${u.words.map((w) => w.en + ' ' + w.cn).join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }
  function getActiveEnglish() { return window.G4_ENGLISH_UNITS.find((u) => u.id === activeEnglishId) || window.G4_ENGLISH_UNITS[0]; }

  function renderEnglishSidebar() {
    const host = document.getElementById('en-unit-list'); host.innerHTML = '';
    const list = getFilteredEnglish();
    if (!list.length) { host.textContent = '未找到匹配的仁爱英语单元。'; return; }
    list.forEach((u) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'unit-btn';
      if (u.id === activeEnglishId) b.setAttribute('aria-current', 'true');
      const top = document.createElement('span'); top.className = 'unit-btn-top';
      top.innerHTML = `<span>${u.icon} ${u.unitNo}</span><span>${state.mastered[u.id] ? '⭐' : (isUnitLearned(u.id) ? '✅' : '')}</span>`;
      const sub = document.createElement('span'); sub.className = 'unit-btn-sub'; sub.textContent = `${u.name} · ${u.cn}`;
      b.append(top, sub);
      b.addEventListener('click', () => {
        stopVoice(); activeEnglishId = u.id; activeEnglishQuizIdx = 0; activeEnglishSpellIdx = 0; renderEnglishAll();
      });
      host.appendChild(b);
    });
  }

  function renderEnglishSpell(u) {
    const host = document.getElementById('en-spell-host'); host.innerHTML = '';
    const w = u.words[activeEnglishSpellIdx % u.words.length];
    const p = document.createElement('p'); p.className = 'quiz-q';
    p.textContent = `请拼写英文单词：「${w.cn}」 ${w.ph}`;
    const hint = document.createElement('p'); hint.style.margin = '0 0 0.6rem'; hint.style.fontSize = '0.9rem'; hint.style.color = 'var(--text-muted)';
    hint.textContent = `首尾字母提示：${makeHintMask(w.en)}　例句：${w.ex}`;

    const listenBtn = document.createElement('button'); listenBtn.type = 'button'; listenBtn.className = 'btn btn--sm btn--blue'; listenBtn.style.marginBottom = '0.65rem';
    listenBtn.textContent = '🔊 听读音拼单词';
    listenBtn.addEventListener('click', () => speakEnglish(w.en));

    const form = document.createElement('form'); form.className = 'btn-row';
    const inp = document.createElement('input'); inp.type = 'text'; inp.id = 'en-spell-input'; inp.name = 'en-spell'; inp.className = 'spell-input';
    inp.setAttribute('aria-label', '英文单词拼写输入框');
    inp.placeholder = '在此输入英文拼写'; inp.autocomplete = 'off'; inp.autocapitalize = 'none'; inp.spellcheck = false;
    const sub = document.createElement('button'); sub.type = 'submit'; sub.className = 'btn btn--sm btn--green'; sub.textContent = '检查拼写';
    const fb = document.createElement('div'); fb.hidden = true; fb.style.marginTop = '0.6rem';

    let solved = false;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = inp.value.trim();
      if (!val) { notify('请先拼出单词哦！'); inp.focus(); return; }
      const ok = val.toLowerCase() === w.en.toLowerCase();
      fb.hidden = false;
      fb.className = `fb-box ${ok ? 'fb-box--ok' : 'fb-box--err'}`;
      if (ok) {
        fb.textContent = `🎉 拼写全对！【${w.en}】(${w.cn})！`;
        speakEnglish(w.en);
        if (!solved) { solved = true; awardQuizPoint(u.id, `${u.unitNo} 拼写`, false); }
      } else {
        fb.textContent = `💡 再仔细看看哦，正确拼写是「${w.en}」，你刚才写了「${val}」！`;
      }
    });
    form.append(inp, sub);
    host.append(p, hint, listenBtn, form, fb);
  }

  function renderEnglishAll() {
    renderEnglishSidebar();
    const u = getActiveEnglish(); if (!u) return;
    const t = document.getElementById('en-title'); t.innerHTML = '';
    const sp = document.createElement('span'); sp.textContent = `${u.icon} ${u.unitNo} · ${u.name}（${u.cn}）`;
    t.appendChild(sp);

    const wGrid = document.getElementById('en-word-grid'); wGrid.innerHTML = '';
    u.words.forEach((w) => {
      const card = document.createElement('button'); card.type = 'button'; card.className = 'word-card';
      const st = getWordMemStatus(u.id, w.en);
      const badge = st === 'hard' ? '🔥' : st === 'known' ? '✅' : '🔊';
      const en = document.createElement('span'); en.className = 'word-en'; en.innerHTML = `<span>${w.en}</span><span aria-hidden="true">${badge}</span>`;
      const ph = document.createElement('span'); ph.className = 'word-ph'; ph.textContent = w.ph;
      const cn = document.createElement('span'); cn.className = 'word-cn'; cn.textContent = w.cn;
      const ex = document.createElement('span'); ex.className = 'word-ex'; ex.textContent = w.ex;
      card.append(en, ph, cn, ex);
      card.addEventListener('click', () => speakEnglish(`${w.en}. ${w.ex}`));
      wGrid.appendChild(card);
    });

    const dList = document.getElementById('en-dialogues'); dList.innerHTML = '';
    u.dialogues.forEach((d) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'dialogue-btn';
      const eLine = document.createElement('strong'); eLine.textContent = `🔊 ${d.en}`;
      const cLine = document.createElement('span'); cLine.style.fontSize = '0.86rem'; cLine.style.color = 'var(--text-muted)'; cLine.textContent = d.cn;
      b.append(eLine, cLine);
      b.addEventListener('click', () => speakEnglish(d.en.replace(/[AB]:/g, '')));
      dList.appendChild(b);
    });

    renderEnglishSpell(u);

    const q = u.quizzes[activeEnglishQuizIdx % u.quizzes.length];
    document.getElementById('en-quiz-prog').textContent = `第 ${(activeEnglishQuizIdx % u.quizzes.length) + 1} / ${u.quizzes.length} 题`;
    renderQuizWidget(document.getElementById('en-quiz-host'), q, { term: u.term, subject: 'english', unit: `${u.unitNo}（仁爱版）`, unitId: u.id }, () => {
      activeEnglishQuizIdx = (activeEnglishQuizIdx + 1) % u.quizzes.length; renderEnglishAll();
    });
    updateMasterBtns();
  }

  document.getElementById('en-search').addEventListener('input', renderEnglishSidebar);
  document.getElementById('en-spell-next-btn').addEventListener('click', () => {
    const u = getActiveEnglish();
    activeEnglishSpellIdx = (activeEnglishSpellIdx + 1) % u.words.length;
    renderEnglishSpell(u);
  });
  document.getElementById('en-master-btn').addEventListener('click', () => { const u = getActiveEnglish(); claimUnitMastery(u.id, `${u.unitNo} ${u.name}`); });

  /* ==================== SHARED QUIZ WIDGET (WITH 2s READ BUFFER, SHUFFLE, HINT & 3s WRONG GATE) ==================== */
  function addMistakeIfNew(entry, silent = false) {
    const ex = state.mistakes.find((m) => m.stem === entry.stem);
    if (ex) {
      ex.repairCount = 0; ex.wrongAns = entry.wrongAns;
      if (!silent) { saveState(); notify('此题已在错题攻坚营中，已重新标为待攻克！'); }
      return;
    }
    state.mistakes.unshift({
      id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      unitId: entry.unitId || '', term: entry.term || 'up', subject: entry.subject, unit: entry.unit,
      stem: entry.stem, wrongAns: entry.wrongAns, answer: entry.answer, options: entry.options || [],
      reason: entry.reason || '概念没懂', explain: entry.explain, repairCount: 0, rewarded: false, createdAt: todayStr()
    });
    if (!silent) { saveState(); notify(`🔧 已加入错题攻坚营！连对 2 次修好可赚 +${PTS_MISTAKE_FIXED} 积分！`); }
  }

  function renderQuizWidget(host, quiz, meta, onNext) {
    host.innerHTML = '';
    const qP = document.createElement('p'); qP.className = 'quiz-q'; qP.textContent = quiz.stem;
    host.appendChild(qP);

    let usedHint = false;
    let locked = false;
    const hintBox = document.createElement('div');
    hintBox.className = 'hint-card';
    hintBox.hidden = true;
    let hintBtn = null;

    if (meta.subject === 'english') {
      const hRow = document.createElement('div');
      hRow.className = 'btn-row';
      hRow.style.marginBottom = '0.55rem';
      hintBtn = document.createElement('button');
      hintBtn.type = 'button';
      hintBtn.className = 'btn btn--sm btn--yellow';
      hintBtn.textContent = `💡 单词小提示（答对得 +${PTS_HINT_CORRECT} 分）`;
      hintBtn.addEventListener('click', () => {
        if (locked) return;
        usedHint = true;
        hintBtn.disabled = true;
        hintBtn.textContent = '💡 已查看提示（答对 +1 分并自动收错题营）';
        hintBox.hidden = false;
        hintBox.textContent = `💡 单词小提示：${buildEnglishWordHint({ ...quiz, unitId: meta.unitId, subject: 'english' })}`;
      });
      hRow.appendChild(hintBtn);
      host.append(hRow, hintBox);
    }

    const grid = document.createElement('div'); grid.className = 'opt-grid';
    const fb = document.createElement('div'); fb.hidden = true;
    const lockTargets = [];
    let readCtrl = null;

    shuffle(quiz.options).forEach((opt) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'opt-btn'; b.textContent = opt;
      lockTargets.push(b);
      b.addEventListener('click', () => {
        if (locked) return;
        if (readCtrl && readCtrl.isReadLocked()) {
          notify('👀 别着急，先把题目读完再选哦～');
          return;
        }
        locked = true;
        if (readCtrl) readCtrl.clear();
        if (hintBtn) hintBtn.disabled = true;

        const ok = opt === quiz.answer;
        b.classList.add(ok ? 'is-correct' : 'is-wrong');
        grid.querySelectorAll('.opt-btn').forEach((x) => {
          x.disabled = true;
          if (!ok && x.textContent === quiz.answer) x.classList.add('is-correct');
        });

        fb.hidden = false;
        fb.className = `fb-box ${ok ? 'fb-box--ok' : 'fb-box--err'}`;
        fb.innerHTML = '';
        const p = document.createElement('p'); p.style.margin = '0 0 0.5rem';
        p.textContent = ok
          ? (usedHint ? `💡 用提示答对啦（+${PTS_HINT_CORRECT} 分，已自动收入错题营）！${quiz.explain}` : `🎉 答对啦（+${PTS_CORRECT} 分）！${quiz.explain}`)
          : `💡 差一点！正确答案是「${quiz.answer}」。${quiz.explain}（已自动收入错题营）`;
        fb.appendChild(p);

        const row = document.createElement('div'); row.className = 'btn-row';
        if (ok) {
          awardQuizPoint(meta.unitId, meta.unit, usedHint);
          if (usedHint) {
            addMistakeIfNew({ ...meta, stem: quiz.stem, wrongAns: '（用提示答对）', answer: quiz.answer, options: quiz.options, reason: '用英语提示答对（需巩固）', explain: quiz.explain }, true);
            saveState();
          }
        } else {
          addMistakeIfNew({ ...meta, stem: quiz.stem, wrongAns: opt, answer: quiz.answer, options: quiz.options, reason: quiz.reason || '单元闯关错题', explain: quiz.explain }, true);
          saveState();
        }
        if (onNext) {
          const nb = document.createElement('button'); nb.type = 'button'; nb.className = 'btn btn--sm btn--blue';
          nb.textContent = '下一题 ➡';
          nb.addEventListener('click', () => { if (!nb.disabled) onNext(); });
          if (!ok) applyWrongDigestGate(nb, '下一题 ➡');
          row.appendChild(nb);
        }
        fb.appendChild(row);
      });
      grid.appendChild(b);
    });
    host.append(grid, fb);
    readCtrl = attachReadBuffer(host, lockTargets);
  }

  /* ==================== TAB 1B: MISTAKES WORKSHOP (SHUFFLE + 2s BUFFER + 3s GATE + +3 PTS) ==================== */
  function getFilteredMistakes() {
    const term = document.getElementById('f-term').value;
    const sub = document.getElementById('f-sub').value;
    const stVal = document.getElementById('f-status').value;
    const q = document.getElementById('f-query').value.trim().toLowerCase();
    return state.mistakes.filter((m) => {
      if (term !== 'all' && m.term !== term) return false;
      if (sub !== 'all' && m.subject !== sub) return false;
      const fixed = (m.repairCount || 0) >= 2;
      if (stVal === 'pending' && fixed) return false;
      if (stVal === 'fixed' && !fixed) return false;
      if (q && !(m.stem.toLowerCase().includes(q) || m.unit.toLowerCase().includes(q))) return false;
      return true;
    });
  }

  function renderMistakes() {
    const list = document.getElementById('mistake-list');
    const items = getFilteredMistakes();
    list.innerHTML = '';
    if (!items.length) {
      const empty = document.createElement('div'); empty.className = 'card'; empty.style.gridColumn = '1 / -1';
      empty.textContent = '当前筛选下没有错题啦！可以换条件或点「＋ 录入新错题」。';
      list.appendChild(empty);
      return;
    }
    items.forEach((m) => {
      const fixed = (m.repairCount || 0) >= 2;
      const card = document.createElement('article'); card.className = `m-card${fixed ? ' m-card--fixed' : ''}`;
      const meta = document.createElement('div'); meta.className = 'btn-row';
      const t1 = document.createElement('span');
      t1.className = `tag ${m.subject === 'math' ? 'tag--red' : m.subject === 'english' ? 'tag--purple' : 'tag--blue'}`;
      t1.textContent = m.subject === 'math' ? '北师大数学' : m.subject === 'english' ? '仁爱英语' : '人教语文';
      const t2 = document.createElement('span'); t2.className = 'tag'; t2.textContent = m.unit;
      const t3 = document.createElement('span'); t3.className = `tag ${fixed ? 'tag--green' : 'tag--orange'}`; t3.style.marginInlineStart = 'auto';
      t3.textContent = fixed ? '⭐ 已掌握 (2/2)' : `🔧 ${m.repairCount || 0}/2`;
      meta.append(t1, t2, t3);

      const stem = document.createElement('p'); stem.style.margin = '0'; stem.style.fontWeight = '800'; stem.textContent = m.stem;
      const det = document.createElement('details');
      const sum = document.createElement('summary'); sum.style.cursor = 'pointer'; sum.style.fontWeight = '700'; sum.textContent = '查看答案与解析';
      const ansP = document.createElement('p'); ansP.style.margin = '0.35rem 0 0'; ansP.textContent = `答案：${m.answer} ｜ ${m.explain}`;
      det.append(sum, ansP);

      const acts = document.createElement('div'); acts.className = 'btn-row'; acts.style.marginTop = 'auto';
      const dr = document.createElement('button'); dr.type = 'button'; dr.className = 'btn btn--sm btn--green';
      dr.textContent = fixed ? '再复习' : `🔧 攻克这题 (+${PTS_MISTAKE_FIXED}分)`;
      dr.addEventListener('click', () => startDrill([m]));
      const dl = document.createElement('button'); dl.type = 'button'; dl.className = 'btn btn--sm'; dl.textContent = '删除';
      dl.addEventListener('click', () => { state.mistakes = state.mistakes.filter((x) => x.id !== m.id); saveState(); renderMistakes(); });
      acts.append(dr, dl);
      card.append(meta, stem, det, acts);
      list.appendChild(card);
    });
  }

  function startDrill(list) {
    if (!list.length) { notify('当前筛选没有待攻克错题啦！'); return; }
    drillQueue = shuffle(list); drillPos = 0;
    const z = document.getElementById('drill-zone'); z.hidden = false;
    z.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    renderDrill();
  }

  function renderDrill() {
    clearManagedTimers();
    const m = drillQueue[drillPos];
    document.getElementById('drill-counter').textContent = `第 ${drillPos + 1} / ${drillQueue.length} 题 · ${m.unit}`;
    const host = document.getElementById('drill-host'); host.innerHTML = '';
    const qP = document.createElement('p'); qP.className = 'quiz-q'; qP.textContent = m.stem; host.appendChild(qP);
    const fb = document.createElement('div'); fb.hidden = true;
    const lockTargets = [];
    let readCtrl = null;

    const finish = (ok) => {
      if (readCtrl) readCtrl.clear();
      fb.hidden = false;
      fb.className = `fb-box ${ok ? 'fb-box--ok' : 'fb-box--err'}`;
      fb.innerHTML = '';
      const target = state.mistakes.find((x) => x.id === m.id);
      if (ok && target) {
        if ((target.repairCount || 0) < 2) {
          target.repairCount = (target.repairCount || 0) + 1;
          if (target.repairCount >= 2 && !target.rewarded) {
            target.rewarded = true;
            changePoints(PTS_MISTAKE_FIXED, `彻底掌握错题（${target.unit}）`);
            notify(`🏆 错题连对 2 次彻底掌握！奖励 +${PTS_MISTAKE_FIXED} 积分！`);
          } else {
            saveState(); notify(`🔧 攻克进度 1/2，再答对 1 次即可领 +${PTS_MISTAKE_FIXED} 积分！`);
          }
        }
      } else if (!ok && target) { target.repairCount = 0; saveState(); }
      const p = document.createElement('p'); p.style.margin = '0 0 0.5rem';
      p.textContent = ok ? `🎉 答对了！${m.explain}（掌握进度 ${target ? target.repairCount : 1}/2）` : `💡 正确答案是「${m.answer}」。${m.explain}`;
      const nextLabel = drillPos + 1 < drillQueue.length ? '下一道错题 ➡' : '完成本轮攻坚';
      const nb = document.createElement('button'); nb.type = 'button'; nb.className = 'btn btn--sm btn--blue';
      nb.textContent = nextLabel;
      nb.addEventListener('click', () => {
        if (nb.disabled) return;
        if (drillPos + 1 < drillQueue.length) { drillPos++; renderDrill(); }
        else { document.getElementById('drill-zone').hidden = true; renderMistakes(); }
      });
      if (!ok) applyWrongDigestGate(nb, nextLabel);
      fb.append(p, nb); renderMistakes();
    };

    if (Array.isArray(m.options) && m.options.length >= 2) {
      let locked = false;
      const g = document.createElement('div'); g.className = 'opt-grid';
      shuffle(m.options).forEach((opt) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'opt-btn'; b.textContent = opt;
        lockTargets.push(b);
        b.addEventListener('click', () => {
          if (locked) return;
          if (readCtrl && readCtrl.isReadLocked()) {
            notify('👀 别着急，先把错题读完再选哦～');
            return;
          }
          locked = true;
          const ok = opt === m.answer;
          b.classList.add(ok ? 'is-correct' : 'is-wrong');
          g.querySelectorAll('.opt-btn').forEach((x) => {
            x.disabled = true;
            if (!ok && x.textContent === m.answer) x.classList.add('is-correct');
          });
          finish(ok);
        });
        g.appendChild(b);
      });
      host.append(g, fb);
    } else {
      let locked = false;
      const form = document.createElement('form'); form.className = 'btn-row';
      const inp = document.createElement('input'); inp.type = 'text'; inp.id = 'drill-open-input'; inp.name = 'drill-open-answer'; inp.className = 'spell-input'; inp.placeholder = '输入你的答案'; inp.setAttribute('aria-label', '错题作答输入框');
      inp.autocomplete = 'off'; inp.autocapitalize = 'none'; inp.spellcheck = false;
      const sub = document.createElement('button'); sub.type = 'submit'; sub.className = 'btn btn--sm btn--green'; sub.textContent = '提交检查';
      lockTargets.push(sub);
      form.addEventListener('submit', (e) => {
        e.preventDefault(); if (locked) return;
        if (readCtrl && readCtrl.isReadLocked()) { notify('👀 别着急，先读完错题再提交哦～'); return; }
        const v = inp.value.trim(); if (!v) { notify('请先写答案哦！'); return; }
        locked = true; inp.disabled = true; sub.disabled = true;
        finish(v.replace(/\s+/g, '').toLowerCase() === m.answer.replace(/\s+/g, '').toLowerCase());
      });
      form.append(inp, sub); host.append(form, fb);
    }
    readCtrl = attachReadBuffer(host, lockTargets);
  }

  document.getElementById('start-drill-btn').addEventListener('click', () => startDrill(getFilteredMistakes().filter((m) => (m.repairCount || 0) < 2)));
  document.getElementById('close-drill-btn').addEventListener('click', () => { clearManagedTimers(); document.getElementById('drill-zone').hidden = true; });
  ['f-term', 'f-sub', 'f-status', 'f-query'].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener(id === 'f-query' ? 'input' : 'change', renderMistakes);
  });

  /* ==================== TAB 5: PINDUODUO TOY MALL ==================== */
  function renderMall() {
    const rate = state.pointsPerYuan;
    document.getElementById('mall-cur-points').textContent = `${state.points} 分`;
    document.getElementById('mall-cur-yuan').textContent = `¥ ${(state.points / rate).toFixed(1)}`;
    document.getElementById('mall-rate-label').textContent = `${rate} 积分 = 1 元`;

    const grid = document.getElementById('mall-items-grid'); grid.innerHTML = '';
    getAllCatalogItems().forEach((item) => {
      const canBuy = state.points >= item.points;
      const lack = Math.max(0, item.points - state.points);
      const card = document.createElement('article'); card.className = `toy-card${canBuy ? ' toy-card--ready' : ''}`;
      const top = document.createElement('div'); top.className = 'toy-card-top';
      const ico = document.createElement('span'); ico.className = 'toy-ico'; ico.textContent = item.icon || '🎁';
      const price = document.createElement('span'); price.className = 'toy-price'; price.textContent = `¥ ${item.yuan} 玩具`;
      top.append(ico, price);
      const pdd = document.createElement('span'); pdd.className = 'toy-pdd-badge'; pdd.textContent = '仅限拼多多下单兑换';
      const name = document.createElement('h4'); name.className = 'toy-name'; name.textContent = item.name;
      const desc = document.createElement('p'); desc.className = 'toy-desc'; desc.textContent = item.desc || '仅限拼多多指定金额内任选玩具！';
      const costLine = document.createElement('p'); costLine.style.margin = '0.2rem 0'; costLine.style.fontWeight = '900';
      costLine.textContent = `🪙 需 ${item.points} 积分` + (canBuy ? '（已达标，可兑换！）' : `（还差 ${lack} 分）`);

      const acts = document.createElement('div'); acts.className = 'btn-row'; acts.style.marginTop = 'auto';
      const buyBtn = document.createElement('button'); buyBtn.type = 'button';
      buyBtn.className = `btn btn--sm ${canBuy ? 'btn--orange' : ''}`; buyBtn.disabled = !canBuy;
      buyBtn.textContent = canBuy ? '🛍️ 立即兑换（仅限拼多多）' : `🔒 再赚 ${lack} 分解锁`;
      buyBtn.addEventListener('click', () => {
        if (state.points < item.points) return;
        const vid = `PDD-${todayStr().replace(/-/g, '')}-${String(state.vouchers.length + 1).padStart(2, '0')}`;
        state.vouchers.unshift({ id: vid, name: item.name, yuan: item.yuan, points: item.points, note: item.desc || '仅限拼多多选品', status: 'pending', createdAt: nowTimeStr() });
        changePoints(-item.points, `申请兑换拼多多玩具：${item.name}（¥${item.yuan}）`);
        notify(`🎫 兑换凭证 ${vid} 已生成！快请爸爸妈妈核销并在拼多多下单吧！`);
      });
      acts.appendChild(buyBtn);
      if (!item.builtin) {
        const del = document.createElement('button'); del.type = 'button'; del.className = 'btn btn--sm'; del.textContent = '删除';
        del.addEventListener('click', () => { state.customWishes = state.customWishes.filter((w) => w.id !== item.id); saveState(); renderMall(); renderMap(); });
        acts.appendChild(del);
      }
      card.append(top, pdd, name, desc, costLine, acts);
      grid.appendChild(card);
    });

    const vList = document.getElementById('voucher-list'); vList.innerHTML = '';
    if (!state.vouchers.length) {
      vList.textContent = '还没有拼多多玩具兑换券哦！去答题考场或各科单元闯关赚积分，满额就能换拼多多小玩具！';
    } else {
      state.vouchers.forEach((v) => {
        const box = document.createElement('div');
        box.className = `voucher-item${v.status === 'done' ? ' voucher-item--done' : v.status === 'refund' ? ' voucher-item--refund' : ''}`;
        const h = document.createElement('div'); h.className = 'goal-top';
        const title = document.createElement('strong'); title.textContent = `🎫 ${v.name}（限拼多多 ¥${v.yuan}）`;
        const stTag = document.createElement('span');
        stTag.className = `tag ${v.status === 'done' ? 'tag--green' : v.status === 'refund' ? '' : 'tag--orange'}`;
        stTag.textContent = v.status === 'done' ? '✅ 拼多多已下单' : v.status === 'refund' ? '↩️ 已退积分' : '⏳ 待家长拼多多下单';
        h.append(title, stTag);
        const sub = document.createElement('small'); sub.style.color = 'var(--text-muted)';
        sub.textContent = `单号：${v.id} · 消耗 ${v.points} 分 · ${v.createdAt} · ${v.note}`;
        box.append(h, sub);
        if (v.status === 'pending') {
          const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn btn--sm btn--purple'; btn.style.width = 'fit-content';
          btn.textContent = '🔑 家长核销 / 退回';
          btn.addEventListener('click', () => {
            verifyingVoucherId = v.id;
            document.getElementById('vv-summary').textContent = `凭证 ${v.id}：【${v.name}】限额 ¥${v.yuan}（仅限拼多多下单，已扣 ${v.points} 积分）`;
            document.getElementById('vv-pin').value = ''; document.getElementById('vv-err').textContent = '';
            document.getElementById('verify-voucher-dialog').showModal();
          });
          box.appendChild(btn);
        }
        vList.appendChild(box);
      });
    }

    const lList = document.getElementById('ledger-list'); lList.innerHTML = '';
    if (!state.ledger.length) lList.textContent = `暂无积分记录。答对 1 题 +${PTS_CORRECT} 分，考场≥80%高分奖 +${PTS_EXAM_HIGH_BONUS} 分，掌握单元 +${PTS_UNIT_MASTERY} 分，修好错题 +${PTS_MISTAKE_FIXED} 分！`;
    else state.ledger.slice(0, 40).forEach((entry) => {
      const row = document.createElement('div'); row.className = 'ledger-row';
      const left = document.createElement('span'); left.textContent = `${entry.time} · ${entry.reason}`;
      const right = document.createElement('span'); right.className = entry.delta >= 0 ? 'ledger-plus' : 'ledger-minus';
      right.textContent = `${entry.delta >= 0 ? '+' : ''}${entry.delta} 分`;
      row.append(left, right); lList.appendChild(row);
    });
  }

  /* ==================== DIALOGS (MODERN WEB GUIDANCE LIGHT-DISMISS FALLBACK) & ADMIN ==================== */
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
    b.addEventListener('click', () => { const d = document.getElementById(b.dataset.closeDialog); if (d && d.open) d.close(); });
  });

  const wishDlg = document.getElementById('add-wish-dialog');
  const wYuan = document.getElementById('w-yuan'); const wPts = document.getElementById('w-pts');
  wYuan.addEventListener('input', () => { wPts.value = String(Math.round(Math.max(1, Number(wYuan.value) || 0) * state.pointsPerYuan)); });
  document.getElementById('open-add-wish-btn').addEventListener('click', () => {
    document.getElementById('add-wish-form').reset(); wYuan.value = '35'; wPts.value = String(35 * state.pointsPerYuan); wishDlg.showModal();
  });
  document.getElementById('add-wish-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('toyName') || '').trim(); const yuan = Number(fd.get('yuan')); const pts = Number(fd.get('points'));
    if (!name || !yuan || !pts) { notify('请填写玩具名称、拼多多金额与所需积分！'); return; }
    state.customWishes.push({ id: 'wish_' + Date.now(), icon: '🎯', name, yuan, pointsOverride: pts, desc: String(fd.get('note') || '').trim() || `仅限拼多多选品，预算 ¥${yuan} 以内` });
    saveState(); renderMall(); renderMap(); wishDlg.close();
    notify(`🛍️ 已把【${name}（拼多多 ¥${yuan}）】加入心愿兑换商城！`);
  });

  const paDlg = document.getElementById('parent-admin-dialog');
  document.getElementById('open-parent-admin-btn').addEventListener('click', () => {
    document.getElementById('pa-lock-view').hidden = false; document.getElementById('pa-panel-view').hidden = true;
    document.getElementById('pa-pin-input').value = ''; document.getElementById('pa-pin-err').textContent = '';
    document.getElementById('pa-rate').value = String(state.pointsPerYuan); paDlg.showModal();
  });
  document.getElementById('pa-pin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (document.getElementById('pa-pin-input').value.trim() !== state.parentPin) {
      document.getElementById('pa-pin-err').textContent = '口令不正确（默认 1234）'; return;
    }
    document.getElementById('pa-lock-view').hidden = true; document.getElementById('pa-panel-view').hidden = false;
  });
  document.getElementById('pa-save-rate-btn').addEventListener('click', () => {
    const r = Math.max(1, Math.min(100, Number(document.getElementById('pa-rate').value) || 10));
    state.pointsPerYuan = r; saveState(); renderMall(); renderMap(); notify(`已更新汇率：${r} 积分 = 1 元拼多多预算！`);
  });
  document.getElementById('pa-bonus-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const delta = Number(document.getElementById('pa-delta').value); const reason = document.getElementById('pa-reason').value.trim();
    if (!delta || !reason) return;
    changePoints(delta, `家长登记：${reason}`); document.getElementById('pa-reason').value = ''; notify(`✅ 已为孩子登记 ${delta > 0 ? '+' : ''}${delta} 积分！`);
  });
  document.getElementById('pa-save-pin-btn').addEventListener('click', () => {
    const np = document.getElementById('pa-new-pin').value.trim();
    if (np.length < 4) { notify('口令至少需要 4 位！'); return; }
    state.parentPin = np; saveState(); document.getElementById('pa-new-pin').value = ''; notify('🔑 家长口令已更新！');
  });

  const vvDlg = document.getElementById('verify-voucher-dialog');
  function handleVoucher(action) {
    if (document.getElementById('vv-pin').value.trim() !== state.parentPin) {
      document.getElementById('vv-err').textContent = '家长口令不正确！'; return;
    }
    const v = state.vouchers.find((x) => x.id === verifyingVoucherId);
    if (!v || v.status !== 'pending') { vvDlg.close(); return; }
    if (action === 'done') { v.status = 'done'; saveState(); renderMall(); vvDlg.close(); notify(`✅ 已核销 ${v.id}！恭喜获得拼多多 ¥${v.yuan} 玩具奖励！`); }
    else { v.status = 'refund'; changePoints(v.points, `退回拼多多兑换券积分（${v.id}）`); vvDlg.close(); notify(`↩️ 已驳回并退回 ${v.points} 积分！`); }
  }
  document.getElementById('vv-confirm-btn').addEventListener('click', () => handleVoucher('done'));
  document.getElementById('vv-refund-btn').addEventListener('click', () => handleVoucher('refund'));

  const amDlg = document.getElementById('add-mistake-dialog');
  document.getElementById('open-add-mistake-btn').addEventListener('click', () => { document.getElementById('add-mistake-form').reset(); amDlg.showModal(); });
  document.getElementById('add-mistake-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const unit = String(fd.get('unit') || '').trim(); const stem = String(fd.get('stem') || '').trim();
    const answer = String(fd.get('answer') || '').trim(); const explain = String(fd.get('explain') || '').trim();
    if (!unit || !stem || !answer || !explain) { notify('请填写单元、原题、正确答案和解析！'); return; }
    const dist = String(fd.get('distractors') || '').trim();
    const options = dist ? Array.from(new Set([answer, ...dist.split(/[,，、]/).map((s) => s.trim()).filter(Boolean)])) : [];
    addMistakeIfNew({ term: String(fd.get('term')), subject: String(fd.get('subject')), unit, stem, wrongAns: String(fd.get('wrongAns') || '').trim(), answer, options, explain });
    renderMistakes(); amDlg.close();
  });

  document.getElementById('export-data-btn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `四年级全科积分与错题备份_${todayStr()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000); notify('已导出全部积分、拼多多兑换券与错题备份！');
  });

  document.getElementById('import-data-input').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const d = JSON.parse(String(rd.result)); if (!d || !Array.isArray(d.mistakes)) throw new Error('bad');
        state = { ...createDefaultState(), ...d };
        saveState(); renderMap(); renderChineseAll(); renderMathAll(); renderEnglishAll(); renderMistakes(); renderMall(); notify('导入备份成功！');
      } catch (err) { notify('导入失败：请选择本页面导出的 JSON 文件。'); }
      e.target.value = '';
    };
    rd.readAsText(f, 'utf-8');
  });

  document.getElementById('print-mistakes-btn').addEventListener('click', () => {
    const list = getFilteredMistakes();
    const sheet = document.getElementById('print-sheet'); sheet.innerHTML = '';
    const h1 = document.createElement('h1'); h1.textContent = `四年级（人教语文 + 北师大数学 + 仁爱英语）错题小卷（${todayStr()}）`;
    sheet.appendChild(h1);
    list.forEach((m, i) => {
      const d = document.createElement('div'); d.className = 'print-item';
      const p1 = document.createElement('p'); p1.style.fontWeight = '700'; p1.textContent = `${i + 1}. [${m.unit}] ${m.stem}`;
      const p2 = document.createElement('p'); p2.textContent = `重做答案：______________________　家长验收：[  ] 掌握（+${PTS_MISTAKE_FIXED}分）`;
      d.append(p1, p2); sheet.appendChild(d);
    });
    window.print();
  });

  /* ==================== BOOT ==================== */
  setExamSubject('english', false);
  renderHeaderStats();
  renderMap();
  renderChineseAll();
  renderMathAll();
  renderEnglishAll();
  renderMistakes();
  renderMall();
  updateExamDailyCapTag();
})();
