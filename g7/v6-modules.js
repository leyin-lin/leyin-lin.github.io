/* ============================================================================
 * 初一生地史逆袭积分屋 v6.0 · 五代迭代核心功能模块
 * - Gen 1 (v2.0): 112 张双面记忆闪卡 (Anki 3级调度) + 核心术语听写纠错擂台
 * - Gen 2 (v3.0): 9 道中考压轴主观大题舱（北师大生物/人教地理/统编12分历史小论文关键词自动踩分）
 * - Gen 3 (v4.0): 番茄专注自习室 (15/25 分钟倒计时 + 专注累计/连续打卡)
 * - Gen 4 (v5.0): 拼多多主心愿进度条 + 家庭每周挑战合约 + 亲子双向温暖夸夸留言板
 * - Gen 5 (v6.0): 六维能力掌握 SVG 雷达图 + 28 课热力矩阵 + 历次模考成绩 SVG 趋势折线图
 * ============================================================================ */

window.NP_G7_V6 = (function () {
  let ctx = null;
  let fcSub = 'all';
  let fcIdx = 0;
  let fcFlipped = false;
  let dictIdx = 0;
  let esSub = 'all';
  let activeEssayId = 'es_b1';

  // Pomodoro state
  let pomoMins = 25;
  let pomoLeft = 25 * 60;
  let pomoTimer = null;

  function buildFlashcards() {
    const cards = [];
    (ctx.ALL_LESSONS || []).forEach((l) => {
      (l.conceptCards || []).forEach((c, i) => {
        cards.push({
          id: `fc_${l.id}_c${i}`, subject: l.subject, subjectLabel: l.subjectLabel,
          termLabel: l.termLabel, front: `【${l.termLabel}·${l.subjectLabel}】${c.title}`,
          back: c.text, lessonTitle: l.title
        });
      });
      cards.push({
        id: `fc_${l.id}_mem`, subject: l.subject, subjectLabel: l.subjectLabel,
        termLabel: l.termLabel, front: `🌟 必背金句：${l.title}`,
        back: l.memoryLine, lessonTitle: l.title
      });
    });
    return cards;
  }

  function buildDictationPool() {
    const seen = new Set();
    const pool = [];
    (ctx.ALL_LESSONS || []).forEach((l) => {
      (l.practice || []).forEach((q) => {
        if (q.fillKeyword && !seen.has(q.fillKeyword)) {
          seen.add(q.fillKeyword);
          pool.push({
            word: q.fillKeyword,
            stem: q.stem,
            explain: q.explain,
            subjectLabel: l.subjectLabel,
            termLabel: l.termLabel
          });
        }
      });
    });
    return pool;
  }

  function formatClock(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  /* ==================== GEN 1: FLASHCARDS & DICTATION ==================== */
  function renderFlashcards() {
    const host = document.getElementById('fc-stage-host');
    if (!host || !ctx) return;
    const state = ctx.getState();
    const allCards = buildFlashcards();
    const list = allCards.filter((c) => fcSub === 'all' || c.subject === fcSub);
    // Prioritize unmastered/forgot cards first
    const ordered = [...list].sort((a, b) => {
      const sa = state.flashStatus?.[a.id] || 0; // 0=new, 1=forgot, 2=fuzzy, 3=known
      const sb = state.flashStatus?.[b.id] || 0;
      const prio = (x) => (x === 1 ? 0 : x === 2 ? 1 : x === 0 ? 2 : 3);
      return prio(sa) - prio(sb);
    });
    if (!ordered.length) { host.innerHTML = '<p class="muted-text">暂无闪卡。</p>'; return; }
    const card = ordered[fcIdx % ordered.length];
    const knownCnt = allCards.filter((c) => (state.flashStatus?.[c.id] || 0) === 3).length;
    document.getElementById('fc-prog-text').textContent = `全库 ${allCards.length} 张闪卡，已标熟 ${knownCnt} 张（标熟 +3 分，每日上限 +30 分）！`;

    host.innerHTML = '';
    const box = document.createElement('div');
    box.className = `flashcard-stage${fcFlipped ? ' is-flipped' : ''}`;
    box.setAttribute('role', 'button');
    box.setAttribute('tabindex', '0');
    box.innerHTML = `
      <div class="lesson-card-top">
        <span class="pill-tag pill-tag--blue">${card.termLabel} · ${card.subjectLabel}</span>
        <span class="pill-tag pill-tag--amber">${fcFlipped ? '已翻看答案' : '👆 点卡片翻面背口诀'}</span>
      </div>
      <div class="fc-front">${card.front}</div>
      ${fcFlipped ? `<div class="fc-back">💡 ${card.back}</div>` : '<div style="font-size:0.86rem; color:var(--text-muted);">先在心里默背一遍，再点击卡片翻面核对！</div>'}
    `;
    const flip = () => { fcFlipped = !fcFlipped; renderFlashcards(); };
    box.addEventListener('click', flip);
    box.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    host.appendChild(box);

    const row = document.createElement('div');
    row.className = 'btn-row';
    row.style.marginTop = '0.75rem';
    [
      { lvl: 1, txt: '😵 忘了（马上重背）', cls: 'btn--amber' },
      { lvl: 2, txt: '🤔 有点模糊', cls: '' },
      { lvl: 3, txt: '😎 秒会标熟 (+3分)', cls: 'btn--green' }
    ].forEach((act) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `btn btn--sm ${act.cls}`.trim();
      b.textContent = act.txt;
      b.addEventListener('click', () => {
        state.flashStatus = state.flashStatus || {};
        const prev = state.flashStatus[card.id] || 0;
        state.flashStatus[card.id] = act.lvl;
        if (act.lvl === 3 && prev !== 3) {
          const day = ctx.todayStr();
          state.dailyFlashPaid = state.dailyFlashPaid || {};
          const used = state.dailyFlashPaid[day] || 0;
          if (used + 3 <= 30) {
            state.dailyFlashPaid[day] = used + 3;
            ctx.changePoints(3, `🃏 闪卡标熟【${card.front.slice(0, 18)}】`);
            ctx.playChime('ok');
          } else { ctx.saveChildState(); }
        } else { ctx.saveChildState(); }
        fcFlipped = false;
        fcIdx++;
        renderFlashcards();
      });
      row.appendChild(b);
    });
    host.appendChild(row);
  }

  function renderDictation() {
    const host = document.getElementById('dict-stage-host');
    if (!host || !ctx) return;
    const pool = buildDictationPool();
    if (!pool.length) return;
    const item = pool[dictIdx % pool.length];
    document.getElementById('dict-prog-text').textContent = `高频易错词库共 ${pool.length} 词 · 当前第 ${(dictIdx % pool.length) + 1} 词（写对 +5 分，防考场写错别字）`;

    host.innerHTML = '';
    const st = document.createElement('p');
    st.className = 'q-stem';
    st.style.fontSize = '0.98rem';
    st.textContent = `【${item.termLabel}·${item.subjectLabel}】${item.stem}`;
    const hint = document.createElement('p');
    hint.className = 'muted-text';
    hint.style.marginBottom = '0.55rem';
    hint.textContent = `提示：核心专有名词共 ${item.word.length} 个字（例如首字“${item.word[0]}”）。`;

    const form = document.createElement('form');
    form.className = 'btn-row';
    const lbl = document.createElement('label');
    lbl.htmlFor = 'dict-word-input'; lbl.className = 'visually-hidden'; lbl.textContent = '输入核心术语默写词';
    const inp = document.createElement('input');
    inp.type = 'text'; inp.id = 'dict-word-input'; inp.name = 'dictWord';
    inp.className = 'fill-input'; inp.autocomplete = 'off'; inp.spellcheck = false;
    inp.placeholder = `默写 ${item.word.length} 字专有名词`;
    const sub = document.createElement('button');
    sub.type = 'submit'; sub.className = 'btn btn--green'; sub.textContent = '核对字形';
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button'; nextBtn.className = 'btn btn--sm'; nextBtn.textContent = '换一词 ➡';
    nextBtn.addEventListener('click', () => { dictIdx++; renderDictation(); });
    form.append(lbl, inp, sub, nextBtn);

    const fb = document.createElement('div');
    fb.hidden = true;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = inp.value.trim();
      if (!val) { ctx.notify('请先默写词语再核对！'); inp.focus(); return; }
      const norm = (s) => s.replace(/[\s《》""''()（）]/g, '');
      const u = norm(val);
      const t = norm(item.word);
      const ok = u === t;
      fb.hidden = false;
      fb.className = `fb-box ${ok ? 'fb-box--ok' : 'fb-box--warm'}`;
      if (ok) {
        const state = ctx.getState();
        state.dictPaid = state.dictPaid || {};
        if (!state.dictPaid[item.word]) {
          state.dictPaid[item.word] = true;
          ctx.changePoints(5, `✍️ 核心词默写零错字【${item.word}】`);
          ctx.playChime('ok');
        }
        fb.innerHTML = `✅ 一字不差！标准写法：<strong>${item.word}</strong>（${item.explain}）`;
      } else {
        const diffHtml = [...t].map((ch, i) => `<span class="${u[i] === ch ? 'char-ok' : 'char-bad'}">${ch}</span>`).join('');
        fb.innerHTML = `💡 发现错别字或漏字！你写了「${val}」，逐字对比标准写法：<div class="dict-diff">${diffHtml}</div>`;
      }
    });
    host.append(st, hint, form, fb);
  }

  /* ==================== GEN 2: FUJIAN CAPSTONE ESSAY RUBRIC SCORER ==================== */
  function renderEssayArena() {
    const picker = document.getElementById('essay-picker-bar');
    const host = document.getElementById('essay-stage-host');
    if (!picker || !host || !ctx) return;
    const essays = (window.NP_G7_ESSAYS || []).filter((e) => esSub === 'all' || e.subject === esSub);
    if (!essays.length) return;
    if (!essays.some((e) => e.id === activeEssayId)) activeEssayId = essays[0].id;
    const state = ctx.getState();
    const solvedMap = state.essaysSolved || {};

    picker.innerHTML = '';
    essays.forEach((e) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `chip-btn`;
      b.setAttribute('aria-pressed', String(e.id === activeEssayId));
      const best = solvedMap[e.id];
      b.textContent = `${best != null ? '✅' : '📝'} ${e.subjectLabel} · ${e.title.split('：')[1] || e.title}${best != null ? ` (${best}/${e.maxScore}分)` : ''}`;
      b.addEventListener('click', () => { activeEssayId = e.id; renderEssayArena(); });
      picker.appendChild(b);
    });

    const es = essays.find((e) => e.id === activeEssayId) || essays[0];
    host.innerHTML = '';
    const hdr = document.createElement('div');
    hdr.className = 'card-head-row';
    hdr.innerHTML = `<h3 style="margin:0;">${es.title}</h3><span class="pill-tag pill-tag--purple">满分 ${es.maxScore} 分 · 达标 +35 积分</span>`;

    const mat = document.createElement('div');
    mat.className = 'essay-material';
    mat.textContent = es.material;

    const qEl = document.createElement('p');
    qEl.className = 'q-stem';
    qEl.style.fontSize = '1rem';
    qEl.textContent = es.question;

    const form = document.createElement('form');
    const fg = document.createElement('div');
    fg.className = 'fg';
    const lbl = document.createElement('label');
    lbl.htmlFor = 'essay-ans-input';
    lbl.textContent = '✍️ 写下你的完整作答（系统将按初中中考采分关键词自动逐点打分）：';
    const ta = document.createElement('textarea');
    ta.id = 'essay-ans-input'; ta.name = 'essayAnswer'; ta.autocomplete = 'off';
    ta.placeholder = es.placeholder;
    fg.append(lbl, ta);

    const btnRow = document.createElement('div');
    btnRow.className = 'btn-row';
    const sub = document.createElement('button');
    sub.type = 'submit'; sub.className = 'btn btn--green'; sub.textContent = '✅ 提交并按中考采分点阅卷';
    const peek = document.createElement('button');
    peek.type = 'button'; peek.className = 'btn btn--amber btn--sm'; peek.textContent = '👀 看满分范文与踩分公式';
    btnRow.append(sub, peek);
    form.append(fg, btnRow);

    const resBox = document.createElement('div');
    resBox.hidden = true;
    resBox.style.marginTop = '0.85rem';

    peek.addEventListener('click', () => {
      resBox.hidden = false;
      resBox.innerHTML = `<div class="model-box"><strong>🏆 初中中考满分范文参考：</strong>\n${es.modelAnswer}</div>`;
    });

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const ans = ta.value.trim();
      if (ans.length < 8) { ctx.notify('请至少写出核心思路（8字以上）再提交阅卷！'); ta.focus(); return; }
      const normAns = ans.replace(/\s+/g, '').toLowerCase();
      let got = 0;
      const rows = es.rubric.map((r) => {
        const hit = r.keywords.some((kw) => normAns.includes(kw.toLowerCase()));
        if (hit) got += r.points;
        return { ...r, hit };
      });
      const pass = got >= Math.ceil(es.maxScore * 0.6);
      state.essaysSolved = state.essaysSolved || {};
      const prev = state.essaysSolved[es.id];
      if (pass) {
        state.essaysSolved[es.id] = Math.max(prev || 0, got);
        if (prev == null) {
          ctx.changePoints(35, `📝 攻克中考压轴大题【${es.title.slice(0, 18)}】(${got}/${es.maxScore}分)`);
          ctx.playChime('win');
          ctx.notify(`🏆 压轴大题得分 ${got}/${es.maxScore} 分！收获 +35 积分！`);
        } else { ctx.saveChildState(); ctx.playChime('ok'); }
        checkWeeklyContractAuto();
      }
      resBox.hidden = false;
      resBox.innerHTML = `
        <div class="fb-box ${pass ? 'fb-box--ok' : 'fb-box--warm'}" style="margin-top:0;">
          <strong>${pass ? '🏆 中考踩分达标！' : '💪 差一点达标，看下面漏掉的踩分点补齐重写！'} 得分：${got} / ${es.maxScore} 分</strong>
        </div>
        <div class="rubric-list">
          ${rows.map((r) => `<div class="rubric-item ${r.hit ? 'rubric-item--hit' : 'rubric-item--miss'}"><span>${r.hit ? '✅ 已踩中' : '⚠️ 漏写要点'}：${r.label}</span><span>${r.hit ? `+${r.points}` : `0 / ${r.points}`} 分</span></div>`).join('')}
        </div>
        <div class="model-box"><strong>🏆 满分范文对照：</strong>\n${es.modelAnswer}</div>
      `;
    });
    host.append(hdr, mat, qEl, form, resBox);
  }

  /* ==================== GEN 3: POMODORO FOCUS STUDIO ==================== */
  function updatePomoUI() {
    const clk = document.getElementById('pomo-clock');
    const tag = document.getElementById('pomo-stats-tag');
    const tbtn = document.getElementById('pomo-toggle-btn');
    if (clk) clk.textContent = formatClock(pomoLeft);
    if (tbtn) tbtn.textContent = pomoTimer ? '⏸ 暂停专注' : '▶ 开始专注';
    if (tag && ctx) {
      const s = ctx.getState();
      tag.textContent = `累计专注 ${s.focusMinutes || 0} 分钟 · 坚持打卡 ${(s.activeDays || []).length} 天🔥`;
    }
  }

  function completePomodoro(mins) {
    if (pomoTimer) { clearInterval(pomoTimer); pomoTimer = null; }
    const s = ctx.getState();
    s.focusMinutes = (s.focusMinutes || 0) + mins;
    s.pomoCount = (s.pomoCount || 0) + 1;
    ctx.changePoints(15, `🍅 完成 ${mins} 分钟番茄专注自习`);
    ctx.playChime('win');
    ctx.notify(`🍅 太棒了！完成 ${mins} 分钟专注自习，奖励 +15 积分！`);
    pomoLeft = pomoMins * 60;
    updatePomoUI();
  }

  /* ==================== GEN 4: MAIN GOAL, WEEKLY CONTRACT & PRAISE NOTES ==================== */
  function renderMainGoalBanner() {
    const el = document.getElementById('child-goal-banner');
    if (!el || !ctx) return;
    const s = ctx.getState();
    const fs = ctx.getFamilySettings();
    const rate = fs.pointsPerYuan || 10;
    const allRewards = [...ctx.DEFAULT_REWARDS, ...(fs.customWishes || [])];
    const target = allRewards.find((r) => r.id === s.mainGoalId) || allRewards[0];
    if (!target) { el.hidden = true; return; }
    const need = target.pointsOverride || Math.round(target.yuan * rate);
    const pct = Math.min(100, Math.round((s.points / Math.max(1, need)) * 100));
    const remain = Math.max(0, need - s.points);
    el.hidden = false;
    el.innerHTML = `
      <div class="card-head-row" style="margin-bottom:0.35rem;">
        <strong style="color:#9a3412;">🎯 我的拼多多头号心愿：${target.icon || '🎁'} ${target.name}（¥${target.yuan} · 需 ${need} 分）</strong>
        <span class="pill-tag ${remain === 0 ? 'pill-tag--green' : 'pill-tag--orange'}">${remain === 0 ? '🎉 积分已攒够！马上去兑奖' : `已完成 ${pct}% · 还差 ${remain} 分`}</span>
      </div>
      <div class="progress-track" style="margin:0.25rem 0 0;"><div class="progress-fill" style="width:${pct}%; background:linear-gradient(90deg,#f59e0b,#ea580c);"></div></div>
    `;
  }

  function getContractProgress(prof) {
    const c = prof.weeklyContract;
    if (!c) return null;
    const curLessons = Object.keys(prof.mastered || {}).length - (c.baseLessons || 0);
    const curEssays = Object.keys(prof.essaysSolved || {}).length - (c.baseEssays || 0);
    const okL = Math.max(0, curLessons);
    const okE = Math.max(0, curEssays);
    const lPct = c.targetLessons > 0 ? Math.min(1, okL / c.targetLessons) : 1;
    const ePct = c.targetEssays > 0 ? Math.min(1, okE / c.targetEssays) : 1;
    const totalPct = Math.round(((lPct + ePct) / 2) * 100);
    const achieved = okL >= c.targetLessons && okE >= c.targetEssays;
    return { ...c, okL, okE, totalPct, achieved };
  }

  function checkWeeklyContractAuto() {
    if (!ctx) return;
    const s = ctx.getState();
    const prog = getContractProgress(s);
    if (prog && prog.achieved && !s.weeklyContract.claimed) {
      s.weeklyContract.claimed = true;
      ctx.changePoints(prog.bonusPoints, `🤝 达成家庭每周挑战合约大奖！`);
      ctx.playChime('win');
      ctx.notify(`🏆 恭喜达成本周家庭挑战合约！自动发放额外奖励 +${prog.bonusPoints} 积分！`);
    }
  }

  function renderWeeklyContractChild() {
    const el = document.getElementById('child-contract-banner');
    if (!el || !ctx) return;
    const s = ctx.getState();
    const prog = getContractProgress(s);
    if (!prog) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = `
      <div class="card-head-row" style="margin-bottom:0.35rem;">
        <strong style="color:#166534;">🤝 本周家庭挑战合约（达标额外奖 +${prog.bonusPoints} 分！）</strong>
        <span class="pill-tag ${prog.claimed ? 'pill-tag--green' : 'pill-tag--blue'}">${prog.claimed ? '🏆 已达成并领奖' : `进度 ${prog.totalPct}%`}</span>
      </div>
      <div style="font-size:0.88rem; font-weight:700;">通关新课：${prog.okL} / ${prog.targetLessons} 课　｜　攻克压轴大题：${prog.okE} / ${prog.targetEssays} 题</div>
      <div class="progress-track" style="margin:0.35rem 0 0;"><div class="progress-fill" style="width:${prog.totalPct}%;"></div></div>
    `;
  }

  function renderPraiseInboxChild() {
    const el = document.getElementById('child-praise-inbox');
    if (!el || !ctx) return;
    const s = ctx.getState();
    const parentNotes = (s.familyNotes || []).filter((n) => n.from === 'parent');
    if (!parentNotes.length) { el.hidden = true; return; }
    const latest = parentNotes[0];
    el.hidden = false;
    el.innerHTML = '';
    const top = document.createElement('div');
    top.className = 'card-head-row';
    top.style.marginBottom = '0.25rem';
    top.innerHTML = `<strong style="color:#9d174d;">💌 来自「${latest.author}」的温暖夸夸便签（${latest.time}）</strong><span class="pill-tag pill-tag--purple">共 ${parentNotes.length} 条鼓励</span>`;
    const msg = document.createElement('p');
    msg.style.margin = '0 0 0.45rem'; msg.style.fontWeight = '800'; msg.textContent = latest.text;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'btn btn--sm btn--blue'; btn.textContent = '💬 去给爸妈回一句打卡心得';
    btn.addEventListener('click', () => ctx.showChildView('mall'));
    el.append(top, msg, btn);
  }

  /* ==================== GEN 5: 6-AXIS SVG RADAR, 28-HEATMAP & EXAM TREND SVG ==================== */
  function renderRadarSvg(prof) {
    const axes = [
      { lbl: '生物七上', sub: 'bio', term: 'up' },
      { lbl: '生物七下', sub: 'bio', term: 'down' },
      { lbl: '地理七上', sub: 'geo', term: 'up' },
      { lbl: '地理七下', sub: 'geo', term: 'down' },
      { lbl: '历史七上', sub: 'his', term: 'up' },
      { lbl: '历史七下', sub: 'his', term: 'down' }
    ];
    const cx = 175, cy = 112, R = 74;
    const vals = axes.map((a) => {
      const ls = (ctx.ALL_LESSONS || []).filter((l) => l.subject === a.sub && l.term === a.term);
      const done = ls.filter((l) => prof.mastered?.[l.id]).length;
      return ls.length ? Math.round((done / ls.length) * 100) : 0;
    });
    const pt = (i, r) => {
      const ang = (Math.PI * 2 * i) / 6 - Math.PI / 2;
      return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
    };
    const gridPolys = [0.33, 0.66, 1].map((k) => {
      const pts = axes.map((_, i) => pt(i, R * k).map((v) => v.toFixed(1)).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="#cbd5e1" stroke-width="1.2"/>`;
    }).join('');
    const spokes = axes.map((_, i) => {
      const [x, y] = pt(i, R);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1.2"/>`;
    }).join('');
    const dataPts = vals.map((v, i) => pt(i, Math.max(10, (v / 100) * R)).map((n) => n.toFixed(1)).join(',')).join(' ');
    const labels = axes.map((a, i) => {
      const [x, y] = pt(i, R + 24);
      return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">${a.lbl} ${vals[i]}%</text>`;
    }).join('');
    return `<svg class="radar-svg" viewBox="0 0 350 226" role="img" aria-label="初一生物地理历史上下册六维掌握能力雷达图">
      ${gridPolys}${spokes}
      <polygon points="${dataPts}" fill="rgba(124,58,237,0.22)" stroke="#7c3aed" stroke-width="2.6"/>
      ${vals.map((v, i) => { const [x, y] = pt(i, Math.max(10, (v / 100) * R)); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#7c3aed"/>`; }).join('')}
      ${labels}
    </svg>`;
  }

  function renderHeatmap(host, prof, onClickLesson) {
    host.innerHTML = '';
    (ctx.ALL_LESSONS || []).forEach((l) => {
      const done = Boolean(prof.mastered?.[l.id]);
      const weak = (prof.weakLessons || []).includes(l.id) && !done;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `heat-cell${done ? ' heat-cell--done' : weak ? ' heat-cell--weak' : ''}`;
      b.title = `${l.title}（${done ? '已通关' : weak ? '薄弱优先' : '未开始'}）`;
      b.innerHTML = `<span>${l.icon} ${l.id.toUpperCase()}</span><span style="font-size:0.66rem; font-weight:700;">${done ? '已过' : weak ? '补洞' : '待学'}</span>`;
      b.addEventListener('click', () => onClickLesson(l));
      host.appendChild(b);
    });
  }

  function renderExamTrendSvg(prof) {
    const hist = (prof.examHistory || []).slice(-8);
    if (!hist.length) {
      return '<p class="muted-text" style="margin:0;">孩子尚未在考场交卷；完成任意常规/15分钟限时模考后，这里自动绘制成绩进步曲线！</p>';
    }
    const W = 360, H = 136, padL = 34, padR = 16, padT = 18, padB = 26;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const pts = hist.map((h, i) => {
      const x = hist.length === 1 ? padL + innerW / 2 : padL + (i / (hist.length - 1)) * innerW;
      const y = padT + (1 - Math.max(0, Math.min(100, h.score)) / 100) * innerH;
      return { x, y, ...h };
    });
    const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    return `<svg class="trend-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="孩子历次生地史模考成绩趋势折线图">
      <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="#e2e8f0" stroke-dasharray="3 3"/>
      <line x1="${padL}" y1="${padT + innerH * 0.4}" x2="${W - padR}" y2="${padT + innerH * 0.4}" stroke="#fde68a" stroke-dasharray="4 3"/>
      <line x1="${padL}" y1="${padT + innerH}" x2="${W - padR}" y2="${padT + innerH}" stroke="#cbd5e1"/>
      <text x="6" y="${padT + 4}" font-size="10" fill="#64748b">100</text>
      <text x="10" y="${padT + innerH * 0.4 + 4}" font-size="10" fill="#b45309">60</text>
      <text x="16" y="${padT + innerH + 4}" font-size="10" fill="#64748b">0</text>
      ${pts.length > 1 ? `<polyline points="${poly}" fill="none" stroke="#0284c7" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
      ${pts.map((p, i) => `
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="${p.score >= 80 ? '#16a34a' : '#ea580c'}"/>
        <text x="${p.x.toFixed(1)}" y="${(p.y - 8).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">${p.score}分</text>
        <text x="${p.x.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="9" fill="#64748b">第${i + 1}场</text>
      `).join('')}
    </svg>`;
  }

  function renderParentPraiseBoard(prof, onSendNote) {
    const qHost = document.getElementById('po-praise-quick-chips');
    const hHost = document.getElementById('po-notes-history');
    if (!qHost || !hHost) return;
    qHost.innerHTML = '';
    (window.NP_G7_PRAISE_TEMPLATES || []).slice(0, 4).forEach((tpl) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'quick-chip';
      b.textContent = tpl.slice(0, 18) + '…';
      b.title = tpl;
      b.addEventListener('click', () => onSendNote(tpl));
      qHost.appendChild(b);
    });

    hHost.innerHTML = '';
    const notes = (prof.familyNotes || []).slice(0, 6);
    if (!notes.length) {
      hHost.innerHTML = '<p class="muted-text" style="margin:0;">暂无留言，点上方夸夸捷径一键发送鼓励给孩子吧！</p>';
      return;
    }
    notes.forEach((n) => {
      const d = document.createElement('div');
      d.className = `note-item ${n.from === 'parent' ? 'note-item--parent' : 'note-item--child'}`;
      d.innerHTML = `<strong>${n.from === 'parent' ? '💌 家长' : '💬 孩子'}（${n.author} · ${n.time}）：</strong>${n.text}`;
      hHost.appendChild(d);
    });
  }

  function init(bridge) {
    ctx = bridge;

    // Gen 1 sub-toggles
    document.querySelectorAll('.fc-sub-btn').forEach((b) => b.addEventListener('click', () => {
      fcSub = b.dataset.sub; fcIdx = 0; fcFlipped = false;
      document.querySelectorAll('.fc-sub-btn').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.sub === fcSub)));
      renderFlashcards();
    }));
    document.getElementById('dict-speak-btn')?.addEventListener('click', () => {
      const pool = buildDictationPool();
      const item = pool[dictIdx % pool.length];
      if (item && window.speechSynthesis) {
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(`${item.stem}。请默写${item.word.length}个字的专有名词。`);
          u.lang = 'zh-CN'; u.rate = 0.92;
          window.speechSynthesis.speak(u);
        } catch (_) {}
      }
    });

    // Gen 2 sub-filter
    document.querySelectorAll('.es-sub-btn').forEach((b) => b.addEventListener('click', () => {
      esSub = b.dataset.sub;
      document.querySelectorAll('.es-sub-btn').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.sub === esSub)));
      renderEssayArena();
    }));

    // Gen 3 Pomodoro controls
    document.querySelectorAll('.pomo-dur-btn').forEach((b) => b.addEventListener('click', () => {
      if (pomoTimer) { clearInterval(pomoTimer); pomoTimer = null; }
      pomoMins = Number(b.dataset.mins) || 25;
      pomoLeft = pomoMins * 60;
      document.querySelectorAll('.pomo-dur-btn').forEach((x) => x.classList.toggle('btn--blue', Number(x.dataset.mins) === pomoMins));
      updatePomoUI();
    }));
    document.getElementById('pomo-toggle-btn')?.addEventListener('click', () => {
      if (pomoTimer) {
        clearInterval(pomoTimer); pomoTimer = null; updatePomoUI();
      } else {
        pomoTimer = setInterval(() => {
          pomoLeft--;
          if (pomoLeft <= 0) completePomodoro(pomoMins);
          else updatePomoUI();
        }, 1000);
        updatePomoUI();
      }
    });
    document.getElementById('pomo-reset-btn')?.addEventListener('click', () => {
      if (pomoTimer) { clearInterval(pomoTimer); pomoTimer = null; }
      pomoLeft = pomoMins * 60;
      updatePomoUI();
    });
  }

  return {
    init,
    renderFlashcards,
    renderDictation,
    renderEssayArena,
    updatePomoUI,
    completePomodoro,
    renderMainGoalBanner,
    renderWeeklyContractChild,
    getContractProgress,
    checkWeeklyContractAuto,
    renderPraiseInboxChild,
    renderRadarSvg,
    renderHeatmap,
    renderExamTrendSvg,
    renderParentPraiseBoard
  };
})();
