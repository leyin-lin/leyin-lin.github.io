window.G2_MATH_LABS = (() => {
  'use strict';

  const st = {
    rulerStart: 2, rulerLen: 6,
    addA: 53, addB: 28, addOp: '+',
    angleDeg: 90, armLen: 85,
    mulRows: 3, mulCols: 6, mulExtra: 0,
    mul2Rows: 7, mul2Cols: 8,
    viewSide: 'front',
    clockH: 2, clockM: 55,
    comboHasZero: false,
    votes: { 红砖: 7, 蓝砖: 5, 黄砖: 9 },
    div1Total: 12, div1Groups: 3, div1Fair: true,
    motionMode: 'symmetry',
    motionActive: false,
    div2A: 7, div2B: 8,
    mixedParen: false, mixedA: 12, mixedB: 4, mixedC: 3,
    remTotal: 17, remPer: 5, patN: 20,
    abacus: [0, 3, 0, 0, 5],
    scaleItem: 'lego',
    scaleWeightG: 1000,
    logicGrid: [['', '', ''], ['', '', ''], ['', '', '']],
    logicMsg: ''
  };

  function el(tag, attrs, text) {
    const n = document.createElement(tag);
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => {
        if (k === 'class') n.className = v;
        else if (k === 'html') n.innerHTML = v;
        else n.setAttribute(k, v);
      });
    }
    if (text !== undefined) n.textContent = text;
    return n;
  }

  // Crisp inline SVG "正" tally strokes (1..5 strokes), ZERO tofu boxes on any device
  function renderZhengSVG(count) {
    if (count <= 0) return '0 票';
    const groups = [];
    let rem = count;
    while (rem > 0) {
      groups.push(Math.min(5, rem));
      rem -= 5;
    }
    return groups.map((strokes) => `
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:middle; margin-right:3px;">
        ${strokes >= 1 ? '<line x1="3" y1="4" x2="21" y2="4" stroke="#0055bf" stroke-width="2.6" stroke-linecap="round"/>' : ''}
        ${strokes >= 2 ? '<line x1="12" y1="4" x2="12" y2="20" stroke="#0055bf" stroke-width="2.6" stroke-linecap="round"/>' : ''}
        ${strokes >= 3 ? '<line x1="12" y1="12" x2="20" y2="12" stroke="#0055bf" stroke-width="2.6" stroke-linecap="round"/>' : ''}
        ${strokes >= 4 ? '<line x1="6" y1="10" x2="6" y2="20" stroke="#0055bf" stroke-width="2.6" stroke-linecap="round"/>' : ''}
        ${strokes >= 5 ? '<line x1="2" y1="20" x2="22" y2="20" stroke="#0055bf" stroke-width="2.6" stroke-linecap="round"/>' : ''}
      </svg>`).join('') + `<span class="visually-hidden">${count} 笔</span>`;
  }

  function readChineseNum(digits) {
    const num = digits[0] * 10000 + digits[1] * 1000 + digits[2] * 100 + digits[3] * 10 + digits[4];
    if (num === 0) return '零';
    if (num === 10000) return '一万';
    const cn = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
    const unit = ['万', '千', '百', '十', ''];
    let res = '';
    let zeroPending = false;
    for (let i = 0; i < 5; i++) {
      const d = digits[i];
      if (d === 0) {
        if (res) zeroPending = true;
      } else {
        if (zeroPending) { res += '零'; zeroPending = false; }
        res += cn[d] + unit[i];
      }
    }
    return res.replace(/^一十/, '十');
  }

  function render(unitId, card, onReward) {
    card.innerHTML = '';
    const redraw = () => render(unitId, card, onReward);

    /* ---------- mu1: Ruler (persistent sliders!) ---------- */
    if (unitId === 'mu1') {
      card.innerHTML = `
        <h3>📏 乐高厘米尺实验台 <span class="tag tag--red">二上第 1 单元</span></h3>
        <div class="control-row">
          <label for="m-rstart">起点刻度：<span id="v-rstart">${st.rulerStart}</span> cm</label>
          <input id="m-rstart" type="range" min="0" max="6" value="${st.rulerStart}">
          <label for="m-rlen">积木长度：<span id="v-rlen">${st.rulerLen}</span> cm</label>
          <input id="m-rlen" type="range" min="2" max="6" value="${st.rulerLen}">
        </div>
        <div id="mu1-view"></div>`;

      const updateView = () => {
        const s = st.rulerStart, len = st.rulerLen, end = s + len;
        card.querySelector('#v-rstart').textContent = String(s);
        card.querySelector('#v-rlen').textContent = String(len);
        const px = 34, pad = 30, xS = pad + s * px, w = len * px;
        let ticks = '', studs = '';
        for (let i = 0; i <= 12; i++) {
          const x = pad + i * px;
          ticks += `<line x1="${x}" y1="128" x2="${x}" y2="152" stroke="#1d2432" stroke-width="2.5"/><text x="${x}" y="172" text-anchor="middle" font-size="13" font-weight="800" fill="${i === s || i === end ? '#d01012' : '#1d2432'}">${i}</text>`;
        }
        for (let k = 0; k < len; k++) studs += `<rect x="${xS + k * px + 8}" y="68" width="18" height="8" rx="2" fill="#d01012" stroke="#1d2432" stroke-width="1.8"/>`;
        card.querySelector('#mu1-view').innerHTML = `
          <div class="visual-stage">
            <svg class="stage-svg" viewBox="0 0 470 198" role="img" aria-label="乐高积木从刻度 ${s} 到 ${end}，长 ${len} 厘米">
              <rect width="470" height="198" fill="#fffdf7"/>
              <path d="M${xS} 54 L${xS} 40 L${xS + w} 40 L${xS + w} 54" fill="none" stroke="#0055bf" stroke-width="3"/>
              <text x="${xS + w / 2}" y="32" text-anchor="middle" font-size="15" font-weight="800" fill="#0055bf">${s === 0 ? `${len} 厘米` : `${end} − ${s} = ${len} 厘米`}</text>
              ${studs}
              <rect x="${xS}" y="76" width="${w}" height="44" rx="5" fill="#d01012" stroke="#1d2432" stroke-width="2.5"/>
              <text x="${xS + w / 2}" y="103" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">乐高积木（${len} 格）</text>
              <rect x="16" y="128" width="438" height="56" rx="6" fill="#fef08a" stroke="#1d2432" stroke-width="2.5"/>
              ${ticks}
            </svg>
          </div>
          <div class="formula-banner">${s === 0 ? `从 0 刻度开始量，长 ${len} 厘米。` : `⚠️ 破陷阱：终点 ${end} − 起点 ${s} = ${len} 厘米（绝不是 ${end} 厘米！）`}</div>`;
      };
      updateView();
      card.querySelector('#m-rstart').addEventListener('input', (e) => { st.rulerStart = Number(e.target.value); updateView(); });
      card.querySelector('#m-rlen').addEventListener('input', (e) => { st.rulerLen = Number(e.target.value); updateView(); });
      return;
    }

    /* ---------- mu2: Add/Sub 100 (fixed addA range & smooth sliders!) ---------- */
    if (unitId === 'mu2') {
      card.innerHTML = `
        <h3>➕ 乐高十位长条进退位工坊 <span class="tag tag--red">二上第 2 单元</span></h3>
        <div class="btn-group" style="margin-bottom:0.65rem;">
          <button type="button" id="op-plus" class="btn btn--sm ${st.addOp === '+' ? 'btn--blue' : ''}">进位加法 (+)</button>
          <button type="button" id="op-minus" class="btn btn--sm ${st.addOp === '-' ? 'btn--red' : ''}">退位减法 (−)</button>
        </div>
        <div class="control-row">
          <label for="sl-aa">第一个数：<span id="v-aa">${st.addA}</span></label><input id="sl-aa" type="range" min="45" max="89" value="${st.addA}">
          <label for="sl-ab">第二个数：<span id="v-ab">${st.addB}</span></label><input id="sl-ab" type="range" min="12" max="44" value="${st.addB}">
        </div>
        <div id="mu2-view"></div>`;

      const updateView = () => {
        const a = st.addA, b = st.addB, op = st.addOp;
        card.querySelector('#v-aa').textContent = String(a);
        card.querySelector('#v-ab').textContent = String(b);
        card.querySelector('#op-plus').className = `btn btn--sm ${op === '+' ? 'btn--blue' : ''}`;
        card.querySelector('#op-minus').className = `btn btn--sm ${op === '-' ? 'btn--red' : ''}`;
        const ans = op === '+' ? a + b : a - b;
        const aT = Math.floor(a / 10), aO = a % 10;
        const bT = Math.floor(b / 10), bO = b % 10;
        const carry = op === '+' && (aO + bO >= 10);
        const borrow = op === '-' && (aO < bO);
        card.querySelector('#mu2-view').innerHTML = `
          <div class="visual-stage">
            <div class="addsub-grid">
              <div class="lego-bag">
                <div class="lego-bag-title">数 A = ${a}（${aT} 根十位长条 + ${aO} 颗个位砖）</div>
                <div class="mini-bricks">
                  ${Array.from({ length: aT }, () => '<span class="mini-brick mini-brick--blue" style="width:40px;">10</span>').join('')}
                  ${Array.from({ length: aO }, () => '<span class="mini-brick mini-brick--yellow">1</span>').join('')}
                </div>
              </div>
              <div class="lego-bag lego-bag--rem">
                <div class="lego-bag-title">数 B = ${b}（${bT} 根十位长条 + ${bO} 颗个位砖）</div>
                <div class="mini-bricks">
                  ${Array.from({ length: bT }, () => '<span class="mini-brick mini-brick--red" style="width:40px;">10</span>').join('')}
                  ${Array.from({ length: bO }, () => '<span class="mini-brick mini-brick--orange">1</span>').join('')}
                </div>
              </div>
            </div>
          </div>
          <div class="formula-banner">
            ${a} ${op} ${b} = <strong>${ans}</strong>
            <div style="font-size:0.9rem; margin-top:0.3rem; color:#9e0b0d;">
              ${carry ? `💡 个位 ${aO}+${bO}=${aO + bO} 满 10 啦！10 颗小砖合成 1 根十位长条进到十位！`
                : borrow ? `💡 个位 ${aO} 不够减 ${bO}！拆开 1 根十位长条变 10 颗小砖：${aO + 10} − ${bO} = ${aO + 10 - bO}，十位剩 ${aT - 1} − ${bT} = ${aT - 1 - bT}！`
                : `✅ 个位直接算：${aO} ${op} ${bO} = ${op === '+' ? aO + bO : aO - bO}，十位直接算：${aT} ${op} ${bT} = ${op === '+' ? aT + bT : aT - bT}！`}
            </div>
          </div>`;
      };
      updateView();
      card.querySelector('#op-plus').addEventListener('click', () => { st.addOp = '+'; updateView(); });
      card.querySelector('#op-minus').addEventListener('click', () => { st.addOp = '-'; updateView(); });
      card.querySelector('#sl-aa').addEventListener('input', (e) => { st.addA = Number(e.target.value); updateView(); });
      card.querySelector('#sl-ab').addEventListener('input', (e) => { st.addB = Number(e.target.value); updateView(); });
      return;
    }

    /* ---------- mu3: Angles (smooth sliders!) ---------- */
    if (unitId === 'mu3') {
      card.innerHTML = `
        <h3>📐 乐高机械臂量角器 <span class="tag tag--red">二上第 3 单元</span></h3>
        <div class="control-row">
          <label for="sl-ang">张开角度：<span id="v-ang">${st.angleDeg}</span>°</label>
          <input id="sl-ang" type="range" min="20" max="155" value="${st.angleDeg}">
          <label for="sl-arm">机械臂长短：<span id="v-arm">${st.armLen}</span>（拖动试试！）</label>
          <input id="sl-arm" type="range" min="55" max="135" value="${st.armLen}">
        </div>
        <div class="btn-group" style="margin-bottom:0.6rem;">
          <button type="button" class="btn btn--sm btn--green" data-a="45">锐角 45°</button>
          <button type="button" class="btn btn--sm btn--red" data-a="90">直角 90°</button>
          <button type="button" class="btn btn--sm btn--blue" data-a="130">钝角 130°</button>
        </div>
        <div id="mu3-view"></div>`;

      const updateView = () => {
        const deg = st.angleDeg, len = st.armLen;
        card.querySelector('#v-ang').textContent = String(deg);
        card.querySelector('#v-arm').textContent = String(len);
        card.querySelector('#sl-ang').value = String(deg);
        const rad = -deg * Math.PI / 180;
        const x2 = (140 + Math.cos(rad) * len).toFixed(1);
        const y2 = (160 + Math.sin(rad) * len).toFixed(1);
        const kind = deg < 90 ? '锐角（比直角小）' : deg === 90 ? '直角（正好 90°）' : '钝角（比直角大）';
        const color = deg < 90 ? '#1f7a3f' : deg === 90 ? '#d01012' : '#0055bf';
        card.querySelector('#mu3-view').innerHTML = `
          <div class="visual-stage">
            <svg class="stage-svg" viewBox="0 0 380 195" role="img" aria-label="乐高机械臂角度 ${deg} 度，${kind}">
              <rect width="380" height="195" fill="#fffdf7"/>
              <line x1="140" y1="160" x2="${140 + len}" y2="160" stroke="#1d2432" stroke-width="10" stroke-linecap="round"/>
              <line x1="140" y1="160" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="10" stroke-linecap="round"/>
              ${deg === 90 ? '<rect x="140" y="138" width="22" height="22" fill="none" stroke="#d01012" stroke-width="3"/>' : ''}
              <circle cx="140" cy="160" r="10" fill="#f6c90e" stroke="#1d2432" stroke-width="2.5"/>
              <text x="278" y="45" text-anchor="middle" font-size="16" font-weight="800" fill="${color}">${kind}</text>
              <text x="140" y="186" text-anchor="middle" font-size="12" font-weight="700">1 个顶点 + 2 条直边</text>
            </svg>
          </div>
          <div class="formula-banner">拖动“机械臂长短”试试：臂变长了，角度依然是 <strong>${deg}°（${kind}）</strong>！角的大小只看张开程度，与边长无关！</div>`;
      };
      updateView();
      card.querySelector('#sl-ang').addEventListener('input', (e) => { st.angleDeg = Number(e.target.value); updateView(); });
      card.querySelector('#sl-arm').addEventListener('input', (e) => { st.armLen = Number(e.target.value); updateView(); });
      card.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => { st.angleDeg = Number(b.dataset.a); updateView(); }));
      return;
    }

    /* ---------- mu4 & mu6: Multiplication (bug-fixed rotation & smooth sliders!) ---------- */
    if (unitId === 'mu4' || unitId === 'mu6') {
      const isHigh = unitId === 'mu6';
      const r0 = isHigh ? st.mul2Rows : st.mulRows;
      const c0 = isHigh ? st.mul2Cols : st.mulCols;
      const ex0 = isHigh ? 0 : st.mulExtra;
      card.innerHTML = `
        <h3>${isHigh ? '🧩 乐高 7～9 口诀拆分大底板' : '🧱 乐高颗粒阵列与乘加乘减'} <span class="tag tag--red">${isHigh ? '二上第 6 单元' : '二上第 4 单元'}</span></h3>
        <div class="control-row">
          <label for="m-rows">排数：<span id="v-rows">${r0}</span></label><input id="m-rows" type="range" min="1" max="9" value="${r0}">
          <label for="m-cols">每排颗粒：<span id="v-cols">${c0}</span></label><input id="m-cols" type="range" min="1" max="9" value="${c0}">
          ${isHigh ? '' : `<label for="m-ex">零散砖：<span id="v-ex">${ex0}</span></label><input id="m-ex" type="range" min="0" max="${Math.max(1, c0 - 1)}" value="${ex0}">`}
        </div>
        <div class="btn-group" style="margin-bottom:0.65rem;">
          <button type="button" id="rot-btn" class="btn btn--sm btn--blue">🔄 旋转 90° 看交换律</button>
        </div>
        <div id="mul-view"></div>`;

      const updateView = () => {
        const r = isHigh ? st.mul2Rows : st.mulRows;
        const c = isHigh ? st.mul2Cols : st.mulCols;
        const ex = isHigh ? 0 : Math.min(st.mulExtra, Math.max(0, c - 1));
        if (!isHigh) {
          st.mulExtra = ex;
          const exInp = card.querySelector('#m-ex');
          exInp.max = String(Math.max(1, c - 1));
          exInp.value = String(ex);
          card.querySelector('#v-ex').textContent = String(ex);
        }
        card.querySelector('#v-rows').textContent = String(r);
        card.querySelector('#v-cols').textContent = String(c);
        card.querySelector('#m-rows').value = String(r);
        card.querySelector('#m-cols').value = String(c);
        card.querySelector('#rot-btn').textContent = `🔄 旋转 90°（${r}×${c} 变 ${c}×${r}）`;

        const total = r * c + ex;
        const view = card.querySelector('#mul-view');
        view.innerHTML = `
          <div class="lego-board-wrap">
            <div id="m-grid" class="lego-grid" style="grid-template-columns: repeat(${c}, auto);"></div>
          </div>
          <div class="formula-banner">
            ${isHigh && c > 5
              ? `${r} × ${c} = <strong>${total}</strong> ｜ 拆砖巧记法：${r}×5 (${r * 5}) + ${r}×${c - 5} (${r * (c - 5)}) = ${total}！`
              : ex === 0
                ? `乘法：${r} × ${c} = <strong>${total}</strong> 颗 ｜ 交换：${c} × ${r} = ${total} 颗`
                : `乘加：${r} × ${c} + ${ex} = <strong>${total}</strong> ｜ 乘减：${r + 1} × ${c} − ${c - ex} = <strong>${total}</strong>`}
          </div>`;
        const g = view.querySelector('#m-grid');
        let n = 1;
        for (let i = 0; i < r; i++) {
          for (let j = 0; j < c; j++) {
            g.appendChild(el('div', { class: `lego-stud ${isHigh && j >= 5 ? 'stud-c0' : 'stud-c' + (i % 5)}` }, String(n++)));
          }
        }
        for (let k = 0; k < ex; k++) g.appendChild(el('div', { class: 'lego-stud stud-extra' }, '+' + (k + 1)));
      };
      updateView();
      card.querySelector('#m-rows').addEventListener('input', (e) => { if (isHigh) st.mul2Rows = Number(e.target.value); else st.mulRows = Number(e.target.value); updateView(); });
      card.querySelector('#m-cols').addEventListener('input', (e) => { if (isHigh) st.mul2Cols = Number(e.target.value); else st.mulCols = Number(e.target.value); updateView(); });
      if (!isHigh) card.querySelector('#m-ex').addEventListener('input', (e) => { st.mulExtra = Number(e.target.value); updateView(); });
      card.querySelector('#rot-btn').addEventListener('click', () => {
        if (isHigh) { const t = st.mul2Rows; st.mul2Rows = st.mul2Cols; st.mul2Cols = t; }
        else { const t = st.mulRows; st.mulRows = st.mulCols; st.mulCols = t; st.mulExtra = 0; }
        updateView();
      });
      return;
    }

    if (unitId === 'mu5') {
      const v = st.viewSide;
      const views = {
        front: { title: '正面（站在车头前）', svg: '<rect x="130" y="65" width="120" height="82" rx="12" fill="#d01012" stroke="#1d2432" stroke-width="3"/><rect x="148" y="78" width="84" height="32" rx="6" fill="#bae6fd" stroke="#1d2432" stroke-width="2"/><circle cx="156" cy="128" r="10" fill="#f6c90e" stroke="#1d2432" stroke-width="2"/><circle cx="224" cy="128" r="10" fill="#f6c90e" stroke="#1d2432" stroke-width="2"/>', desc: '看到对称的两只黄色前车灯 + 宽挡风玻璃！' },
        left: { title: '侧面（站在车身左侧）', svg: '<rect x="90" y="92" width="200" height="48" rx="8" fill="#d01012" stroke="#1d2432" stroke-width="3"/><rect x="132" y="62" width="108" height="34" rx="8" fill="#bae6fd" stroke="#1d2432" stroke-width="2.5"/><circle cx="132" cy="144" r="20" fill="#1d2432"/><circle cx="248" cy="144" r="20" fill="#1d2432"/>', desc: '看到长长的车身、两只圆车轮和车头朝向！' },
        back: { title: '背面（站在车尾后）', svg: '<rect x="130" y="65" width="120" height="82" rx="12" fill="#d01012" stroke="#1d2432" stroke-width="3"/><rect x="160" y="114" width="60" height="20" rx="4" fill="#ffffff" stroke="#1d2432" stroke-width="2"/><text x="190" y="128" text-anchor="middle" font-size="11" font-weight="800">LEGO-2</text><rect x="138" y="84" width="18" height="16" fill="#f97316" stroke="#1d2432" stroke-width="2"/><rect x="224" y="84" width="18" height="16" fill="#f97316" stroke="#1d2432" stroke-width="2"/>', desc: '看到车尾牌照“LEGO-2”和两盏橘红尾灯！' },
        top: { title: '上面（从正上方俯视）', svg: '<rect x="96" y="62" width="188" height="86" rx="16" fill="#d01012" stroke="#1d2432" stroke-width="3"/><rect x="142" y="76" width="96" height="58" rx="8" fill="#f6c90e" stroke="#1d2432" stroke-width="2.5"/><text x="190" y="110" text-anchor="middle" font-size="14" font-weight="800">乐高车顶</text>', desc: '从正上方往下看，看到的是长方形黄色乐高车顶！' }
      };
      const cur = views[v];
      card.innerHTML = `
        <h3>👀 乐高小车四面观察台 <span class="tag tag--red">二上第 5 单元</span></h3>
        <div class="step-bar">
          ${[['front', '正面'], ['left', '侧面'], ['back', '背面'], ['top', '上面']].map(([k, t]) => `<button type="button" class="step-dot" data-v="${k}" ${k === v ? 'aria-current="step"' : ''}>${t}</button>`).join('')}
        </div>
        <div class="visual-stage">
          <svg class="stage-svg" viewBox="0 0 380 185" role="img" aria-label="乐高小车${cur.title}视图"><rect width="380" height="185" fill="#f8fafc"/>${cur.svg}</svg>
        </div>
        <div class="formula-banner">${cur.title}：${cur.desc}</div>`;
      card.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { st.viewSide = b.dataset.v; redraw(); }));
      return;
    }

    if (unitId === 'mu7') {
      const h = st.clockH === 0 ? 12 : st.clockH, m = st.clockM;
      const nextH = h === 12 ? 1 : h + 1;
      const minA = m * 6, hourA = (h % 12) * 30 + m * 0.5, trap = m >= 45;
      let nums = '', ticks = '';
      for (let i = 1; i <= 12; i++) {
        const r = (i * 30 - 90) * Math.PI / 180;
        nums += `<text x="${(140 + Math.cos(r) * 92).toFixed(1)}" y="${(140 + Math.sin(r) * 92 + 6).toFixed(1)}" text-anchor="middle" font-size="18" font-weight="800" fill="${i === h || (trap && i === nextH) ? '#d01012' : '#1d2432'}">${i}</text>`;
      }
      for (let i = 0; i < 60; i++) {
        const r = (i * 6 - 90) * Math.PI / 180;
        ticks += `<line x1="${(140 + Math.cos(r) * (i % 5 === 0 ? 108 : 114)).toFixed(1)}" y1="${(140 + Math.sin(r) * (i % 5 === 0 ? 108 : 114)).toFixed(1)}" x2="${(140 + Math.cos(r) * 120).toFixed(1)}" y2="${(140 + Math.sin(r) * 120).toFixed(1)}" stroke="#1d2432" stroke-width="${i % 5 === 0 ? 3 : 1.2}"/>`;
      }
      card.innerHTML = `
        <h3>⏰ 乐高齿轮时钟实验室 <span class="tag tag--red">二上第 7 单元</span></h3>
        <div class="btn-group" style="margin-bottom:0.6rem;">
          <button type="button" class="btn btn--sm btn--yellow" data-d="1">+1分</button>
          <button type="button" class="btn btn--sm btn--yellow" data-d="5">+5分</button>
          <button type="button" class="btn btn--sm btn--blue" data-d="15">+15分</button>
          <button type="button" class="btn btn--sm btn--green" data-d="60">+1时</button>
          <button type="button" id="t255" class="btn btn--sm btn--red">🚨 陷阱 2:55</button>
        </div>
        <div class="visual-stage" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:0.85rem;">
          <svg width="210" height="210" viewBox="0 0 280 280" role="img" aria-label="时钟显示 ${h} 时 ${m} 分">
            <circle cx="140" cy="140" r="132" fill="#f6c90e" stroke="#1d2432" stroke-width="4"/>
            <circle cx="140" cy="140" r="122" fill="#ffffff" stroke="#1d2432" stroke-width="2.5"/>
            ${ticks}${nums}
            ${trap ? `<g transform="rotate(${(nextH % 12) * 30} 140 140)"><line x1="140" y1="140" x2="140" y2="34" stroke="#d01012" stroke-width="2.5" stroke-dasharray="5 4" opacity="0.65"/></g>` : ''}
            <g transform="rotate(${hourA} 140 140)"><line x1="140" y1="140" x2="140" y2="76" stroke="#d01012" stroke-width="8" stroke-linecap="round"/></g>
            <g transform="rotate(${minA} 140 140)"><line x1="140" y1="140" x2="140" y2="42" stroke="#0055bf" stroke-width="5" stroke-linecap="round"/></g>
            <circle cx="140" cy="140" r="9" fill="#1d2432"/>
          </svg>
          <div style="flex:1 1 180px;">
            <div class="formula-banner" style="font-size:1.55rem; margin-top:0;">${h}:${String(m).padStart(2, '0')}</div>
            <p style="margin:0.5rem 0 0; font-size:0.9rem;">短红针刚走过 <strong>${h}</strong>（还没越过 ${nextH}）；长蓝针指 <strong>${m}</strong> 分。</p>
          </div>
        </div>`;
      card.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => {
        const tot = (st.clockH * 60 + st.clockM + Number(b.dataset.d)) % 720;
        st.clockH = Math.floor(tot / 60); st.clockM = tot % 60; redraw();
      }));
      card.querySelector('#t255').addEventListener('click', () => { st.clockH = 2; st.clockM = 55; redraw(); });
      return;
    }

    if (unitId === 'mu8') {
      const digits = st.comboHasZero ? [0, 3, 7] : [2, 5, 8];
      const combos = [];
      digits.forEach((ten) => {
        if (ten === 0) return;
        digits.forEach((one) => { if (one !== ten) combos.push(`${ten}${one}`); });
      });
      card.innerHTML = `
        <h3>🎭 乐高数字卡搭配排兵台 <span class="tag tag--red">二上第 8 单元</span></h3>
        <div class="btn-group" style="margin-bottom:0.7rem;">
          <button type="button" id="c-no0" class="btn btn--sm ${!st.comboHasZero ? 'btn--blue' : ''}">普通卡片【2、5、8】</button>
          <button type="button" id="c-has0" class="btn btn--sm ${st.comboHasZero ? 'btn--red' : ''}">⚠️ 陷阱卡片【0、3、7】</button>
        </div>
        <div class="bags-grid">
          ${combos.map((num, idx) => `<div class="lego-bag"><div class="lego-bag-title">第 ${idx + 1} 个</div><div style="font-size:1.45rem; font-weight:900; text-align:center; color:#0055bf;">${num}</div></div>`).join('')}
        </div>
        <div class="formula-banner">
          固定十位法，不重不漏一共组成 <strong>${combos.length}</strong> 个两位数！
          ${st.comboHasZero ? '<br><span style="color:#9e0b0d; font-size:0.9rem;">⚠️ 0 不能做十位，所以少了 03 和 07，只剩 4 个！</span>' : ''}
        </div>`;
      card.querySelector('#c-no0').addEventListener('click', () => { st.comboHasZero = false; redraw(); });
      card.querySelector('#c-has0').addEventListener('click', () => { st.comboHasZero = true; redraw(); });
      return;
    }

    /* ---------- md1: Tally Table (fixed SVG 正字 strokes!) ---------- */
    if (unitId === 'md1') {
      const entries = Object.entries(st.votes);
      const total = entries.reduce((s, [, v]) => s + v, 0);
      const max = Math.max(...entries.map(([, v]) => v));
      card.innerHTML = `
        <h3>📊 乐高颜色“正”字统计板 <span class="tag tag--red">二下第 1 单元</span></h3>
        <div class="btn-group" style="margin-bottom:0.7rem;">
          ${entries.map(([k]) => `<button type="button" class="btn btn--sm btn--yellow" data-vote="${k}">＋ 给${k}投 1 票</button>`).join('')}
          <button type="button" id="vote-reset" class="btn btn--sm">重置票数</button>
        </div>
        <div class="table-scroll" role="region" aria-label="乐高颜色投票统计表" tabindex="0">
        <table class="logic-table">
          <caption>乐高零件喜爱度统计表（总票数：${total}）</caption>
          <thead><tr><th scope="col">颜色</th><th scope="col">“正”字记录（每字 = 5 票）</th><th scope="col">票数</th></tr></thead>
          <tbody>
            ${entries.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${renderZhengSVG(v)}</td><td>${v} 票 ${v === max && v > 0 ? '👑' : ''}</td></tr>`).join('')}
          </tbody>
        </table>
        </div>`;
      card.querySelectorAll('[data-vote]').forEach((b) => b.addEventListener('click', () => { st.votes[b.dataset.vote] += 1; redraw(); }));
      card.querySelector('#vote-reset').addEventListener('click', () => { st.votes = { 红砖: 7, 蓝砖: 5, 黄砖: 9 }; redraw(); });
      return;
    }

    if (unitId === 'md2') {
      const total = st.div1Total, g = st.div1Groups, fair = st.div1Fair;
      const per = Math.floor(total / g);
      const bags = fair ? Array(g).fill(per) : [per + 2, Math.max(1, per - 2), ...Array(Math.max(0, g - 2)).fill(per)];
      card.innerHTML = `
        <h3>🍽️ 乐高平均分托盘 <span class="tag tag--red">二下第 2 单元</span></h3>
        <div class="btn-group" style="margin-bottom:0.6rem;">
          <button type="button" id="fair-yes" class="btn btn--sm ${fair ? 'btn--green' : ''}">✅ 平均分（每盘一样多）</button>
          <button type="button" id="fair-no" class="btn btn--sm ${!fair ? 'btn--red' : ''}">❌ 不平均分（对比看！）</button>
          <button type="button" id="fair-ch" class="btn btn--sm btn--yellow">换总数 (${total === 12 ? '18' : '12'} 块)</button>
        </div>
        <div class="bags-grid">
          ${bags.map((cnt, idx) => `<div class="lego-bag ${!fair ? 'lego-bag--rem' : ''}"><div class="lego-bag-title">第 ${idx + 1} 盘（${cnt} 块）</div><div class="mini-bricks">${Array.from({ length: cnt }, (_, j) => `<span class="mini-brick mini-brick--blue">${j + 1}</span>`).join('')}</div></div>`).join('')}
        </div>
        <div class="formula-banner">${fair ? `✅ 每份同样多叫“平均分”！除法算式：${total} ÷ ${g} = ${per}（读作：${total} 除以 ${g} 等于 ${per}）` : '❌ 每盘数量不一样多，不是平均分，不能直接用除法！'}</div>`;
      card.querySelector('#fair-yes').addEventListener('click', () => { st.div1Fair = true; redraw(); });
      card.querySelector('#fair-no').addEventListener('click', () => { st.div1Fair = false; redraw(); });
      card.querySelector('#fair-ch').addEventListener('click', () => { st.div1Total = st.div1Total === 12 ? 18 : 12; redraw(); });
      return;
    }

    if (unitId === 'md3') {
      const m = st.motionMode, act = st.motionActive;
      let svg = '';
      if (m === 'symmetry') {
        svg = `<rect width="380" height="185" fill="#fffdf7"/><line x1="190" y1="18" x2="190" y2="168" stroke="#d01012" stroke-width="3" stroke-dasharray="6 4"/><rect x="115" y="64" width="75" height="60" rx="8" fill="#0055bf" stroke="#1d2432" stroke-width="2.5"/><rect x="${act ? 190 : 198}" y="64" width="75" height="60" rx="8" fill="#0055bf" fill-opacity="${act ? 0.95 : 0.45}" stroke="#1d2432" stroke-width="2.5"/><text x="190" y="178" text-anchor="middle" font-size="13" font-weight="800" fill="#d01012">红虚线 = 对称轴（左右完全重合！）</text>`;
      } else if (m === 'slide') {
        svg = `<rect width="380" height="185" fill="#eff6ff"/><line x1="25" y1="138" x2="355" y2="138" stroke="#64748b" stroke-width="5"/><rect x="${act ? 235 : 55}" y="82" width="84" height="46" rx="8" fill="#d01012" stroke="#1d2432" stroke-width="2.5"/><text x="${act ? 277 : 97}" y="110" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">平移小车</text><text x="190" y="170" text-anchor="middle" font-size="13" font-weight="800">平移：只改变位置，方向和形状完全不变！</text>`;
      } else {
        svg = `<rect width="380" height="185" fill="#ecfdf5"/><g transform="translate(190,90) rotate(${act ? 65 : 0})"><rect x="-56" y="-8" width="112" height="16" rx="5" fill="#f6c90e" stroke="#1d2432" stroke-width="2"/><rect x="-8" y="-56" width="16" height="112" rx="5" fill="#0055bf" stroke="#1d2432" stroke-width="2"/><circle r="9" fill="#d01012"/></g><text x="190" y="172" text-anchor="middle" font-size="13" font-weight="800">旋转：绕着中间红点转动，方向会改变！</text>`;
      }
      card.innerHTML = `
        <h3>🪞 乐高对称、平移与旋转实验台 <span class="tag tag--red">二下第 3 单元</span></h3>
        <div class="step-bar">
          ${[['symmetry', '🪞 轴对称'], ['slide', '🚄 平移小车'], ['rotate', '🎡 旋转风车']].map(([k, t]) => `<button type="button" class="step-dot" data-m="${k}" ${k === m ? 'aria-current="step"' : ''}>${t}</button>`).join('')}
          <button type="button" id="m-go" class="btn btn--sm btn--red">${act ? '复位' : '▶ 演示动起来！'}</button>
        </div>
        <div class="visual-stage"><svg class="stage-svg" viewBox="0 0 380 185" role="img" aria-label="图形的运动演示">${svg}</svg></div>`;
      card.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { st.motionMode = b.dataset.m; st.motionActive = false; redraw(); }));
      card.querySelector('#m-go').addEventListener('click', () => { st.motionActive = !act; redraw(); });
      return;
    }

    /* ---------- md4: Division Family (smooth sliders!) ---------- */
    if (unitId === 'md4') {
      card.innerHTML = `
        <h3>🔄 乐高乘除家族联动板 <span class="tag tag--red">二下第 4 单元</span></h3>
        <div class="control-row">
          <label for="d2-a">排数：<span id="v-d2a">${st.div2A}</span></label><input id="d2-a" type="range" min="4" max="9" value="${st.div2A}">
          <label for="d2-b">每排：<span id="v-d2b">${st.div2B}</span></label><input id="d2-b" type="range" min="4" max="9" value="${st.div2B}">
        </div>
        <div id="md4-view"></div>`;

      const updateView = () => {
        const a = st.div2A, b = st.div2B, prod = a * b;
        card.querySelector('#v-d2a').textContent = String(a);
        card.querySelector('#v-d2b').textContent = String(b);
        card.querySelector('#md4-view').innerHTML = `
          <div class="formula-banner">
            同一块 <strong>${a} × ${b} = ${prod}</strong> 乐高底板，记住口诀就能写出全家族算式：
            <div class="family-grid">
              <span class="tag tag--blue">${a} × ${b} = ${prod}</span>
              <span class="tag tag--blue">${b} × ${a} = ${prod}</span>
              <span class="tag tag--green">${prod} ÷ ${a} = ${b}</span>
              <span class="tag tag--green">${prod} ÷ ${b} = ${a}</span>
            </div>
            ${a === b ? '<p style="margin:0.45rem 0 0; font-size:0.88rem; color:#9e0b0d;">⚠️ 发现了吗？乘数相同时，只能写 1 道乘法和 1 道除法！</p>' : ''}
          </div>`;
      };
      updateView();
      card.querySelector('#d2-a').addEventListener('input', (e) => { st.div2A = Number(e.target.value); updateView(); });
      card.querySelector('#d2-b').addEventListener('input', (e) => { st.div2B = Number(e.target.value); updateView(); });
      return;
    }

    if (unitId === 'md5') {
      const p = st.mixedParen, a = st.mixedA, b = st.mixedB, c = st.mixedC;
      const step1 = p ? `${a} + ${b} = ${a + b}` : `${b} × ${c} = ${b * c}`;
      const ans = p ? (a + b) * c : a + b * c;
      card.innerHTML = `
        <h3>⚖️ 乐高混合运算顺序天平 <span class="tag tag--red">二下第 5 单元</span></h3>
        <div class="btn-group" style="margin-bottom:0.65rem;">
          <button type="button" id="mx-no" class="btn btn--sm ${!p ? 'btn--blue' : ''}">无小括号：${a} + ${b} × ${c}</button>
          <button type="button" id="mx-yes" class="btn btn--sm ${p ? 'btn--red' : ''}">加上小括号：(${a} + ${b}) × ${c}</button>
        </div>
        <div class="formula-banner" style="font-size:1.18rem;">
          ${p ? `(<span style="background:#fee2e2; padding:2px 6px; border-radius:6px;">${a} + ${b}</span>) × ${c}` : `${a} + <span style="background:#dbeafe; padding:2px 6px; border-radius:6px;">${b} × ${c}</span>`}
          <div style="font-size:0.98rem; margin-top:0.55rem;">
            第 1 步（先算高亮块）：<strong>${step1}</strong><br>
            第 2 步（算最终结果）：${p ? `${a + b} × ${c}` : `${a} + ${b * c}`} = <strong style="color:#d01012; font-size:1.25rem;">${ans}</strong>
          </div>
        </div>`;
      card.querySelector('#mx-no').addEventListener('click', () => { st.mixedParen = false; redraw(); });
      card.querySelector('#mx-yes').addEventListener('click', () => { st.mixedParen = true; redraw(); });
      return;
    }

    /* ---------- md6: Remainder Division (smooth sliders!) ---------- */
    if (unitId === 'md6') {
      card.innerHTML = `
        <h3>📦 乐高零件打包机 & 彩砖周期塔 <span class="tag tag--red">二下第 6 单元</span></h3>
        <div class="control-row">
          <label for="d-tot">总数：<span id="v-dtot">${st.remTotal}</span></label><input id="d-tot" type="range" min="7" max="30" value="${st.remTotal}">
          <label for="d-per">每袋装：<span id="v-dper">${st.remPer}</span></label><input id="d-per" type="range" min="2" max="8" value="${st.remPer}">
        </div>
        <div id="md6-bags"></div>
        <div class="control-row" style="margin-top:0.75rem;">
          <label for="d-pat">红黄蓝周期第 <strong id="v-dpat">${st.patN}</strong> 块：</label><input id="d-pat" type="range" min="4" max="24" value="${st.patN}">
          <span class="tag tag--yellow" id="v-patres"></span>
        </div>`;

      const updateView = () => {
        const total = st.remTotal, per = st.remPer, patN = st.patN;
        const bags = Math.floor(total / per), rem = total % per;
        const pRem = patN % 3, pColor = ['蓝色', '红色', '黄色'][pRem];
        card.querySelector('#v-dtot').textContent = String(total);
        card.querySelector('#v-dper').textContent = String(per);
        card.querySelector('#v-dpat').textContent = String(patN);
        card.querySelector('#v-patres').textContent = `${patN}÷3=${Math.floor(patN / 3)}……${pRem} → ${pColor}`;
        card.querySelector('#md6-bags').innerHTML = `
          <div class="bags-grid">
            ${Array.from({ length: bags }, (_, b) => `<div class="lego-bag"><div class="lego-bag-title">第 ${b + 1} 袋</div><div class="mini-bricks">${Array.from({ length: per }, (__, j) => `<span class="mini-brick mini-brick--blue">${j + 1}</span>`).join('')}</div></div>`).join('')}
            ${rem > 0 ? `<div class="lego-bag lego-bag--rem"><div class="lego-bag-title">余 ${rem} 颗</div><div class="mini-bricks">${Array.from({ length: rem }, (__, j) => `<span class="mini-brick mini-brick--orange">${j + 1}</span>`).join('')}</div></div>` : ''}
          </div>
          <div class="formula-banner">${total} ÷ ${per} = <strong>${bags}</strong> 袋 …… <strong>${rem}</strong> 颗（余数 ${rem} ＜ 除数 ${per}）</div>`;
      };
      updateView();
      card.querySelector('#d-tot').addEventListener('input', (e) => { st.remTotal = Number(e.target.value); updateView(); });
      card.querySelector('#d-per').addEventListener('input', (e) => { st.remPer = Number(e.target.value); updateView(); });
      card.querySelector('#d-pat').addEventListener('input', (e) => { st.patN = Number(e.target.value); updateView(); });
      return;
    }

    /* ---------- md7: 10,000 Abacus (capped cleanly at 10000 per Grade 2 curriculum!) ---------- */
    if (unitId === 'md7') {
      const names = ['万位', '千位', '百位', '十位', '个位'];
      const numVal = st.abacus[0] * 10000 + st.abacus[1] * 1000 + st.abacus[2] * 100 + st.abacus[3] * 10 + st.abacus[4];
      card.innerHTML = `
        <h3>🧮 乐高五位拨珠计数器 <span class="tag tag--red">二下第 7 单元（最大到一万）</span></h3>
        <div class="btn-group" style="margin-bottom:0.6rem;">
          <button type="button" class="btn btn--sm btn--yellow" data-pre="0,3,0,0,5">试 3005</button>
          <button type="button" class="btn btn--sm btn--yellow" data-pre="0,4,5,0,0">试 4500</button>
          <button type="button" class="btn btn--sm btn--blue" data-pre="0,6,0,8,0">试 6080</button>
          <button type="button" class="btn btn--sm btn--green" data-pre="1,0,0,0,0">试 10000</button>
        </div>
        <div class="abacus-grid">
          ${names.map((nm, idx) => `
            <div class="abacus-col">
              <strong style="font-size:0.84rem;">${nm}</strong>
              <div class="abacus-rod">${Array.from({ length: st.abacus[idx] }, () => '<span class="abacus-bead"></span>').join('')}</div>
              <strong style="font-size:1.25rem; color:#d01012;">${st.abacus[idx]}</strong>
              <button type="button" class="btn btn--sm" data-col="${idx}" aria-label="${nm}加一">+1</button>
            </div>`).join('')}
        </div>
        <div class="formula-banner">写作：<strong>${numVal}</strong>　｜　读作：<strong>${readChineseNum(st.abacus)}</strong></div>`;
      card.querySelectorAll('[data-col]').forEach((b) => b.addEventListener('click', () => {
        const i = Number(b.dataset.col);
        if (i === 0) {
          st.abacus = st.abacus[0] === 0 ? [1, 0, 0, 0, 0] : [0, 0, 0, 0, 0];
        } else {
          if (st.abacus[0] === 1) st.abacus[0] = 0;
          st.abacus[i] = (st.abacus[i] + 1) % 10;
        }
        redraw();
      }));
      card.querySelectorAll('[data-pre]').forEach((b) => b.addEventListener('click', () => {
        st.abacus = b.dataset.pre.split(',').map(Number);
        redraw();
      }));
      return;
    }

    if (unitId === 'md8') {
      const items = {
        egg: { name: '🥚 1 个鸡蛋', g: 50 },
        salt: { name: '🧂 1 袋食盐', g: 500 },
        lego: { name: '🧱 1 盒乐高套装', g: 1000 }
      };
      const cur = items[st.scaleItem];
      const diff = st.scaleWeightG - cur.g;
      const tilt = diff === 0 ? 0 : diff > 0 ? 9 : -9;
      card.innerHTML = `
        <h3>⚖️ 乐高电子天平秤 <span class="tag tag--red">二下第 8 单元</span></h3>
        <div class="btn-group" style="margin-bottom:0.6rem;">
          ${Object.entries(items).map(([k, v]) => `<button type="button" class="btn btn--sm ${k === st.scaleItem ? 'btn--yellow' : ''}" data-it="${k}">${v.name}</button>`).join('')}
        </div>
        <div class="btn-group" style="margin-bottom:0.6rem;">
          <button type="button" class="btn btn--sm btn--blue" data-wg="50">放 50 克砝码</button>
          <button type="button" class="btn btn--sm btn--blue" data-wg="500">放 500 克砝码</button>
          <button type="button" class="btn btn--sm btn--green" data-wg="1000">放 1 千克 (1000克)</button>
        </div>
        <div class="visual-stage">
          <svg class="stage-svg" viewBox="0 0 380 165" role="img" aria-label="天平比较 ${cur.name} 和 ${st.scaleWeightG} 克">
            <rect width="380" height="165" fill="#fffdf7"/>
            <polygon points="170,150 210,150 190,104" fill="#475569" stroke="#1d2432" stroke-width="2"/>
            <g transform="rotate(${tilt} 190 104)">
              <line x1="65" y1="104" x2="315" y2="104" stroke="#1d2432" stroke-width="6" stroke-linecap="round"/>
              <rect x="40" y="66" width="96" height="34" rx="8" fill="#fef08a" stroke="#1d2432" stroke-width="2"/>
              <text x="88" y="88" text-anchor="middle" font-size="12" font-weight="800">${cur.name}</text>
              <rect x="244" y="66" width="96" height="34" rx="8" fill="#dbeafe" stroke="#1d2432" stroke-width="2"/>
              <text x="292" y="88" text-anchor="middle" font-size="12" font-weight="800">${st.scaleWeightG === 1000 ? '1 千克' : st.scaleWeightG + ' 克'}</text>
            </g>
          </svg>
        </div>
        <div class="formula-banner">${diff === 0 ? `🎉 天平平衡！${cur.name} = ${st.scaleWeightG} 克${st.scaleWeightG === 1000 ? ' = 1 千克！' : ''}` : diff > 0 ? '右边砝码重了！换轻一点的砝码试试。' : '左边物体重了！换重一点的砝码试试。'}</div>`;
      card.querySelectorAll('[data-it]').forEach((b) => b.addEventListener('click', () => { st.scaleItem = b.dataset.it; redraw(); }));
      card.querySelectorAll('[data-wg]').forEach((b) => b.addEventListener('click', () => { st.scaleWeightG = Number(b.dataset.wg); redraw(); }));
      return;
    }

    /* ---------- md9: Logic Detective (added interactive Check button!) ---------- */
    const kids = ['小明', '小红', '小乐'];
    const cols = ['🔴 红色', '🟡 黄色', '🔵 蓝色'];
    card.innerHTML = `
      <h3>🕵️ 乐高侦探推理排除表 <span class="tag tag--red">二下第 9 单元</span></h3>
      <p style="margin:0 0 0.5rem; font-size:0.93rem;"><strong>线索①</strong>：小明拿的是红色。<strong>线索②</strong>：小红拿的不是黄色。点格子标记（空白 → ❌排除 → ✅确定）：</p>
      <div class="table-scroll" role="region" aria-label="乐高侦探推理排除表" tabindex="0">
      <table class="logic-table">
        <thead><tr><th>小朋友</th>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>
        <tbody>
          ${kids.map((k, r) => `<tr><th>${k}</th>${cols.map((_, c) => {
            const val = st.logicGrid[r][c];
            return `<td><button type="button" class="logic-cell-btn" data-r="${r}" data-c="${c}" data-state="${val}">${val === 'yes' ? '✅' : val === 'no' ? '❌' : '点我'}</button></td>`;
          }).join('')}</tr>`).join('')}
        </tbody>
      </table>
      </div>
      <div class="btn-group">
        <button type="button" id="lg-check" class="btn btn--sm btn--blue">✅ 检查我的推理</button>
        <button type="button" id="lg-solve" class="btn btn--sm btn--green">看标准推理</button>
        <button type="button" id="lg-clear" class="btn btn--sm">清空重来</button>
      </div>
      ${st.logicMsg ? `<div class="formula-banner">${st.logicMsg}</div>` : ''}`;
    card.querySelectorAll('.logic-cell-btn').forEach((b) => b.addEventListener('click', () => {
      const r = Number(b.dataset.r), c = Number(b.dataset.c);
      const cur = st.logicGrid[r][c];
      st.logicGrid[r][c] = cur === '' ? 'no' : cur === 'no' ? 'yes' : '';
      st.logicMsg = '';
      redraw();
    }));
    card.querySelector('#lg-check').addEventListener('click', () => {
      const yesPositions = [];
      st.logicGrid.forEach((row, r) => row.forEach((v, c) => { if (v === 'yes') yesPositions.push(`${r},${c}`); }));
      const solved = yesPositions.length === 3 && yesPositions.includes('0,0') && yesPositions.includes('1,2') && yesPositions.includes('2,1');
      if (solved) {
        st.logicMsg = '🎉 破案成功！小明=红色、小红=蓝色、小乐=黄色，推理完全正确！';
        if (typeof onReward === 'function') onReward(1, '侦探推理破案成功！');
      } else {
        st.logicMsg = '💡 提示：先给“小明-红色”打 ✅，再排除小红的红色和黄色，小红只能拿蓝色哦！';
      }
      redraw();
    });
    card.querySelector('#lg-solve').addEventListener('click', () => {
      st.logicGrid = [['yes', 'no', 'no'], ['no', 'no', 'yes'], ['no', 'yes', 'no']];
      st.logicMsg = '标准答案：小明拿红、小红拿蓝、小乐拿黄！';
      redraw();
    });
    card.querySelector('#lg-clear').addEventListener('click', () => {
      st.logicGrid = [['', '', ''], ['', '', ''], ['', '', '']];
      st.logicMsg = '';
      redraw();
    });
  }

  return { render };
})();
