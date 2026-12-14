(() => {
  'use strict';

  const STORAGE_KEY = 'k2_preschool_sci_v1';

  function createDefaultState() {
    return {
      stars: 0,
      stickers: {}, // { k1: true, ... }
      playGoalDone: {}, // prevent repeat star farming from same lab
      quizDone: {}, // { 'k1_0': true }
      sfxEnabled: true
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          return {
            stars: Number(p.stars) || 0,
            stickers: p.stickers && typeof p.stickers === 'object' ? p.stickers : {},
            playGoalDone: p.playGoalDone && typeof p.playGoalDone === 'object' ? p.playGoalDone : {},
            quizDone: p.quizDone && typeof p.quizDone === 'object' ? p.quizDone : {},
            sfxEnabled: p.sfxEnabled !== false
          };
        }
      }
    } catch (err) {
      // ignore storage errors
    }
    return createDefaultState();
  }

  let state = loadState();
  let activeTheme = 'all';
  let activeLessonId = 'k1';
  let activeQuizIdx = 0;

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (err) {}
    renderHeaderStats();
  }

  /* ==================== CUTE WEB AUDIO SFX SYNTH (ZERO EXTERNAL FILES) ==================== */
  let audioCtx = null;
  function getCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playTone(freq, duration = 0.16, type = 'sine', vol = 0.14) {
    if (!state.sfxEnabled) return;
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (err) {}
  }

  function sfx(kind) {
    if (!state.sfxEnabled) return;
    if (kind === 'pop') {
      playTone(540, 0.09, 'sine', 0.12);
    } else if (kind === 'splash') {
      playTone(320, 0.08, 'triangle', 0.12);
      setTimeout(() => playTone(480, 0.11, 'sine', 0.1), 55);
    } else if (kind === 'note') {
      playTone(587.33, 0.12, 'sine', 0.13);
      setTimeout(() => playTone(783.99, 0.16, 'sine', 0.13), 90);
    } else if (kind === 'win') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        setTimeout(() => playTone(f, 0.2, 'sine', 0.14), i * 85);
      });
    } else if (kind === 'oops') {
      playTone(310, 0.14, 'triangle', 0.11);
      setTimeout(() => playTone(260, 0.18, 'triangle', 0.1), 110);
    }
  }

  /* ==================== TOAST ==================== */
  let toastTimer = null;
  function notify(msg) {
    const live = document.getElementById('live-status');
    const toast = document.getElementById('toast');
    if (live) { live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 30); }
    if (toast) {
      toast.textContent = msg;
      toast.classList.add('is-shown');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('is-shown'), 2800);
    }
  }

  /* ==================== STORY AUDIO PLAYER (LOCAL OMNIVOICE MP3 + NATURAL FALLBACK) ==================== */
  const storyAudio = new Audio();
  storyAudio.preload = 'metadata';
  let browserVoices = [];

  function formatSec(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function refreshVoices() {
    if (!('speechSynthesis' in window)) return;
    const all = window.speechSynthesis.getVoices() || [];
    browserVoices = all
      .filter((v) => (v.lang || '').toLowerCase().startsWith('zh') || /chinese|xiaoyi|xiaoxiao|tingting|huihui/i.test(v.name))
      .sort((a, b) => {
        const sc = (v) => (/natural|neural|online/i.test(v.name) ? 100 : 0) + (/xiaoyi/i.test(v.name) ? 45 : 0) + (/xiaoxiao/i.test(v.name) ? 35 : 0);
        return sc(b) - sc(a);
      });
  }
  if ('speechSynthesis' in window) {
    refreshVoices();
    window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
  }

  function hasLocalStoryAudio(id) {
    const m = window.K2_AUDIO_MANIFEST || {};
    return Boolean(m[id] && m[id].file);
  }

  function updateStoryPlayerUI(playing) {
    const lbl = document.getElementById('story-play-label');
    const stopBtn = document.getElementById('story-stop-btn');
    const bar = document.getElementById('story-audio-bar');
    const info = document.getElementById('story-voice-info');
    const hasMp3 = hasLocalStoryAudio(activeLessonId);

    if (hasMp3) {
      const meta = window.K2_AUDIO_MANIFEST[activeLessonId];
      info.textContent = `🎙️ 暖心童话女声（本机离线 · ${meta.duration}秒）`;
      bar.hidden = false;
      lbl.textContent = playing ? '暂停讲故事' : (storyAudio.currentTime > 0 && !storyAudio.ended ? '继续听故事' : '听老师讲故事');
      stopBtn.hidden = !(playing || storyAudio.currentTime > 0);
    } else {
      info.textContent = '🔊 浏览器故事朗读';
      bar.hidden = true;
      lbl.textContent = playing ? '正在讲故事…' : '听老师讲故事';
      stopBtn.hidden = !playing;
    }
  }

  function stopAudio() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (!storyAudio.paused || storyAudio.currentTime > 0) {
      storyAudio.pause();
      storyAudio.currentTime = 0;
    }
    const seek = document.getElementById('audio-seek');
    if (seek) seek.value = '0';
    const cur = document.getElementById('audio-cur');
    if (cur) cur.textContent = '0:00';
    updateStoryPlayerUI(false);
  }

  function speakShort(text, onDone) {
    if (!('speechSynthesis' in window)) { if (onDone) onDone(); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    u.rate = 0.92;
    u.pitch = 1.08;
    if (browserVoices[0]) u.voice = browserVoices[0];
    u.onend = () => { if (onDone) onDone(); };
    u.onerror = () => { if (onDone) onDone(); };
    window.speechSynthesis.speak(u);
  }

  function toggleStoryPlay() {
    const lesson = getActiveLesson();
    if (!lesson) return;

    if (hasLocalStoryAudio(lesson.id)) {
      const src = window.K2_AUDIO_MANIFEST[lesson.id].file;
      if (storyAudio.dataset.lessonId !== lesson.id) {
        storyAudio.pause();
        storyAudio.src = src;
        storyAudio.dataset.lessonId = lesson.id;
        storyAudio.currentTime = 0;
      }
      if (!storyAudio.paused) {
        storyAudio.pause();
        updateStoryPlayerUI(false);
      } else {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        storyAudio.play().then(() => updateStoryPlayerUI(true)).catch(() => {
          updateStoryPlayerUI(true);
          speakShort(lesson.storyText, () => updateStoryPlayerUI(false));
        });
      }
      return;
    }

    if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
      stopAudio();
      return;
    }
    updateStoryPlayerUI(true);
    speakShort(lesson.storyText, () => updateStoryPlayerUI(false));
  }

  storyAudio.addEventListener('loadedmetadata', () => {
    const dur = document.getElementById('audio-dur');
    if (dur) dur.textContent = formatSec(storyAudio.duration);
  });
  storyAudio.addEventListener('timeupdate', () => {
    const cur = document.getElementById('audio-cur');
    const seek = document.getElementById('audio-seek');
    if (cur) cur.textContent = formatSec(storyAudio.currentTime);
    if (seek && Number.isFinite(storyAudio.duration) && storyAudio.duration > 0) {
      seek.value = String(Math.round((storyAudio.currentTime / storyAudio.duration) * 100));
    }
  });
  storyAudio.addEventListener('ended', () => updateStoryPlayerUI(false));
  document.getElementById('audio-seek').addEventListener('input', (e) => {
    if (Number.isFinite(storyAudio.duration) && storyAudio.duration > 0) {
      storyAudio.currentTime = (Number(e.target.value) / 100) * storyAudio.duration;
    }
  });

  /* ==================== 10-MINUTE EYE-CARE TIMER ==================== */
  let eyeCareLeft = 600; // 10 minutes
  let eyeCarePaused = false;
  const eyeCareDlg = document.getElementById('eyecare-dialog');

  function updateEyeCareLabel() {
    const el = document.getElementById('hdr-eyecare-label');
    if (!el) return;
    el.textContent = eyeCarePaused ? '护眼已暂停' : `护眼 ${formatSec(eyeCareLeft)}`;
  }

  setInterval(() => {
    if (eyeCarePaused || document.hidden) return;
    if (eyeCareLeft > 0) {
      eyeCareLeft -= 1;
      updateEyeCareLabel();
      if (eyeCareLeft === 0 && !eyeCareDlg.open) {
        stopAudio();
        sfx('note');
        eyeCareDlg.showModal();
      }
    }
  }, 1000);

  document.getElementById('hdr-eyecare-btn').addEventListener('click', () => {
    eyeCarePaused = !eyeCarePaused;
    if (!eyeCarePaused && eyeCareLeft === 0) eyeCareLeft = 600;
    updateEyeCareLabel();
    notify(eyeCarePaused ? '已暂停 10 分钟护眼倒计时。' : '已开启 10 分钟护眼小闹钟！');
  });

  document.getElementById('eyecare-restart-btn').addEventListener('click', () => {
    eyeCareLeft = 600;
    eyeCarePaused = false;
    updateEyeCareLabel();
    if (eyeCareDlg.open) eyeCareDlg.close();
    notify('👀 眼睛休息好啦，新的 10 分钟护眼倒计时开始！');
  });

  /* ==================== REWARDS & STICKERS ==================== */
  function grantSticker(lessonId, reasonText) {
    const lesson = window.K2_LESSONS.find((l) => l.id === lessonId);
    if (!lesson) return;
    if (!state.stickers[lessonId]) {
      state.stickers[lessonId] = true;
      state.stars += 2;
      saveState();
      sfx('win');
      notify(`⭐ 哇！点亮新贴纸【${lesson.icon} ${lesson.stickerName}】，奖励 +2 颗小星星！`);
      renderCoursePicker();
      renderStickerAlbum();
      updateCompleteButton();
    } else if (reasonText) {
      notify(reasonText);
    }
  }

  function renderHeaderStats() {
    const stickerCnt = window.K2_LESSONS.filter((l) => state.stickers[l.id]).length;
    document.getElementById('stat-stars').textContent = String(state.stars);
    document.getElementById('tab-sticker-badge').textContent = `${stickerCnt}/${window.K2_LESSONS.length}`;
    const sfxBtn = document.getElementById('hdr-sfx-btn');
    sfxBtn.setAttribute('aria-pressed', String(state.sfxEnabled));
    document.getElementById('hdr-sfx-label').textContent = state.sfxEnabled ? '音效：开' : '音效：关';
  }

  /* ==================== TABS ==================== */
  const tabBtns = Array.from(document.querySelectorAll('[role="tab"]'));
  const tabPanels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

  function activateTab(name, focusTab = false) {
    stopAudio();
    tabBtns.forEach((b) => {
      const sel = b.dataset.tab === name;
      b.setAttribute('aria-selected', String(sel));
      b.tabIndex = sel ? 0 : -1;
      if (sel && focusTab) b.focus();
    });
    tabPanels.forEach((p) => { p.hidden = p.id !== `panel-${name}`; });
    if (name === 'stickers') renderStickerAlbum();
  }

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => { sfx('pop'); activateTab(btn.dataset.tab); });
    btn.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight') next = (idx + 1) % tabBtns.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + tabBtns.length) % tabBtns.length;
      if (next !== null) { e.preventDefault(); activateTab(tabBtns[next].dataset.tab, true); }
    });
  });

  document.getElementById('hdr-stars-btn').addEventListener('click', () => {
    sfx('pop');
    activateTab('stickers');
  });

  document.getElementById('hdr-sfx-btn').addEventListener('click', () => {
    state.sfxEnabled = !state.sfxEnabled;
    saveState();
    if (state.sfxEnabled) sfx('note');
    notify(state.sfxEnabled ? '🎵 趣味小音效已打开！' : '🔇 已切换静音模式。');
  });

  /* ==================== COURSES & ACTIVE STAGE ==================== */
  function getFilteredLessons() {
    return window.K2_LESSONS.filter((l) => activeTheme === 'all' || l.themeId === activeTheme);
  }

  function getActiveLesson() {
    return window.K2_LESSONS.find((l) => l.id === activeLessonId) || window.K2_LESSONS[0];
  }

  function renderCoursePicker() {
    const host = document.getElementById('lesson-picker');
    host.innerHTML = '';
    const list = getFilteredLessons();
    list.forEach((l) => {
      const done = !!state.stickers[l.id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `course-tile${done ? ' course-tile--done' : ''}`;
      if (l.id === activeLessonId) btn.setAttribute('aria-current', 'true');

      const ico = document.createElement('span');
      ico.className = 'course-tile-ico';
      ico.setAttribute('aria-hidden', 'true');
      ico.textContent = l.icon;

      const meta = document.createElement('span');
      meta.className = 'course-tile-meta';
      const num = document.createElement('span');
      num.className = 'course-tile-num';
      num.textContent = l.num;
      const nm = document.createElement('span');
      nm.className = 'course-tile-name';
      nm.textContent = l.title;
      meta.append(num, nm);

      btn.append(ico, meta);
      if (done) {
        const stEl = document.createElement('span');
        stEl.className = 'course-tile-star';
        stEl.setAttribute('aria-label', '已获贴纸');
        stEl.textContent = '⭐';
        btn.appendChild(stEl);
      }

      btn.addEventListener('click', () => {
        stopAudio();
        sfx('pop');
        activeLessonId = l.id;
        activeQuizIdx = 0;
        renderLessonAll();
      });
      host.appendChild(btn);
    });

    if (window.innerWidth <= 720) {
      const activeTile = host.querySelector('[aria-current="true"]');
      if (activeTile) activeTile.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    }
  }

  function updateCompleteButton() {
    const btn = document.getElementById('complete-lesson-btn');
    const done = !!state.stickers[activeLessonId];
    btn.textContent = done ? '⭐ 本课贴纸已收入相册！' : '⭐ 我学会啦！领本课贴纸';
  }

  function renderQuiz(lesson) {
    const host = document.getElementById('quiz-host');
    host.innerHTML = '';
    const q = lesson.quizzes[activeQuizIdx % lesson.quizzes.length];
    document.getElementById('quiz-progress-tag').textContent = `第 ${(activeQuizIdx % lesson.quizzes.length) + 1} / ${lesson.quizzes.length} 题`;

    const stem = document.createElement('p');
    stem.className = 'quiz-stem';
    stem.textContent = q.stem;
    host.appendChild(stem);

    const grid = document.createElement('div');
    grid.className = 'pic-opt-grid';
    const fb = document.createElement('div');
    fb.hidden = true;
    let solved = false;

    q.options.forEach((opt) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pic-opt-btn';
      const ic = document.createElement('span');
      ic.className = 'pic-opt-ico';
      ic.setAttribute('aria-hidden', 'true');
      ic.textContent = opt.icon;
      const tx = document.createElement('span');
      tx.className = 'pic-opt-txt';
      tx.textContent = opt.label;
      b.append(ic, tx);

      b.addEventListener('click', () => {
        const ok = opt.label === q.answer;
        fb.hidden = false;
        fb.innerHTML = '';
        if (ok) {
          b.classList.add('is-correct');
          fb.className = 'quiz-fb quiz-fb--ok';
          const p = document.createElement('p');
          p.style.margin = '0 0 0.5rem';
          p.textContent = `🎉 ${q.okMsg}`;
          fb.appendChild(p);

          if (!solved) {
            solved = true;
            const qKey = `${lesson.id}_${activeQuizIdx}`;
            if (!state.quizDone[qKey]) {
              state.quizDone[qKey] = true;
              state.stars += 1;
              saveState();
            }
            sfx('win');
            if (activeQuizIdx === lesson.quizzes.length - 1) {
              grantSticker(lesson.id);
            }
          }

          const nextBtn = document.createElement('button');
          nextBtn.type = 'button';
          nextBtn.className = 'mini-btn mini-btn--blue';
          nextBtn.textContent = activeQuizIdx + 1 < lesson.quizzes.length ? '玩下一题 ➡' : '再玩一遍小问答 🔄';
          nextBtn.addEventListener('click', () => {
            sfx('pop');
            activeQuizIdx = (activeQuizIdx + 1) % lesson.quizzes.length;
            renderQuiz(lesson);
          });
          fb.appendChild(nextBtn);
        } else {
          b.classList.add('is-wrong');
          fb.className = 'quiz-fb quiz-fb--try';
          fb.textContent = `💛 ${q.tryMsg}`;
          sfx('oops');
        }
      });
      grid.appendChild(b);
    });

    host.append(grid, fb);
  }

  function renderLessonAll() {
    renderCoursePicker();
    const lesson = getActiveLesson();
    const theme = window.K2_THEMES[lesson.themeId];

    document.getElementById('cur-icon').textContent = lesson.icon;
    document.getElementById('cur-theme-tag').textContent = `${theme.name} · ${lesson.num}`;
    document.getElementById('cur-title').textContent = lesson.title;
    document.getElementById('cur-story-text').textContent = lesson.storyText;

    // Reset audio indicator for new lesson
    if (storyAudio.dataset.lessonId !== lesson.id) {
      storyAudio.pause();
      storyAudio.currentTime = 0;
      const m = window.K2_AUDIO_MANIFEST || {};
      document.getElementById('audio-dur').textContent = m[lesson.id] ? formatSec(m[lesson.id].duration) : '0:00';
      document.getElementById('audio-cur').textContent = '0:00';
      document.getElementById('audio-seek').value = '0';
    }
    updateStoryPlayerUI(!storyAudio.paused && storyAudio.dataset.lessonId === lesson.id);

    // Interactive Toy Lab
    window.K2_PRESCHOOL_LABS.render(lesson.id, document.getElementById('lab-host'), {
      sfx,
      playTone,
      onPlayGoal: (lid, msg) => {
        if (!state.playGoalDone[lid]) {
          state.playGoalDone[lid] = true;
          state.stars += 1;
          saveState();
          notify(`🌟 +1 颗小星星！${msg}`);
        } else {
          notify(`🎉 ${msg}`);
        }
      }
    });

    // Picture Quiz
    renderQuiz(lesson);

    // Talk Points (each button reads aloud when tapped!)
    const tpHost = document.getElementById('talk-points');
    tpHost.innerHTML = '';
    lesson.talkPoints.forEach((pt) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'talk-btn';
      const ic = document.createElement('span');
      ic.className = 'talk-ico';
      ic.setAttribute('aria-hidden', 'true');
      ic.textContent = pt.icon;
      const tx = document.createElement('span');
      tx.textContent = pt.text;
      b.append(ic, tx);
      b.addEventListener('click', () => {
        stopAudio();
        sfx('pop');
        speakShort(pt.text);
      });
      tpHost.appendChild(b);
    });

    // Parent Mini Tip
    const pBody = document.getElementById('parent-mini-body');
    pBody.innerHTML = '';
    [
      ['💬 亲子聊一句：', lesson.parentTip.question],
      ['🏠 家里 3 分钟小实验：', lesson.parentTip.homeActivity],
      ['🎯 中班启蒙目标：', lesson.parentTip.goal]
    ].forEach(([label, val]) => {
      const div = document.createElement('div');
      div.className = 'parent-mini-item';
      const stg = document.createElement('strong');
      stg.textContent = label;
      div.append(stg, document.createTextNode(val));
      pBody.appendChild(div);
    });

    updateCompleteButton();
  }

  /* ==================== STICKER ALBUM ==================== */
  function renderStickerAlbum() {
    const grid = document.getElementById('sticker-grid');
    grid.innerHTML = '';
    const total = window.K2_LESSONS.length;
    const unlockedCnt = window.K2_LESSONS.filter((l) => state.stickers[l.id]).length;
    const pct = Math.round((unlockedCnt / total) * 100);

    document.getElementById('sticker-summary-tag').textContent = `已点亮 ${unlockedCnt} / ${total} 张`;
    const bar = document.getElementById('sticker-progress-bar');
    bar.setAttribute('aria-valuenow', String(unlockedCnt));
    document.getElementById('sticker-progress-fill').style.width = `${pct}%`;

    window.K2_LESSONS.forEach((l) => {
      const ok = !!state.stickers[l.id];
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `sticker-card${ok ? ' sticker-card--unlocked' : ''}`;

      const ico = document.createElement('span');
      ico.className = 'sticker-ico';
      ico.setAttribute('aria-hidden', 'true');
      ico.textContent = ok ? l.icon : '🔒';

      const ttl = document.createElement('span');
      ttl.className = 'sticker-title';
      ttl.textContent = ok ? l.stickerName : `${l.num} · 未解锁`;

      const sub = document.createElement('span');
      sub.className = 'sticker-sub';
      sub.textContent = ok ? `《${l.title}》已通关 ⭐` : `去玩《${l.title}》点亮贴纸`;

      card.append(ico, ttl, sub);
      card.addEventListener('click', () => {
        if (ok) {
          sfx('win');
          card.classList.add('is-pop');
          setTimeout(() => card.classList.remove('is-pop'), 240);
          notify(`⭐ 闪亮贴纸：${l.icon} ${l.stickerName}！`);
        } else {
          sfx('pop');
          activeTheme = 'all';
          document.querySelectorAll('.theme-chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.theme === 'all')));
          activeLessonId = l.id;
          activeQuizIdx = 0;
          activateTab('play');
          renderLessonAll();
        }
      });
      grid.appendChild(card);
    });
  }

  /* ==================== EVENT WIRING ==================== */
  document.querySelectorAll('.theme-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      stopAudio();
      sfx('pop');
      activeTheme = chip.dataset.theme;
      document.querySelectorAll('.theme-chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.theme === activeTheme)));
      const list = getFilteredLessons();
      if (list.length && !list.some((l) => l.id === activeLessonId)) {
        activeLessonId = list[0].id;
        activeQuizIdx = 0;
      }
      renderLessonAll();
    });
  });

  document.getElementById('story-play-btn').addEventListener('click', toggleStoryPlay);
  document.getElementById('story-stop-btn').addEventListener('click', stopAudio);
  document.getElementById('lab-reset-btn').addEventListener('click', () => {
    sfx('pop');
    window.K2_PRESCHOOL_LABS.resetLesson(activeLessonId);
    renderLessonAll();
    notify('🔄 小实验重置好啦，再玩一遍吧！');
  });

  document.getElementById('quiz-read-btn').addEventListener('click', () => {
    stopAudio();
    const l = getActiveLesson();
    const q = l.quizzes[activeQuizIdx % l.quizzes.length];
    speakShort(q.stem);
  });

  document.getElementById('complete-lesson-btn').addEventListener('click', () => {
    grantSticker(activeLessonId, '⭐ 这张贴纸已经在贴纸相册里啦，真棒！');
  });

  document.getElementById('prev-lesson-btn').addEventListener('click', () => {
    stopAudio();
    sfx('pop');
    const idx = window.K2_LESSONS.findIndex((l) => l.id === activeLessonId);
    const prev = (idx - 1 + window.K2_LESSONS.length) % window.K2_LESSONS.length;
    activeTheme = 'all';
    document.querySelectorAll('.theme-chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.theme === 'all')));
    activeLessonId = window.K2_LESSONS[prev].id;
    activeQuizIdx = 0;
    renderLessonAll();
  });

  document.getElementById('next-lesson-btn').addEventListener('click', () => {
    stopAudio();
    sfx('pop');
    const idx = window.K2_LESSONS.findIndex((l) => l.id === activeLessonId);
    const next = (idx + 1) % window.K2_LESSONS.length;
    activeTheme = 'all';
    document.querySelectorAll('.theme-chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.theme === 'all')));
    activeLessonId = window.K2_LESSONS[next].id;
    activeQuizIdx = 0;
    renderLessonAll();
  });

  // Dialog close buttons
  document.querySelectorAll('[data-close-dialog]').forEach((b) => {
    b.addEventListener('click', () => {
      const d = document.getElementById(b.dataset.closeDialog);
      if (d && d.open) d.close();
    });
  });

  // Reset & Backup
  const resetDlg = document.getElementById('confirm-reset-dialog');
  document.getElementById('reset-progress-btn').addEventListener('click', () => {
    resetDlg.returnValue = '';
    resetDlg.showModal();
  });
  resetDlg.addEventListener('close', () => {
    if (resetDlg.returnValue === 'confirm') {
      stopAudio();
      state = createDefaultState();
      saveState();
      renderLessonAll();
      renderStickerAlbum();
      notify('已清空贴纸记录，可以从头重新玩啦！');
    }
    resetDlg.returnValue = '';
  });

  document.getElementById('export-progress-btn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `中班奇妙科普乐园贴纸备份_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('已导出宝宝贴纸进度备份！');
  });

  document.getElementById('import-progress-input').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(String(reader.result));
        if (!d || typeof d.stickers !== 'object') throw new Error('bad');
        state = {
          stars: Number(d.stars) || 0,
          stickers: d.stickers || {},
          playGoalDone: d.playGoalDone || {},
          quizDone: d.quizDone || {},
          sfxEnabled: d.sfxEnabled !== false
        };
        saveState();
        renderLessonAll();
        renderStickerAlbum();
        notify('导入成功！贴纸相册已恢复！');
      } catch (err) {
        notify('导入失败：请选择本页面导出的 JSON 备份文件。');
      }
      e.target.value = '';
    };
    reader.readAsText(f, 'utf-8');
  });

  /* ==================== BOOT ==================== */
  renderHeaderStats();
  updateEyeCareLabel();
  renderLessonAll();
  renderStickerAlbum();
})();
