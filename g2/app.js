(() => {
  'use strict';

  const STORAGE_KEY = 'g2_lego_edu_v2';
  const OLD_STORAGE_KEY = 'g2_lego_edu_v1';

  const TROPHIES = [
    { id: 't1', need: 1, name: '乐高小青蛙', icon: '🐸', desc: '收集 1 块金砖解锁' },
    { id: 't2', need: 4, name: '乐高厘米尺小车', icon: '🚗', desc: '收集 4 块金砖解锁' },
    { id: 't3', need: 8, name: '曹冲称象乐高船', icon: '🐘', desc: '收集 8 块金砖解锁' },
    { id: 't4', need: 12, name: '乐高齿轮大钟', icon: '⏰', desc: '收集 12 块金砖解锁' },
    { id: 't5', need: 18, name: '乐高天然指南针', icon: '🧭', desc: '收集 18 块金砖解锁' },
    { id: 't6', need: 25, name: '乐高宇宙空间站', icon: '🚀', desc: '收集 25 块金砖解锁' },
    { id: 't7', need: 35, name: '乐高天平科学塔', icon: '⚖️', desc: '收集 35 块金砖解锁' },
    { id: 't8', need: 50, name: '二年级全册金砖城堡', icon: '🏰', desc: '收集 50 块金砖解锁' }
  ];

  function createDefaultState() {
    return {
      bricks: 2,
      mastered: {},
      rewardedUnits: {}, // prevents infinite toggle brick farming
      voicePrefs: { mode: 'local-first', voiceURI: 'auto', speed: 1.0 },
      customLessons: [],
      mistakes: window.G2_DEFAULT_MISTAKES.map((m) => ({ ...m, options: [...m.options] }))
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.mistakes)) {
          return {
            bricks: Number(parsed.bricks) || 0,
            mastered: parsed.mastered && typeof parsed.mastered === 'object' ? parsed.mastered : {},
            rewardedUnits: parsed.rewardedUnits && typeof parsed.rewardedUnits === 'object' ? parsed.rewardedUnits : { ...(parsed.mastered || {}) },
            voicePrefs: {
              mode: parsed.voicePrefs?.mode || 'local-first',
              voiceURI: parsed.voicePrefs?.voiceURI || 'auto',
              speed: Number(parsed.voicePrefs?.speed) || 1.0
            },
            customLessons: Array.isArray(parsed.customLessons) ? parsed.customLessons : [],
            mistakes: parsed.mistakes
          };
        }
      }
      const oldRaw = localStorage.getItem(OLD_STORAGE_KEY);
      if (oldRaw) {
        const oldParsed = JSON.parse(oldRaw);
        const base = createDefaultState();
        if (oldParsed && Array.isArray(oldParsed.mistakes)) {
          const defaultStems = new Set(base.mistakes.map((x) => x.stem));
          oldParsed.mistakes.forEach((om) => {
            if (om && om.stem && !defaultStems.has(om.stem)) {
              base.mistakes.unshift({ term: om.unit && om.unit.includes('二下') ? 'down' : 'up', ...om });
            }
          });
          base.bricks = Math.max(base.bricks, Number(oldParsed.bricks) || 0);
        }
        return base;
      }
    } catch (err) {
      // ignore storage errors
    }
    return createDefaultState();
  }

  let state = loadState();
  let activeTerm = 'all';
  let activeChineseId = 'cu1';
  let activeChineseLessonKey = null; // null = unit overview; string = specific lesson or 语文园地
  let activeChineseSublab = 'water';
  let activeChineseQuizIdx = 0;
  let showPinyin = true;
  let activeMathId = 'mu1';
  let activeMathQuiz = null;
  let drillQueue = [];
  let drillPos = 0;

  function getAllChineseUnits() {
    return [...window.G2_CHINESE_UNITS, ...state.customLessons];
  }

  function getFilteredChineseUnits() {
    const q = (document.getElementById('sci-unit-search')?.value || '').trim().toLowerCase();
    return getAllChineseUnits().filter((u) => {
      if (activeTerm !== 'all' && u.term !== activeTerm) return false;
      if (q) {
        const hay = `${u.unitNo} ${u.title} ${u.theme} ${(u.lessons || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function getFilteredMathUnits() {
    const q = (document.getElementById('math-unit-search')?.value || '').trim().toLowerCase();
    return window.G2_MATH_UNITS.filter((u) => {
      if (activeTerm !== 'all' && u.term !== activeTerm) return false;
      if (q) {
        const hay = `${u.unitNo} ${u.name} ${u.keywords}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // ignore
    }
    renderStats();
  }

  let toastTimer = null;
  function notify(msg) {
    const live = document.getElementById('live-status');
    const toast = document.getElementById('toast');
    live.textContent = '';
    setTimeout(() => { live.textContent = msg; }, 30);
    toast.textContent = msg;
    toast.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-shown'), 3000);
  }

  function addBricks(n, why) {
    state.bricks += n;
    saveState();
    notify(`🧱 +${n} 块乐高金砖！${why}`);
  }

  // Bug-fixed: each unit grants mastery bonus ONCE (prevents spam-toggle brick farming)
  function markMastered(unitId, silent = false) {
    if (!state.mastered[unitId]) {
      state.mastered[unitId] = true;
      const firstTime = !state.rewardedUnits[unitId];
      if (firstTime) {
        state.rewardedUnits[unitId] = true;
        state.bricks += 2;
      }
      saveState();
      if (!silent) {
        notify(firstTime ? '🏆 单元已点亮！首次通关奖励 +2 块乐高金砖！' : '⭐ 单元已重新点亮为已掌握！');
      }
    } else if (!silent) {
      delete state.mastered[unitId];
      saveState();
      notify('已取消该单元的通关打卡。');
    }
    renderMap();
    renderChineseSidebar();
    renderMathSidebar();
    updateMasterButtons();
  }

  function renderStats() {
    const pending = state.mistakes.filter((m) => (m.repairCount || 0) < 2).length;
    const totalOfficial = window.G2_CHINESE_UNITS.length + window.G2_MATH_UNITS.length;
    const masteredCount = [...window.G2_CHINESE_UNITS, ...window.G2_MATH_UNITS].filter((u) => state.mastered[u.id]).length;
    document.getElementById('stat-bricks').textContent = String(state.bricks);
    document.getElementById('stat-pending').textContent = String(pending);
    document.getElementById('stat-mastered').textContent = `${masteredCount}/${totalOfficial}`;
    document.getElementById('tab-mistake-badge').textContent = String(pending);
  }

  /* ==================== 3-TIER NATURAL VOICE ENGINE ==================== */
  const lessonAudio = new Audio();
  lessonAudio.preload = 'metadata';
  let browserVoices = [];
  let speechQueueCancelled = false;

  function formatSec(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function scoreChineseVoice(v) {
    const name = `${v.name} ${v.voiceURI}`.toLowerCase();
    const lang = (v.lang || '').toLowerCase();
    if (!lang.startsWith('zh') && !/chinese|mandarin|xiaoxiao|xiaoyi|yunxi|tingting|huihui/i.test(name)) return -1;
    let score = 10;
    if (/natural|neural|online/i.test(name)) score += 100;
    if (/xiaoyi/i.test(name)) score += 45; // warm friendly storytelling voice for kids
    if (/xiaoxiao/i.test(name)) score += 40;
    if (/yunxi|yunyang|yunjian/i.test(name)) score += 32;
    if (/google.*普通话|google.*zh/i.test(name)) score += 35;
    if (/ting-?ting|meijia|sinji|yu-?shu/i.test(name)) score += 28;
    if (/zh-cn|zh_cn/i.test(lang)) score += 12;
    if (/huihui|yaoyao|kangkang/i.test(name)) score -= 25; // old robotic Windows SAPI5
    return score;
  }

  function refreshBrowserVoices() {
    if (!('speechSynthesis' in window)) return;
    const all = window.speechSynthesis.getVoices() || [];
    browserVoices = all
      .map((v) => ({ v, score: scoreChineseVoice(v) }))
      .filter((x) => x.score >= 0)
      .sort((a, b) => b.score - a.score);
    populateVoiceDialogSelect();
    updateReadingVoiceBadge();
  }

  function pickBestBrowserVoice() {
    if (state.voicePrefs.voiceURI && state.voicePrefs.voiceURI !== 'auto') {
      const exact = browserVoices.find((x) => x.v.voiceURI === state.voicePrefs.voiceURI);
      if (exact) return exact.v;
    }
    return browserVoices.length ? browserVoices[0].v : null;
  }

  function getActiveChineseView(unit) {
    const u = unit || getActiveChineseUnit();
    if (!u) return null;
    if (activeChineseLessonKey && !u.isCustom) {
      const unitDetails = (window.G2_CHINESE_LESSON_DETAILS && window.G2_CHINESE_LESSON_DETAILS[u.id]) || {};
      const detail = unitDetails[activeChineseLessonKey];
      if (detail) {
        const isGarden = activeChineseLessonKey.includes('语文园地');
        return {
          isOverview: false,
          isGarden,
          lessonKey: activeChineseLessonKey,
          title: `${isGarden ? '🌼' : '📖'} ${activeChineseLessonKey}`,
          badge: detail.badge || u.unitNo,
          paragraphs: detail.paragraphs || u.paragraphs,
          keywords: detail.keywords || u.keywords || [],
          sourceNote: detail.sourceNote || u.sourceNote || '',
          audioKey: `${u.id}__${activeChineseLessonKey}`
        };
      }
    }
    return {
      isOverview: true,
      isGarden: false,
      lessonKey: null,
      title: u.featuredTitle || u.title,
      badge: u.unitNo,
      paragraphs: u.paragraphs || [],
      keywords: u.keywords || [],
      sourceNote: u.sourceNote || '自定义本地读物。',
      audioKey: u.id
    };
  }

  function hasLocalAudioFor(audioKey) {
    const manifest = window.G2_AUDIO_MANIFEST || {};
    return state.voicePrefs.mode !== 'browser-only' && Boolean(manifest[audioKey] && manifest[audioKey].file);
  }

  function hasLocalAudioForActive() {
    const view = getActiveChineseView();
    return Boolean(view && hasLocalAudioFor(view.audioKey));
  }

  function updateReadingVoiceBadge() {
    const badge = document.getElementById('sci-voice-badge');
    if (!badge) return;
    const view = getActiveChineseView();
    if (view && hasLocalAudioFor(view.audioKey)) {
      const info = window.G2_AUDIO_MANIFEST[view.audioKey];
      badge.textContent = `🎙️ 本机真人感配音（${info.duration}秒 · 离线）`;
    } else if (view && !view.isOverview && hasLocalAudioFor(activeChineseId)) {
      const v = pickBestBrowserVoice();
      if (v && /natural|neural|online|google|tingting/i.test(v.name)) {
        badge.textContent = `🔊 单课自然朗读：${v.name.split(' - ')[0]}`;
      } else {
        badge.textContent = `🔊 单课朗读（切「全单元」听本机录音）`;
      }
    } else {
      const v = pickBestBrowserVoice();
      if (v && /natural|neural|online|google|tingting/i.test(v.name)) {
        badge.textContent = `🔊 自然人声：${v.name.split(' - ')[0]}`;
      } else if (v) {
        badge.textContent = `🔊 浏览器语音（点此设置 / 用 Edge 更自然）`;
      } else {
        badge.textContent = `🔊 浏览器默认朗读（点此设置）`;
      }
    }
  }

  function updateReadButtonsUI(playing, isAudioFile = false) {
    const readBtn = document.getElementById('sci-read-btn');
    const stopBtn = document.getElementById('sci-stop-btn');
    const progRow = document.getElementById('sci-audio-progress-row');
    if (!readBtn || !stopBtn) return;
    const view = getActiveChineseView();
    const idleLabel = view && !view.isOverview ? '▶ 朗读本课' : '▶ 朗读课文';
    if (isAudioFile) {
      readBtn.textContent = playing ? '⏸ 暂停朗读' : (lessonAudio.currentTime > 0 && !lessonAudio.ended ? '▶ 继续朗读' : idleLabel);
      stopBtn.hidden = !(playing || lessonAudio.currentTime > 0);
      progRow.hidden = false;
    } else {
      readBtn.textContent = playing ? '🔊 朗读中…' : idleLabel;
      stopBtn.hidden = !playing;
      progRow.hidden = true;
    }
  }

  function stopSpeech() {
    speechQueueCancelled = true;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (!lessonAudio.paused || lessonAudio.currentTime > 0) {
      lessonAudio.pause();
      lessonAudio.currentTime = 0;
    }
    const seek = document.getElementById('sci-audio-seek');
    if (seek) seek.value = '0';
    const cur = document.getElementById('sci-audio-cur');
    if (cur) cur.textContent = '0:00';
    updateReadButtonsUI(false, hasLocalAudioForActive());
  }

  // Split text cleanly into natural clauses so browser TTS breathes naturally between sentences
  function speakWithBrowser(text, onDone) {
    if (!('speechSynthesis' in window)) {
      notify('当前浏览器不支持语音朗读功能。');
      if (onDone) onDone();
      return;
    }
    window.speechSynthesis.cancel();
    speechQueueCancelled = false;
    const voice = pickBestBrowserVoice();
    const chunks = text.split(/(?<=[。！？；\n])/).map((s) => s.trim()).filter(Boolean);
    let idx = 0;

    function nextChunk() {
      if (speechQueueCancelled || idx >= chunks.length) {
        if (onDone) onDone();
        return;
      }
      const u = new SpeechSynthesisUtterance(chunks[idx++]);
      u.lang = 'zh-CN';
      u.rate = state.voicePrefs.speed || 1.0;
      u.pitch = 1.04; // slightly warmer tone for children
      if (voice) u.voice = voice;
      u.onend = () => {
        if (!speechQueueCancelled) setTimeout(nextChunk, 120);
      };
      u.onerror = () => { if (onDone) onDone(); };
      window.speechSynthesis.speak(u);
    }
    nextChunk();
  }

  function speakText(text) {
    stopSpeech();
    speakWithBrowser(text, null);
  }

  function toggleLessonReading() {
    const view = getActiveChineseView();
    if (!view) return;
    const textToRead = view.paragraphs.map((p) => p.plain).join(' ');

    if (hasLocalAudioFor(view.audioKey)) {
      const targetSrc = window.G2_AUDIO_MANIFEST[view.audioKey].file;
      if (lessonAudio.dataset.audioKey !== view.audioKey) {
        lessonAudio.pause();
        lessonAudio.src = targetSrc;
        lessonAudio.dataset.audioKey = view.audioKey;
        lessonAudio.currentTime = 0;
      }
      lessonAudio.playbackRate = state.voicePrefs.speed || 1.0;
      if (!lessonAudio.paused) {
        lessonAudio.pause();
        updateReadButtonsUI(false, true);
      } else {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        lessonAudio.play().then(() => {
          updateReadButtonsUI(true, true);
        }).catch(() => {
          notify('本机音频未就绪，已自动改用浏览器语音朗读。');
          updateReadButtonsUI(true, false);
          speakWithBrowser(textToRead, () => updateReadButtonsUI(false, false));
        });
      }
      return;
    }

    // Browser TTS path for individual lessons, custom lessons, or browser-only mode
    if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
      stopSpeech();
      return;
    }
    updateReadButtonsUI(true, false);
    speakWithBrowser(textToRead, () => updateReadButtonsUI(false, false));
  }

  lessonAudio.addEventListener('loadedmetadata', () => {
    const dur = document.getElementById('sci-audio-dur');
    if (dur) dur.textContent = formatSec(lessonAudio.duration);
  });
  lessonAudio.addEventListener('timeupdate', () => {
    const cur = document.getElementById('sci-audio-cur');
    const seek = document.getElementById('sci-audio-seek');
    if (cur) cur.textContent = formatSec(lessonAudio.currentTime);
    if (seek && Number.isFinite(lessonAudio.duration) && lessonAudio.duration > 0) {
      seek.value = String(Math.round((lessonAudio.currentTime / lessonAudio.duration) * 100));
    }
  });
  lessonAudio.addEventListener('ended', () => {
    updateReadButtonsUI(false, true);
  });

  document.getElementById('sci-audio-seek').addEventListener('input', (e) => {
    if (Number.isFinite(lessonAudio.duration) && lessonAudio.duration > 0) {
      lessonAudio.currentTime = (Number(e.target.value) / 100) * lessonAudio.duration;
    }
  });

  function setReadingSpeed(val) {
    state.voicePrefs.speed = Number(val) || 1.0;
    lessonAudio.playbackRate = state.voicePrefs.speed;
    document.querySelectorAll('.speed-btn').forEach((b) => {
      b.setAttribute('aria-pressed', String(Math.abs(Number(b.dataset.speed) - state.voicePrefs.speed) < 0.03));
    });
    const sl = document.getElementById('vs-speed');
    const sv = document.getElementById('vs-speed-val');
    if (sl) sl.value = String(state.voicePrefs.speed);
    if (sv) sv.textContent = `${state.voicePrefs.speed.toFixed(2)}x`;
    saveState();
  }

  document.querySelectorAll('.speed-btn').forEach((b) => {
    b.addEventListener('click', () => setReadingSpeed(Number(b.dataset.speed)));
  });

  function populateVoiceDialogSelect() {
    const sel = document.getElementById('vs-browser-voice');
    const tip = document.getElementById('vs-voice-tip');
    if (!sel) return;
    sel.innerHTML = '';
    const autoOpt = document.createElement('option');
    autoOpt.value = 'auto';
    autoOpt.textContent = browserVoices.length ? `自动推荐（当前最佳：${browserVoices[0].v.name}）` : '自动选择系统默认中文';
    sel.appendChild(autoOpt);

    browserVoices.forEach(({ v, score }) => {
      const opt = document.createElement('option');
      opt.value = v.voiceURI;
      const tag = score >= 100 ? '【推荐自然人声】' : score < 0 ? '【基础机械音】' : '';
      opt.textContent = `${tag}${v.name} (${v.lang})`;
      sel.appendChild(opt);
    });
    sel.value = state.voicePrefs.voiceURI || 'auto';

    const hasNatural = browserVoices.some((x) => x.score >= 100);
    tip.textContent = hasNatural
      ? '✅ 已检测到高质量自然中文语音，读数学题和自定义课文都会很顺耳！'
      : '💡 提示：Windows Chrome 自带旧版 Huihui 机械音；16 篇语文课文已改用本机 OmniVoice 真人感录音，读数学题如想更自然可用微软 Edge 打开网页（免费自带“晓伊/晓晓 Natural”人声）。';
  }

  if ('speechSynthesis' in window) {
    refreshBrowserVoices();
    window.speechSynthesis.addEventListener('voiceschanged', refreshBrowserVoices);
  }

  /* ==================== TABS & TERM SWITCH ==================== */
  const tabBtns = Array.from(document.querySelectorAll('[role="tab"]'));
  const tabPanels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
  const tabTitles = {
    map: '全册通关地图 | 人教版二年级乐高屋',
    science: '语文课本 · 乐高科普馆 | 人教版二年级',
    math: '数学课本 · 乐高实验室 | 人教版二年级',
    mistakes: '乐高错题修理厂 | 人教版二年级',
    guide: '家长指南与扩展 | 人教版二年级'
  };

  function activateTab(name, focusTab = false) {
    stopSpeech();
    tabBtns.forEach((b) => {
      const sel = b.dataset.tab === name;
      b.setAttribute('aria-selected', String(sel));
      b.tabIndex = sel ? 0 : -1;
      if (sel && focusTab) b.focus();
    });
    tabPanels.forEach((p) => { p.hidden = p.id !== `panel-${name}`; });
    document.title = tabTitles[name] || '人教版二年级全课本 · 乐高科普与数学屋';
    if (name === 'map') renderMap();
    if (name === 'science') renderChineseAll();
    if (name === 'math') renderMathAll();
    if (name === 'mistakes') renderMistakes();
  }

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tab));
    btn.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight') next = (idx + 1) % tabBtns.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + tabBtns.length) % tabBtns.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabBtns.length - 1;
      if (next !== null) {
        e.preventDefault();
        activateTab(tabBtns[next].dataset.tab, true);
      }
    });
  });

  document.querySelectorAll('.term-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopSpeech();
      activeTerm = btn.dataset.term;
      document.querySelectorAll('.term-btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.term === activeTerm)));
      const ft = document.getElementById('filter-term');
      if (ft) ft.value = activeTerm;
      const cList = getFilteredChineseUnits();
      if (cList.length && !cList.some((u) => u.id === activeChineseId)) {
        activeChineseId = cList[0].id;
        activeChineseLessonKey = null;
        activeChineseSublab = (cList[0].sublabs && cList[0].sublabs[0] && cList[0].sublabs[0].id) || 'custom';
        activeChineseQuizIdx = 0;
      }
      const mList = getFilteredMathUnits();
      if (mList.length && !mList.some((u) => u.id === activeMathId)) {
        activeMathId = mList[0].id;
      }
      renderMap();
      renderChineseAll();
      renderMathAll();
      renderMistakes();
      notify(`已切换视图：${activeTerm === 'all' ? '二年级全年（上+下册）' : activeTerm === 'up' ? '仅看二年级上册' : '仅看二年级下册'}`);
    });
  });

  /* ==================== TAB 0: PROGRESS MAP (XSS-safe + exact unitId matching!) ==================== */
  function mistakeMatchesUnit(m, subject, unitObj) {
    if ((m.repairCount || 0) >= 2 || m.subject !== subject) return false;
    if (m.unitId) return m.unitId === unitObj.id;
    const mTerm = m.term || (m.unit && m.unit.includes('二下') ? 'down' : 'up');
    if (mTerm !== unitObj.term) return false;
    const uText = m.unit || '';
    if (uText.includes(unitObj.unitNo)) return true;
    if (unitObj.name) {
      const cleanName = unitObj.name.replace(/2～6|7～9/g, '').trim();
      return uText.includes(cleanName) || cleanName.includes(uText.split('·').pop().trim());
    }
    return false;
  }

  function buildMapTile(titleText, subText, done, pend, rightIdleText, onClick) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = `map-tile${done ? ' map-tile--done' : ''}`;

    const tEl = document.createElement('span');
    tEl.className = 'map-tile-title';
    tEl.textContent = titleText;

    const sEl = document.createElement('span');
    sEl.className = 'map-tile-sub';
    sEl.textContent = subText;

    const fEl = document.createElement('span');
    fEl.className = 'map-tile-foot';
    const leftSp = document.createElement('span');
    leftSp.textContent = done ? '⭐ 已通关' : '🧱 待探索';
    const rightSp = document.createElement('span');
    rightSp.textContent = pend > 0 ? `🔧 ${pend} 错题` : rightIdleText;
    fEl.append(leftSp, rightSp);

    tile.append(tEl, sEl, fEl);
    tile.addEventListener('click', onClick);
    return tile;
  }

  function renderMap() {
    const chUnits = getAllChineseUnits().filter((u) => activeTerm === 'all' || u.term === activeTerm);
    const maUnits = window.G2_MATH_UNITS.filter((u) => activeTerm === 'all' || u.term === activeTerm);
    const officialShown = [...window.G2_CHINESE_UNITS, ...window.G2_MATH_UNITS].filter((u) => activeTerm === 'all' || u.term === activeTerm);
    const doneCnt = officialShown.filter((u) => state.mastered[u.id]).length;
    const pct = officialShown.length ? Math.round((doneCnt / officialShown.length) * 100) : 0;

    document.getElementById('map-progress-label').textContent = `${doneCnt} / ${officialShown.length} 正式单元已点亮 (${pct}%)`;
    const bar = document.getElementById('map-progress-bar');
    bar.setAttribute('aria-valuemax', String(officialShown.length));
    bar.setAttribute('aria-valuenow', String(doneCnt));
    document.getElementById('map-progress-fill').style.width = `${pct}%`;

    // Weak units summary with exact term + subject jump
    const weakWrap = document.getElementById('map-weak-summary');
    weakWrap.innerHTML = '';
    const groups = new Map();
    state.mistakes.filter((m) => {
      const mTerm = m.term || (m.unit && m.unit.includes('二下') ? 'down' : 'up');
      return (m.repairCount || 0) < 2 && (activeTerm === 'all' || mTerm === activeTerm);
    }).forEach((m) => {
      const mTerm = m.term || (m.unit && m.unit.includes('二下') ? 'down' : 'up');
      const key = `${mTerm}|${m.subject}|${m.unit}`;
      if (!groups.has(key)) groups.set(key, { term: mTerm, subject: m.subject, unit: m.unit, count: 0 });
      groups.get(key).count += 1;
    });

    const topWeak = Array.from(groups.values()).sort((a, b) => b.count - a.count).slice(0, 4);
    if (topWeak.length) {
      const lbl = document.createElement('span');
      lbl.style.fontWeight = '700';
      lbl.style.fontSize = '0.9rem';
      lbl.textContent = '待优先巩固单元：';
      weakWrap.appendChild(lbl);
      topWeak.forEach((g) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn--sm btn--orange';
        b.textContent = `🔧 ${g.unit} (${g.count}题)`;
        b.addEventListener('click', () => {
          document.getElementById('filter-term').value = g.term;
          document.getElementById('filter-subject').value = g.subject;
          document.getElementById('filter-status').value = 'pending';
          document.getElementById('filter-reason').value = 'all';
          document.getElementById('filter-query').value = g.unit;
          activateTab('mistakes');
        });
        weakWrap.appendChild(b);
      });
    } else {
      const ok = document.createElement('span');
      ok.className = 'tag tag--green';
      ok.textContent = '🎉 当前学期所有错题都已修成金砖啦！';
      weakWrap.appendChild(ok);
    }

    document.getElementById('map-chinese-count').textContent = `${chUnits.length} 单元`;
    const chGrid = document.getElementById('map-chinese-grid');
    chGrid.innerHTML = '';
    chUnits.forEach((u) => {
      const pend = state.mistakes.filter((m) => mistakeMatchesUnit(m, 'chinese', u)).length;
      chGrid.appendChild(buildMapTile(
        `${u.icon || '📖'} ${u.unitNo} · ${u.theme}`,
        (u.lessons || []).slice(0, 3).join(' / '),
        !!state.mastered[u.id],
        pend,
        '互动实验台 ➡',
        () => {
          activeChineseId = u.id;
          activeChineseLessonKey = null;
          activeChineseSublab = (u.sublabs && u.sublabs[0] && u.sublabs[0].id) || 'custom';
          activeChineseQuizIdx = 0;
          activateTab('science');
        }
      ));
    });

    document.getElementById('map-math-count').textContent = `${maUnits.length} 单元`;
    const maGrid = document.getElementById('map-math-grid');
    maGrid.innerHTML = '';
    maUnits.forEach((u) => {
      const pend = state.mistakes.filter((m) => mistakeMatchesUnit(m, 'math', u)).length;
      maGrid.appendChild(buildMapTile(
        `${u.icon} ${u.unitNo} · ${u.name}`,
        u.keywords,
        !!state.mastered[u.id],
        pend,
        '进入实验室 ➡',
        () => {
          activeMathId = u.id;
          activateTab('math');
        }
      ));
    });
  }

  document.getElementById('map-quick-drill-btn').addEventListener('click', () => {
    activateTab('mistakes');
    const pending = state.mistakes.filter((m) => {
      const mTerm = m.term || (m.unit && m.unit.includes('二下') ? 'down' : 'up');
      return (m.repairCount || 0) < 2 && (activeTerm === 'all' || mTerm === activeTerm);
    });
    startDrill(pending);
  });

  /* ==================== TAB 1: CHINESE READING & LABS ==================== */
  function getActiveChineseUnit() {
    const all = getAllChineseUnits();
    return all.find((u) => u.id === activeChineseId) || all[0];
  }

  function updateMasterButtons() {
    const cBtn = document.getElementById('sci-mark-done-btn');
    if (cBtn) cBtn.textContent = state.mastered[activeChineseId] ? '⭐ 本单元已通关' : '打卡已掌握';
    const mBtn = document.getElementById('math-mark-done-btn');
    if (mBtn) mBtn.textContent = state.mastered[activeMathId] ? '⭐ 本单元已通关' : '打卡已掌握';
  }

  function scrollActiveUnitIntoView(listEl) {
    if (!listEl || window.innerWidth > 980) return;
    const active = listEl.querySelector('[aria-current="true"]');
    if (active) active.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }

  function renderChineseSidebar() {
    const host = document.getElementById('sci-unit-list');
    host.innerHTML = '';
    const list = getFilteredChineseUnits();
    if (!list.length) {
      const p = document.createElement('p');
      p.style.fontSize = '0.9rem';
      p.textContent = '没有找到匹配的语文单元。';
      host.appendChild(p);
      return;
    }
    list.forEach((u) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'unit-item-btn';
      if (u.id === activeChineseId) b.setAttribute('aria-current', 'true');
      const top = document.createElement('span');
      top.className = 'unit-item-top';
      const titleSp = document.createElement('span');
      titleSp.textContent = `${u.icon || '📖'} ${u.unitNo}`;
      const stSp = document.createElement('span');
      stSp.textContent = state.mastered[u.id] ? '⭐' : '';
      top.append(titleSp, stSp);

      const sub = document.createElement('span');
      sub.className = 'unit-item-sub';
      sub.textContent = `${u.theme} · ${(u.lessons || []).slice(0, 2).join('、')}`;

      b.append(top, sub);
      b.addEventListener('click', () => {
        stopSpeech();
        activeChineseId = u.id;
        activeChineseLessonKey = null;
        activeChineseSublab = (u.sublabs && u.sublabs[0] && u.sublabs[0].id) || 'custom';
        activeChineseQuizIdx = 0;
        renderChineseAll();
      });
      host.appendChild(b);
    });
    scrollActiveUnitIntoView(host);
  }

  function renderChineseAll() {
    renderChineseSidebar();
    const u = getActiveChineseUnit();
    if (!u) return;

    if (activeChineseLessonKey && !(u.lessons || []).includes(activeChineseLessonKey)) {
      activeChineseLessonKey = null;
    }
    const view = getActiveChineseView(u);

    const titleEl = document.getElementById('sci-title');
    titleEl.innerHTML = '';
    const s = document.createElement('span');
    s.textContent = view.title;
    const tag = document.createElement('span');
    tag.className = `tag ${view.isGarden ? 'tag--purple' : 'tag--blue'}`;
    tag.textContent = view.badge;
    titleEl.append(s, tag);

    const delBtn = document.getElementById('sci-del-custom-btn');
    delBtn.hidden = !u.isCustom;

    // Reset audio progress indicator when switching unit or lesson
    if (lessonAudio.dataset.audioKey !== view.audioKey) {
      lessonAudio.pause();
      lessonAudio.currentTime = 0;
      const manifest = window.G2_AUDIO_MANIFEST || {};
      const dur = document.getElementById('sci-audio-dur');
      if (dur) dur.textContent = manifest[view.audioKey] ? formatSec(manifest[view.audioKey].duration) : '0:00';
      const cur = document.getElementById('sci-audio-cur');
      if (cur) cur.textContent = '0:00';
      const seek = document.getElementById('sci-audio-seek');
      if (seek) seek.value = '0';
    }
    updateReadingVoiceBadge();
    updateReadButtonsUI(!lessonAudio.paused && lessonAudio.dataset.audioKey === view.audioKey, hasLocalAudioFor(view.audioKey));

    const lessonsHint = document.getElementById('sci-lessons-hint');
    const pills = document.getElementById('sci-unit-lessons');
    pills.innerHTML = '';
    const unitDetails = (window.G2_CHINESE_LESSON_DETAILS && window.G2_CHINESE_LESSON_DETAILS[u.id]) || {};
    const hasInteractiveLessons = !u.isCustom && Array.isArray(u.lessons) && u.lessons.length > 0;
    if (lessonsHint) lessonsHint.hidden = !hasInteractiveLessons;
    pills.hidden = !hasInteractiveLessons;

    if (hasInteractiveLessons) {
      // First pill: Unit Overview (with local OmniVoice natural MP3)
      const overLi = document.createElement('li');
      const overBtn = document.createElement('button');
      overBtn.type = 'button';
      overBtn.className = 'lesson-pill-btn lesson-pill-btn--overview';
      overBtn.textContent = '📚 全单元精读';
      overBtn.setAttribute('aria-pressed', String(activeChineseLessonKey === null));
      overBtn.addEventListener('click', () => {
        if (activeChineseLessonKey === null) return;
        stopSpeech();
        activeChineseLessonKey = null;
        renderChineseAll();
        notify(`已切回「${u.unitNo}」全单元精读（支持本机真人感配音）`);
      });
      overLi.appendChild(overBtn);
      pills.appendChild(overLi);

      // Individual lessons + 语文园地
      u.lessons.forEach((name) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        const isGarden = name.includes('语文园地');
        btn.className = `lesson-pill-btn${isGarden ? ' lesson-pill-btn--garden' : ''}`;
        btn.textContent = name;
        btn.setAttribute('aria-pressed', String(activeChineseLessonKey === name));
        btn.addEventListener('click', () => {
          stopSpeech();
          activeChineseLessonKey = name;
          const detail = unitDetails[name];
          if (detail) {
            if (detail.sublab && (u.sublabs || []).some((sl) => sl.id === detail.sublab)) {
              activeChineseSublab = detail.sublab;
            }
            if (Number.isInteger(detail.quizIdx) && (u.quizzes || []).length > detail.quizIdx) {
              activeChineseQuizIdx = detail.quizIdx;
            }
          }
          renderChineseAll();
          notify(`已切换到：${name}`);
        });
        li.appendChild(btn);
        pills.appendChild(li);
      });
    }

    const pBox = document.getElementById('sci-passage');
    pBox.classList.toggle('hide-pinyin', !showPinyin);
    pBox.innerHTML = '';
    view.paragraphs.forEach((p) => {
      const pe = document.createElement('p');
      if (p.ruby && !u.isCustom) pe.innerHTML = p.ruby;
      else pe.textContent = p.plain;
      pBox.appendChild(pe);
    });

    const kwList = document.getElementById('sci-keywords');
    const kwExp = document.getElementById('sci-kw-explain');
    kwList.innerHTML = '';
    kwExp.hidden = true;
    (view.keywords || []).forEach((item, idx) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'kw-btn';
      b.textContent = item.word;
      b.setAttribute('aria-pressed', String(idx === 0));
      b.addEventListener('click', () => {
        kwList.querySelectorAll('.kw-btn').forEach((o) => o.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', 'true');
        kwExp.hidden = false;
        kwExp.textContent = `💡 ${item.word}：${item.tip}`;
      });
      li.appendChild(b);
      kwList.appendChild(li);
      if (idx === 0) {
        kwExp.hidden = false;
        kwExp.textContent = `💡 ${item.word}：${item.tip}`;
      }
    });

    document.getElementById('sci-source-note').textContent = view.sourceNote || '自定义本地读物。';
    updateMasterButtons();

    const subWrap = document.getElementById('sci-sublab-chips');
    subWrap.innerHTML = '';
    const sublabs = u.sublabs || [{ id: 'custom', label: '📖 自定义导读' }];
    if (!sublabs.some((sl) => sl.id === activeChineseSublab)) activeChineseSublab = sublabs[0].id;

    if (sublabs.length > 1) {
      subWrap.hidden = false;
      sublabs.forEach((sl) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip-btn';
        b.textContent = sl.label;
        b.setAttribute('aria-pressed', String(sl.id === activeChineseSublab));
        b.addEventListener('click', () => {
          activeChineseSublab = sl.id;
          renderChineseAll();
        });
        subWrap.appendChild(b);
      });
    } else {
      subWrap.hidden = true;
    }

    const curSub = sublabs.find((sl) => sl.id === activeChineseSublab) || sublabs[0];
    document.getElementById('sci-lab-title').textContent = `🧱 乐高互动实验台：${curSub.label}`;
    window.G2_CHINESE_LABS.render(activeChineseSublab, document.getElementById('sci-lab-stage'));

    const quizzes = u.quizzes || [];
    const quizHost = document.getElementById('sci-quiz-host');
    if (!quizzes.length) {
      document.getElementById('sci-quiz-progress').textContent = '暂无小测';
      quizHost.textContent = '这篇自定义读物暂无配题，可以在错题修理厂里手动录入问题！';
      return;
    }
    const q = quizzes[activeChineseQuizIdx % quizzes.length];
    document.getElementById('sci-quiz-progress').textContent = `第 ${(activeChineseQuizIdx % quizzes.length) + 1} / ${quizzes.length} 题`;
    renderQuizWidget(
      quizHost,
      q,
      { term: u.term, subject: 'chinese', unit: u.unitNo, unitId: u.id },
      () => {
        activeChineseQuizIdx = (activeChineseQuizIdx + 1) % quizzes.length;
        renderChineseAll();
      }
    );
  }

  document.getElementById('sci-unit-search').addEventListener('input', renderChineseSidebar);
  document.getElementById('sci-pinyin-btn').addEventListener('click', (e) => {
    showPinyin = !showPinyin;
    e.currentTarget.setAttribute('aria-pressed', String(showPinyin));
    e.currentTarget.textContent = showPinyin ? '拼音：开' : '拼音：关';
    document.getElementById('sci-passage').classList.toggle('hide-pinyin', !showPinyin);
  });
  document.getElementById('sci-read-btn').addEventListener('click', toggleLessonReading);
  document.getElementById('sci-stop-btn').addEventListener('click', stopSpeech);
  document.getElementById('sci-mark-done-btn').addEventListener('click', () => markMastered(activeChineseId));
  document.getElementById('sci-del-custom-btn').addEventListener('click', () => {
    const u = getActiveChineseUnit();
    if (!u || !u.isCustom) return;
    stopSpeech();
    state.customLessons = state.customLessons.filter((x) => x.id !== u.id);
    delete state.mastered[u.id];
    activeChineseId = 'cu1';
    activeChineseLessonKey = null;
    activeChineseSublab = 'water';
    saveState();
    renderChineseAll();
    renderMap();
    notify(`已删除自定义读物《${u.title}》。`);
  });

  /* ==================== TAB 2: MATH LABS (17 UNITS) ==================== */
  function getActiveMathUnit() {
    return window.G2_MATH_UNITS.find((u) => u.id === activeMathId) || window.G2_MATH_UNITS[0];
  }

  function renderMathSidebar() {
    const host = document.getElementById('math-unit-list');
    host.innerHTML = '';
    const list = getFilteredMathUnits();
    if (!list.length) {
      const p = document.createElement('p');
      p.style.fontSize = '0.9rem';
      p.textContent = '没有找到匹配的数学单元。';
      host.appendChild(p);
      return;
    }
    list.forEach((u) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'unit-item-btn';
      if (u.id === activeMathId) b.setAttribute('aria-current', 'true');
      const top = document.createElement('span');
      top.className = 'unit-item-top';
      const tSp = document.createElement('span');
      tSp.textContent = `${u.icon} ${u.unitNo}`;
      const sSp = document.createElement('span');
      sSp.textContent = state.mastered[u.id] ? '⭐' : '';
      top.append(tSp, sSp);

      const sub = document.createElement('span');
      sub.className = 'unit-item-sub';
      sub.textContent = u.name;

      b.append(top, sub);
      b.addEventListener('click', () => {
        activeMathId = u.id;
        renderMathAll();
      });
      host.appendChild(b);
    });
    scrollActiveUnitIntoView(host);
  }

  function renderMathQuiz() {
    const u = getActiveMathUnit();
    activeMathQuiz = window.G2_MATH_QUIZ_GEN.generate(u.id);
    document.getElementById('math-quiz-unit').textContent = `${u.unitNo} · ${u.name}`;
    document.getElementById('math-trap-note').textContent = u.trap;
    renderQuizWidget(
      document.getElementById('math-quiz-host'),
      activeMathQuiz,
      { term: u.term, subject: 'math', unit: `${u.unitNo.split('·')[0].trim()} · ${u.name}`, unitId: u.id },
      renderMathQuiz
    );
  }

  function renderMathAll() {
    renderMathSidebar();
    const u = getActiveMathUnit();
    window.G2_MATH_LABS.render(u.id, document.getElementById('math-interactive-card'), (n, why) => addBricks(n, why));
    renderMathQuiz();
    updateMasterButtons();
  }

  document.getElementById('math-unit-search').addEventListener('input', renderMathSidebar);
  document.getElementById('math-new-quiz-btn').addEventListener('click', renderMathQuiz);
  document.getElementById('math-read-quiz-btn').addEventListener('click', () => {
    if (activeMathQuiz) speakText(activeMathQuiz.stem);
  });
  document.getElementById('math-mark-done-btn').addEventListener('click', () => markMastered(activeMathId));

  /* ==================== SHARED QUIZ WIDGET (supports choice OR open-answer!) ==================== */
  function addMistakeIfNew(entry) {
    const existing = state.mistakes.find((m) => m.stem === entry.stem);
    if (existing) {
      existing.repairCount = 0;
      existing.wrongAns = entry.wrongAns;
      saveState();
      notify('这道题已在错题修理厂里，已重新标为「待修理」！');
      return;
    }
    state.mistakes.unshift({
      id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      unitId: entry.unitId || '',
      term: entry.term || 'up',
      subject: entry.subject,
      unit: entry.unit,
      stem: entry.stem,
      wrongAns: entry.wrongAns,
      answer: entry.answer,
      options: entry.options || [],
      reason: entry.reason || '概念没懂',
      explain: entry.explain,
      repairCount: 0,
      createdAt: new Date().toISOString().slice(0, 10)
    });
    saveState();
    notify('🔧 已收入乐高错题修理厂！');
  }

  function renderQuizWidget(host, quiz, meta, onNext) {
    host.innerHTML = '';
    const qP = document.createElement('p');
    qP.className = 'quiz-q';
    qP.textContent = quiz.stem;
    host.appendChild(qP);

    const fb = document.createElement('div');
    fb.hidden = true;
    let answered = false;

    function showFeedback(ok, pickedText) {
      fb.hidden = false;
      fb.className = `feedback-box ${ok ? 'feedback-box--ok' : 'feedback-box--err'}`;
      fb.innerHTML = '';
      const p = document.createElement('p');
      p.style.margin = '0 0 0.55rem';
      p.textContent = ok
        ? `🎉 答对啦！${quiz.explain}`
        : `💡 差一点！正确答案是「${quiz.answer}」。${quiz.explain}`;
      fb.appendChild(p);

      const row = document.createElement('div');
      row.className = 'btn-group';
      if (ok) {
        addBricks(1, '闯关答对！');
        if (meta.unitId && !state.mastered[meta.unitId]) markMastered(meta.unitId, true);
      } else {
        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'btn btn--sm btn--orange';
        saveBtn.textContent = '🔧 一键收入错题修理厂';
        saveBtn.addEventListener('click', () => {
          addMistakeIfNew({
            unitId: meta.unitId,
            term: meta.term,
            subject: meta.subject,
            unit: meta.unit,
            stem: quiz.stem,
            wrongAns: pickedText,
            answer: quiz.answer,
            options: quiz.options || [],
            reason: quiz.reason,
            explain: quiz.explain
          });
          saveBtn.textContent = '已收入修理厂 ✓';
          saveBtn.disabled = true;
        });
        row.appendChild(saveBtn);
      }
      if (onNext) {
        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'btn btn--sm btn--blue';
        nextBtn.textContent = '下一题 ➡';
        nextBtn.addEventListener('click', onNext);
        row.appendChild(nextBtn);
      }
      fb.appendChild(row);
    }

    if (Array.isArray(quiz.options) && quiz.options.length >= 2) {
      const optGrid = document.createElement('div');
      optGrid.className = 'option-grid';
      quiz.options.forEach((optText) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'opt-btn';
        btn.textContent = optText;
        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const ok = optText === quiz.answer;
          btn.classList.add(ok ? 'is-correct' : 'is-wrong');
          if (!ok) {
            optGrid.querySelectorAll('.opt-btn').forEach((o) => {
              if (o.textContent === quiz.answer) o.classList.add('is-correct');
            });
          }
          showFeedback(ok, optText);
        });
        optGrid.appendChild(btn);
      });
      host.append(optGrid, fb);
    } else {
      const form = document.createElement('form');
      form.className = 'btn-group';
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.placeholder = '输入你的答案';
      inp.style.minHeight = '48px';
      inp.style.padding = '0.45rem 0.7rem';
      inp.style.borderRadius = '10px';
      inp.style.border = '2px solid #5c6677';
      inp.style.flex = '1 1 200px';
      const sub = document.createElement('button');
      sub.type = 'submit';
      sub.className = 'btn btn--green';
      sub.textContent = '检查答案';
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (answered) return;
        const val = inp.value.trim();
        if (!val) { notify('请先写下答案再点检查哦！'); inp.focus(); return; }
        answered = true;
        showFeedback(val.replace(/\s+/g, '') === quiz.answer.replace(/\s+/g, ''), val);
      });
      form.append(inp, sub);
      host.append(form, fb);
    }
  }

  /* ==================== TAB 3: MISTAKES REPAIR WORKSHOP ==================== */
  function shuffle(arr) {
    const c = [...arr];
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    return c;
  }

  function getFilteredMistakes() {
    const term = document.getElementById('filter-term').value;
    const sub = document.getElementById('filter-subject').value;
    const st = document.getElementById('filter-status').value;
    const rsn = document.getElementById('filter-reason').value;
    const q = document.getElementById('filter-query').value.trim().toLowerCase();

    return state.mistakes.filter((m) => {
      const mTerm = m.term || (m.unit && m.unit.includes('二下') ? 'down' : 'up');
      if (term !== 'all' && mTerm !== term) return false;
      if (sub !== 'all' && m.subject !== sub) return false;
      const fixed = (m.repairCount || 0) >= 2;
      if (st === 'pending' && fixed) return false;
      if (st === 'fixed' && !fixed) return false;
      if (rsn !== 'all' && m.reason !== rsn) return false;
      if (q && !(m.stem.toLowerCase().includes(q) || m.unit.toLowerCase().includes(q) || m.explain.toLowerCase().includes(q))) {
        return false;
      }
      return true;
    });
  }

  function renderMistakes() {
    const list = document.getElementById('mistake-list');
    const items = getFilteredMistakes();
    list.innerHTML = '';

    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'brick-card';
      empty.style.gridColumn = '1 / -1';
      empty.textContent = '当前筛选下没有错题啦！可以切换筛选条件或点右上角「＋ 录入新错题」。';
      list.appendChild(empty);
      return;
    }

    items.forEach((m) => {
      const fixed = (m.repairCount || 0) >= 2;
      const card = document.createElement('article');
      card.className = `mistake-card${fixed ? ' mistake-card--fixed' : ''}`;

      const meta = document.createElement('div');
      meta.className = 'mistake-meta';
      const subTag = document.createElement('span');
      subTag.className = `tag ${m.subject === 'math' ? 'tag--red' : 'tag--blue'}`;
      subTag.textContent = m.subject === 'math' ? '数学' : '语文科普';
      const unitTag = document.createElement('span');
      unitTag.className = 'tag';
      unitTag.textContent = m.unit;
      const reasonTag = document.createElement('span');
      reasonTag.className = 'tag tag--orange';
      reasonTag.textContent = m.reason;
      const meter = document.createElement('span');
      meter.className = 'repair-meter';
      meter.textContent = fixed ? '⭐ 金砖 (2/2)' : `🔧 ${m.repairCount || 0}/2`;
      meta.append(subTag, unitTag, reasonTag, meter);

      const stem = document.createElement('p');
      stem.className = 'mistake-stem';
      stem.textContent = m.stem;

      const wrong = document.createElement('p');
      wrong.className = 'mistake-detail';
      wrong.textContent = m.wrongAns ? `当时错答：${m.wrongAns}` : '来源：家长手动录入';

      const det = document.createElement('details');
      det.className = 'hint-disclosure';
      const sum = document.createElement('summary');
      sum.textContent = '查看答案与乐高大白话解析';
      const ap = document.createElement('p');
      ap.style.margin = '0 0 0.3rem';
      const as = document.createElement('strong');
      as.textContent = `正确答案：${m.answer}`;
      ap.appendChild(as);
      const ep = document.createElement('p');
      ep.style.margin = '0';
      ep.textContent = m.explain;
      det.append(sum, ap, ep);

      const acts = document.createElement('div');
      acts.className = 'btn-group';
      acts.style.marginTop = 'auto';
      const drillBtn = document.createElement('button');
      drillBtn.type = 'button';
      drillBtn.className = 'btn btn--sm btn--green';
      drillBtn.textContent = fixed ? '再复习' : '🔧 修这题';
      drillBtn.addEventListener('click', () => startDrill([m]));

      const readBtn = document.createElement('button');
      readBtn.type = 'button';
      readBtn.className = 'btn btn--sm';
      readBtn.textContent = '朗读';
      readBtn.addEventListener('click', () => speakText(m.stem));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn--sm';
      delBtn.setAttribute('aria-label', `删除错题：${m.stem.slice(0, 12)}`);
      delBtn.textContent = '删除';
      delBtn.addEventListener('click', () => {
        state.mistakes = state.mistakes.filter((x) => x.id !== m.id);
        saveState();
        renderMistakes();
        notify('已删除该条错题。');
      });

      acts.append(drillBtn, readBtn, delBtn);
      card.append(meta, stem, wrong, det, acts);
      list.appendChild(card);
    });
  }

  function startDrill(list) {
    if (!list.length) {
      notify('太棒啦！当前筛选没有待修理的错题了！');
      return;
    }
    drillQueue = list;
    drillPos = 0;
    const zone = document.getElementById('drill-zone');
    zone.hidden = false;
    zone.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    renderCurrentDrill();
  }

  function renderCurrentDrill() {
    const m = drillQueue[drillPos];
    document.getElementById('drill-counter').textContent = `第 ${drillPos + 1} / ${drillQueue.length} 题 · ${m.unit}`;
    const host = document.getElementById('drill-host');
    host.innerHTML = '';

    const qP = document.createElement('p');
    qP.className = 'quiz-q';
    qP.textContent = m.stem;
    host.appendChild(qP);

    const fb = document.createElement('div');
    fb.hidden = true;

    function finishStep(ok, picked) {
      fb.hidden = false;
      fb.className = `feedback-box ${ok ? 'feedback-box--ok' : 'feedback-box--err'}`;
      fb.innerHTML = '';
      const target = state.mistakes.find((x) => x.id === m.id);
      if (ok && target) {
        const prevCount = target.repairCount || 0;
        if (prevCount < 2) {
          target.repairCount = prevCount + 1;
          saveState();
          addBricks(target.repairCount === 2 ? 2 : 1, target.repairCount === 2 ? '错题修成金砖啦！' : '修理进度 +1！');
        } else {
          notify('⭐ 复习巩固成功！这块金砖非常牢固！');
        }
      } else if (!ok && target) {
        target.repairCount = 0;
        if (picked) target.wrongAns = picked;
        saveState();
      }
      const p = document.createElement('p');
      p.style.margin = '0 0 0.55rem';
      p.textContent = ok
        ? `🎉 修得好！${m.explain}（修理进度 ${target ? target.repairCount : 1}/2）`
        : `🔧 还没修好！正确答案是「${m.answer}」。${m.explain}`;
      fb.appendChild(p);

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn btn--sm btn--blue';
      nextBtn.textContent = drillPos + 1 < drillQueue.length ? '修下一块故障砖 ➡' : '完成本轮修理！';
      nextBtn.addEventListener('click', () => {
        if (drillPos + 1 < drillQueue.length) {
          drillPos += 1;
          renderCurrentDrill();
        } else {
          document.getElementById('drill-zone').hidden = true;
          renderMistakes();
          notify('本轮错题修理完成！');
        }
      });
      fb.appendChild(nextBtn);
      renderMistakes();
    }

    if (Array.isArray(m.options) && m.options.length >= 2) {
      let locked = false;
      const grid = document.createElement('div');
      grid.className = 'option-grid';
      shuffle(m.options).forEach((opt) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt-btn';
        b.textContent = opt;
        b.addEventListener('click', () => {
          if (locked) return;
          locked = true;
          const ok = opt === m.answer;
          b.classList.add(ok ? 'is-correct' : 'is-wrong');
          if (!ok) {
            grid.querySelectorAll('.opt-btn').forEach((x) => {
              if (x.textContent === m.answer) x.classList.add('is-correct');
            });
          }
          finishStep(ok, opt);
        });
        grid.appendChild(b);
      });
      host.append(grid, fb);
    } else {
      let locked = false;
      const form = document.createElement('form');
      form.className = 'btn-group';
      const lbl = document.createElement('label');
      lbl.htmlFor = 'open-ans';
      lbl.textContent = '写下你的答案：';
      const inp = document.createElement('input');
      inp.id = 'open-ans';
      inp.type = 'text';
      inp.style.minHeight = '48px';
      inp.style.padding = '0.45rem 0.7rem';
      inp.style.borderRadius = '10px';
      inp.style.border = '2px solid #5c6677';
      inp.style.flex = '1 1 200px';
      const subBtn = document.createElement('button');
      subBtn.type = 'submit';
      subBtn.className = 'btn btn--green';
      subBtn.textContent = '提交检查';
      const oralBtn = document.createElement('button');
      oralBtn.type = 'button';
      oralBtn.className = 'btn';
      oralBtn.textContent = '口头答对，计入修理';
      oralBtn.addEventListener('click', () => { if (!locked) { locked = true; finishStep(true, m.answer); } });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.isComposing) return; });
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (locked) return;
        const v = inp.value.trim();
        if (!v) {
          notify('请先写下答案，或者点「口头答对」哦！');
          inp.focus();
          return;
        }
        locked = true;
        finishStep(v.replace(/\s+/g, '') === m.answer.replace(/\s+/g, ''), v);
      });
      form.append(lbl, inp, subBtn, oralBtn);
      host.append(form, fb);
    }
  }

  document.getElementById('start-drill-btn').addEventListener('click', () => {
    const pending = getFilteredMistakes().filter((m) => (m.repairCount || 0) < 2);
    startDrill(pending);
  });
  document.getElementById('close-drill-btn').addEventListener('click', () => { document.getElementById('drill-zone').hidden = true; });
  ['filter-term', 'filter-subject', 'filter-status', 'filter-reason', 'filter-query'].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener(id === 'filter-query' ? 'input' : 'change', renderMistakes);
  });
  document.getElementById('mistake-filter-form').addEventListener('submit', (e) => { e.preventDefault(); renderMistakes(); });

  /* ==================== DIALOGS & FORMS ==================== */
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const out = (e, d) => {
      const r = d.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((d) => {
      let down = false;
      d.addEventListener('pointerdown', (e) => { down = out(e, d); });
      d.addEventListener('pointerup', (e) => { if (down && out(e, d)) d.close(); });
    });
  }

  document.querySelectorAll('[data-close-dialog]').forEach((b) => {
    b.addEventListener('click', () => {
      const d = document.getElementById(b.dataset.closeDialog);
      if (d && d.open) d.close();
    });
  });

  const dl = document.getElementById('unit-suggestions');
  [...window.G2_MATH_UNITS.map((u) => `${u.unitNo.split('·')[0].trim()} · ${u.name}`), ...window.G2_CHINESE_UNITS.map((u) => `${u.unitNo} · ${u.theme}`)].forEach((txt) => {
    const op = document.createElement('option');
    op.value = txt;
    dl.appendChild(op);
  });

  function setupValidation(form, fields, onValid) {
    function checkOne(id, errId, msg) {
      const input = document.getElementById(id);
      const err = document.getElementById(errId);
      if (!input.value.trim()) {
        input.setAttribute('aria-invalid', 'true');
        err.textContent = msg;
        return false;
      }
      input.removeAttribute('aria-invalid');
      err.textContent = '';
      return true;
    }
    fields.forEach(([id, errId, msg]) => {
      const el = document.getElementById(id);
      el.addEventListener('blur', () => checkOne(id, errId, msg));
      el.addEventListener('input', () => {
        if (el.value.trim()) {
          el.removeAttribute('aria-invalid');
          document.getElementById(errId).textContent = '';
        }
      });
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstBad = null;
      fields.forEach(([id, errId, msg]) => {
        if (!checkOne(id, errId, msg) && !firstBad) firstBad = document.getElementById(id);
      });
      if (firstBad) { firstBad.focus(); return; }
      onValid(new FormData(form));
    });
  }

  // Modal 1: Add Mistake
  const addMistakeDlg = document.getElementById('add-mistake-dialog');
  const addMistakeForm = document.getElementById('add-mistake-form');
  document.getElementById('open-add-mistake-btn').addEventListener('click', () => {
    addMistakeForm.reset();
    addMistakeForm.querySelectorAll('.form-error').forEach((e) => { e.textContent = ''; });
    addMistakeForm.querySelectorAll('[aria-invalid]').forEach((e) => e.removeAttribute('aria-invalid'));
    if (activeTerm !== 'all') document.getElementById('m-term').value = activeTerm;
    addMistakeDlg.showModal();
    document.getElementById('m-unit').focus();
  });

  setupValidation(addMistakeForm, [
    ['m-unit', 'err-unit', '请填写所属单元'],
    ['m-stem', 'err-stem', '请填写原题内容'],
    ['m-answer', 'err-answer', '请填写正确答案'],
    ['m-explain', 'err-explain', '请用大白话写一句解析']
  ], (fd) => {
    const ans = String(fd.get('answer')).trim();
    const rawDist = String(fd.get('distractors') || '').trim();
    let options = [];
    if (rawDist) options = Array.from(new Set([ans, ...rawDist.split(/[,，、]/).map((s) => s.trim()).filter(Boolean)]));
    state.mistakes.unshift({
      id: 'm_' + Date.now(),
      term: String(fd.get('term')),
      subject: String(fd.get('subject')),
      unit: String(fd.get('unit')).trim(),
      stem: String(fd.get('stem')).trim(),
      wrongAns: String(fd.get('wrongAns') || '').trim(),
      answer: ans,
      options,
      reason: String(fd.get('reason')),
      explain: String(fd.get('explain')).trim(),
      repairCount: 0,
      createdAt: new Date().toISOString().slice(0, 10)
    });
    saveState();
    renderMistakes();
    addMistakeDlg.close();
    notify('🔧 新错题已存入乐高错题修理厂！');
  });

  // Modal 2: Add Custom Lesson (clean options or open-ended check)
  const addLessonDlg = document.getElementById('add-lesson-dialog');
  const addLessonForm = document.getElementById('add-lesson-form');
  document.getElementById('open-add-lesson-btn').addEventListener('click', () => {
    addLessonForm.reset();
    addLessonForm.querySelectorAll('.form-error').forEach((e) => { e.textContent = ''; });
    addLessonForm.querySelectorAll('[aria-invalid]').forEach((e) => e.removeAttribute('aria-invalid'));
    if (activeTerm !== 'all') document.getElementById('cl-term').value = activeTerm;
    addLessonDlg.showModal();
    document.getElementById('cl-title').focus();
  });

  setupValidation(addLessonForm, [
    ['cl-title', 'err-cl-title', '请填写课文或绘本标题'],
    ['cl-text', 'err-cl-text', '请填写精读段落内容'],
    ['cl-tip', 'err-cl-tip', '请填写一句核心科普或阅读要点']
  ], (fd) => {
    const id = 'custom_' + Date.now();
    const term = String(fd.get('term'));
    const title = String(fd.get('title')).trim();
    const lines = String(fd.get('text')).split(/\n+/).map((s) => s.trim()).filter(Boolean);
    const tip = String(fd.get('tip')).trim();
    const qStem = String(fd.get('quizStem') || '').trim();
    const qAns = String(fd.get('quizAns') || '').trim();
    const qDist = String(fd.get('quizDist') || '').trim();

    let quizOpts = [];
    if (qAns && qDist) {
      quizOpts = shuffle(Array.from(new Set([qAns, ...qDist.split(/[,，、]/).map((s) => s.trim()).filter(Boolean)])));
    }

    const newLesson = {
      id,
      isCustom: true,
      term,
      unitNo: `${term === 'up' ? '二上' : '二下'} · 自定义`,
      theme: title,
      icon: '📖',
      title,
      featuredTitle: `自定义精读：${title}`,
      lessons: [title],
      sublabs: [{ id: 'custom', label: '📖 自定义读物' }],
      paragraphs: lines.map((line) => ({ plain: line, ruby: line })),
      keywords: [{ word: '核心阅读要点', tip }],
      sourceNote: '由家长/孩子本地自定义添加的读物。',
      quizzes: qStem && qAns ? [{ stem: qStem, options: quizOpts, answer: qAns, reason: '概念没懂', explain: tip }] : []
    };
    state.customLessons.push(newLesson);
    activeChineseId = id;
    activeChineseLessonKey = null;
    activeChineseSublab = 'custom';
    activeChineseQuizIdx = 0;
    saveState();
    renderChineseAll();
    renderMap();
    addLessonDlg.close();
    notify(`📖 已把《${title}》加入本地语文科普馆！`);
  });

  // Modal 3: Trophies
  const trophyDlg = document.getElementById('collection-dialog');
  document.getElementById('open-trophies-btn').addEventListener('click', () => {
    const g = document.getElementById('trophy-grid');
    g.innerHTML = '';
    TROPHIES.forEach((t) => {
      const ok = state.bricks >= t.need;
      const c = document.createElement('div');
      c.className = `trophy-card${ok ? ' trophy-card--unlocked' : ''}`;
      const ic = document.createElement('div');
      ic.style.fontSize = '2.3rem';
      ic.setAttribute('aria-hidden', 'true');
      ic.textContent = ok ? t.icon : '🔒';
      const h2 = document.createElement('h2');
      h2.textContent = ok ? t.name : '未解锁模型';
      const p = document.createElement('p');
      p.textContent = ok ? '已拼装完成！' : t.desc;
      c.append(ic, h2, p);
      g.appendChild(c);
    });
    trophyDlg.showModal();
  });

  // Modal 4: Confirm Reset
  const confirmDlg = document.getElementById('confirm-dialog');
  document.getElementById('reset-demo-btn').addEventListener('click', () => {
    confirmDlg.returnValue = '';
    confirmDlg.showModal();
  });
  confirmDlg.addEventListener('close', () => {
    const choice = confirmDlg.returnValue;
    confirmDlg.returnValue = '';
    if (choice === 'confirm') {
      stopSpeech();
      state = createDefaultState();
      activeChineseId = 'cu1';
      activeChineseLessonKey = null;
      activeChineseSublab = 'water';
      activeMathId = 'mu1';
      saveState();
      setReadingSpeed(1.0);
      renderMap();
      renderChineseAll();
      renderMathAll();
      renderMistakes();
      notify('已恢复全课本默认初始数据。');
    }
  });

  // Header quick-jump pills: Pending Mistakes & Mastered Progress Map
  document.getElementById('open-pending-mistakes-btn').addEventListener('click', () => {
    document.getElementById('filter-term').value = activeTerm;
    document.getElementById('filter-subject').value = 'all';
    document.getElementById('filter-status').value = 'pending';
    document.getElementById('filter-reason').value = 'all';
    document.getElementById('filter-query').value = '';
    activateTab('mistakes');
    notify('🔧 已切到错题修理厂，显示当前待修理的错题！');
  });

  document.getElementById('open-progress-map-btn').addEventListener('click', () => {
    activateTab('map');
    const prog = document.getElementById('map-progress-bar');
    if (prog) prog.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // Modal 5: Voice Settings
  const voiceDlg = document.getElementById('voice-dialog');
  function openVoiceSettingsDialog() {
    refreshBrowserVoices();
    document.getElementById('vs-mode').value = state.voicePrefs.mode || 'local-first';
    document.getElementById('vs-speed').value = String(state.voicePrefs.speed || 1.0);
    document.getElementById('vs-speed-val').textContent = `${(state.voicePrefs.speed || 1.0).toFixed(2)}x`;
    voiceDlg.showModal();
  }
  document.getElementById('open-voice-settings-btn').addEventListener('click', openVoiceSettingsDialog);
  document.getElementById('sci-voice-badge').addEventListener('click', openVoiceSettingsDialog);

  document.getElementById('vs-mode').addEventListener('change', (e) => {
    stopSpeech();
    state.voicePrefs.mode = e.target.value;
    saveState();
    updateReadingVoiceBadge();
    updateReadButtonsUI(false, hasLocalAudioForActive());
  });

  document.getElementById('vs-browser-voice').addEventListener('change', (e) => {
    state.voicePrefs.voiceURI = e.target.value;
    saveState();
    updateReadingVoiceBadge();
  });

  document.getElementById('vs-speed').addEventListener('input', (e) => {
    setReadingSpeed(Number(e.target.value));
  });

  document.getElementById('vs-test-btn').addEventListener('click', () => {
    speakText('小朋友你好！这是当前的语音试听效果，一起用乐高学语文和数学吧！');
  });

  // Export / Import JSON
  document.getElementById('export-json-btn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `人教版二年级全课本乐高数据_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('已导出全课本数据备份 JSON！');
  });

  document.getElementById('import-json-input').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(String(reader.result));
        if (!d || !Array.isArray(d.mistakes)) throw new Error('bad');
        state = {
          bricks: Number(d.bricks) || 0,
          mastered: d.mastered && typeof d.mastered === 'object' ? d.mastered : {},
          rewardedUnits: d.rewardedUnits && typeof d.rewardedUnits === 'object' ? d.rewardedUnits : { ...(d.mastered || {}) },
          voicePrefs: d.voicePrefs || { mode: 'local-first', voiceURI: 'auto', speed: 1.0 },
          customLessons: Array.isArray(d.customLessons) ? d.customLessons : [],
          mistakes: d.mistakes
        };
        saveState();
        setReadingSpeed(state.voicePrefs.speed);
        renderMap();
        renderChineseAll();
        renderMathAll();
        renderMistakes();
        notify(`导入成功！共恢复 ${state.mistakes.length} 道错题。`);
      } catch (err) {
        notify('导入失败：请选择本网页导出的 JSON 文件。');
      }
      e.target.value = '';
    };
    reader.readAsText(f, 'utf-8');
  });

  // Print worksheet
  document.getElementById('print-mistakes-btn').addEventListener('click', () => {
    const filtered = getFilteredMistakes();
    const pending = filtered.filter((m) => (m.repairCount || 0) < 2);
    const list = pending.length ? pending : filtered;
    const sheet = document.getElementById('print-sheet');
    sheet.innerHTML = '';

    const h1 = document.createElement('h1');
    h1.textContent = `人教版二年级 · 乐高错题纸质小卷（${new Date().toISOString().slice(0, 10)}）`;
    const sub = document.createElement('p');
    sub.textContent = `姓名：____________　用时：______ 分钟　共 ${list.length} 题（连对 2 次修成金砖！）`;
    sheet.append(h1, sub);

    list.forEach((m, idx) => {
      const box = document.createElement('div');
      box.className = 'print-item';
      const q = document.createElement('p');
      q.style.fontWeight = '700';
      q.style.margin = '0 0 0.35rem';
      q.textContent = `${idx + 1}. [${m.unit}] ${m.stem}`;
      box.appendChild(q);
      if (m.options && m.options.length) {
        const op = document.createElement('p');
        op.style.margin = '0 0 0.45rem';
        op.textContent = m.options.map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`).join('　　');
        box.appendChild(op);
      }
      const line = document.createElement('p');
      line.style.margin = '0';
      line.textContent = '重做答案：______________________　家长检查：[  ] 对　[  ] 再练';
      box.appendChild(line);
      sheet.appendChild(box);
    });
    window.print();
  });

  /* ==================== BOOT ==================== */
  setReadingSpeed(state.voicePrefs.speed || 1.0);
  renderStats();
  renderMap();
  renderChineseAll();
  renderMathAll();
  renderMistakes();
})();
