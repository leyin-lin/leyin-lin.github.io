/* 12 Bespoke Interactive Preschool Science Playgrounds (4-5yo Kindergarten Middle Class) */
window.K2_PRESCHOOL_LABS = (() => {
  'use strict';

  function makeFreshState() {
    return {
      k1Stage: 0, // 0..4 frog metamorphosis
      k2Leaves: 0, // 0..3 leaves eaten -> 4 cocoon -> 5 butterfly
      k3Fed: {}, // panda, rabbit, lion, monkey
      k3SelectedPet: 'panda',
      k4Sun: false,
      k4Rain: false,
      k4ActiveBand: -1,
      k5Dropped: [], // list of {id, label, icon, floats}
      k6Colors: [], // ['red','yellow','blue']
      k7Bugs: [false, true, false, true, true, false], // 6 teeth
      k8Idx: 0, // 0..4 sense missions
      k8Done: {},
      k9SunAngle: 20, // 10 (morning) .. 90 (noon) .. 170 (evening)
      k10Planet: 'earth',
      k11Idx: 0, // 0..3 rescue missions
      k11Done: {},
      k12Idx: 0, // 0..7 trash items
      k12Sorted: 0
    };
  }

  let st = makeFreshState();

  function resetLesson(id) {
    const fresh = makeFreshState();
    Object.keys(fresh).forEach((k) => {
      if (k.startsWith(id)) st[k] = fresh[k];
    });
  }

  function el(tag, attrs, text) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => {
        if (k === 'class') node.className = v;
        else if (k === 'html') node.innerHTML = v;
        else node.setAttribute(k, v);
      });
    }
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function render(lessonId, host, api) {
    host.innerHTML = '';
    const redraw = () => render(lessonId, host, api);

    /* ---------- K1: 变身小青蛙 ---------- */
    if (lessonId === 'k1') {
      const stages = [
        { label: '1. 卵宝宝', ico: '🥚', desc: '圆滚滚的透明小卵宝宝在水草间安安静静长大～', svg: `
          <g fill="#f8fafc" stroke="#1e293b" stroke-width="2.5">
            <circle cx="195" cy="145" r="14"/><circle cx="222" cy="135" r="14"/><circle cx="248" cy="148" r="14"/><circle cx="218" cy="162" r="14"/>
          </g>
          <g fill="#1e293b"><circle cx="195" cy="145" r="5"/><circle cx="222" cy="135" r="5"/><circle cx="248" cy="148" r="5"/><circle cx="218" cy="162" r="5"/></g>` },
        { label: '2. 小蝌蚪', ico: '🐟', desc: '孵出来啦！黑黑的大脑袋，甩着长尾巴在池塘里游呀游！', svg: `
          <path d="M245 142 Q285 128 318 148 Q285 154 245 148 Z" fill="#1e293b"/>
          <ellipse cx="225" cy="145" rx="26" ry="18" fill="#1e293b"/>
          <circle cx="212" cy="140" r="5" fill="#fff"/><circle cx="211" cy="140" r="2.5" fill="#0f172a"/>
          <path d="M206 151 Q215 156 222 151" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` },
        { label: '3. 长后腿', ico: '🦵', desc: '哇！屁股后面先长出两条有力的小后腿啦！', svg: `
          <path d="M250 144 Q288 134 316 149 Q288 154 250 150 Z" fill="#334155"/>
          <path d="M245 156 L262 178 L274 176" fill="none" stroke="#16a34a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
          <ellipse cx="225" cy="146" rx="28" ry="20" fill="#15803d" stroke="#1e293b" stroke-width="2.5"/>
          <circle cx="212" cy="139" r="6" fill="#fff"/><circle cx="211" cy="139" r="3" fill="#0f172a"/>` },
        { label: '4. 长前腿', ico: '🐾', desc: '接着前面又长出两条前腿，小尾巴越变越短啦！', svg: `
          <path d="M255 148 Q276 142 290 150 Q276 155 255 153 Z" fill="#16a34a"/>
          <path d="M245 158 L264 178 L276 176" fill="none" stroke="#16a34a" stroke-width="7" stroke-linecap="round"/>
          <path d="M206 158 L194 176 L186 176" fill="none" stroke="#16a34a" stroke-width="6" stroke-linecap="round"/>
          <ellipse cx="226" cy="145" rx="30" ry="22" fill="#22c55e" stroke="#1e293b" stroke-width="2.5"/>
          <circle cx="212" cy="130" r="9" fill="#fff" stroke="#1e293b" stroke-width="2"/><circle cx="212" cy="130" r="4" fill="#0f172a"/>
          <circle cx="236" cy="130" r="9" fill="#fff" stroke="#1e293b" stroke-width="2"/><circle cx="236" cy="130" r="4" fill="#0f172a"/>` },
        { label: '5. 大青蛙', ico: '🐸', desc: '尾巴不见啦！变身绿衣裳白肚皮的小青蛙，坐在荷叶上“呱呱”唱！', svg: `
          <ellipse cx="230" cy="176" rx="76" ry="20" fill="#16a34a" stroke="#14532d" stroke-width="2.5"/>
          <path d="M188 158 Q166 172 184 178" fill="none" stroke="#15803d" stroke-width="10" stroke-linecap="round"/>
          <path d="M272 158 Q294 172 276 178" fill="none" stroke="#15803d" stroke-width="10" stroke-linecap="round"/>
          <ellipse cx="230" cy="146" rx="44" ry="30" fill="#22c55e" stroke="#1e293b" stroke-width="3"/>
          <ellipse cx="230" cy="154" rx="28" ry="17" fill="#fefce8"/>
          <circle cx="208" cy="118" r="13" fill="#fff" stroke="#1e293b" stroke-width="2.5"/><circle cx="208" cy="118" r="5.5" fill="#0f172a"/>
          <circle cx="252" cy="118" r="13" fill="#fff" stroke="#1e293b" stroke-width="2.5"/><circle cx="252" cy="118" r="5.5" fill="#0f172a"/>
          <path d="M210 144 Q230 158 250 144" fill="none" stroke="#14532d" stroke-width="3" stroke-linecap="round"/>
          <text x="295" y="106" font-size="22" font-weight="800" fill="#15803d">呱呱！</text>` }
      ];
      const cur = stages[st.k1Stage];
      const box = el('div', { html: `
        <svg class="lab-svg" viewBox="0 0 460 225" role="img" aria-label="池塘小青蛙变身，当前阶段：${cur.label}">
          <rect width="460" height="115" fill="#e0f2fe"/>
          <circle cx="400" cy="42" r="24" fill="#facc15" stroke="#ca8a04" stroke-width="2.5"/>
          <rect y="105" width="460" height="120" fill="#7dd3fc"/>
          <path d="M0 105 Q58 96 115 105 T230 105 T345 105 T460 105" fill="none" stroke="#0284c7" stroke-width="3"/>
          <path d="M45 225 Q55 160 40 128 M62 225 Q72 170 68 135 M400 225 Q390 165 412 132" fill="none" stroke="#16a34a" stroke-width="7" stroke-linecap="round"/>
          ${cur.svg}
        </svg>` });
      const btns = el('div', { class: 'lab-btn-grid' });
      stages.forEach((sg, idx) => {
        const b = el('button', { type: 'button', class: 'toy-btn', 'aria-pressed': String(idx === st.k1Stage) }, `${sg.ico} ${sg.label}`);
        b.addEventListener('click', () => {
          st.k1Stage = idx;
          api.sfx(idx === 4 ? 'win' : 'pop');
          if (idx === 4) api.onPlayGoal('k1', '小青蛙成功变身啦！');
          redraw();
        });
        btns.appendChild(b);
      });
      host.append(box, el('div', { class: 'lab-caption' }, `${cur.ico} ${cur.desc}`), btns);
      return;
    }

    /* ---------- K2: 毛毛虫变蝴蝶 ---------- */
    if (lessonId === 'k2') {
      const lv = st.k2Leaves;
      let svgBody = '';
      let cap = '';
      if (lv <= 3) {
        const segs = 3 + lv;
        const r = 14 + lv * 2.5;
        let circles = '';
        for (let i = 0; i < segs; i++) {
          circles += `<circle cx="${145 + i * (r * 1.45)}" cy="${148 - (i % 2) * 5}" r="${r}" fill="${i % 2 ? '#4ade80' : '#22c55e'}" stroke="#14532d" stroke-width="2.5"/>`;
        }
        const headX = 145 + (segs - 1) * (r * 1.45);
        svgBody = `
          <rect x="40" y="168" width="380" height="22" rx="11" fill="#86efac" stroke="#15803d" stroke-width="2.5"/>
          ${circles}
          <circle cx="${headX + 5}" cy="141" r="4.5" fill="#0f172a"/>
          <path d="M${headX + 2} 126 L${headX + 10} 112 M${headX - 4} 126 L${headX - 8} 112" stroke="#14532d" stroke-width="2.5" stroke-linecap="round"/>
          ${lv < 3 ? '<text x="360" y="135" font-size="38">🍃</text>' : '<text x="355" y="110" font-size="20" font-weight="800" fill="#15803d">吃饱饱啦！</text>'}`;
        cap = lv === 0
          ? '🐛 饥饿的小毛虫趴在绿树枝上，快点「🍃 喂一片大叶子」吧！'
          : lv < 3
            ? `🍃 喀嚓喀嚓！已经吃了 ${lv} 片叶子，小毛虫又长胖一圈啦！（再喂 ${3 - lv} 片）`
            : '😋 吃饱 3 片大叶子胖乎乎啦！现在点「🧶 吐丝结茧」睡个美容觉吧！';
      } else if (lv === 4) {
        svgBody = `
          <path d="M80 78 Q230 62 390 88" fill="none" stroke="#92400e" stroke-width="10" stroke-linecap="round"/>
          <line x1="230" y1="74" x2="230" y2="104" stroke="#d97706" stroke-width="4"/>
          <ellipse cx="230" cy="144" rx="34" ry="44" fill="#fef3c7" stroke="#b45309" stroke-width="3"/>
          <path d="M202 128 Q230 138 258 128 M198 148 Q230 158 262 148 M204 166 Q230 174 256 166" fill="none" stroke="#d97706" stroke-width="2.5"/>
          <text x="280" y="135" font-size="20" font-weight="800" fill="#b45309">呼噜呼噜 Zzz…</text>`;
        cap = '🧶 暖和的小茧屋织好啦！小毛虫在里面悄悄长翅膀，点「✨ 破茧变蝴蝶」唤醒它！';
      } else {
        svgBody = `
          <g transform="translate(230,115)">
            <ellipse cx="-52" cy="-22" rx="52" ry="36" fill="#f472b6" stroke="#831843" stroke-width="3"/>
            <ellipse cx="52" cy="-22" rx="52" ry="36" fill="#f472b6" stroke="#831843" stroke-width="3"/>
            <ellipse cx="-38" cy="24" rx="36" ry="26" fill="#facc15" stroke="#854d0e" stroke-width="3"/>
            <ellipse cx="38" cy="24" rx="36" ry="26" fill="#facc15" stroke="#854d0e" stroke-width="3"/>
            <circle cx="-58" cy="-22" r="14" fill="#38bdf8"/><circle cx="58" cy="-22" r="14" fill="#38bdf8"/>
            <ellipse cx="0" cy="4" rx="10" ry="38" fill="#1e293b"/>
            <path d="M-4 -32 Q-18 -54 -28 -48 M4 -32 Q18 -54 28 -48" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
          </g>
          <text x="68" y="62" font-size="26">✨</text><text x="366" y="68" font-size="26">🌺</text>`;
        cap = '🦋 哇！！彩色大蝴蝶破茧飞出来啦！飞去花丛里吸甜甜的花蜜吧！';
      }

      const box = el('div', { html: `
        <svg class="lab-svg" viewBox="0 0 460 225" role="img" aria-label="毛毛虫变蝴蝶互动场景">
          <rect width="460" height="225" fill="#f0fdf4"/>
          ${svgBody}
        </svg>` });

      const btns = el('div', { class: 'lab-btn-grid' });
      const feedBtn = el('button', { type: 'button', class: 'toy-btn' }, lv < 3 ? `🍃 喂大叶子 (${lv}/3)` : '🍃 已经吃饱啦 ✓');
      feedBtn.disabled = lv >= 3;
      feedBtn.addEventListener('click', () => { st.k2Leaves = Math.min(3, st.k2Leaves + 1); api.sfx('pop'); redraw(); });

      const cocoonBtn = el('button', { type: 'button', class: 'toy-btn', 'aria-pressed': String(lv === 4) }, '🧶 吐丝结茧');
      cocoonBtn.addEventListener('click', () => {
        if (st.k2Leaves < 3) { st.k2Leaves = 3; }
        st.k2Leaves = 4;
        api.sfx('pop');
        redraw();
      });

      const flyBtn = el('button', { type: 'button', class: 'toy-btn', 'aria-pressed': String(lv === 5) }, '🦋 破茧变蝴蝶');
      flyBtn.addEventListener('click', () => {
        st.k2Leaves = 5;
        api.sfx('win');
        api.onPlayGoal('k2', '贪吃小毛虫变成美丽蝴蝶啦！');
        redraw();
      });

      btns.append(feedBtn, cocoonBtn, flyBtn);
      host.append(box, el('div', { class: 'lab-caption' }, cap), btns);
      return;
    }

    /* ---------- K3: 动物爱吃什么 ---------- */
    if (lessonId === 'k3') {
      const pets = [
        { id: 'panda', icon: '🐼', name: '大熊猫', want: 'bamboo', wantName: '竹子' },
        { id: 'rabbit', icon: '🐰', name: '小白兔', want: 'carrot', wantName: '胡萝卜' },
        { id: 'lion', icon: '🦁', name: '小狮子', want: 'meat', wantName: '鲜肉' },
        { id: 'monkey', icon: '🐒', name: '小猴子', want: 'banana', wantName: '香蕉' }
      ];
      const foods = [
        { id: 'bamboo', icon: '🎋', name: '脆竹子' },
        { id: 'carrot', icon: '🥕', name: '胡萝卜' },
        { id: 'meat', icon: '🥩', name: '大肉块' },
        { id: 'banana', icon: '🍌', name: '甜香蕉' }
      ];
      const curPet = pets.find((p) => p.id === st.k3SelectedPet) || pets[0];
      const fedCount = Object.keys(st.k3Fed).length;
      const capEl = el('div', { class: 'lab-caption' },
        st.k3Fed[curPet.id]
          ? `😋 ${curPet.name}已经吃饱${curPet.wantName}啦！再选另一只饿肚子的小动物吧（已喂饱 ${fedCount}/4）！`
          : `🍽️ ${curPet.icon} ${curPet.name}肚子咕噜咕噜叫！快点下面它最爱吃的食物送给它（已喂饱 ${fedCount}/4）：`
      );

      const petRow = el('div', { class: 'lab-btn-grid' });
      pets.forEach((p) => {
        const done = !!st.k3Fed[p.id];
        const b = el('button', {
          type: 'button',
          class: `toy-btn${done ? ' is-done' : ''}`,
          'aria-pressed': String(p.id === st.k3SelectedPet)
        }, `${p.icon} ${p.name}${done ? ' ✓' : ''}`);
        b.addEventListener('click', () => { st.k3SelectedPet = p.id; api.sfx('pop'); redraw(); });
        petRow.appendChild(b);
      });

      const foodRow = el('div', { class: 'lab-btn-grid' });
      foods.forEach((f) => {
        const b = el('button', { type: 'button', class: 'toy-btn' }, `${f.icon} 喂${f.name}`);
        b.addEventListener('click', () => {
          if (curPet.want === f.id) {
            st.k3Fed[curPet.id] = true;
            const nextUnfed = pets.find((x) => !st.k3Fed[x.id]);
            if (nextUnfed) st.k3SelectedPet = nextUnfed.id;
            const cnt = Object.keys(st.k3Fed).length;
            api.sfx(cnt === 4 ? 'win' : 'note');
            if (cnt === 4) api.onPlayGoal('k3', '4 只小动物全喂饱啦！超级饲养员！');
            redraw();
          } else {
            api.sfx('oops');
            capEl.textContent = `🙈 摇摇头！${curPet.icon} ${curPet.name}不吃${f.name}哦，它最爱吃的是${curPet.wantName}，再点一次试试！`;
          }
        });
        foodRow.appendChild(b);
      });

      const stage = el('div', { html: `
        <svg class="lab-svg" viewBox="0 0 460 170" role="img" aria-label="萌宠餐厅当前选择 ${curPet.name}">
          <rect width="460" height="170" fill="#fefce8"/>
          <rect y="128" width="460" height="42" fill="#86efac"/>
          <circle cx="230" cy="84" r="54" fill="#ffffff" stroke="#283446" stroke-width="3"/>
          <text x="230" y="102" text-anchor="middle" font-size="60">${curPet.icon}</text>
          <text x="230" y="154" text-anchor="middle" font-size="16" font-weight="800" fill="#14532d">${curPet.name}：${st.k3Fed[curPet.id] ? '吃得饱饱的真开心！⭐' : '我饿啦，想吃美食！'}</text>
        </svg>` });

      host.append(stage, capEl, el('p', { style: 'margin:0.6rem 0 0; font-weight:800; font-size:0.9rem;' }, '第 1 步：选一只小动物'), petRow, el('p', { style: 'margin:0.65rem 0 0; font-weight:800; font-size:0.9rem;' }, '第 2 步：送给它爱吃的食物'), foodRow);
      return;
    }

    /* ---------- K4: 彩虹怎么变出来 ---------- */
    if (lessonId === 'k4') {
      const bands = [
        { name: '红', color: '#ef4444', r: 158, freq: 523.25 },
        { name: '橙', color: '#f97316', r: 144, freq: 587.33 },
        { name: '黄', color: '#facc15', r: 130, freq: 659.25 },
        { name: '绿', color: '#22c55e', r: 116, freq: 698.46 },
        { name: '青', color: '#06b6d4', r: 102, freq: 783.99 },
        { name: '蓝', color: '#3b82f6', r: 88,  freq: 880.00 },
        { name: '紫', color: '#a855f7', r: 74,  freq: 987.77 }
      ];
      const both = st.k4Sun && st.k4Rain;
      const arcs = both ? bands.map((b, i) => `
        <path d="M ${230 - b.r} 205 A ${b.r} ${b.r} 0 0 1 ${230 + b.r} 205" fill="none" stroke="${b.color}" stroke-width="${st.k4ActiveBand === i ? 17 : 12}" opacity="${st.k4ActiveBand === -1 || st.k4ActiveBand === i ? 1 : 0.45}"/>`).join('') : '';

      const stage = el('div', { html: `
        <svg class="lab-svg" viewBox="0 0 460 220" role="img" aria-label="彩虹魔法天空">
          <rect width="460" height="220" fill="${both ? '#e0f2fe' : st.k4Rain ? '#cbd5e1' : '#f0f9ff'}"/>
          ${arcs}
          ${st.k4Sun ? '<circle cx="66" cy="52" r="28" fill="#facc15" stroke="#ca8a04" stroke-width="3"/><text x="66" y="59" text-anchor="middle" font-size="26">☀️</text>' : ''}
          ${st.k4Rain ? '<g fill="#3b82f6"><text x="360" y="56" font-size="38">🌧️</text><circle cx="348" cy="86" r="4"/><circle cx="378" cy="96" r="4"/><circle cx="404" cy="84" r="4"/></g>' : ''}
          <rect y="195" width="460" height="25" fill="#86efac"/>
        </svg>` });

      const cap = both
        ? (st.k4ActiveBand >= 0 ? `🎵 这是彩虹的第 ${st.k4ActiveBand + 1} 种颜色：【${bands[st.k4ActiveBand].name}色】！` : '🌈 哇！！太阳公公 + 小雨滴变出七色彩虹啦！点下面的 7 种颜色听音乐吧！')
        : (!st.k4Sun && !st.k4Rain ? '✨ 把「☀️ 太阳」和「🌧️ 太阳雨」两个开关都打开，看看天空变出什么！'
          : st.k4Sun ? '☀️ 太阳出来啦，再点「🌧️ 下太阳雨」加上小水滴吧！' : '🌧️ 正在下雨，再点「☀️ 打开太阳」照亮水滴吧！');

      const ctrl = el('div', { class: 'lab-btn-grid' });
      const sunBtn = el('button', { type: 'button', class: 'toy-btn', 'aria-pressed': String(st.k4Sun) }, st.k4Sun ? '☀️ 太阳已亮 ✓' : '☀️ 打开太阳公公');
      sunBtn.addEventListener('click', () => {
        st.k4Sun = !st.k4Sun;
        const ok = st.k4Sun && st.k4Rain;
        api.sfx(ok ? 'win' : 'pop');
        if (ok) api.onPlayGoal('k4', '亲手变出七色彩虹啦！');
        redraw();
      });
      const rainBtn = el('button', { type: 'button', class: 'toy-btn', 'aria-pressed': String(st.k4Rain) }, st.k4Rain ? '🌧️ 太阳雨已开 ✓' : '🌧️ 下场太阳雨');
      rainBtn.addEventListener('click', () => {
        st.k4Rain = !st.k4Rain;
        const ok = st.k4Sun && st.k4Rain;
        api.sfx(ok ? 'win' : 'splash');
        if (ok) api.onPlayGoal('k4', '亲手变出七色彩虹啦！');
        redraw();
      });
      ctrl.append(sunBtn, rainBtn);
      host.append(stage, el('div', { class: 'lab-caption' }, cap), ctrl);

      if (both) {
        const colorRow = el('div', { class: 'lab-btn-grid' });
        bands.forEach((b, i) => {
          const cb = el('button', {
            type: 'button',
            class: 'toy-btn',
            style: `background:${b.color}; color:${i === 2 ? '#1f2937' : '#ffffff'}; border-color:#1f2937; min-height:46px; padding:0.35rem 0.8rem;`
          }, `${b.name}`);
          cb.addEventListener('click', () => {
            st.k4ActiveBand = i;
            api.playTone(b.freq, 0.22);
            redraw();
          });
          colorRow.appendChild(cb);
        });
        host.appendChild(colorRow);
      }
      return;
    }

    /* ---------- K5: 谁沉下去谁浮起来 ---------- */
    if (lessonId === 'k5') {
      const items = [
        { id: 'duck', icon: '🦆', label: '小黄鸭', floats: true, why: '小黄鸭肚子里有空气，稳稳浮在水面上！' },
        { id: 'stone', icon: '🪨', label: '小石头', floats: false, why: '小石头又沉又结实，咕噜咕噜沉到水底啦！' },
        { id: 'boat', icon: '⛵', label: '纸小船', floats: true, why: '纸小船轻轻的还能托住空气，浮在水面上航行！' },
        { id: 'key', icon: '🔑', label: '铁钥匙', floats: false, why: '铁钥匙是重金属做的，扑通沉到水缸底啦！' },
        { id: 'apple', icon: '🍎', label: '红苹果', floats: true, why: '哇！红苹果果肉里藏着好多小空气孔，竟然浮在水面上！' },
        { id: 'coin', icon: '🪙', label: '小硬币', floats: false, why: '金属硬币密度大，嗖一下沉到水底！' }
      ];
      const floating = st.k5Dropped.filter((x) => x.floats);
      const sinking = st.k5Dropped.filter((x) => !x.floats);
      const last = st.k5Dropped[st.k5Dropped.length - 1];

      const fSvg = floating.map((it, idx) => `<text x="${95 + idx * 105}" y="86" font-size="36" text-anchor="middle">${it.icon}</text>`).join('');
      const sSvg = sinking.map((it, idx) => `<text x="${95 + idx * 105}" y="196" font-size="34" text-anchor="middle">${it.icon}</text>`).join('');

      const stage = el('div', { html: `
        <svg class="lab-svg" viewBox="0 0 460 225" role="img" aria-label="神奇沉浮透明大水缸">
          <rect width="460" height="225" fill="#fffdf7"/>
          <rect x="26" y="24" width="408" height="186" rx="16" fill="#e0f2fe" stroke="#0284c7" stroke-width="4"/>
          <rect x="28" y="84" width="404" height="124" rx="12" fill="#7dd3fc" opacity="0.82"/>
          <path d="M28 84 Q78 76 128 84 T228 84 T328 84 T432 84" fill="none" stroke="#0284c7" stroke-width="3.5"/>
          <text x="42" y="54" font-size="13" font-weight="800" fill="#0369a1">⬆️ 浮在水面</text>
          <text x="42" y="162" font-size="13" font-weight="800" fill="#0c4a6e">⬇️ 沉到水底</text>
          ${fSvg}${sSvg}
        </svg>` });

      const cap = last
        ? `${last.icon} ${last.floats ? '⬆️ 浮起来啦！' : '⬇️ 沉下去啦！'}${last.why}（已实验 ${st.k5Dropped.length}/6 件）`
        : '💧 先猜一猜它是「浮」还是「沉」，再点下面任意物品放进透明大水缸！';

      const btns = el('div', { class: 'lab-btn-grid' });
      items.forEach((it) => {
        const tried = st.k5Dropped.some((x) => x.id === it.id);
        const b = el('button', { type: 'button', class: `toy-btn${tried ? ' is-done' : ''}` }, `${it.icon} ${it.label}${tried ? (it.floats ? ' ⬆️' : ' ⬇️') : ''}`);
        b.addEventListener('click', () => {
          if (!tried) st.k5Dropped.push(it);
          api.sfx(st.k5Dropped.length === items.length ? 'win' : 'splash');
          if (st.k5Dropped.length >= 4) api.onPlayGoal('k5', '做完沉浮小实验啦！');
          redraw();
        });
        btns.appendChild(b);
      });
      host.append(stage, el('div', { class: 'lab-caption' }, cap), btns);
      return;
    }

    /* ---------- K6: 颜色魔法混合锅 ---------- */
    if (lessonId === 'k6') {
      const hasR = st.k6Colors.includes('red');
      const hasY = st.k6Colors.includes('yellow');
      const hasB = st.k6Colors.includes('blue');
      let potColor = '#e2e8f0';
      let resultTxt = '点下面红、黄、蓝颜料倒进魔法锅里，看看变成什么新颜色！';
      if (hasR && hasY && hasB) { potColor = '#78350f'; resultTxt = '🍫 红 + 黄 + 蓝 = 神奇巧克力棕色！点「清锅重调」再试两种颜色！'; }
      else if (hasR && hasY) { potColor = '#f97316'; resultTxt = '🍊 变魔术成功！红色 + 黄色 = 暖暖的【橙色】！'; }
      else if (hasY && hasB) { potColor = '#22c55e'; resultTxt = '🍀 变魔术成功！黄色 + 蓝色 = 清新的【绿色】！'; }
      else if (hasR && hasB) { potColor = '#9333ea'; resultTxt = '🍇 变魔术成功！红色 + 蓝色 = 梦幻的【紫色】！'; }
      else if (hasR) { potColor = '#ef4444'; resultTxt = '🔴 锅里已经倒进红颜料啦！再加黄色或蓝色试试看！'; }
      else if (hasY) { potColor = '#facc15'; resultTxt = '🟡 锅里已经倒进黄颜料啦！再加红色或蓝色试试看！'; }
      else if (hasB) { potColor = '#3b82f6'; resultTxt = '🔵 锅里已经倒进蓝颜料啦！再加红色或黄色试试看！'; }

      const stage = el('div', { html: `
        <svg class="lab-svg" viewBox="0 0 460 215" role="img" aria-label="三原色魔法混合锅">
          <rect width="460" height="215" fill="#faf5ff"/>
          <circle cx="195" cy="54" r="10" fill="${potColor}" opacity="0.7"/>
          <circle cx="235" cy="38" r="14" fill="${potColor}" opacity="0.55"/>
          <circle cx="272" cy="58" r="9" fill="${potColor}" opacity="0.7"/>
          <ellipse cx="230" cy="96" rx="92" ry="26" fill="${potColor}" stroke="#1e293b" stroke-width="4"/>
          <path d="M138 96 Q135 190 230 190 Q325 190 322 96 Z" fill="#334155" stroke="#0f172a" stroke-width="4"/>
          <ellipse cx="230" cy="96" rx="84" ry="20" fill="${potColor}"/>
          <text x="230" y="152" text-anchor="middle" font-size="18" font-weight="800" fill="#ffffff">${st.k6Colors.length >= 2 ? '✨ 魔法变色成功！' : '🎨 三原色魔法锅'}</text>
        </svg>` });

      const btns = el('div', { class: 'lab-btn-grid' });
      const primaries = [
        { id: 'red', label: '🔴 倒红颜料', bg: '#fee2e2' },
        { id: 'yellow', label: '🟡 倒黄颜料', bg: '#fef9c3' },
        { id: 'blue', label: '🔵 倒蓝颜料', bg: '#dbeafe' }
      ];
      primaries.forEach((c) => {
        const on = st.k6Colors.includes(c.id);
        const b = el('button', { type: 'button', class: 'toy-btn', 'aria-pressed': String(on), style: on ? '' : `background:${c.bg};` }, `${c.label}${on ? ' ✓' : ''}`);
        b.addEventListener('click', () => {
          if (on) st.k6Colors = st.k6Colors.filter((x) => x !== c.id);
          else st.k6Colors.push(c.id);
          const mixed = st.k6Colors.length >= 2;
          api.sfx(mixed ? 'win' : 'splash');
          if (mixed) api.onPlayGoal('k6', '调出魔法新颜色啦！');
          redraw();
        });
        btns.appendChild(b);
      });
      const clearBtn = el('button', { type: 'button', class: 'toy-btn' }, '🫧 清锅重调');
      clearBtn.addEventListener('click', () => { st.k6Colors = []; api.sfx('pop'); redraw(); });
      btns.appendChild(clearBtn);

      host.append(stage, el('div', { class: 'lab-caption' }, resultTxt), btns);
      return;
    }

    /* ---------- K7: 牙齿大作战 ---------- */
    if (lessonId === 'k7') {
      const dirtyCnt = st.k7Bugs.filter(Boolean).length;
      const teethSvg = st.k7Bugs.map((dirty, i) => {
        const x = 92 + i * 48;
        return `
          <rect x="${x}" y="86" width="38" height="52" rx="10" fill="${dirty ? '#fef08a' : '#ffffff'}" stroke="#1e293b" stroke-width="2.5"/>
          ${dirty ? `<text x="${x + 19}" y="122" text-anchor="middle" font-size="24">👾</text>` : `<text x="${x + 19}" y="118" text-anchor="middle" font-size="18">✨</text>`}`;
      }).join('');

      const stage = el('div', { html: `
        <svg class="lab-svg" viewBox="0 0 460 210" role="img" aria-label="牙齿大作战，还有 ${dirtyCnt} 颗牙齿有细菌">
          <rect width="460" height="210" fill="#fff1f2"/>
          <rect x="64" y="54" width="332" height="114" rx="54" fill="#fb7185" stroke="#be123c" stroke-width="4"/>
          <rect x="82" y="76" width="296" height="72" rx="28" fill="#881337"/>
          ${teethSvg}
          <text x="230" y="195" text-anchor="middle" font-size="15" font-weight="800" fill="#9f1239">${dirtyCnt === 0 ? '🦷 哇！6 颗小白牙全部亮晶晶啦！' : `⚠️ 还有 ${dirtyCnt} 颗牙上躲着蛀牙小细菌！快用大牙刷刷干净！`}</text>
        </svg>` });

      const btns = el('div', { class: 'lab-btn-grid' });
      st.k7Bugs.forEach((dirty, idx) => {
        const b = el('button', { type: 'button', class: `toy-btn${dirty ? '' : ' is-done'}` }, dirty ? `🪥 刷第 ${idx + 1} 颗牙 👾` : `✨ 第 ${idx + 1} 颗白白净`);
        b.addEventListener('click', () => {
          if (st.k7Bugs[idx]) {
            st.k7Bugs[idx] = false;
            const left = st.k7Bugs.filter(Boolean).length;
            api.sfx(left === 0 ? 'win' : 'pop');
            if (left === 0) api.onPlayGoal('k7', '所有蛀牙细菌都刷跑啦！护牙小冠军！');
            redraw();
          } else {
            api.sfx('note');
          }
        });
        btns.appendChild(b);
      });

      const candyBtn = el('button', { type: 'button', class: 'toy-btn', style: 'background:#ffedd5;' }, '🍭 吃糖招细菌（再刷一遍）');
      candyBtn.addEventListener('click', () => {
        st.k7Bugs = [true, true, false, true, false, true];
        api.sfx('oops');
        redraw();
      });
      btns.appendChild(candyBtn);

      host.append(stage, el('div', { class: 'lab-caption' }, dirtyCnt === 0 ? '😁 哈！小白牙香喷喷亮晶晶！晚上记得像这样自己刷牙哦！' : '🪥 点下面有「👾」的按钮，把每一颗脏牙齿刷得亮晶晶！'), btns);
      return;
    }

    /* ---------- K8: 五官超人找本领 ---------- */
    if (lessonId === 'k8') {
      const missions = [
        { id: 'hear', icon: '🐦', prompt: '树上传来“叽叽喳喳”小鸟唱歌，派谁去听？', want: 'ear' },
        { id: 'smell', icon: '🌺', prompt: '花园里开出香喷喷的花朵，派谁去闻一闻？', want: 'nose' },
        { id: 'see', icon: '🌈', prompt: '天上出现美丽的七色彩虹，派谁去看一看？', want: 'eye' },
        { id: 'taste', icon: '🍉', prompt: '红彤彤的大西瓜甜不甜，派谁来尝一尝？', want: 'mouth' },
        { id: 'touch', icon: '🐰', prompt: '小白兔的毛毛软不软、暖不暖，派谁摸一摸？', want: 'hand' }
      ];
      const senses = [
        { id: 'eye', icon: '👀', label: '大眼睛' },
        { id: 'ear', icon: '👂', label: '小耳朵' },
        { id: 'nose', icon: '👃', label: '小鼻子' },
        { id: 'mouth', icon: '👅', label: '小嘴巴' },
        { id: 'hand', icon: '✋', label: '灵活小手' }
      ];
      const cur = missions[st.k8Idx % missions.length];
      const doneCnt = Object.keys(st.k8Done).length;

      const stage = el('div', { html: `
        <svg class="lab-svg" viewBox="0 0 460 170" role="img" aria-label="五官超人任务">
          <rect width="460" height="170" fill="#eff6ff"/>
          <circle cx="230" cy="74" r="48" fill="#ffffff" stroke="#2563eb" stroke-width="3.5"/>
          <text x="230" y="92" text-anchor="middle" font-size="54">${cur.icon}</text>
          <text x="230" y="150" text-anchor="middle" font-size="16" font-weight="800" fill="#1e3a8a">已完成 ${doneCnt} / 5 个超人任务！</text>
        </svg>` });

      const capEl = el('div', { class: 'lab-caption' }, `🦸 任务 ${st.k8Idx + 1}/5：${cur.prompt}`);
      const btns = el('div', { class: 'lab-btn-grid' });
      senses.forEach((s) => {
        const b = el('button', { type: 'button', class: 'toy-btn' }, `${s.icon} ${s.label}`);
        b.addEventListener('click', () => {
          if (s.id === cur.want) {
            st.k8Done[cur.id] = true;
            st.k8Idx = (st.k8Idx + 1) % missions.length;
            const c = Object.keys(st.k8Done).length;
            api.sfx(c === 5 ? 'win' : 'note');
            if (c === 5) api.onPlayGoal('k8', '5 位五官超人全部点亮啦！');
            redraw();
          } else {
            api.sfx('oops');
            capEl.textContent = `🤭 ${s.icon} ${s.label}管不了这个任务哦，再想一想谁最擅长？`;
          }
        });
        btns.appendChild(b);
      });
      host.append(stage, capEl, btns);
      return;
    }

    /* ---------- K9: 影子捉迷藏（平滑滑块不失焦） ---------- */
    if (lessonId === 'k9') {
      const stageView = el('div');
      const capEl = el('div', { class: 'lab-caption' });
      const sliderRow = el('div', { class: 'toy-slider-row' });
      const lbl = el('label', { for: 'k9-sun-sl' }, '拖动太阳公公：');
      const sl = el('input', { id: 'k9-sun-sl', type: 'range', min: '15', max: '165', value: String(st.k9SunAngle) });
      sliderRow.append(lbl, sl);

      const quickRow = el('div', { class: 'lab-btn-grid' });
      const presets = [
        { val: 25, label: '🌅 早上（东边）' },
        { val: 90, label: '☀️ 中午（头顶）' },
        { val: 155, label: '🌇 傍晚（西边）' }
      ];

      const updateShadow = () => {
        const deg = st.k9SunAngle;
        const rad = (deg * Math.PI) / 180;
        const sunX = Math.round(230 - Math.cos(rad) * 168);
        const sunY = Math.round(168 - Math.sin(rad) * 126);
        const shadowOffset = Math.round((90 - deg) * 1.45);
        const shadowLen = Math.max(24, Math.abs(shadowOffset) + 22);
        const shadowX = shadowOffset >= 0 ? 230 + shadowLen / 2 - 12 : 230 - shadowLen / 2 + 12;
        const timeTxt = deg < 60
          ? '🌅 早上太阳在东边斜斜照过来：小熊的影子拉得【长长的】，倒向西边！'
          : deg <= 120
            ? '☀️ 中午太阳高高爬到头顶啦：小熊的影子缩得【短短的】，藏在脚底下！'
            : '🌇 傍晚太阳落到西边啦：小熊的影子又跑到东边，拉得【长长的】！';

        stageView.innerHTML = `
          <svg class="lab-svg" viewBox="0 0 460 220" role="img" aria-label="太阳与小熊影子变化">
            <rect width="460" height="162" fill="${deg < 50 || deg > 130 ? '#ffedd5' : '#e0f2fe'}"/>
            <rect y="162" width="460" height="58" fill="#86efac"/>
            <line x1="${sunX}" y1="${sunY}" x2="230" y2="145" stroke="#facc15" stroke-width="2.5" stroke-dasharray="6 6"/>
            <circle cx="${sunX}" cy="${sunY}" r="22" fill="#facc15" stroke="#ca8a04" stroke-width="2.5"/>
            <ellipse cx="${shadowX}" cy="178" rx="${Math.round(shadowLen / 2)}" ry="10" fill="#1e293b" opacity="0.52"/>
            <text x="230" y="166" text-anchor="middle" font-size="54">🧸</text>
            <text x="36" y="206" font-size="14" font-weight="800" fill="#14532d">东边</text>
            <text x="424" y="206" text-anchor="end" font-size="14" font-weight="800" fill="#14532d">西边</text>
          </svg>`;
        capEl.textContent = timeTxt;
        quickRow.querySelectorAll('button').forEach((btn, idx) => {
          btn.setAttribute('aria-pressed', String(Math.abs(presets[idx].val - deg) < 22));
        });
      };

      presets.forEach((p) => {
        const b = el('button', { type: 'button', class: 'toy-btn' }, p.label);
        b.addEventListener('click', () => {
          st.k9SunAngle = p.val;
          sl.value = String(p.val);
          api.sfx('pop');
          if (p.val === 90) api.onPlayGoal('k9', '发现中午影子最短的小秘密啦！');
          updateShadow();
        });
        quickRow.appendChild(b);
      });

      sl.addEventListener('input', () => {
        st.k9SunAngle = Number(sl.value);
        updateShadow();
      });

      host.append(stageView, capEl, quickRow, sliderRow);
      updateShadow();
      return;
    }

    /* ---------- K10: 坐火箭逛太阳系 ---------- */
    if (lessonId === 'k10') {
      const planets = [
        { id: 'sun', icon: '☀️', name: '太阳', x: 64, y: 112, r: 34, fill: '#facc15', fact: '☀️ 太阳是超级大火球，给地球送来温暖和阳光，火箭要离远点不然会被烤化哦！' },
        { id: 'earth', icon: '🌍', name: '地球', x: 162, y: 112, r: 24, fill: '#38bdf8', fact: '🌍 蓝色地球是我们住的家园！有清澈大海、绿绿森林和香甜空气！' },
        { id: 'moon', icon: '🌙', name: '月亮', x: 222, y: 62, r: 16, fill: '#fef08a', fact: '🌙 月亮绕着地球转，表面有好多圆圆陨石坑，宇航员叔叔已经上去过啦！' },
        { id: 'mars', icon: '🔴', name: '火星', x: 294, y: 126, r: 21, fill: '#ef4444', fact: '🔴 火星全身红彤彤的，中国“祝融号”火星车已经上去帮我们拍照啦！' },
        { id: 'saturn', icon: '🪐', name: '土星', x: 386, y: 102, r: 26, fill: '#f59e0b', fact: '🪐 土星最漂亮啦！腰上戴着一圈由冰块和碎石头组成的闪亮大光环！' }
      ];
      const cur = planets.find((p) => p.id === st.k10Planet) || planets[1];

      const pSvg = planets.map((p) => `
        ${p.id === 'saturn' ? `<ellipse cx="${p.x}" cy="${p.y}" rx="46" ry="11" fill="none" stroke="#fde68a" stroke-width="5"/>` : ''}
        <circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="${p.fill}" stroke="${p.id === cur.id ? '#ffffff' : '#334155'}" stroke-width="${p.id === cur.id ? 4 : 2}"/>
        <text x="${p.x}" y="${p.y + p.r + 18}" text-anchor="middle" font-size="13" font-weight="800" fill="#f8fafc">${p.name}</text>`).join('');

      const stage = el('div', { html: `
        <svg class="lab-svg" viewBox="0 0 460 220" role="img" aria-label="太阳系火箭探险，当前访问：${cur.name}">
          <rect width="460" height="220" fill="#0f172a"/>
          <g fill="#fef08a"><circle cx="35" cy="30" r="2"/><circle cx="120" cy="40" r="2.5"/><circle cx="310" cy="34" r="2"/><circle cx="420" cy="42" r="2.5"/><circle cx="145" cy="185" r="2"/><circle cx="340" cy="192" r="2"/></g>
          ${pSvg}
          <text x="${cur.x}" y="${cur.y - cur.r - 10}" text-anchor="middle" font-size="28">🚀</text>
        </svg>` });

      const btns = el('div', { class: 'lab-btn-grid' });
      planets.forEach((p) => {
        const b = el('button', { type: 'button', class: 'toy-btn', 'aria-pressed': String(p.id === cur.id) }, `${p.icon} 飞去${p.name}`);
        b.addEventListener('click', () => {
          st.k10Planet = p.id;
          api.sfx(p.id === 'saturn' ? 'win' : 'pop');
          if (p.id === 'saturn' || p.id === 'mars') api.onPlayGoal('k10', '坐火箭打卡神奇太阳系星球啦！');
          redraw();
        });
        btns.appendChild(b);
      });

      host.append(stage, el('div', { class: 'lab-caption' }, cur.fact), btns);
      return;
    }

    /* ---------- K11: 神奇特种车出动 ---------- */
    if (lessonId === 'k11') {
      const cases = [
        { id: 'fire', icon: '🔥', title: '小木屋冒烟着火啦！快派灭火英雄！', want: 'fire' },
        { id: 'med', icon: '🤕', title: '小熊摔伤了膝盖！快送去医院！', want: 'med' },
        { id: 'pol', icon: '🚦', title: '路口堵车小迷路啦！快派指挥英雄！', want: 'pol' },
        { id: 'clean', icon: '🗑️', title: '大风吹得公园满地落叶垃圾！快派清理英雄！', want: 'clean' }
      ];
      const trucks = [
        { id: 'fire', icon: '🚒', label: '消防车 119' },
        { id: 'med', icon: '🚑', label: '救护车 120' },
        { id: 'pol', icon: '🚓', label: '警车 110' },
        { id: 'clean', icon: '🚛', label: '环保清洁车' }
      ];
      const cur = cases[st.k11Idx % cases.length];
      const doneCnt = Object.keys(st.k11Done).length;

      const stage = el('div', { html: `
        <svg class="lab-svg" viewBox="0 0 460 175" role="img" aria-label="城市救援任务">
          <rect width="460" height="122" fill="#e0f2fe"/>
          <rect y="122" width="460" height="53" fill="#475569"/>
          <line x1="20" y1="148" x2="440" y2="148" stroke="#facc15" stroke-width="4" stroke-dasharray="22 14"/>
          <circle cx="230" cy="64" r="42" fill="#ffffff" stroke="#ea580c" stroke-width="3.5"/>
          <text x="230" y="80" text-anchor="middle" font-size="46">${cur.icon}</text>
          <text x="230" y="168" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">已完成救援 ${doneCnt} / 4 次！</text>
        </svg>` });

      const capEl = el('div', { class: 'lab-caption' }, `🚨 紧急呼叫 (${st.k11Idx + 1}/4)：${cur.title}`);
      const btns = el('div', { class: 'lab-btn-grid' });
      trucks.forEach((tr) => {
        const b = el('button', { type: 'button', class: 'toy-btn' }, `${tr.icon} ${tr.label}`);
        b.addEventListener('click', () => {
          if (tr.id === cur.want) {
            st.k11Done[cur.id] = true;
            st.k11Idx = (st.k11Idx + 1) % cases.length;
            const c = Object.keys(st.k11Done).length;
            api.sfx(c === 4 ? 'win' : 'note');
            if (c === 4) api.onPlayGoal('k11', '4 次特种车救援全部成功！');
            redraw();
          } else {
            api.sfx('oops');
            capEl.textContent = `🙈 ${tr.icon} ${tr.label}不是负责这个任务的哦，换一辆特种车出动吧！`;
          }
        });
        btns.appendChild(b);
      });
      host.append(stage, capEl, btns);
      return;
    }

    /* ---------- K12: 垃圾宝宝回家啦 ---------- */
    if (lessonId === 'k12') {
      const items = [
        { icon: '🍌', name: '香蕉皮', bin: 'kitchen' },
        { icon: '🧴', name: '塑料瓶', bin: 'recycle' },
        { icon: '🔋', name: '废电池', bin: 'harmful' },
        { icon: '🧻', name: '脏纸巾', bin: 'other' },
        { icon: '📦', name: '旧纸箱', bin: 'recycle' },
        { icon: '🐟', name: '鱼骨头', bin: 'kitchen' },
        { icon: '💊', name: '过期药', bin: 'harmful' },
        { icon: '🥫', name: '易拉罐', bin: 'recycle' }
      ];
      const bins = [
        { id: 'kitchen', icon: '🟢', label: '绿桶·厨余', bg: '#dcfce7' },
        { id: 'recycle', icon: '🔵', label: '蓝桶·可回收', bg: '#dbeafe' },
        { id: 'harmful', icon: '🔴', label: '红桶·有害', bg: '#fee2e2' },
        { id: 'other',   icon: '⚫', label: '黑桶·其他', bg: '#e5e7eb' }
      ];
      const cur = items[st.k12Idx % items.length];

      const stage = el('div', { html: `
        <svg class="lab-svg" viewBox="0 0 460 175" role="img" aria-label="垃圾分类送回家">
          <rect width="460" height="175" fill="#f0fdf4"/>
          <circle cx="230" cy="76" r="50" fill="#ffffff" stroke="#16a34a" stroke-width="3.5"/>
          <text x="230" y="92" text-anchor="middle" font-size="52">${cur.icon}</text>
          <text x="230" y="152" text-anchor="middle" font-size="17" font-weight="800" fill="#14532d">这是【${cur.name}】· 已送回家 ${st.k12Sorted} / 8 个</text>
        </svg>` });

      const capEl = el('div', { class: 'lab-caption' }, `♻️ 请帮【${cur.icon} ${cur.name}】点一选正确颜色的垃圾桶回家吧！`);
      const btns = el('div', { class: 'lab-btn-grid' });
      bins.forEach((bn) => {
        const b = el('button', { type: 'button', class: 'toy-btn', style: `background:${bn.bg};` }, `${bn.icon} ${bn.label}`);
        b.addEventListener('click', () => {
          if (bn.id === cur.bin) {
            st.k12Sorted = Math.min(items.length, st.k12Sorted + 1);
            st.k12Idx = (st.k12Idx + 1) % items.length;
            api.sfx(st.k12Sorted >= 4 ? 'win' : 'note');
            if (st.k12Sorted >= 4) api.onPlayGoal('k12', '环保分类小卫士太棒啦！');
            redraw();
          } else {
            api.sfx('oops');
            capEl.textContent = `🤔 哎呀，【${cur.name}】不住在${bn.label}里哦，再换个颜色的桶试试！`;
          }
        });
        btns.appendChild(b);
      });
      host.append(stage, capEl, btns);
    }
  }

  return { render, resetLesson };
})();
