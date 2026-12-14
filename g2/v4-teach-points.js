/* ============================================================================
 * 人教版二年级乐高科普数学屋 v4.0 扩展：
 * 二年级分步补差教学（5课）+ 思维拔高提高（5课）+ 拼多多乐高积分商城（自动同步金砖！）
 * ============================================================================ */
(() => {
  'use strict';

  const V4_KEY = 'g2_lego_v4_points_mall';

  const COURSES = [
    {
      id: 'g2t1', track: 'teach', trackLbl: '🌱 基础教学', icon: '🧮', title: '100 以内连续进退位与加减混合',
      tip: '接力棒法：先算前两个数画波浪线，再交棒给第三个数！有小括号先算小括号，退位一定在十位打圆点！',
      q: '用接力棒法算一算：60 - (17 + 13) = ？',
      opts: ['30', '56', '40', '20'], ans: '30',
      hints: ['提示 1：有小括号先算括号里的 17 + 13。', '提示 2：17 + 13 = 30，再算 60 - 30。', '提示 3：选 30！'],
      explain: '先算括号 17+13=30，再算 60-30=30！'
    },
    {
      id: 'g2t2', track: 'teach', trackLbl: '🌱 基础教学', icon: '🧱', title: '乘加乘减与“一句口诀算四道题”',
      tip: '六七四十二能算两道乘法和两道除法！看图算积木，前几堆满盒加零头是乘加，全当满盒减缺口是乘减！',
      q: '每排 5 块乐高，摆 4 排但最后 1 排少了 1 块，列成乘减算式是？',
      opts: ['4 × 5 - 1 = 19', '4 × 5 + 1 = 21', '3 × 5 - 1 = 14'], ans: '4 × 5 - 1 = 19',
      hints: ['提示 1：先当成 4 排全满是 4 × 5 = 20。', '提示 2：再减去少掉的 1 块：20 - 1 = 19。', '提示 3：选第一项！'],
      explain: '4×5-1=19，与 3×5+4=19 结果一致！'
    },
    {
      id: 'g2t3', track: 'teach', trackLbl: '🌱 基础教学', icon: '⏰', title: '米/厘米与钟表时分秒换算秘诀',
      tip: '1 厘米≈指甲盖宽，1 米≈张开双臂，1 米 = 100 厘米；分针走 1 大格 = 5 分钟，1 时 = 60 分！',
      q: '1 时 15 分一共是多少分钟？',
      opts: ['75 分', '115 分', '65 分'], ans: '75 分',
      hints: ['提示 1：1 小时等于 60 分钟（千万不是 100 分！）。', '提示 2：60 + 15 = 75 分！', '提示 3：选“75 分”！'],
      explain: '1 时 = 60 分，60 + 15 = 75 分！'
    },
    {
      id: 'g2t4', track: 'teach', trackLbl: '🌱 基础教学', icon: '🔄', title: '“把”字句与“被”字句互换魔法',
      tip: '把字句是“发力者 + 把 + 东西”，被字句是“东西 + 被 + 发力者”——两个主角互换座位意思不变！',
      q: '把“雨水打湿了小红的衣裳。”改成“被”字句，哪一句正确？',
      opts: ['小红的衣裳被雨水打湿了。', '雨水被小红的衣裳打湿了。'], ans: '小红的衣裳被雨水打湿了。',
      hints: ['提示 1：被字句把承受动作的“小红的衣裳”放最前面。', '提示 2：读一遍：小红的衣裳被雨水打湿了，通顺！', '提示 3：选第一项！'],
      explain: '承受者放“被”前面，发力者放“被”后面！'
    },
    {
      id: 'g2t5', track: 'teach', trackLbl: '🌱 基础教学', icon: '✏️', title: '看图写话“四素句 + 标点不丢分”',
      tip: '开头写齐时间、地点、人物、事件；陈述句号（。）、发问问号（？）、赞叹感叹号（！），再加一句对话秒变高分！',
      q: '哪一句完整写出了“时间、地点、人物、事情”四要素？',
      opts: ['清晨，小明在阳台上认真地给多肉浇水。', '小明在浇水。', '在阳台上浇水。'], ans: '清晨，小明在阳台上认真地给多肉浇水。',
      hints: ['提示 1：找一找谁有“清晨（时间）+ 阳台（地点）+ 小明（人）+ 浇水（事）”。', '提示 2：第一句四要素全齐！', '提示 3：选第一项！'],
      explain: '四要素完整是二年级看图写话拿优的基石！'
    },
    {
      id: 'g2b1', track: 'boost', trackLbl: '🚀 思维提高', icon: '⚡', title: '提高 1：找好朋友凑整巧算魔法',
      tip: '个位 1/9、2/8、3/7、4/6 拉手凑整十；接近整十的数用“多加要减、多减要加”3 秒口算！',
      q: '用“看成 30 再加 1”巧算：72 - 29 = ？',
      opts: ['43', '41', '53', '42'], ans: '43',
      hints: ['提示 1：先把 29 看成 30：72 - 30 = 42。', '提示 2：多减了 1，一定要加回 1：42 + 1。', '提示 3：选 43！'],
      explain: '72 - 30 + 1 = 43，不用列竖式秒口算！'
    },
    {
      id: 'g2b2', track: 'boost', trackLbl: '🚀 思维提高', icon: '🚶', title: '提高 2：排队重叠与锯木头/爬楼梯',
      tip: '前数第几后数第几，自己数了两遍要减 1；锯木头段数 = 刀数 + 1；从 1 楼到 N 楼爬 N - 1 层！',
      q: '排队买票，从前往后数乐乐排第 6，从后往前数乐乐排第 4，这队共几人？',
      opts: ['9 人', '10 人', '11 人', '8 人'], ans: '9 人',
      hints: ['提示 1：乐乐自己被数了两次，合起来要减去重复的 1 次。', '提示 2：6 + 4 - 1 = 9 人！', '提示 3：选“9 人”！'],
      explain: '6 + 4 - 1 = 9（人），避开经典重复数陷阱！'
    },
    {
      id: 'g2b3', track: 'boost', trackLbl: '🚀 思维提高', icon: '🔎', title: '提高 3：有序数线段与侦探逻辑推理',
      tip: '数线段按“1格 + 2格 + 3格”有序相加绝不漏；逻辑推理先抓肯定句，再用排除法秒破案！',
      q: '一条直线上有 3 条紧挨着的基础小线段（A-B-C-D），一共能数出几条线段？',
      opts: ['6 条', '3 条', '5 条', '4 条'], ans: '6 条',
      hints: ['提示 1：单段 3 条 + 两合 2 条 + 三合 1 条。', '提示 2：3 + 2 + 1 = 6 条！', '提示 3：选“6 条”！'],
      explain: '有序加法：3 + 2 + 1 = 6（条）！'
    },
    {
      id: 'g2b4', track: 'boost', trackLbl: '🚀 思维提高', icon: '💡', title: '提高 4：阅读“找大伞中心句”与寓言道理',
      tip: '段落大意常藏在第一句（总起句）或最后一句（总结句），就像大伞罩住全段；读寓言抓“错在哪 → 以后怎么做”！',
      q: '“小花猫真调皮。一会儿扑蝴蝶，一会儿滚毛线球，一会儿又爬沙发。”中心句是？',
      opts: ['小花猫真调皮。', '一会儿扑蝴蝶。', '一会儿又爬沙发。'], ans: '小花猫真调皮。',
      hints: ['提示 1：后面三个动作全都在证明小花猫很调皮。', '提示 2：段首第一句就是大伞中心句！', '提示 3：选第一项！'],
      explain: '第一句总起全段，就是中心句！'
    },
    {
      id: 'g2b5', track: 'boost', trackLbl: '🚀 思维提高', icon: '🦋', title: '提高 5：乐高故事写话“比喻 + 拟人”升格',
      tip: '把一样东西比作另一件可爱物品叫比喻，把花草动物当成会笑会唱歌的小朋友写叫拟人！',
      q: '下面哪一句是标准的“比喻句”？',
      opts: ['圆圆的荷叶像一把碧绿的大伞。', '我长得像爸爸。', '天好像要下雨了。'], ans: '圆圆的荷叶像一把碧绿的大伞。',
      hints: ['提示 1：比喻句要把两种不同东西联系在一起比。', '提示 2：荷叶比作大伞最生动形象！', '提示 3：选第一项！'],
      explain: '把荷叶比作碧绿大伞，优美生动拿高分！'
    }
  ];

  const DEFAULT_GIFTS = [
    { id: 'lg1', icon: '🧱', name: '拼多多兼容乐高迷你人仔 / 橡皮盲盒', yuan: 3, desc: '仅限拼多多 · 30 积分起兑，学完 1 课就能换！' },
    { id: 'lg2', icon: '🏎️', name: '拼多多拼装小赛车 / 迷你机甲积木', yuan: 8, desc: '仅限拼多多 · 80 积分换酷炫乐高拼装！' },
    { id: 'lg3', icon: '🤖', name: '拼多多三合一变形积木 / 趣味魔方', yuan: 15, desc: '仅限拼多多 · 拿下提高课轻松兑！' },
    { id: 'lg4', icon: '🚀', name: '拼多多航天火箭兼容乐高礼盒', yuan: 30, desc: '仅限拼多多 · 二年级乐高迷最爱大奖！' },
    { id: 'lg5', icon: '🏰', name: '拼多多科技机械组 / 大盒城堡积木', yuan: 50, desc: '仅限拼多多 · 学期逆袭终极大奖！' }
  ];

  function nowStr() {
    const d = new Date();
    return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function loadData() {
    const def = { points: 0, rate: 10, pin: '1234', syncedBricks: 0, done: {}, wishes: [], vouchers: [], ledger: [] };
    try {
      const raw = localStorage.getItem(V4_KEY);
      return raw ? { ...def, ...JSON.parse(raw) } : def;
    } catch (_) { return def; }
  }

  let data = loadData();
  let subPane = 'teach'; // 'teach' | 'boost' | 'mall'
  let activeCourseId = 'g2t1';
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
    renderAll();
  }

  function toast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-shown');
    setTimeout(() => t.classList.remove('is-shown'), 2800);
  }

  /* Sync existing Lego Gold Bricks -> Pinduoduo Points (+10 per new brick!) */
  function syncBricks() {
    const el = document.getElementById('stat-bricks');
    if (!el) return;
    const curBricks = Number(el.textContent) || 0;
    if (curBricks > data.syncedBricks) {
      const diff = curBricks - data.syncedBricks;
      data.syncedBricks = curBricks;
      addPts(diff * 10, `乐高课本馆赚得 ${diff} 块金砖自动折算积分`);
    } else if (curBricks < data.syncedBricks) {
      data.syncedBricks = curBricks;
      save();
    }
  }

  function renderAll() {
    const host = document.getElementById('v4-g2-root');
    if (!host) return;
    host.innerHTML = '';

    const nav = document.createElement('div'); nav.className = 'v4-subtabs';
    [
      ['teach', '🌱 二年级基础教学 (5课 · +30分/课)'],
      ['boost', '🚀 二年级思维提高 (5课 · +40分/课)'],
      ['mall', `🎁 拼多多乐高积分商城（当前 ${data.points} 分）`]
    ].forEach(([k, lbl]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'v4-subbtn';
      b.textContent = lbl; b.setAttribute('aria-pressed', String(subPane === k));
      b.addEventListener('click', () => { subPane = k; renderAll(); });
      nav.appendChild(b);
    });
    host.appendChild(nav);

    if (subPane === 'mall') {
      renderMall(host);
    } else {
      renderCourses(host, subPane);
    }
  }

  function renderCourses(host, track) {
    const list = COURSES.filter((c) => c.track === track);
    if (!list.some((c) => c.id === activeCourseId)) activeCourseId = list[0].id;
    const cur = list.find((c) => c.id === activeCourseId) || list[0];

    const card = document.createElement('article'); card.className = 'v4-card v4-card--mint';
    card.innerHTML = `
      <div class="v4-head">
        <div>
          <h2>${track === 'boost' ? '🚀 二年级思维培优提高课（每课通关 +40 分）' : '🌱 二年级同步补差教学课（每课通关 +30 分）'}</h2>
          <p style="margin:0.2rem 0 0; color:#475569; font-size:0.9rem;">听老师诀窍 + 3 级温柔提示练题，通关直接累计积分到拼多多乐高商城！在语文/数学/错题馆每赚 1 块金砖也自动送 +10 分！</p>
        </div>
        <a class="btn btn--sm btn--blue" style="text-decoration:none;" href="../index.html">🏠 返回全学段在线首页</a>
      </div>
    `;

    const grid = document.createElement('div'); grid.className = 'v4-grid';
    list.forEach((c) => {
      const done = Boolean(data.done[c.id]);
      const tile = document.createElement('button'); tile.type = 'button';
      tile.className = `v4-tile${c.id === cur.id ? ' v4-tile--active' : ''}${done ? ' v4-tile--done' : ''}`;
      tile.innerHTML = `<div class="v4-row"><span class="v4-tag ${track === 'boost' ? 'v4-tag--purple' : 'v4-tag--green'}">${c.trackLbl}</span><span class="v4-tag">${done ? '✅ 已通关' : (track === 'boost' ? '+40分' : '+30分')}</span></div><strong>${c.icon} ${c.title}</strong>`;
      tile.addEventListener('click', () => { activeCourseId = c.id; renderAll(); });
      grid.appendChild(tile);
    });
    card.appendChild(grid);

    const stage = document.createElement('div'); stage.className = 'v4-stage';
    const speakBtn = document.createElement('button'); speakBtn.type = 'button'; speakBtn.className = 'btn btn--sm btn--blue';
    speakBtn.textContent = '🔊 听老师温柔讲诀窍';
    speakBtn.addEventListener('click', () => {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(`${cur.title}。${cur.tip} 试着做一做这道题：${cur.q}`);
      u.lang = 'zh-CN'; u.rate = 0.92; window.speechSynthesis.speak(u);
    });

    let hIdx = 0;
    const hBox = document.createElement('div'); hBox.className = 'v4-hint'; hBox.hidden = true;
    const hBtn = document.createElement('button'); hBtn.type = 'button'; hBtn.className = 'btn btn--sm btn--yellow';
    hBtn.textContent = '💡 请老师给小提示';
    hBtn.addEventListener('click', () => {
      if (hIdx < cur.hints.length) {
        hIdx++; hBox.hidden = false;
        hBox.innerHTML = cur.hints.slice(0, hIdx).map((x) => `<div>🌟 ${x}</div>`).join('');
      }
    });

    const headRow = document.createElement('div'); headRow.className = 'v4-row'; headRow.style.marginBottom = '0.6rem';
    const tEl = document.createElement('h3'); tEl.style.margin = '0'; tEl.textContent = `${cur.icon} ${cur.title}`;
    const bg = document.createElement('div'); bg.className = 'btn-group'; bg.append(speakBtn, hBtn);
    headRow.append(tEl, bg);

    const tipP = document.createElement('p'); tipP.style.margin = '0 0 0.6rem'; tipP.style.fontWeight = '700'; tipP.textContent = `👩‍🏫 核心诀窍：${cur.tip}`;
    const qP = document.createElement('p'); qP.style.margin = '0 0 0.5rem'; qP.style.fontWeight = '900'; qP.style.fontSize = '1.05rem'; qP.textContent = `🎯 闯关验证：${cur.q}`;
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
            addPts(pts, `二年级${cur.trackLbl}通关《${cur.title}》`);
            bonusTxt = `，奖励 +${pts} 积分！`;
            toast(`🎉 通关《${cur.title}》${bonusTxt}`);
          }
          fb.hidden = false; fb.className = 'v4-fb v4-fb--ok';
          fb.textContent = `🎉 答对啦${bonusTxt} ${cur.explain}`;
        } else {
          b.classList.add('is-try');
          fb.hidden = false; fb.className = 'v4-fb v4-fb--try';
          fb.textContent = '💛 差一点点！点上面「💡 请老师给小提示」再试一次！';
        }
      });
      optsDiv.appendChild(b);
    });

    stage.append(headRow, tipP, qP, hBox, optsDiv, fb);
    card.appendChild(stage);
    host.appendChild(card);
  }

  function renderMall(host) {
    const hero = document.createElement('article'); hero.className = 'v4-card v4-card--warm';
    hero.innerHTML = `
      <div class="v4-head">
        <div>
          <h2>🎁 二年级拼多多乐高玩具积分商城（仅限拼多多）</h2>
          <p style="margin:0.2rem 0 0; color:#78350f; font-size:0.9rem;">语文/数学/错题每赢 1 块金砖自动送 <strong>+10 积分</strong>，通关基础/提高课送 <strong>+30/+40 积分</strong>！家长口令 <code>1234</code> 核销！</p>
        </div>
        <div class="btn-group">
          <button type="button" id="v4-add-wish-btn" class="btn btn--sm btn--orange">＋ 添加拼多多乐高心愿</button>
          <button type="button" id="v4-admin-btn" class="btn btn--sm btn--purple">🔑 家长管理(1234)</button>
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

    const gCard = document.createElement('article'); gCard.className = 'v4-card';
    gCard.innerHTML = '<h3 style="margin:0 0 0.7rem;">🧱 拼多多乐高指定金额玩具区（仅限拼多多）</h3>';
    const gGrid = document.createElement('div'); gGrid.className = 'v4-grid';
    [...DEFAULT_GIFTS, ...data.wishes].forEach((item) => {
      const need = item.pts || Math.round(item.yuan * data.rate);
      const can = data.points >= need;
      const box = document.createElement('div'); box.className = `v4-tile${can ? ' v4-tile--done' : ''}`; box.style.cursor = 'default';
      box.innerHTML = `<div class="v4-row"><span style="font-size:1.6rem;">${item.icon || '🧱'}</span><span class="v4-tag v4-tag--orange">仅限拼多多</span></div><strong>${item.name}</strong><strong style="color:#ea580c;">¥ ${item.yuan} · 需 ${need} 分</strong><span style="font-size:0.82rem; color:#475569;">${item.desc || ''}</span>`;
      const btn = document.createElement('button'); btn.type = 'button';
      btn.className = `btn btn--sm ${can ? 'btn--orange' : ''}`; btn.style.marginTop = 'auto'; btn.disabled = !can;
      btn.textContent = can ? '🛍️ 申请拼多多兑换券' : `还差 ${need - data.points} 分加油`;
      btn.addEventListener('click', () => {
        if (data.points < need) return;
        const vid = 'G2PDD' + String(Date.now()).slice(-5);
        data.vouchers.unshift({ id: vid, name: item.name, yuan: item.yuan, pts: need, time: nowStr(), status: 'pending' });
        addPts(-need, `申请拼多多乐高券：${item.name}（¥${item.yuan}）`);
        toast(`🎫 已生成拼多多乐高券 ${vid}！请爸妈输口令核销！`);
      });
      box.appendChild(btn);
      gGrid.appendChild(box);
    });
    gCard.appendChild(gGrid);
    host.appendChild(gCard);

    const two = document.createElement('div'); two.className = 'v4-two';
    const vCard = document.createElement('article'); vCard.className = 'v4-card';
    vCard.innerHTML = '<h3 style="margin:0 0 0.65rem;">🎫 拼多多乐高玩具兑换券</h3>';
    if (!data.vouchers.length) vCard.innerHTML += '<p style="color:#475569; margin:0;">还没有兑换券，做几道题或通关 1 节教学课就能换拼多多乐高人仔啦！</p>';
    else data.vouchers.forEach((v) => {
      const d = document.createElement('div'); d.className = `v4-voucher${v.status === 'done' ? ' v4-voucher--done' : ''}`;
      d.innerHTML = `<div class="v4-row"><strong>${v.id} · ${v.name}</strong><span class="v4-tag ${v.status === 'done' ? 'v4-tag--green' : 'v4-tag--orange'}">${v.status === 'done' ? '✅ 已拼多多下单' : '⏳ 待核销'}</span></div><span style="font-size:0.84rem;">仅限拼多多 · 限额 ¥${v.yuan} · 扣 ${v.pts} 分 · ${v.time}</span>`;
      if (v.status === 'pending') {
        const vb = document.createElement('button'); vb.type = 'button'; vb.className = 'btn btn--sm btn--green';
        vb.textContent = '🔑 家长输口令核销';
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
    lCard.innerHTML = '<h3 style="margin:0 0 0.65rem;">📒 积分收支明细</h3>';
    if (!data.ledger.length) lCard.innerHTML += '<p style="color:#475569; margin:0;">暂无记录，赢金砖或通关教学提高课马上入账！</p>';
    else data.ledger.slice(0, 20).forEach((e) => {
      const r = document.createElement('div'); r.className = 'v4-ledger';
      r.innerHTML = `<span>${e.time} · ${e.reason}</span><strong style="color:${e.delta >= 0 ? '#15803d' : '#ea580c'};">${e.delta >= 0 ? '+' : ''}${e.delta} 分</strong>`;
      lCard.appendChild(r);
    });
    two.append(vCard, lCard);
    host.appendChild(two);

    document.getElementById('v4-add-wish-btn').addEventListener('click', () => {
      document.getElementById('v4-wish-form').reset();
      document.getElementById('v4-w-yuan').value = '15';
      document.getElementById('v4-w-pts').value = String(15 * data.rate);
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
      if (!name || !yuan || !pts) { toast('请填写玩具名称与金额！'); return; }
      data.wishes.push({ id: 'gw_' + Date.now(), icon: '🧱', name, yuan, pts, desc: `仅限拼多多选品，限额 ¥${yuan}` });
      save(); renderAll(); document.getElementById('v4-wish-dlg').close();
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
      save(); renderAll(); toast(`已更新汇率：${data.rate} 积分 = 1 元！`);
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
      save(); renderAll(); document.getElementById('v4-verify-dlg').close();
      toast('✅ 核销成功！去拼多多给孩子挑这份乐高奖励吧！');
    });
    document.getElementById('v4-vv-refund').addEventListener('click', () => {
      if (document.getElementById('v4-vv-pin').value.trim() !== data.pin) {
        document.getElementById('v4-vv-err').textContent = '家长口令不正确（默认 1234）'; return;
      }
      const idx = data.vouchers.findIndex((x) => x.id === verifyVid);
      if (idx >= 0) { const [v] = data.vouchers.splice(idx, 1); addPts(v.pts, `退回兑换券积分：${v.name}`); }
      document.getElementById('v4-verify-dlg').close(); toast('↩️ 已退回积分！');
    });
  }

  function init() {
    save();
    syncBricks();
    const bEl = document.getElementById('stat-bricks');
    if (bEl && window.MutationObserver) {
      new MutationObserver(syncBricks).observe(bEl, { childList: true, characterData: true, subtree: true });
    }
    const hdrBtn = document.getElementById('hdr-v4-pts-btn');
    if (hdrBtn) {
      hdrBtn.addEventListener('click', () => {
        subPane = 'mall';
        renderAll();
        document.getElementById('tab-v4mall')?.click();
      });
    }
    renderAll();
    wireDialogs();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
