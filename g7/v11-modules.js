/* ============================================================================
 * 初一生地史逆袭积分屋 v11.0 · 第 6–10 代核心演进模块
 * - Gen 6 (v7.0): 期中/期末考试倒计时与每日智能冲刺 3 件套排期引擎 (+25满勤奖)
 * - Gen 7 (v8.0): 睡前磨耳朵 28 课真人女声连播电台 (倍速/定时停/金句字幕) + 考前3分钟救命速查墙
 * - Gen 8 (v9.0): 跨科 30 组考点连连看配对赛 + 45 题 60 秒是非闪电连击挑战 (Combo)
 * - Gen 9 (v10.0): 初一学霸 6 大段位晋升 + 自录学校作业月考错题 + 浅蓝/暖纸/暗黑三套护眼主题
 * - Gen 10 (v11.0): 家长版智能学情诊断处方引擎 + 多娃家庭光荣榜 + 完整 A4 成长周报打印
 * ============================================================================ */

window.NP_G7_V11 = (function () {
  const THEME_KEY = 'grade7_bgh_theme';
  let ctx = null;

  // Radio state (Gen 7)
  let radioFilter = 'all';
  let radioIdx = 0;
  let radioAudio = null;
  let radioPlaying = false;
  let radioSpeed = 1.0;
  let radioSleep = 'off'; // 'off' | '1track' | '10m' | '20m'
  let radioSleepTimer = null;

  // Cheat wall filter (Gen 7)
  let cheatSub = 'all';
  let cheatQuery = '';

  // Match game state (Gen 8)
  let matchDeck = 'mix';
  let matchPairs = [];
  let matchRightOrder = [];
  let matchSelLeft = '';
  let matchSolved = new Set();
  let matchMiss = '';

  // Blitz game state (Gen 8)
  let blitzActive = false;
  let blitzTimer = null;
  let blitzLeftSec = 60;
  let blitzPool = [];
  let blitzPos = 0;
  let blitzScore = 0;
  let blitzCombo = 0;
  let blitzMaxCombo = 0;
  let blitzOk = 0;
  let blitzLastFb = '';

  /* ==================== GEN 9: EYE-CARE THEMES & SCHOLARLY RANKS ==================== */
  function getTheme() {
    try { return localStorage.getItem(THEME_KEY) || 'light'; } catch (_) { return 'light'; }
  }

  function applyTheme(t) {
    const valid = ['light', 'warm', 'dark'].includes(t) ? t : 'light';
    document.documentElement.setAttribute('data-theme', valid);
    try { localStorage.setItem(THEME_KEY, valid); } catch (_) {}
    const lbl = valid === 'dark' ? '🌙 暗黑护眼' : valid === 'warm' ? '📜 暖纸护眼' : '☀️ 清爽浅蓝';
    document.querySelectorAll('.theme-switch-btn').forEach((b) => { b.textContent = lbl; });
  }

  function cycleTheme() {
    const order = ['light', 'warm', 'dark'];
    const next = order[(order.indexOf(getTheme()) + 1) % order.length];
    applyTheme(next);
    ctx?.notify(`🎨 已切换为【${next === 'dark' ? '深夜暗黑护眼' : next === 'warm' ? '暖纸护眼' : '清爽浅蓝'}】主题！`);
  }

  function getRankInfo(totalEarned) {
    const pts = Math.max(0, Number(totalEarned) || 0);
    const ranks = window.NP_G7_RANKS || [{ min: 0, ico: '🥉', name: '青铜新秀', color: '#92400e', bg: '#fef3c7' }];
    let cur = ranks[0];
    let next = null;
    for (let i = 0; i < ranks.length; i++) {
      if (pts >= ranks[i].min) {
        cur = ranks[i];
        next = ranks[i + 1] || null;
      }
    }
    const pct = next ? Math.min(100, Math.round(((pts - cur.min) / Math.max(1, next.min - cur.min)) * 100)) : 100;
    const need = next ? Math.max(0, next.min - pts) : 0;
    return { cur, next, pct, need };
  }

  /* ==================== GEN 6: EXAM COUNTDOWN & DAILY 3-ITEM SPRINT PLANNER ==================== */
  function defaultExamDate() {
    const d = new Date(Date.now() + 30 * 86400000);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function renderSprintPlanner() {
    const host = document.getElementById('child-sprint-banner');
    if (!host || !ctx) return;
    const s = ctx.getState();
    const today = ctx.todayStr();
    const goal = s.examGoal || { name: '七年级生地史期中/期末冲刺', date: defaultExamDate() };
    const daysLeft = Math.max(0, ctx.daysBetween(today, goal.date));

    const unmastered = ctx.ALL_LESSONS.filter((l) => !s.mastered?.[l.id]);
    const recLesson = unmastered.find((l) => (s.weakLessons || []).includes(l.id)) || unmastered[0] || ctx.ALL_LESSONS[0];
    const masteredToday = Object.entries(s.masteredDates || {}).some(([, d]) => d === today);
    const essaysToday = (s.ledger || []).some((e) => e.time.startsWith(today.slice(5)) && (e.reason.includes('压轴大题') || e.reason.includes('闪卡标熟')));
    const wrongsToday = (s.ledger || []).some((e) => e.time.startsWith(today.slice(5)) && e.reason.includes('攻克错题'));
    const doneCnt = (masteredToday ? 1 : 0) + (essaysToday ? 1 : 0) + (wrongsToday ? 1 : 0);

    s.dailySprintPaid = s.dailySprintPaid || {};
    if (doneCnt === 3 && !s.dailySprintPaid[today]) {
      s.dailySprintPaid[today] = true;
      ctx.changePoints(25, '⏳ 完成今日考前冲刺 3 件套满勤奖');
      ctx.playChime('win');
      ctx.notify('🏆 今日考前冲刺 3 件套全部完成！收获 +25 满勤大奖！');
    }

    const pace = daysLeft > 0 ? Math.max(1, Math.ceil(unmastered.length / daysLeft)) : unmastered.length;
    const rank = getRankInfo(s.totalEarned);

    host.hidden = false;
    host.innerHTML = '';
    const top = document.createElement('div');
    top.className = 'card-head-row';
    top.style.marginBottom = '0.5rem';
    top.innerHTML = `
      <div>
        <div class="btn-row" style="margin-bottom:0.25rem;">
          <span class="rank-pill" style="background:${rank.cur.bg}; color:${rank.cur.color};">${rank.cur.ico} ${rank.cur.name}${rank.next ? ` · 距${rank.next.name}差${rank.need}分` : ' · 满级王者'}</span>
          <span class="pill-tag pill-tag--blue">⏳ 距【${goal.name}】剩 ${daysLeft} 天</span>
          <span class="pill-tag ${doneCnt === 3 ? 'pill-tag--green' : 'pill-tag--orange'}">今日冲刺 ${doneCnt} / 3 件套</span>
        </div>
        <div style="font-size:0.84rem; color:var(--text-muted); font-weight:700;">剩余未通关 ${unmastered.length} 课 · 建议每天攻克 ${pace} 课，考前稳拿高分！（完成今日 3 件套自动奖 +25 分）</div>
      </div>
    `;
    const cfgBtn = document.createElement('button');
    cfgBtn.type = 'button'; cfgBtn.className = 'btn btn--sm'; cfgBtn.textContent = '📅 改考试倒计时';
    cfgBtn.addEventListener('click', () => {
      document.getElementById('eg-name').value = goal.name;
      document.getElementById('eg-date').value = goal.date;
      document.getElementById('exam-goal-dialog').showModal();
    });
    top.appendChild(cfgBtn);

    const grid = document.createElement('div');
    grid.className = 'sprint-3-grid';
    [
      {
        done: masteredToday,
        title: `① 通关 1 节优先课`,
        sub: recLesson ? `${recLesson.icon} ${recLesson.title.slice(0, 18)}…` : '全册已通关',
        btn: '去上课',
        act: () => ctx.openLesson(recLesson.id)
      },
      {
        done: essaysToday,
        title: `② 练 1 题压轴或翻闪卡`,
        sub: '攻克主观采分大题或标熟闪卡',
        btn: '去练大题',
        act: () => { ctx.showChildView('exam'); ctx.setExamPane('essays'); }
      },
      {
        done: wrongsToday,
        title: `③ 修好 1 道高频错题`,
        sub: `当前还有 ${(s.wrongs || []).filter((w) => !w.fixed).length} 道待攻克`,
        btn: '去修错题',
        act: () => { ctx.showChildView('exam'); ctx.setExamPane('wrongs'); }
      }
    ].forEach((it) => {
      const c = document.createElement('div');
      c.className = `sprint-item${it.done ? ' sprint-item--done' : ''}`;
      c.innerHTML = `<strong>${it.done ? '✅' : '⬜'} ${it.title}</strong><span>${it.sub}</span>`;
      const b = document.createElement('button');
      b.type = 'button'; b.className = `btn btn--sm ${it.done ? '' : 'btn--blue'}`; b.textContent = it.done ? '今日已达标' : it.btn;
      b.addEventListener('click', it.act);
      c.appendChild(b);
      grid.appendChild(c);
    });

    host.append(top, grid);
  }

  /* ==================== GEN 7: 28-LESSON AUDIO RADIO & 3-MIN CHEAT WALL ==================== */
  function getRadioPlaylist() {
    if (!ctx) return [];
    const s = ctx.getState();
    return ctx.ALL_LESSONS.filter((l) => {
      if (radioFilter === 'all') return true;
      if (radioFilter === 'weak') return (s.weakLessons || []).includes(l.id) && !s.mastered?.[l.id];
      return l.subject === radioFilter;
    });
  }

  function stopRadio() {
    radioPlaying = false;
    if (radioAudio) { try { radioAudio.pause(); radioAudio.currentTime = 0; } catch (_) {} radioAudio = null; }
    if (radioSleepTimer) { clearTimeout(radioSleepTimer); radioSleepTimer = null; }
    updateRadioBtn();
  }

  function updateRadioBtn() {
    const b = document.getElementById('radio-play-btn');
    if (b) b.textContent = radioPlaying ? '⏸ 暂停连播' : '▶ 开始连播磨耳朵';
  }

  function playCurrentRadioTrack() {
    const list = getRadioPlaylist();
    if (!list.length) { ctx?.notify('当前筛选暂无可播课程！'); return; }
    const l = list[radioIdx % list.length];
    const manifest = window.NP_G7_AUDIO_MANIFEST || {};
    const entry = manifest[l.id];
    if (radioAudio) { try { radioAudio.pause(); } catch (_) {} radioAudio = null; }
    if (!entry || !entry.file) { ctx?.notify('该课暂未生成离线 MP3！'); return; }

    const a = new Audio(entry.file);
    a.playbackRate = radioSpeed;
    radioAudio = a;
    radioPlaying = true;
    renderRadioPlayer();

    if (radioSleep === '10m' || radioSleep === '20m') {
      if (radioSleepTimer) clearTimeout(radioSleepTimer);
      const ms = (radioSleep === '10m' ? 10 : 20) * 60 * 1000;
      radioSleepTimer = setTimeout(() => { stopRadio(); ctx?.notify('🌙 睡前定时关闭已触发，早点休息哦！'); }, ms);
    }

    a.onended = () => {
      const s = ctx.getState();
      const today = ctx.todayStr();
      s.dailyRadioPaid = s.dailyRadioPaid || {};
      s.radioListened = (s.radioListened || 0) + 1;
      const used = s.dailyRadioPaid[today] || 0;
      if (used + 5 <= 20) {
        s.dailyRadioPaid[today] = used + 5;
        ctx.changePoints(5, `🎧 磨耳朵听完《${l.title.slice(0, 14)}》`);
      } else { ctx.saveChildState(); }

      if (radioSleep === '1track') {
        stopRadio();
        ctx.notify('🌙 听完本课自动暂停，睡前记忆更牢！');
        return;
      }
      radioIdx = (radioIdx + 1) % list.length;
      if (radioPlaying) playCurrentRadioTrack();
    };
    a.onerror = () => { stopRadio(); ctx?.notify('音频加载失败，请检查 audio 文件夹！'); };
    a.play().catch(() => { stopRadio(); });
  }

  function renderRadioPlayer() {
    const host = document.getElementById('radio-stage-host');
    if (!host || !ctx) return;
    const list = getRadioPlaylist();
    const s = ctx.getState();
    const cur = list.length ? list[radioIdx % list.length] : null;
    host.innerHTML = '';
    if (!cur) {
      host.innerHTML = '<p class="muted-text">当前筛选暂无薄弱课（太棒了！请切换「全部 28 课」收听）。</p>';
      return;
    }
    const card = document.createElement('div');
    card.className = 'radio-box';
    card.innerHTML = `
      <div class="card-head-row" style="margin-bottom:0.4rem;">
        <span class="pill-tag pill-tag--purple">📻 第 ${(radioIdx % list.length) + 1} / ${list.length} 首 · ${cur.termLabel} · ${cur.subjectLabel}</span>
        <span class="pill-tag pill-tag--gold">累计磨耳朵 ${s.radioListened || 0} 课（听完+5分/课）</span>
      </div>
      <h4 style="margin:0 0 0.35rem; font-size:1.05rem;">${cur.icon} ${cur.title}</h4>
      <div class="radio-lyric">📌 ${cur.memoryLine}</div>
      <p class="muted-text" style="margin:0.4rem 0 0.7rem; font-size:0.86rem;">👩‍🏫 老师口播稿：${cur.teacherScript}</p>
    `;
    const ctrls = document.createElement('div');
    ctrls.className = 'btn-row';
    const prev = document.createElement('button'); prev.type = 'button'; prev.className = 'btn btn--sm'; prev.textContent = '⏮ 上一课';
    prev.addEventListener('click', () => { radioIdx = (radioIdx - 1 + list.length) % list.length; if (radioPlaying) playCurrentRadioTrack(); else renderRadioPlayer(); });
    const play = document.createElement('button'); play.type = 'button'; play.id = 'radio-play-btn'; play.className = 'btn btn--green';
    play.textContent = radioPlaying ? '⏸ 暂停连播' : '▶ 开始连播磨耳朵';
    play.addEventListener('click', () => { if (radioPlaying) stopRadio(); else playCurrentRadioTrack(); });
    const next = document.createElement('button'); next.type = 'button'; next.className = 'btn btn--sm'; next.textContent = '⏭ 下一课';
    next.addEventListener('click', () => { radioIdx = (radioIdx + 1) % list.length; if (radioPlaying) playCurrentRadioTrack(); else renderRadioPlayer(); });
    ctrls.append(prev, play, next);

    const opts = document.createElement('div');
    opts.className = 'btn-row';
    opts.style.marginTop = '0.6rem';
    [0.85, 1.0, 1.2].forEach((sp) => {
      const b = document.createElement('button'); b.type = 'button';
      b.className = `chip-btn`; b.setAttribute('aria-pressed', String(radioSpeed === sp));
      b.textContent = sp === 0.85 ? '0.85× 慢听' : sp === 1.0 ? '1.0× 原速' : '1.2× 考前倍速';
      b.addEventListener('click', () => {
        radioSpeed = sp;
        if (radioAudio) radioAudio.playbackRate = sp;
        renderRadioPlayer();
      });
      opts.appendChild(b);
    });
    [['off', '连播不关'], ['1track', '听完本课停'], ['10m', '10分钟定时停'], ['20m', '20分钟定时停']].forEach(([val, lbl]) => {
      const b = document.createElement('button'); b.type = 'button';
      b.className = 'chip-btn'; b.setAttribute('aria-pressed', String(radioSleep === val));
      b.textContent = `🌙 ${lbl}`;
      b.addEventListener('click', () => { radioSleep = val; renderRadioPlayer(); });
      opts.appendChild(b);
    });

    card.append(ctrls, opts);
    host.appendChild(card);
  }

  function renderCheatWall() {
    const host = document.getElementById('cheat-wall-host');
    if (!host || !ctx) return;
    const q = cheatQuery.trim().toLowerCase();
    const list = ctx.ALL_LESSONS.filter((l) => {
      if (cheatSub !== 'all' && l.subject !== cheatSub) return false;
      if (q && !`${l.title} ${l.memoryLine} ${l.painPoint}`.toLowerCase().includes(q)) return false;
      return true;
    });
    host.innerHTML = '';
    if (!list.length) { host.innerHTML = '<p class="muted-text">未搜到匹配金句，清空关键词看看吧！</p>'; return; }
    list.forEach((l) => {
      const d = document.createElement('div');
      d.className = 'cheat-item';
      d.innerHTML = `<div class="lesson-card-top"><strong>${l.icon} ${l.title}</strong><span class="pill-tag pill-tag--blue">${l.termLabel}·${l.subjectLabel}</span></div><p style="margin:0.25rem 0 0; font-weight:800; color:var(--c-blue);">${l.memoryLine}</p>`;
      host.appendChild(d);
    });
  }

  /* ==================== GEN 8: PAIR MATCHING GAME & 60-SEC TRUE/FALSE BLITZ ==================== */
  function startMatchRound(deckKey) {
    matchDeck = deckKey || matchDeck;
    const decks = window.NP_G7_MATCH_DECKS || {};
    let source = [];
    if (matchDeck === 'mix') {
      const all = [...(decks.bio?.pairs || []), ...(decks.geo?.pairs || []), ...(decks.his?.pairs || [])];
      source = ctx.shuffle(all).slice(0, 6);
    } else {
      source = ctx.shuffle(decks[matchDeck]?.pairs || []).slice(0, 6);
    }
    matchPairs = source;
    matchRightOrder = ctx.shuffle([...source]);
    matchSelLeft = '';
    matchSolved = new Set();
    matchMiss = '';
    renderMatchGame();
  }

  function renderMatchGame() {
    const host = document.getElementById('match-stage-host');
    if (!host || !ctx) return;
    if (!matchPairs.length) { startMatchRound(matchDeck); return; }

    host.innerHTML = '';
    const stat = document.createElement('div');
    stat.className = 'card-head-row';
    stat.style.marginBottom = '0.55rem';
    stat.innerHTML = `<span class="pill-tag pill-tag--green">已配对成功：${matchSolved.size} / ${matchPairs.length} 组</span><span class="muted-text" style="margin:0;">先点左侧考点，再点右侧精准配对！（全消通关 +20 分）</span>`;
    host.appendChild(stat);

    const grid = document.createElement('div');
    grid.className = 'match-grid';
    const leftCol = document.createElement('div'); leftCol.className = 'match-col';
    const rightCol = document.createElement('div'); rightCol.className = 'match-col';

    matchPairs.forEach((p) => {
      const done = matchSolved.has(p.id);
      const b = document.createElement('button');
      b.type = 'button';
      b.disabled = done;
      b.className = `match-btn${done ? ' is-done' : matchSelLeft === p.id ? ' is-picked' : ''}`;
      b.textContent = `${done ? '✅ ' : ''}${p.left}`;
      b.addEventListener('click', () => { matchSelLeft = p.id; matchMiss = ''; renderMatchGame(); });
      leftCol.appendChild(b);
    });

    matchRightOrder.forEach((p) => {
      const done = matchSolved.has(p.id);
      const b = document.createElement('button');
      b.type = 'button';
      b.disabled = done;
      b.className = `match-btn${done ? ' is-done' : matchMiss === p.id ? ' is-miss' : ''}`;
      b.textContent = `${done ? '✅ ' : ''}${p.right}`;
      b.addEventListener('click', () => {
        if (!matchSelLeft) { ctx.notify('请先点左侧一个考点再配对！'); return; }
        if (matchSelLeft === p.id) {
          matchSolved.add(p.id);
          matchSelLeft = '';
          matchMiss = '';
          ctx.playChime('ok');
          if (matchSolved.size === matchPairs.length) {
            const s = ctx.getState();
            const today = ctx.todayStr();
            s.matchClears = (s.matchClears || 0) + 1;
            s.dailyMatchPaid = s.dailyMatchPaid || {};
            const used = s.dailyMatchPaid[today] || 0;
            if (used + 20 <= 40) {
              s.dailyMatchPaid[today] = used + 20;
              ctx.changePoints(20, '🔗 跨科考点连连看全消通关');
              ctx.playChime('win');
              ctx.notify('🎉 6 组考点全部配对成功！奖励 +20 积分！');
            } else { ctx.saveChildState(); ctx.notify('🎉 配对全通！（今日配对赛 40 分上限已满）'); }
          }
          renderMatchGame();
        } else {
          matchMiss = p.id;
          renderMatchGame();
        }
      });
      rightCol.appendChild(b);
    });

    grid.append(leftCol, rightCol);
    host.appendChild(grid);

    if (matchSolved.size === matchPairs.length) {
      const again = document.createElement('button');
      again.type = 'button'; again.className = 'btn btn--green'; again.style.marginTop = '0.75rem';
      again.textContent = '🔄 再开一局全新随机配对！';
      again.addEventListener('click', () => startMatchRound(matchDeck));
      host.appendChild(again);
    }
  }

  function stopBlitz() {
    blitzActive = false;
    if (blitzTimer) { clearInterval(blitzTimer); blitzTimer = null; }
  }

  function startBlitz() {
    stopBlitz();
    blitzActive = true;
    blitzLeftSec = 60;
    blitzPool = ctx.shuffle([...(window.NP_G7_BLITZ_QS || [])]);
    blitzPos = 0;
    blitzScore = 0;
    blitzCombo = 0;
    blitzMaxCombo = 0;
    blitzOk = 0;
    blitzLastFb = '';
    blitzTimer = setInterval(() => {
      blitzLeftSec--;
      const tEl = document.getElementById('blitz-timer-pill');
      if (tEl) tEl.textContent = `⚡ ${blitzLeftSec}s`;
      if (blitzLeftSec <= 0) finishBlitz();
    }, 1000);
    renderBlitzGame();
  }

  function finishBlitz() {
    stopBlitz();
    const s = ctx.getState();
    const today = ctx.todayStr();
    s.bestBlitzScore = Math.max(s.bestBlitzScore || 0, blitzScore);
    s.dailyBlitzPaid = s.dailyBlitzPaid || {};
    const used = s.dailyBlitzPaid[today] || 0;
    const raw = blitzOk * 2;
    const earn = Math.min(raw, Math.max(0, 30 - used));
    if (earn > 0) {
      s.dailyBlitzPaid[today] = used + earn;
      ctx.changePoints(earn, `⚡ 60秒是非闪电战得分 ${blitzScore} (最高${blitzMaxCombo}连击)`);
      ctx.playChime('win');
    } else { ctx.saveChildState(); }
    renderBlitzGame(true);
  }

  function renderBlitzGame(finished = false) {
    const host = document.getElementById('blitz-stage-host');
    if (!host || !ctx) return;
    const s = ctx.getState();
    host.innerHTML = '';

    if (!blitzActive && !finished) {
      host.innerHTML = `
        <p class="muted-text" style="margin-bottom:0.65rem;">45 道初一“一考就踩坑”陷阱判断题！60 秒内迅速判断「✅ 正确」或「❌ 陷阱」，连击越高得分越爆！（个人最高纪录：<strong>${s.bestBlitzScore || 0} 分</strong>）</p>
      `;
      const btn = document.createElement('button');
      btn.type = 'button'; btn.id = 'start-blitz-btn'; btn.className = 'btn btn--orange btn--lg';
      btn.textContent = '⚡ 开始 60 秒是非闪电挑战！';
      btn.addEventListener('click', startBlitz);
      host.appendChild(btn);
      return;
    }

    if (finished) {
      host.innerHTML = `
        <div class="fb-box fb-box--ok" style="margin-top:0;">
          <strong>🏆 闪电战结束！本场得分 ${blitzScore} 分 · 答对 ${blitzOk} 题 · 最高 ${blitzMaxCombo} 连击 🔥（历史最高：${s.bestBlitzScore || 0} 分）</strong>
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'btn btn--orange'; btn.style.marginTop = '0.7rem';
      btn.textContent = '🔄 再战一局刷破纪录！';
      btn.addEventListener('click', startBlitz);
      host.appendChild(btn);
      return;
    }

    const q = blitzPool[blitzPos % blitzPool.length];
    const bar = document.createElement('div');
    bar.className = 'card-head-row';
    bar.style.marginBottom = '0.5rem';
    bar.innerHTML = `
      <div class="btn-row">
        <span class="timer-pill" id="blitz-timer-pill">⚡ ${blitzLeftSec}s</span>
        <span class="pill-tag pill-tag--blue">${q.subLabel}</span>
        <span class="pill-tag pill-tag--gold">得分：${blitzScore} · 连击 ${blitzCombo}🔥</span>
      </div>
    `;
    const stopBtn = document.createElement('button');
    stopBtn.type = 'button'; stopBtn.className = 'btn btn--sm'; stopBtn.textContent = '提前结算';
    stopBtn.addEventListener('click', finishBlitz);
    bar.appendChild(stopBtn);

    const st = document.createElement('p');
    st.className = 'q-stem';
    st.textContent = `判断题：${q.stmt}`;

    const act = document.createElement('div');
    act.className = 'btn-row';
    const answer = (val) => {
      const ok = val === q.isTrue;
      if (ok) {
        blitzOk++; blitzCombo++; blitzMaxCombo = Math.max(blitzMaxCombo, blitzCombo);
        blitzScore += 10 + Math.min(20, (blitzCombo - 1) * 5);
        blitzLastFb = `✅ 答对了！${q.fix}`;
        ctx.playChime('ok');
      } else {
        blitzCombo = 0;
        blitzLastFb = `⚠️ 踩坑啦！${q.fix}`;
      }
      blitzPos++;
      if (blitzPos >= blitzPool.length) finishBlitz();
      else renderBlitzGame();
    };
    const tBtn = document.createElement('button'); tBtn.type = 'button'; tBtn.className = 'btn btn--green btn--lg'; tBtn.style.flex = '1'; tBtn.textContent = '✅ 说法正确';
    tBtn.addEventListener('click', () => answer(true));
    const fBtn = document.createElement('button'); fBtn.type = 'button'; fBtn.className = 'btn btn--orange btn--lg'; fBtn.style.flex = '1'; fBtn.textContent = '❌ 里面有陷阱！';
    fBtn.addEventListener('click', () => answer(false));
    act.append(tBtn, fBtn);

    host.append(bar, st, act);
    if (blitzLastFb) {
      const fb = document.createElement('div');
      fb.className = `fb-box ${blitzLastFb.startsWith('✅') ? 'fb-box--ok' : 'fb-box--warm'}`;
      fb.textContent = blitzLastFb;
      host.appendChild(fb);
    }
  }

  /* ==================== GEN 10: PARENT SMART PRESCRIPTION & MULTI-CHILD LEADERBOARD ==================== */
  function computePrescription(prof) {
    const dims = [
      { id: 'bio_up', name: '北师大生物·七上', sub: 'bio', term: 'up' },
      { id: 'bio_dn', name: '北师大生物·七下', sub: 'bio', term: 'down' },
      { id: 'geo_up', name: '人教地理·七上', sub: 'geo', term: 'up' },
      { id: 'geo_dn', name: '人教地理·七下', sub: 'geo', term: 'down' },
      { id: 'his_up', name: '统编历史·七上', sub: 'his', term: 'up' },
      { id: 'his_dn', name: '统编历史·七下', sub: 'his', term: 'down' }
    ].map((d) => {
      const ls = (ctx.ALL_LESSONS || []).filter((l) => l.subject === d.sub && l.term === d.term);
      const done = ls.filter((l) => prof.mastered?.[l.id]).length;
      const pct = ls.length ? Math.round((done / ls.length) * 100) : 0;
      const firstTodo = ls.find((l) => !prof.mastered?.[l.id]) || ls[0];
      return { ...d, done, total: ls.length, pct, firstTodo };
    });

    const sortedAsc = [...dims].sort((a, b) => a.pct - b.pct);
    const sortedDesc = [...dims].sort((a, b) => b.pct - a.pct);
    const weakest = sortedAsc[0];
    const secondWeak = sortedAsc[1];
    const strongest = sortedDesc[0];
    const essaysCnt = Object.keys(prof.essaysSolved || {}).length;
    const examAvg = (prof.examHistory || []).length
      ? Math.round(prof.examHistory.reduce((acc, x) => acc + x.score, 0) / prof.examHistory.length)
      : null;
    const pendWrongs = (prof.wrongs || []).filter((w) => !w.fixed).length;

    const highlight = strongest.pct > 0
      ? `孩子在【${strongest.name}】表现最稳（已掌握 ${strongest.pct}%）${(prof.focusMinutes || 0) > 0 ? `，累计专注自习 ${prof.focusMinutes} 分钟` : ''}${examAvg !== null ? `，考场平均分 ${examAvg} 分` : ''}。`
      : `孩子刚刚开启生地史逆袭之路，建议从最感兴趣的互动图谱课入手先赚第一桶金，建立信心！`;

    const gap = `最急需补强的两个板块是【${weakest.name}（${weakest.pct}%）】和【${secondWeak.name}（${secondWeak.pct}%）】；压轴主观大题已攻克 ${essaysCnt}/9 题，待修高频错题 ${pendWrongs} 道。`;

    const steps = [
      `第 1 步（补核心课）：优先攻克《${weakest.firstTodo?.title || '第1课'}》，先听 30 秒真人女声讲课再动手操作动态图谱。`,
      `第 2 步（保主观分）：${essaysCnt < 3 ? '本周至少在「压轴大题评分舱」亲手写 1 道北师大实验或历史 12 分小论文，练熟采分关键词。' : '压轴大题开局不错！每周再练 1 套 15 分钟限时仿真卷稳固 A+ 等级。'}`,
      `第 3 步（睡前省力记）：晚上睡前用「磨耳朵连播电台」听 2 节薄弱课，再用「60 秒是非闪电战」扫雷防踩坑！`
    ];

    return { highlight, gap, steps, weakestLesson: weakest.firstTodo, dims, examAvg };
  }

  function renderParentPrescription(prof, cu, onQuickAssign) {
    const host = document.getElementById('po-prescription-host');
    if (!host || !ctx) return;
    const p = computePrescription(prof);
    const rank = getRankInfo(prof.totalEarned);
    host.innerHTML = `
      <div class="btn-row" style="margin-bottom:0.5rem;">
        <span class="rank-pill" style="background:${rank.cur.bg}; color:${rank.cur.color};">${rank.cur.ico} 当前段位：${rank.cur.name}</span>
        ${p.examAvg !== null ? `<span class="pill-tag pill-tag--blue">模考均分：${p.examAvg} 分</span>` : ''}
        <span class="pill-tag pill-tag--purple">闪电战最高：${prof.bestBlitzScore || 0} 分</span>
      </div>
      <div class="rx-box">
        <p style="margin:0 0 0.35rem;"><strong>🌟 本周亮点：</strong>${p.highlight}</p>
        <p style="margin:0 0 0.45rem;"><strong>🎯 重点短板：</strong>${p.gap}</p>
        <ol style="margin:0; padding-left:1.2rem; font-size:0.88rem;">
          ${p.steps.map((st) => `<li style="margin-bottom:0.25rem;">${st}</li>`).join('')}
        </ol>
      </div>
    `;
    if (p.weakestLesson) {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'btn btn--sm btn--purple'; btn.style.marginTop = '0.55rem';
      btn.textContent = `⚡ 一键按处方给 ${cu.displayName} 布置《${p.weakestLesson.title.slice(0, 16)}…》(+30分)`;
      btn.addEventListener('click', () => onQuickAssign(p.weakestLesson));
      host.appendChild(btn);
    }
  }

  function renderFamilyLeaderboard(children, profiles, hydrateFn, onSelectChild) {
    const host = document.getElementById('po-leaderboard-host');
    if (!host || !ctx) return;
    if (!children || !children.length) { host.innerHTML = '<p class="muted-text">暂无绑定孩子。</p>'; return; }
    const rows = children.map((c) => {
      const pr = hydrateFn(profiles[c.id], c.displayName);
      const mCnt = ctx.ALL_LESSONS.filter((l) => pr.mastered?.[l.id]).length;
      const bestExam = (pr.examHistory || []).reduce((mx, x) => Math.max(mx, x.score), 0);
      return { user: c, prof: pr, mCnt, bestExam, rank: getRankInfo(pr.totalEarned) };
    }).sort((a, b) => b.prof.totalEarned - a.prof.totalEarned);

    host.innerHTML = '';
    rows.forEach((r, idx) => {
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'lb-row';
      row.innerHTML = `
        <span><strong>${medal} ${r.user.displayName}</strong> <span class="rank-pill" style="background:${r.rank.cur.bg}; color:${r.rank.cur.color}; font-size:0.74rem; padding:0.1rem 0.45rem;">${r.rank.cur.ico} ${r.rank.cur.name}</span></span>
        <span style="font-size:0.82rem; color:var(--text-muted); font-weight:700;">通关 ${r.mCnt}/28 · 专注 ${r.prof.focusMinutes || 0}分 · 最高考 ${r.bestExam}分 · 累计 ${r.prof.totalEarned}分</span>
      `;
      row.addEventListener('click', () => onSelectChild(r.user.id));
      host.appendChild(row);
    });
  }

  function buildFullWeeklyPrintHtml(cu, prof) {
    const rx = computePrescription(prof);
    const rank = getRankInfo(prof.totalEarned);
    const pend = (prof.wrongs || []).filter((w) => !w.fixed).slice(0, 8);
    const mCnt = ctx.ALL_LESSONS.filter((l) => prof.mastered?.[l.id]).length;
    return `
      <h1 style="margin:0 0 6px;">🧭 初一生地史 · A4 阶段成长周报与考前错题练单</h1>
      <p style="margin:0 0 10px;">姓名：<strong>${cu.displayName}</strong>（${cu.gradeLabel}） ｜ 段位：${rank.cur.ico} ${rank.cur.name} ｜ 通关：${mCnt}/28 课 ｜ 专注：${prof.focusMinutes || 0} 分钟 ｜ 日期：${ctx.todayStr()}</p>
      <h3>一、本周智能学情诊断处方</h3>
      <p style="margin:4px 0;"><strong>亮点：</strong>${rx.highlight}</p>
      <p style="margin:4px 0;"><strong>短板：</strong>${rx.gap}</p>
      <p style="margin:4px 0;"><strong>六维掌握：</strong>${rx.dims.map((d) => `${d.name} ${d.pct}%`).join(' ｜ ')}</p>
      <h3>二、优先补洞高频必背金句</h3>
      ${ctx.ALL_LESSONS.filter((l) => (prof.weakLessons || []).includes(l.id)).slice(0, 6).map((l) => `<p style="margin:4px 0;">• <strong>${l.title}：</strong>${l.memoryLine}</p>`).join('')}
      <h3>三、待攻克高频错题与自录月考错题（${pend.length} 题）</h3>
      ${pend.map((w, i) => `<div class="print-q"><p style="margin:0 0 4px; font-weight:bold;">${i + 1}. 【${w.subjectLabel}】${w.stem}</p><p style="margin:0;">选项：${(w.options || []).join('　｜　')}</p></div>`).join('')}
    `;
  }

  function init(bridge) {
    ctx = bridge;
    applyTheme(getTheme());

    document.querySelectorAll('.theme-switch-btn').forEach((b) => b.addEventListener('click', cycleTheme));

    // Gen 6: Exam countdown save form
    document.getElementById('exam-goal-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const s = ctx.getState();
      const name = document.getElementById('eg-name').value.trim() || '七年级期中/期末冲刺';
      const date = document.getElementById('eg-date').value || defaultExamDate();
      s.examGoal = { name, date };
      ctx.saveChildState();
      document.getElementById('exam-goal-dialog').close();
      renderSprintPlanner();
      ctx.notify(`⏳ 已更新考试倒计时：【${name}】(${date})！`);
    });

    // Gen 7: Radio & Cheat wall filters
    document.querySelectorAll('.radio-sub-btn').forEach((b) => b.addEventListener('click', () => {
      stopRadio();
      radioFilter = b.dataset.sub; radioIdx = 0;
      document.querySelectorAll('.radio-sub-btn').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.sub === radioFilter)));
      renderRadioPlayer();
    }));
    document.querySelectorAll('.cheat-sub-btn').forEach((b) => b.addEventListener('click', () => {
      cheatSub = b.dataset.sub;
      document.querySelectorAll('.cheat-sub-btn').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.sub === cheatSub)));
      renderCheatWall();
    }));
    document.getElementById('cheat-search-input')?.addEventListener('input', (e) => {
      cheatQuery = e.target.value || '';
      renderCheatWall();
    });
    document.getElementById('print-cheat-btn')?.addEventListener('click', () => {
      const sheet = document.getElementById('print-sheet');
      sheet.innerHTML = `<h1 style="margin:0 0 8px;">⚡ 初一生地史 · 考前 3 分钟救命速查金句表（全 28 课）</h1>` +
        ctx.ALL_LESSONS.map((l) => `<p style="margin:4px 0; font-size:13px;"><strong>【${l.termLabel}·${l.subjectLabel}】${l.title}：</strong>${l.memoryLine}</p>`).join('');
      window.print();
    });

    // Gen 8: Pair match deck switchers
    document.querySelectorAll('.match-deck-btn').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('.match-deck-btn').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      startMatchRound(b.dataset.deck);
    }));

    // Gen 9: Custom school wrong-question modal
    document.getElementById('open-custom-wrong-btn')?.addEventListener('click', () => {
      document.getElementById('custom-wrong-form').reset();
      document.getElementById('custom-wrong-dialog').showModal();
    });
    document.getElementById('custom-wrong-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const sub = document.getElementById('cw-sub').value;
      const stem = document.getElementById('cw-stem').value.trim();
      const right = document.getElementById('cw-right').value.trim();
      const d1 = document.getElementById('cw-d1').value.trim();
      const d2 = document.getElementById('cw-d2').value.trim();
      const explain = document.getElementById('cw-explain').value.trim() || `正确答案是：${right}`;
      if (!stem || !right || !d1) { ctx.notify('请填写题干、正确答案和至少 1 个干扰选项！'); return; }
      const subLbl = sub === 'bio' ? '🧬 生物(北师大·自录)' : sub === 'geo' ? '🌍 地理(人教·自录)' : '🏛️ 历史(统编·自录)';
      const opts = ctx.shuffle([right, d1, ...(d2 ? [d2] : [])]);
      const s = ctx.getState();
      s.wrongs.unshift({
        id: 'cw_' + Date.now(), lessonId: sub === 'bio' ? 'b1' : sub === 'geo' ? 'g1' : 'h1',
        subjectLabel: subLbl, lessonTitle: '学校作业/月考自录错题',
        stem, options: opts, answer: right,
        hints: [`提示 1：回忆学校试卷讲评要点。`, `提示 2：${explain}`, `提示 3：选「${right}」！`],
        explain, fixed: false
      });
      ctx.saveChildState();
      document.getElementById('custom-wrong-dialog').close();
      ctx.renderWrongs();
      ctx.notify('📝 已将学校错题收录进错题攻坚营，修好同样赚 +20 积分！');
    });
  }

  return {
    init,
    applyTheme,
    cycleTheme,
    getRankInfo,
    renderSprintPlanner,
    renderRadioPlayer,
    stopRadio,
    renderCheatWall,
    startMatchRound,
    renderMatchGame,
    renderBlitzGame,
    stopBlitz,
    renderParentPrescription,
    renderFamilyLeaderboard,
    buildFullWeeklyPrintHtml
  };
})();
