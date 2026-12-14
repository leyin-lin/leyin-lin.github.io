/* ============================================================================
 * 中班奇妙科普乐园 v4.0 扩展：中班分步教学 + 思维提高 + 拼多多积分兑玩具商城
 * ============================================================================ */
(() => {
  'use strict';

  const V4_KEY = 'k2_preschool_v4_points';

  const COURSES = [
    {
      id: 'kt1', track: 'teach', trackLbl: '🌱 基础教学', icon: '🍓', title: '10 以内数物对应与分合',
      tip: '伸出小食指点一个数一个！6 颗草莓可以分成 2 和 4，也可以分成 3 和 3，合起来还是 6 颗！',
      q: '盘子里有 6 颗草莓，给熊大 2 颗，还剩几颗给熊二？',
      opts: ['4 颗', '3 颗', '5 颗'], ans: '4 颗',
      hints: ['提示 1：伸出 6 根手指，弯下去 2 根数一数！', '提示 2：6 减去 2 等于 4！', '提示 3：选“4 颗”！'],
      explain: '6 可以分成 2 和 4，所以还剩 4 颗！'
    },
    {
      id: 'kt2', track: 'teach', trackLbl: '🌱 基础教学', icon: '🎨', title: '图形颜色分类与规律接龙',
      tip: '唱出图案的小节奏：红黄红黄、猫狗猫狗，马上猜出下一个！',
      q: '小彩旗排队：🔴 🟡 🔴 🟡 🔴 （  ），下一个是什么颜色？',
      opts: ['🟡 黄色', '🔴 红色', '🔵 蓝色'], ans: '🟡 黄色',
      hints: ['提示 1：大声唱：红、黄、红、黄、红……', '提示 2：红色后面永远是黄色！', '提示 3：选“🟡 黄色”！'],
      explain: 'AB 交替规律，红色后面是黄色！'
    },
    {
      id: 'kt3', track: 'teach', trackLbl: '🌱 基础教学', icon: '🗣️', title: '生活象形字与说完整句',
      tip: '日像太阳、月像月亮、山像三座山峰！说话要说清“谁 + 在哪 + 干什么”！',
      q: '妈妈问你在公园玩什么，哪一句说得最完整？',
      opts: ['我在公园里开心地荡秋千！', '秋千。', '玩。'], ans: '我在公园里开心地荡秋千！',
      hints: ['提示 1：要有“我（谁）+ 公园（在哪）+ 荡秋千（干什么）”。', '提示 2：第一句完整又有礼貌！', '提示 3：选第一项！'],
      explain: '说出“谁+在哪+干什么”就是棒棒的完整句！'
    },
    {
      id: 'kt4', track: 'teach', trackLbl: '🌱 基础教学', icon: '🍎', title: '中班英语启蒙 6 个老朋友',
      tip: 'cat 小猫、dog 小狗、duck 小鸭、apple 苹果、banana 香蕉、Hello 你好！',
      q: '在水里嘎嘎叫的小鸭子 🦆，英文单词是哪一个？',
      opts: ['duck', 'cat', 'apple'], ans: 'duck',
      hints: ['提示 1：cat 是小猫，apple 是苹果。', '提示 2：duck 就是小鸭子！', '提示 3：选 duck！'],
      explain: 'duck = 小鸭子！'
    },
    {
      id: 'kb1', track: 'boost', trackLbl: '🚀 思维提高', icon: '🧊', title: '提高 1：积木躲猫猫空间数数',
      tip: '上面叠着的积木不会飞，它正下方一定藏着 1 块支撑它的积木！一层一层数！',
      q: '积木塔底层有 3 块（其中 1 块被压在下面），上面叠了 1 块，一共几块？',
      opts: ['4 块', '3 块', '5 块'], ans: '4 块',
      hints: ['提示 1：底层 3 块 + 顶层 1 块。', '提示 2：3 + 1 = 4 块！', '提示 3：选“4 块”！'],
      explain: '分层数数不漏掉躲猫猫的积木：3+1=4 块！'
    },
    {
      id: 'kb2', track: 'boost', trackLbl: '🚀 思维提高', icon: '⚖️', title: '提高 2：跷跷板轻重与等量代换',
      tip: '1 颗大草莓和 2 颗小蓝莓一样重，那 2 颗大草莓就能换成 4 颗小蓝莓！',
      q: '1 只小鸭和 2 只小鸡一样重，那么 3 只小鸭和几只小鸡一样重？',
      opts: ['6 只小鸡', '4 只小鸡', '5 只小鸡'], ans: '6 只小鸡',
      hints: ['提示 1：1 只换 2 只，3 只换三份 2 只！', '提示 2：2 + 2 + 2 = 6 只！', '提示 3：选“6 只小鸡”！'],
      explain: '等量代换：2 + 2 + 2 = 6 只小鸡！'
    },
    {
      id: 'kb3', track: 'boost', trackLbl: '🚀 思维提高', icon: '🎬', title: '提高 3：故事排序与因果表达',
      tip: '按先后顺序：先…… 接着…… 最后……；讲道理用“因为……所以……”。',
      q: '小熊画画：①涂上漂亮颜色 ②拿出画纸和彩笔 ③开心送给妈妈。正确顺序是？',
      opts: ['② → ① → ③', '① → ② → ③', '③ → ① → ②'], ans: '② → ① → ③',
      hints: ['提示 1：先拿工具（②），再涂颜色（①），最后送给妈妈（③）。', '提示 2：顺序是 ② → ① → ③！', '提示 3：选第一项！'],
      explain: '准备工具 → 画画涂色 → 分享送礼！'
    },
    {
      id: 'kb4', track: 'boost', trackLbl: '🚀 思维提高', icon: '🎭', title: '提高 4：看图创编与高情商表达',
      tip: '生气难过时深呼吸，把心里感受用话讲出来，小伙伴和爸妈都会拥抱你！',
      q: '搭好的积木城堡不小心倒了，怎样做最勇敢聪明？',
      opts: ['深呼吸说：“我有点难过，休息一下再搭！”', '大哭大闹把积木全扔掉'], ans: '深呼吸说：“我有点难过，休息一下再搭！”',
      hints: ['提示 1：说出心里感受比发脾气更棒！', '提示 2：深呼吸重新来过最勇敢！', '提示 3：选第一项！'],
      explain: '学会表达情绪是超棒的成长提高！'
    }
  ];

  const DEFAULT_GIFTS = [
    { id: 'pg1', icon: '🌟', name: '拼多多立体泡泡贴纸 / 小印章', yuan: 2, desc: '仅限拼多多 · 20 积分起兑，当天就能兑！' },
    { id: 'pg2', icon: '🫧', name: '拼多多全自动泡泡机 / 彩泥盒', yuan: 5, desc: '仅限拼多多 · 50 积分轻松换！' },
    { id: 'pg3', icon: '🦕', name: '拼多多小恐龙盲盒 / 磁力片', yuan: 10, desc: '仅限拼多多 · 学完教学+提高课就拿下！' },
    { id: 'pg4', icon: '📖', name: '拼多多科普绘本 / 大颗粒积木桶', yuan: 20, desc: '仅限拼多多 · 中班小达人大奖！' },
    { id: 'pg5', icon: '🚒', name: '拼多多声光工程车 / 过家家礼盒', yuan: 35, desc: '仅限拼多多 · 坚持打卡终极大奖！' }
  ];

  function nowStr() {
    const d = new Date();
    return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function loadData() {
    const def = { points: 0, rate: 10, pin: '1234', syncedStars: 0, done: {}, wishes: [], vouchers: [], ledger: [] };
    try {
      const raw = localStorage.getItem(V4_KEY);
      return raw ? { ...def, ...JSON.parse(raw) } : def;
    } catch (_) { return def; }
  }

  let data = loadData();
  let trackFilter = 'all';
  let activeCourseId = 'kt1';
  let verifyVid = null;

  function save() {
    try { localStorage.setItem(V4_KEY, JSON.stringify(data)); } catch (_) {}
    const pill = document.getElementById('stat-v4-pts');
    if (pill) pill.textContent = String(data.points);
  }

  function addPts(delta, reason) {
    data.points = Math.max(0, data.points + delta);
    data.ledger.unshift({ time: nowStr(), delta, reason });
    if (data.ledger.length > 50) data.ledger.length = 50;
    save();
    renderMall();
  }

  function toast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-shown');
    setTimeout(() => t.classList.remove('is-shown'), 2800);
  }

  /* Sync original preschool stars -> Pinduoduo points (+10 per new star!) */
  function syncOriginalStars() {
    const el = document.getElementById('stat-stars');
    if (!el) return;
    const curStars = Number(el.textContent) || 0;
    if (curStars > data.syncedStars) {
      const diff = curStars - data.syncedStars;
      data.syncedStars = curStars;
      addPts(diff * 10, `奇妙科普课赢得 ${diff} 颗小星星自动折算积分`);
    } else if (curStars < data.syncedStars) {
      data.syncedStars = curStars;
      save();
    }
  }

  function renderTeach() {
    const host = document.getElementById('v4-teach-root');
    if (!host) return;
    const list = COURSES.filter((c) => trackFilter === 'all' || c.track === trackFilter);
    if (!list.some((c) => c.id === activeCourseId)) activeCourseId = list[0].id;
    const cur = COURSES.find((c) => c.id === activeCourseId) || COURSES[0];

    host.innerHTML = '';
    const card = document.createElement('article');
    card.className = 'v4-card v4-card--mint';
    card.innerHTML = `
      <div class="v4-head">
        <div>
          <h2>👩‍🏫 中班分步教学与思维提高课（学完直接赚拼多多积分！）</h2>
          <p style="margin:0.2rem 0 0; color:#475569; font-size:0.92rem;">🌱 基础教学通关 <strong>+30 分</strong> ｜ 🚀 思维提高通关 <strong>+40 分</strong> ｜ 还有 3 级温柔提示不怕答错！</p>
        </div>
        <a class="big-btn big-btn--blue" style="text-decoration:none; min-height:42px; font-size:0.88rem;" href="../index.html">🏠 返回全学段在线首页</a>
      </div>
    `;

    const sub = document.createElement('div'); sub.className = 'v4-subtabs';
    [['all', '✨ 全部 8 课'], ['teach', '🌱 基础教学 (4课)'], ['boost', '🚀 思维提高 (4课)']].forEach(([k, lbl]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'v4-subbtn';
      b.textContent = lbl; b.setAttribute('aria-pressed', String(trackFilter === k));
      b.addEventListener('click', () => { trackFilter = k; renderTeach(); });
      sub.appendChild(b);
    });
    card.appendChild(sub);

    const grid = document.createElement('div'); grid.className = 'v4-grid';
    list.forEach((c) => {
      const done = Boolean(data.done[c.id]);
      const tile = document.createElement('button'); tile.type = 'button';
      tile.className = `v4-tile${c.id === cur.id ? ' v4-tile--active' : ''}${done ? ' v4-tile--done' : ''}`;
      tile.innerHTML = `<div class="v4-row"><span class="v4-tag ${c.track === 'boost' ? 'v4-tag--purple' : 'v4-tag--green'}">${c.trackLbl}</span><span class="v4-tag">${done ? '✅ 已通关' : (c.track === 'boost' ? '+40分' : '+30分')}</span></div><strong>${c.icon} ${c.title}</strong>`;
      tile.addEventListener('click', () => { activeCourseId = c.id; renderTeach(); });
      grid.appendChild(tile);
    });
    card.appendChild(grid);

    // Interactive Teaching + 3-Hint Practice Stage
    const stage = document.createElement('div'); stage.className = 'v4-stage';
    const speakBtn = document.createElement('button'); speakBtn.type = 'button'; speakBtn.className = 'big-btn big-btn--blue';
    speakBtn.style.minHeight = '42px'; speakBtn.style.fontSize = '0.9rem';
    speakBtn.textContent = '🔊 听老师温柔讲解';
    speakBtn.addEventListener('click', () => {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(`${cur.title}。${cur.tip} 现在来试试这道题：${cur.q}`);
      u.lang = 'zh-CN'; u.rate = 0.9; window.speechSynthesis.speak(u);
    });

    let hIdx = 0;
    const hBox = document.createElement('div'); hBox.className = 'v4-hint'; hBox.hidden = true;
    const hBtn = document.createElement('button'); hBtn.type = 'button'; hBtn.className = 'big-btn big-btn--soft';
    hBtn.style.minHeight = '42px'; hBtn.style.fontSize = '0.9rem';
    hBtn.textContent = '💡 请老师给个小提示';
    hBtn.addEventListener('click', () => {
      if (hIdx < cur.hints.length) {
        hIdx++; hBox.hidden = false;
        hBox.innerHTML = cur.hints.slice(0, hIdx).map((x) => `<div>🌟 ${x}</div>`).join('');
      }
    });

    const headRow = document.createElement('div'); headRow.className = 'v4-row'; headRow.style.marginBottom = '0.6rem';
    const titleEl = document.createElement('h3'); titleEl.style.margin = '0'; titleEl.textContent = `${cur.icon} ${cur.title}`;
    const btnGrp = document.createElement('div'); btnGrp.className = 'btn-row'; btnGrp.append(speakBtn, hBtn);
    headRow.append(titleEl, btnGrp);

    const tipP = document.createElement('p'); tipP.style.margin = '0 0 0.65rem'; tipP.style.fontWeight = '700'; tipP.textContent = `👩‍🏫 老师诀窍：${cur.tip}`;
    const qP = document.createElement('p'); qP.style.margin = '0 0 0.5rem'; qP.style.fontWeight = '900'; qP.style.fontSize = '1.06rem'; qP.textContent = `🎯 闯关小练习：${cur.q}`;
    const optsDiv = document.createElement('div'); optsDiv.className = 'v4-opts';
    const fb = document.createElement('div'); fb.hidden = true;

    cur.opts.forEach((opt) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'v4-opt'; b.textContent = opt;
      b.addEventListener('click', () => {
        if (opt === cur.ans) {
          b.classList.add('is-ok');
          const pts = cur.track === 'boost' ? 40 : 30;
          let bonusTxt = '';
          if (!data.done[cur.id]) {
            data.done[cur.id] = true;
            addPts(pts, `中班${cur.trackLbl}通关《${cur.title}》`);
            bonusTxt = `，奖励 +${pts} 积分！`;
            toast(`🎉 通关《${cur.title}》${bonusTxt}`);
            renderTeach();
          }
          fb.hidden = false; fb.className = 'v4-fb v4-fb--ok';
          fb.textContent = `🎉 答对啦${bonusTxt} ${cur.explain}`;
        } else {
          b.classList.add('is-try');
          fb.hidden = false; fb.className = 'v4-fb v4-fb--try';
          fb.textContent = '💛 差一点点！点上面的「💡 请老师给个小提示」再试一次哦！';
        }
      });
      optsDiv.appendChild(b);
    });

    stage.append(headRow, tipP, qP, hBox, optsDiv, fb);
    card.appendChild(stage);
    host.appendChild(card);
  }

  function renderMall() {
    const host = document.getElementById('v4-mall-root');
    if (!host) return;
    host.innerHTML = '';

    const hero = document.createElement('article'); hero.className = 'v4-card v4-card--warm';
    hero.innerHTML = `
      <div class="v4-head">
        <div>
          <h2>🎁 中班宝宝拼多多积分鼓励商城（仅限拼多多）</h2>
          <p style="margin:0.2rem 0 0; color:#78350f; font-size:0.9rem;">玩科普课赚星星（1星=+10分）、完成教学/提高课（+30/+40分）全都自动入账！满 20 分起兑拼多多小礼物，家长默认口令 <code>1234</code> 核销！</p>
        </div>
        <div class="btn-row">
          <button type="button" id="v4-add-wish-btn" class="big-btn big-btn--orange" style="min-height:42px; font-size:0.88rem;">＋ 添加拼多多心愿</button>
          <button type="button" id="v4-admin-btn" class="big-btn big-btn--soft" style="min-height:42px; font-size:0.88rem;">🔑 家长管理(1234)</button>
        </div>
      </div>
      <div class="v4-stats4">
        <div class="v4-stat"><span>当前可用积分</span><strong>${data.points} 分</strong></div>
        <div class="v4-stat"><span>折合拼多多预算</span><strong style="color:#ea580c;">¥ ${(data.points / data.rate).toFixed(1)}</strong></div>
        <div class="v4-stat"><span>兑换平台约定</span><strong style="font-size:0.95rem; color:#9a3412;">🛍️ 仅限拼多多</strong></div>
        <div class="v4-stat"><span>当前积分汇率</span><strong style="font-size:0.95rem;">${data.rate} 积分 = 1 元</strong></div>
      </div>
    `;
    host.appendChild(hero);

    const giftCard = document.createElement('article'); giftCard.className = 'v4-card';
    giftCard.innerHTML = '<h3 style="margin:0 0 0.7rem;">🧸 拼多多指定金额玩具区（仅限拼多多）</h3>';
    const gGrid = document.createElement('div'); gGrid.className = 'v4-grid';
    [...DEFAULT_GIFTS, ...data.wishes].forEach((item) => {
      const need = item.pts || Math.round(item.yuan * data.rate);
      const can = data.points >= need;
      const box = document.createElement('div');
      box.className = `v4-tile${can ? ' v4-tile--done' : ''}`;
      box.style.cursor = 'default';
      box.innerHTML = `<div class="v4-row"><span style="font-size:1.6rem;">${item.icon || '🎁'}</span><span class="v4-tag v4-tag--orange">仅限拼多多</span></div><strong>${item.name}</strong><strong style="color:#ea580c;">¥ ${item.yuan} · 需 ${need} 分</strong><span style="font-size:0.82rem; color:#475569;">${item.desc || ''}</span>`;
      const btn = document.createElement('button'); btn.type = 'button';
      btn.className = `big-btn ${can ? 'big-btn--orange' : 'big-btn--soft'}`;
      btn.style.minHeight = '40px'; btn.style.fontSize = '0.86rem'; btn.style.marginTop = 'auto';
      btn.disabled = !can;
      btn.textContent = can ? '🛍️ 申请拼多多鼓励券' : `还差 ${need - data.points} 分加油`;
      btn.addEventListener('click', () => {
        if (data.points < need) return;
        const vid = 'K2PDD' + String(Date.now()).slice(-5);
        data.vouchers.unshift({ id: vid, name: item.name, yuan: item.yuan, pts: need, time: nowStr(), status: 'pending' });
        addPts(-need, `申请拼多多鼓励券：${item.name}（¥${item.yuan}）`);
        toast(`🎫 已生成拼多多鼓励券 ${vid}！请爸妈输口令核销！`);
      });
      box.appendChild(btn);
      gGrid.appendChild(box);
    });
    giftCard.appendChild(gGrid);
    host.appendChild(giftCard);

    const two = document.createElement('div'); two.className = 'v4-two';
    const vCard = document.createElement('article'); vCard.className = 'v4-card';
    vCard.innerHTML = '<h3 style="margin:0 0 0.65rem;">🎫 拼多多鼓励兑换券</h3>';
    if (!data.vouchers.length) vCard.innerHTML += '<p style="color:#475569; margin:0;">还没有兑换券，玩科普课或学 1 节教学课就能换拼多多小礼物啦！</p>';
    else data.vouchers.forEach((v) => {
      const d = document.createElement('div'); d.className = `v4-voucher${v.status === 'done' ? ' v4-voucher--done' : ''}`;
      d.innerHTML = `<div class="v4-row"><strong>${v.id} · ${v.name}</strong><span class="v4-tag ${v.status === 'done' ? 'v4-tag--green' : 'v4-tag--orange'}">${v.status === 'done' ? '✅ 已拼多多下单' : '⏳ 待核销'}</span></div><span style="font-size:0.84rem;">仅限拼多多 · 限额 ¥${v.yuan} · 扣 ${v.pts} 分 · ${v.time}</span>`;
      if (v.status === 'pending') {
        const vb = document.createElement('button'); vb.type = 'button'; vb.className = 'big-btn big-btn--green';
        vb.style.minHeight = '38px'; vb.style.fontSize = '0.84rem'; vb.textContent = '🔑 家长输口令核销';
        vb.addEventListener('click', () => {
          verifyVid = v.id;
          document.getElementById('v4-vv-info').textContent = `凭证 ${v.id}：【${v.name}】限额 ¥${v.yuan}（仅限拼多多下单）`;
          document.getElementById('v4-vv-pin').value = '';
          document.getElementById('v4-vv-err').textContent = '';
          document.getElementById('v4-verify-dlg').showModal();
        });
        d.appendChild(vb);
      }
      vCard.appendChild(d);
    });

    const lCard = document.createElement('article'); lCard.className = 'v4-card';
    lCard.innerHTML = '<h3 style="margin:0 0 0.65rem;">📒 积分明细流水</h3>';
    if (!data.ledger.length) lCard.innerHTML += '<p style="color:#475569; margin:0;">暂无积分记录，玩科普实验或答对教学题马上入账！</p>';
    else data.ledger.slice(0, 20).forEach((e) => {
      const r = document.createElement('div'); r.className = 'v4-ledger';
      r.innerHTML = `<span>${e.time} · ${e.reason}</span><strong style="color:${e.delta >= 0 ? '#15803d' : '#ea580c'};">${e.delta >= 0 ? '+' : ''}${e.delta} 分</strong>`;
      lCard.appendChild(r);
    });
    two.append(vCard, lCard);
    host.appendChild(two);

    document.getElementById('v4-add-wish-btn').addEventListener('click', () => {
      document.getElementById('v4-wish-form').reset();
      document.getElementById('v4-w-yuan').value = '8';
      document.getElementById('v4-w-pts').value = String(8 * data.rate);
      document.getElementById('v4-wish-dlg').showModal();
    });
    document.getElementById('v4-admin-btn').addEventListener('click', () => {
      document.getElementById('v4-ad-lock').hidden = false;
      document.getElementById('v4-ad-main').hidden = true;
      document.getElementById('v4-ad-pin').value = '';
      document.getElementById('v4-ad-err').textContent = '';
      document.getElementById('v4-ad-rate').value = String(data.rate);
      document.getElementById('v4-admin-dlg').showModal();
    });
  }

  function wireDialogs() {
    document.querySelectorAll('#v4-wish-dlg, #v4-admin-dlg, #v4-verify-dlg').forEach((dlg) => {
      if (!('closedBy' in HTMLDialogElement.prototype)) {
        dlg.addEventListener('click', (e) => {
          if (e.target !== dlg) return;
          const r = dlg.getBoundingClientRect();
          if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) dlg.close();
        });
      }
    });
    const wY = document.getElementById('v4-w-yuan');
    const wP = document.getElementById('v4-w-pts');
    wY.addEventListener('input', () => { wP.value = String(Math.round(Math.max(1, Number(wY.value) || 0) * data.rate)); });
    document.getElementById('v4-wish-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('v4-w-name').value.trim();
      const yuan = Number(wY.value); const pts = Number(wP.value);
      if (!name || !yuan || !pts) { toast('请填写礼物名称与金额！'); return; }
      data.wishes.push({ id: 'pw_' + Date.now(), icon: '🎯', name, yuan, pts, desc: `仅限拼多多选品，限额 ¥${yuan}` });
      save(); renderMall(); document.getElementById('v4-wish-dlg').close();
      toast(`🛍️ 已添加【${name}（拼多多 ¥${yuan}）】！`);
    });

    document.getElementById('v4-ad-unlock').addEventListener('click', () => {
      if (document.getElementById('v4-ad-pin').value.trim() !== data.pin) {
        document.getElementById('v4-ad-err').textContent = '口令不正确（默认 1234）'; return;
      }
      document.getElementById('v4-ad-lock').hidden = true;
      document.getElementById('v4-ad-main').hidden = false;
    });
    document.getElementById('v4-ad-save-rate').addEventListener('click', () => {
      data.rate = Math.max(1, Math.min(100, Number(document.getElementById('v4-ad-rate').value) || 10));
      save(); renderMall(); toast(`已更新汇率：${data.rate} 积分 = 1 元！`);
    });
    document.getElementById('v4-ad-bonus-btn').addEventListener('click', () => {
      const d = Number(document.getElementById('v4-ad-delta').value);
      const r = document.getElementById('v4-ad-reason').value.trim();
      if (!d || !r) { toast('请填写分数和原因！'); return; }
      addPts(d, `家长表扬：${r}`);
      document.getElementById('v4-ad-reason').value = '';
      toast(`🌟 已登记 ${d > 0 ? '+' : ''}${d} 积分！`);
    });

    document.getElementById('v4-vv-ok').addEventListener('click', () => {
      if (document.getElementById('v4-vv-pin').value.trim() !== data.pin) {
        document.getElementById('v4-vv-err').textContent = '家长口令不正确（默认 1234）'; return;
      }
      const v = data.vouchers.find((x) => x.id === verifyVid);
      if (v) v.status = 'done';
      save(); renderMall(); document.getElementById('v4-verify-dlg').close();
      toast('✅ 核销成功！去拼多多给宝宝买这份小鼓励吧！');
    });
    document.getElementById('v4-vv-refund').addEventListener('click', () => {
      if (document.getElementById('v4-vv-pin').value.trim() !== data.pin) {
        document.getElementById('v4-vv-err').textContent = '家长口令不正确（默认 1234）'; return;
      }
      const idx = data.vouchers.findIndex((x) => x.id === verifyVid);
      if (idx >= 0) { const [v] = data.vouchers.splice(idx, 1); addPts(v.pts, `退回鼓励券积分：${v.name}`); }
      document.getElementById('v4-verify-dlg').close(); toast('↩️ 已退回积分！');
    });
  }

  function init() {
    save();
    syncOriginalStars();
    const starEl = document.getElementById('stat-stars');
    if (starEl && window.MutationObserver) {
      new MutationObserver(syncOriginalStars).observe(starEl, { childList: true, characterData: true, subtree: true });
    }
    const hdrPtsBtn = document.getElementById('hdr-v4-pts-btn');
    if (hdrPtsBtn) hdrPtsBtn.addEventListener('click', () => document.getElementById('tab-mall')?.click());
    renderTeach();
    renderMall();
    wireDialogs();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
