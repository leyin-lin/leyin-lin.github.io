/* 四年级全课本互动实验室：北师大版数学 14 套专属实验台 + 人教版语文科普可视化实验台 */
window.G4_LABS = (() => {
  'use strict';

  const st = {
    // Math BS 14 units
    mu1Digits: [0, 2, 0, 5, 3, 8, 0, 0], // 8 digits: 千万..个
    mu2Deg: 120,
    mu3A: 124, mu3B: 23,
    mu4A: 4, mu4B: 8, mu4C: 25,
    mu5Col: 3, mu5Row: 4, mu5TargetCol: 5, mu5TargetRow: 2,
    mu6Speed: 60, mu6Time: 4,
    mu7TempA: -12, mu7TempB: -3,
    mu8Red: 7, mu8Yel: 3, mu8History: [],
    md1A: 3.45, md1B: 1.80,
    md2A: 5, md2B: 6, md2C: 8,
    md3Val: 1.25, md3Shift: 0, // -2..+2
    md4View: 'front', // front | top | left
    md5Coef: 2, md5Add: 6, md5Right: 18, md5Step: 0, // 0 eq -> 1 sub -> 2 div
    md6Scores: [84, 96, 87, 93],
    // Chinese interactive labs
    chTideStep: 1,
    chRadarPing: false,
    chNanoIdx: 0,
    chFairyOpen: false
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

  /* ==================== 14 BESPOKE BS-EDITION MATH LABS ==================== */
  function renderMath(unitId, card) {
    card.innerHTML = '';
    const redraw = () => renderMath(unitId, card);

    if (unitId === 'mu1') {
      card.appendChild(el('h3', null, '🔢 北师大四上第 1 单元 · 亿以内数位拨珠器 & 四舍五入台'));
      const names = ['千万', '百万', '十万', '万', '千', '百', '十', '个'];
      const val = Number(st.mu1Digits.join(''));
      const roundedWan = Math.round(val / 10000);
      const grid = el('div', { class: 'place-grid' });
      st.mu1Digits.forEach((d, idx) => {
        const col = el('div', { class: `place-col${idx < 4 ? ' place-col--wan' : ''}` });
        const up = el('button', { type: 'button', class: 'btn btn--sm' }, '＋');
        up.addEventListener('click', () => { st.mu1Digits[idx] = (st.mu1Digits[idx] + 1) % 10; redraw(); });
        const num = el('strong', { class: 'place-num' }, String(d));
        const dn = el('button', { type: 'button', class: 'btn btn--sm' }, '－');
        dn.addEventListener('click', () => { st.mu1Digits[idx] = (st.mu1Digits[idx] + 9) % 10; redraw(); });
        col.append(el('span', { class: 'place-lbl' }, names[idx]), up, num, dn);
        grid.appendChild(col);
      });
      const wanPart = st.mu1Digits.slice(0, 4).join('');
      const gePart = st.mu1Digits.slice(4).join('');
      card.append(
        grid,
        el('div', { class: 'formula-box' }, `四位分级：万级【${wanPart}】 | 个级【${gePart}】 = ${val.toLocaleString('en-US')}`),
        el('div', { class: 'tip-banner' }, `四舍五入精确到“万位”：看千位是 ${st.mu1Digits[4]}（${st.mu1Digits[4] >= 5 ? '满 5 进 1' : '不满 5 舍去'}） → 约等于 ${roundedWan} 万！`)
      );
      return;
    }

    if (unitId === 'mu2') {
      card.appendChild(el('h3', null, '📐 北师大四上第 2 单元 · 旋转角与量角器实验室'));
      const svgHost = el('div');
      const infoEl = el('div', { class: 'formula-box' });
      const row = el('div', { class: 'ctrl-row' });
      const lbl = el('label', { for: 'mu2-sl' }, `角度：${st.mu2Deg}°`);
      const sl = el('input', { id: 'mu2-sl', type: 'range', min: '10', max: '360', step: '5', value: String(st.mu2Deg) });
      row.append(lbl, sl);

      const presets = el('div', { class: 'btn-row' });
      [[45, '锐角 45°'], [90, '直角 90°'], [135, '钝角 135°'], [180, '平角 180°'], [360, '周角 360°']].forEach(([deg, txt]) => {
        const b = el('button', { type: 'button', class: 'btn btn--sm' }, txt);
        b.addEventListener('click', () => { st.mu2Deg = deg; sl.value = String(deg); update(); });
        presets.appendChild(b);
      });

      const update = () => {
        const d = st.mu2Deg;
        lbl.textContent = `当前旋转角度：${d}°`;
        const rad = (-d * Math.PI) / 180;
        const cx = 230, cy = 148, r = 96;
        const x2 = cx + Math.cos(rad) * r;
        const y2 = cy + Math.sin(rad) * r;
        const type = d < 90 ? '锐角（小于 90°）' : d === 90 ? '直角（正好 90°）' : d < 180 ? '钝角（90°~180°）' : d === 180 ? '平角（180° = 2 个直角）' : d < 360 ? '优角（超过平角）' : '周角（360° = 2 平角 = 4 直角！）';
        const arcR = 42;
        const ax = cx + Math.cos(rad) * arcR;
        const ay = cy + Math.sin(rad) * arcR;
        const largeArc = d > 180 ? 1 : 0;
        const arcPath = d === 360
          ? `<circle cx="${cx}" cy="${cy}" r="${arcR}" fill="rgb(37 99 235 / 0.16)" stroke="#2563eb" stroke-width="3"/>`
          : `<path d="M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${ax.toFixed(1)} ${ay.toFixed(1)} L ${cx} ${cy} Z" fill="rgb(37 99 235 / 0.16)" stroke="#2563eb" stroke-width="2.5"/>`;

        svgHost.innerHTML = `
          <svg class="stage-svg" viewBox="0 0 460 225" role="img" aria-label="旋转角 ${d} 度">
            <rect width="460" height="225" fill="#f8fafc"/>
            <path d="M 110 148 A 120 120 0 0 1 350 148" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="4 4"/>
            ${arcPath}
            <line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
            <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#dc2626" stroke-width="4.5" stroke-linecap="round"/>
            <circle cx="${cx}" cy="${cy}" r="6" fill="#2563eb"/>
            <text x="${cx}" y="34" text-anchor="middle" font-size="16" font-weight="800" fill="#1e3a8a">当前角度：${d}°</text>
          </svg>`;
        infoEl.textContent = `📐 ${d}° 属于【${type}】`;
      };
      sl.addEventListener('input', () => { st.mu2Deg = Number(sl.value); update(); });
      card.append(svgHost, infoEl, presets, row);
      update();
      return;
    }

    if (unitId === 'mu3') {
      card.appendChild(el('h3', null, '✖️ 北师大四上第 3 单元 · 三位数×两位数拆解面积模型'));
      const box = el('div');
      const row = el('div', { class: 'ctrl-row' });
      const lA = el('label', { for: 'mu3-a' }, `三位数：${st.mu3A}`);
      const sA = el('input', { id: 'mu3-a', type: 'range', min: '102', max: '350', value: String(st.mu3A) });
      const lB = el('label', { for: 'mu3-b' }, `两位数：${st.mu3B}`);
      const sB = el('input', { id: 'mu3-b', type: 'range', min: '11', max: '49', value: String(st.mu3B) });
      row.append(lA, sA, lB, sB);

      const update = () => {
        const a = st.mu3A, b = st.mu3B;
        lA.textContent = `三位数：${a}`;
        lB.textContent = `两位数：${b}`;
        const tens = Math.floor(b / 10) * 10;
        const ones = b % 10;
        const p1 = a * ones, p2 = a * tens, tot = a * b;
        box.innerHTML = `
          <div class="split-cards">
            <div class="split-card"><strong>第 1 步（个位相乘）</strong><span>${a} × ${ones} = <b>${p1}</b></span></div>
            <div class="split-card"><strong>第 2 步（十位相乘，对齐十位）</strong><span>${a} × ${tens} = <b>${p2}</b></span></div>
          </div>
          <div class="formula-box">${a} × ${b} = ${p1} + ${p2} = <strong style="color:#dc2626;">${tot}</strong></div>`;
      };
      sA.addEventListener('input', () => { st.mu3A = Number(sA.value); update(); });
      sB.addEventListener('input', () => { st.mu3B = Number(sB.value); update(); });
      card.append(box, row);
      update();
      return;
    }

    if (unitId === 'mu4') {
      card.appendChild(el('h3', null, '⚡ 北师大四上第 4 单元 · 乘法分配律可视化拆砖台'));
      const view = el('div');
      const row = el('div', { class: 'btn-row' });
      [
        { c: 25, a: 4, b: 8, lbl: '25 × (4 + 8)' },
        { c: 125, a: 8, b: 4, lbl: '125 × (8 + 4)' },
        { c: 36, a: 100, b: 2, lbl: '36 × (100 + 2)' },
        { c: 45, a: 62, b: 38, lbl: '45×62 + 45×38' }
      ].forEach((p) => {
        const btn = el('button', { type: 'button', class: 'btn btn--sm', 'aria-pressed': String(st.mu4C === p.c && st.mu4A === p.a) }, p.lbl);
        btn.addEventListener('click', () => { st.mu4C = p.c; st.mu4A = p.a; st.mu4B = p.b; redraw(); });
        row.appendChild(btn);
      });
      const { mu4A: a, mu4B: b, mu4C: c } = st;
      const tot = c * (a + b);
      view.innerHTML = `
        <svg class="stage-svg" viewBox="0 0 460 175" role="img" aria-label="乘法分配律矩形拆解">
          <rect width="460" height="175" fill="#f8fafc"/>
          <rect x="44" y="42" width="166" height="92" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="3"/>
          <rect x="218" y="42" width="198" height="92" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="3"/>
          <text x="127" y="82" text-anchor="middle" font-size="16" font-weight="800" fill="#1e40af">${c} × ${a}</text>
          <text x="127" y="108" text-anchor="middle" font-size="18" font-weight="800" fill="#1e3a8a">= ${c * a}</text>
          <text x="317" y="82" text-anchor="middle" font-size="16" font-weight="800" fill="#b45309">${c} × ${b}</text>
          <text x="317" y="108" text-anchor="middle" font-size="18" font-weight="800" fill="#92400e">= ${c * b}</text>
          <text x="230" y="26" text-anchor="middle" font-size="15" font-weight="800" fill="#0f172a">合并大长方形：宽 ${c} × 总长 (${a} + ${b})</text>
          <text x="230" y="158" text-anchor="middle" font-size="14" font-weight="800" fill="#166534">括号里两个数都要乘 ${c}，面积之和相等！</text>
        </svg>`;
      card.append(row, view, el('div', { class: 'formula-box' }, `${c} × (${a} + ${b}) = ${c}×${a} + ${c}×${b} = ${c * a} + ${c * b} = ${tot}`));
      return;
    }

    if (unitId === 'mu5') {
      card.appendChild(el('h3', null, '🧭 北师大四上第 5 单元 · 数对 (列, 行) 寻宝坐标网格'));
      const grid = el('div', { class: 'coord-grid' });
      for (let r = 5; r >= 1; r--) {
        for (let c = 1; c <= 6; c++) {
          const isMe = c === st.mu5Col && r === st.mu5Row;
          const isTreasure = c === st.mu5TargetCol && r === st.mu5TargetRow;
          const cell = el('button', {
            type: 'button',
            class: `coord-cell${isMe ? ' is-me' : ''}${isTreasure && isMe ? ' is-hit' : ''}`
          }, isMe && isTreasure ? '💎' : isMe ? '🚀' : `(${c},${r})`);
          cell.addEventListener('click', () => {
            st.mu5Col = c; st.mu5Row = r;
            redraw();
          });
          grid.appendChild(cell);
        }
      }
      const hit = st.mu5Col === st.mu5TargetCol && st.mu5Row === st.mu5TargetRow;
      const newBtn = el('button', { type: 'button', class: 'btn btn--sm btn--yellow' }, '🔄 换一个宝藏坐标');
      newBtn.addEventListener('click', () => {
        st.mu5TargetCol = Math.floor(Math.random() * 6) + 1;
        st.mu5TargetRow = Math.floor(Math.random() * 5) + 1;
        redraw();
      });
      card.append(
        el('div', { class: 'tip-banner' }, `🎯 任务：点击网格找到宝藏坐标【(${st.mu5TargetCol}, ${st.mu5TargetRow})】——第 ${st.mu5TargetCol} 列、第 ${st.mu5TargetRow} 行！`),
        grid,
        el('div', { class: 'formula-box' }, hit ? `🎉 命中宝藏 (${st.mu5Col}, ${st.mu5Row})！牢记“先列后行”！` : `当前落点：(${st.mu5Col}, ${st.mu5Row}) = 第 ${st.mu5Col} 列、第 ${st.mu5Row} 行`),
        newBtn
      );
      return;
    }

    if (unitId === 'mu6') {
      card.appendChild(el('h3', null, '➗ 北师大四上第 6 单元 · 路程 = 速度 × 时间动态赛道'));
      const stage = el('div');
      const formula = el('div', { class: 'formula-box' });
      const row = el('div', { class: 'ctrl-row' });
      const lS = el('label', { for: 'mu6-s' }, `速度：${st.mu6Speed} 千米/时`);
      const sS = el('input', { id: 'mu6-s', type: 'range', min: '30', max: '120', step: '10', value: String(st.mu6Speed) });
      const lT = el('label', { for: 'mu6-t' }, `时间：${st.mu6Time} 小时`);
      const sT = el('input', { id: 'mu6-t', type: 'range', min: '1', max: '8', value: String(st.mu6Time) });
      row.append(lS, sS, lT, sT);

      const update = () => {
        const sp = st.mu6Speed, tm = st.mu6Time, dist = sp * tm;
        lS.textContent = `速度：${sp} 千米/时`;
        lT.textContent = `时间：${tm} 小时`;
        const pct = Math.min(1, dist / 960);
        const carX = Math.round(45 + pct * 350);
        stage.innerHTML = `
          <svg class="stage-svg" viewBox="0 0 460 140" role="img" aria-label="小车行驶路程 ${dist} 千米">
            <rect width="460" height="82" fill="#e0f2fe"/>
            <rect y="82" width="460" height="58" fill="#475569"/>
            <line x1="20" y1="110" x2="440" y2="110" stroke="#facc15" stroke-width="3" stroke-dasharray="16 12"/>
            <rect x="40" y="90" width="${Math.max(8, carX - 40)}" height="12" rx="6" fill="#22c55e"/>
            <text x="${carX}" y="82" text-anchor="middle" font-size="34">🚄</text>
            <text x="230" y="34" text-anchor="middle" font-size="16" font-weight="800" fill="#0369a1">已行驶路程：${dist} 千米</text>
          </svg>`;
        formula.textContent = `路程 = 速度 × 时间 = ${sp} × ${tm} = ${dist} 千米（反推：时间 = ${dist} ÷ ${sp} = ${tm} 时）`;
      };
      sS.addEventListener('input', () => { st.mu6Speed = Number(sS.value); update(); });
      sT.addEventListener('input', () => { st.mu6Time = Number(sT.value); update(); });
      card.append(stage, formula, row);
      update();
      return;
    }

    if (unitId === 'mu7') {
      card.appendChild(el('h3', null, '🌡️ 北师大四上第 7 单元 · 正负数温度计对比台'));
      const stage = el('div');
      const formula = el('div', { class: 'formula-box' });
      const row = el('div', { class: 'ctrl-row' });
      const lA = el('label', { for: 'mu7-a' }, `城市 A：${st.mu7TempA}°C`);
      const sA = el('input', { id: 'mu7-a', type: 'range', min: '-25', max: '25', value: String(st.mu7TempA) });
      const lB = el('label', { for: 'mu7-b' }, `城市 B：${st.mu7TempB}°C`);
      const sB = el('input', { id: 'mu7-b', type: 'range', min: '-25', max: '25', value: String(st.mu7TempB) });
      row.append(lA, sA, lB, sB);

      const update = () => {
        const a = st.mu7TempA, b = st.mu7TempB;
        lA.textContent = `城市 A：${a > 0 ? '+' + a : a}°C`;
        lB.textContent = `城市 B：${b > 0 ? '+' + b : b}°C`;
        const hA = Math.round(((a + 25) / 50) * 120);
        const hB = Math.round(((b + 25) / 50) * 120);
        const cmp = a === b ? '=' : a > b ? '>' : '<';
        const diff = Math.abs(a - b);
        stage.innerHTML = `
          <svg class="stage-svg" viewBox="0 0 460 195" role="img" aria-label="正负数温度对比">
            <rect width="460" height="195" fill="#f8fafc"/>
            <line x1="60" y1="100" x2="400" y2="100" stroke="#0284c7" stroke-width="2.5" stroke-dasharray="6 4"/>
            <text x="410" y="104" font-size="13" font-weight="800" fill="#0284c7">0°C 冰点</text>
            <rect x="135" y="40" width="26" height="120" rx="13" fill="#e2e8f0" stroke="#334155" stroke-width="2"/>
            <rect x="139" y="${160 - hA}" width="18" height="${hA}" rx="9" fill="${a >= 0 ? '#ef4444' : '#3b82f6'}"/>
            <text x="148" y="182" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a">城市A ${a}°C</text>
            <rect x="295" y="40" width="26" height="120" rx="13" fill="#e2e8f0" stroke="#334155" stroke-width="2"/>
            <rect x="299" y="${160 - hB}" width="18" height="${hB}" rx="9" fill="${b >= 0 ? '#ef4444' : '#3b82f6'}"/>
            <text x="308" y="182" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a">城市B ${b}°C</text>
          </svg>`;
        formula.textContent = `比较结果：${a}°C ${cmp} ${b}°C · 两地温差 ${diff}°C（水银柱越高温度越高！）`;
      };
      sA.addEventListener('input', () => { st.mu7TempA = Number(sA.value); update(); });
      sB.addEventListener('input', () => { st.mu7TempB = Number(sB.value); update(); });
      card.append(stage, formula, row);
      update();
      return;
    }

    if (unitId === 'mu8') {
      card.appendChild(el('h3', null, '🎲 北师大四上第 8 单元 · 摸球概率实验袋'));
      const total = st.mu8Red + st.mu8Yel;
      const bag = el('div', { class: 'ball-bag' });
      for (let i = 0; i < st.mu8Red; i++) bag.appendChild(el('span', { class: 'ball ball--red' }, '红'));
      for (let i = 0; i < st.mu8Yel; i++) bag.appendChild(el('span', { class: 'ball ball--yel' }, '黄'));

      const ctrl = el('div', { class: 'btn-row' });
      const b1 = el('button', { type: 'button', class: 'btn btn--sm' }, '🔴 红球 +1');
      b1.addEventListener('click', () => { if (st.mu8Red < 10) { st.mu8Red++; redraw(); } });
      const b2 = el('button', { type: 'button', class: 'btn btn--sm' }, '🔴 红球 -1');
      b2.addEventListener('click', () => { if (st.mu8Red > 0 && total > 1) { st.mu8Red--; redraw(); } });
      const b3 = el('button', { type: 'button', class: 'btn btn--sm' }, '🟡 黄球 +1');
      b3.addEventListener('click', () => { if (st.mu8Yel < 10) { st.mu8Yel++; redraw(); } });
      const b4 = el('button', { type: 'button', class: 'btn btn--sm' }, '🟡 黄球 -1');
      b4.addEventListener('click', () => { if (st.mu8Yel > 0 && total > 1) { st.mu8Yel--; redraw(); } });
      const draw10 = el('button', { type: 'button', class: 'btn btn--sm btn--blue' }, '🎲 有放回连摸 10 次');
      draw10.addEventListener('click', () => {
        st.mu8History = [];
        for (let i = 0; i < 10; i++) st.mu8History.push(Math.random() * total < st.mu8Red ? '🔴' : '🟡');
        redraw();
      });
      ctrl.append(b1, b2, b3, b4, draw10);

      const rule = st.mu8Yel === 0 ? '袋里全是红球 → 【一定】摸出红球，【不可能】摸出黄球！'
        : st.mu8Red === 0 ? '袋里全是黄球 → 【一定】摸出黄球，【不可能】摸出红球！'
        : st.mu8Red > st.mu8Yel ? `红球(${st.mu8Red}) > 黄球(${st.mu8Yel}) → 摸出红球可能性更大！`
        : st.mu8Red < st.mu8Yel ? `黄球(${st.mu8Yel}) > 红球(${st.mu8Red}) → 摸出黄球可能性更大！`
        : '红球和黄球一样多 → 摸出红球和黄球可能性一样大！';
      const rCnt = st.mu8History.filter((x) => x === '🔴').length;
      const yCnt = st.mu8History.filter((x) => x === '🟡').length;
      card.append(
        bag,
        el('div', { class: 'formula-box' }, rule),
        ctrl,
        st.mu8History.length ? el('div', { class: 'tip-banner' }, `最近 10 次摸球实录：${st.mu8History.join(' ')}（红 ${rCnt} 次，黄 ${yCnt} 次）`) : el('div')
      );
      return;
    }

    if (unitId === 'md1') {
      card.appendChild(el('h3', null, '🔟 北师大四下第 1 单元 · 小数点对齐加减法验证台'));
      const box = el('div');
      const row = el('div', { class: 'ctrl-row' });
      const lA = el('label', { for: 'md1-a' }, `小数 A：${st.md1A.toFixed(2)}`);
      const sA = el('input', { id: 'md1-a', type: 'range', min: '1', max: '12', step: '0.05', value: String(st.md1A) });
      const lB = el('label', { for: 'md1-b' }, `小数 B：${st.md1B.toFixed(2)}`);
      const sB = el('input', { id: 'md1-b', type: 'range', min: '0.25', max: '8', step: '0.05', value: String(st.md1B) });
      row.append(lA, sA, lB, sB);

      const update = () => {
        const a = st.md1A, b = st.md1B;
        lA.textContent = `小数 A：${a.toFixed(2)}`;
        lB.textContent = `小数 B：${b.toFixed(2)}`;
        const sum = (a + b).toFixed(2);
        const diff = Math.abs(a - b).toFixed(2);
        const big = Math.max(a, b).toFixed(2), small = Math.min(a, b).toFixed(2);
        box.innerHTML = `
          <div class="split-cards">
            <div class="split-card"><strong>小数加法（小数点对齐）</strong><span style="font-family:monospace; font-size:1.15rem;">${a.toFixed(2)} + ${b.toFixed(2)} = <b>${sum}</b></span></div>
            <div class="split-card"><strong>小数减法（大减小）</strong><span style="font-family:monospace; font-size:1.15rem;">${big} - ${small} = <b>${diff}</b></span></div>
          </div>
          <div class="tip-banner">💡 数位拆解：${a.toFixed(2)} 里有 ${Math.floor(a)} 个一、${Math.floor((a * 10) % 10)} 个 0.1、${Math.round((a * 100) % 10)} 个 0.01！</div>`;
      };
      sA.addEventListener('input', () => { st.md1A = Number(sA.value); update(); });
      sB.addEventListener('input', () => { st.md1B = Number(sB.value); update(); });
      card.append(box, row);
      update();
      return;
    }

    if (unitId === 'md2') {
      card.appendChild(el('h3', null, '🔺 北师大四下第 2 单元 · 三角形三边关系实验器'));
      const view = el('div');
      const formula = el('div', { class: 'formula-box' });
      const row = el('div', { class: 'ctrl-row' });
      const mk = (id, label, key) => {
        const l = el('label', { for: id }, `${label}：${st[key]}cm`);
        const s = el('input', { id, type: 'range', min: '2', max: '12', value: String(st[key]) });
        s.addEventListener('input', () => { st[key] = Number(s.value); update(); });
        row.append(l, s);
        return l;
      };
      const l1 = mk('md2-a', '边a', 'md2A');
      const l2 = mk('md2-b', '边b', 'md2B');
      const l3 = mk('md2-c', '边c', 'md2C');

      const update = () => {
        const [s1, s2, maxS] = [st.md2A, st.md2B, st.md2C].sort((x, y) => x - y);
        l1.textContent = `边a：${st.md2A}cm`;
        l2.textContent = `边b：${st.md2B}cm`;
        l3.textContent = `边c：${st.md2C}cm`;
        const can = s1 + s2 > maxS;
        let shape = '';
        if (can) {
          const base = maxS * 24;
          const x0 = 230 - base / 2, x1 = 230 + base / 2, y0 = 165;
          const d = (maxS * maxS + s1 * s1 - s2 * s2) / (2 * maxS);
          const h = Math.sqrt(Math.max(0.01, s1 * s1 - d * d));
          const px = x0 + d * 24, py = y0 - h * 24;
          shape = `<polygon points="${x0},${y0} ${x1},${y0} ${px.toFixed(1)},${py.toFixed(1)}" fill="rgb(34 197 94 / 0.22)" stroke="#16a34a" stroke-width="4"/>`;
        } else {
          shape = `
            <line x1="80" y1="150" x2="${80 + maxS * 24}" y2="150" stroke="#dc2626" stroke-width="6" stroke-linecap="round"/>
            <line x1="80" y1="126" x2="${80 + s1 * 24}" y2="126" stroke="#2563eb" stroke-width="6" stroke-linecap="round"/>
            <line x1="${80 + maxS * 24 - s2 * 24}" y1="108" x2="${80 + maxS * 24}" y2="108" stroke="#f97316" stroke-width="6" stroke-linecap="round"/>
            <text x="230" y="66" text-anchor="middle" font-size="16" font-weight="800" fill="#dc2626">❌ 两条短边太短，根本搭不到一起！</text>`;
        }
        view.innerHTML = `<svg class="stage-svg" viewBox="0 0 460 195" role="img" aria-label="三角形三边检验">${shape}</svg>`;
        formula.textContent = can
          ? `✅ 可以围成三角形！两条短边之和 ${s1} + ${s2} = ${s1 + s2} > 最长边 ${maxS}（内角和永远 = 180°）`
          : `❌ 围不成三角形！${s1} + ${s2} = ${s1 + s2} ≤ 最长边 ${maxS}（必须严格大于！）`;
      };
      card.append(view, formula, row);
      update();
      return;
    }

    if (unitId === 'md3') {
      card.appendChild(el('h3', null, '✨ 北师大四下第 3 单元 · 小数点搬家魔法台'));
      const factor = Math.pow(10, st.md3Shift);
      const res = Number((st.md3Val * factor).toPrecision(10));
      const desc = st.md3Shift === 0 ? '原数不动（× 1）'
        : st.md3Shift > 0 ? `小数点向右移 ${st.md3Shift} 位 → 扩大到原来的 ${factor} 倍（× ${factor}）`
        : `小数点向左移 ${Math.abs(st.md3Shift)} 位 → 缩小到原来的 1/${Math.pow(10, Math.abs(st.md3Shift))}（÷ ${Math.pow(10, Math.abs(st.md3Shift))}）`;
      const btns = el('div', { class: 'btn-row' });
      [[-2, '÷ 100（左移2位）'], [-1, '÷ 10（左移1位）'], [0, '还原 1.25'], [1, '× 10（右移1位）'], [2, '× 100（右移2位）']].forEach(([sh, txt]) => {
        const b = el('button', { type: 'button', class: 'btn btn--sm', 'aria-pressed': String(st.md3Shift === sh) }, txt);
        b.addEventListener('click', () => { st.md3Shift = sh; redraw(); });
        btns.appendChild(b);
      });
      card.append(
        el('div', { class: 'big-display' }, String(res)),
        el('div', { class: 'formula-box' }, `原数 ${st.md3Val} → ${desc}`),
        btns
      );
      return;
    }

    if (unitId === 'md4') {
      card.appendChild(el('h3', null, '🧊 北师大四下第 4 单元 · 立体小正方体三视图观察台'));
      const views = {
        front: { title: '从【正面】平视：底层 3 格，左侧顶层 1 格', cells: [[1, 0, 0], [1, 1, 1]] },
        top:   { title: '从【上面】俯视：横排 3 格，中间前方伸出 1 格', cells: [[1, 1, 1], [0, 1, 0]] },
        left:  { title: '从【左面】平视：后排高 2 格，前排高 1 格', cells: [[1, 0], [1, 1]] }
      };
      const cur = views[st.md4View];
      const btns = el('div', { class: 'btn-row' });
      [['front', '👀 从正面看'], ['top', '⬇️ 从上面看'], ['left', '👉 从左面看']].forEach(([k, txt]) => {
        const b = el('button', { type: 'button', class: 'btn btn--sm', 'aria-pressed': String(st.md4View === k) }, txt);
        b.addEventListener('click', () => { st.md4View = k; redraw(); });
        btns.appendChild(b);
      });
      const rects = [];
      cur.cells.forEach((rowArr, r) => rowArr.forEach((val, c) => {
        if (val) rects.push(`<rect x="${155 + c * 52}" y="${42 + r * 52}" width="48" height="48" rx="6" fill="#3b82f6" stroke="#1e293b" stroke-width="3"/>`);
      }));
      card.append(
        btns,
        el('div', { html: `<svg class="stage-svg" viewBox="0 0 460 170" role="img" aria-label="${cur.title}"><rect width="460" height="170" fill="#f8fafc"/>${rects.join('')}</svg>` }),
        el('div', { class: 'formula-box' }, cur.title)
      );
      return;
    }

    if (unitId === 'md5') {
      card.appendChild(el('h3', null, '⚖️ 北师大四下第 5 单元 · 等式天平解方程实验室'));
      const a = st.md5Coef, b = st.md5Add, r = st.md5Right, xVal = (r - b) / a;
      const steps = [
        { lbl: '原方程（天平平衡）', left: `${a}x + ${b}`, right: `${r}`, tip: '目标：通过天平两边【同时做相同运算】只留下一个 x！' },
        { lbl: `第 1 步：两边同时减 ${b}`, left: `${a}x`, right: `${r - b}`, tip: `等式性质一：两边同时减去 ${b}，天平依然绝对平衡！` },
        { lbl: `第 2 步：两边同时除以 ${a}`, left: 'x', right: `${xVal}`, tip: `🎉 解出 x = ${xVal}！代入原方程验算：${a} × ${xVal} + ${b} = ${r} ✓` }
      ];
      const cur = steps[st.md5Step];
      const btns = el('div', { class: 'btn-row' });
      steps.forEach((sp, i) => {
        const btn = el('button', { type: 'button', class: 'btn btn--sm', 'aria-pressed': String(st.md5Step === i) }, sp.lbl);
        btn.addEventListener('click', () => { st.md5Step = i; redraw(); });
        btns.appendChild(btn);
      });
      const newEq = el('button', { type: 'button', class: 'btn btn--sm btn--yellow' }, '🔄 换一道方程');
      newEq.addEventListener('click', () => {
        st.md5Coef = Math.floor(Math.random() * 4) + 2;
        const x = Math.floor(Math.random() * 9) + 3;
        st.md5Add = Math.floor(Math.random() * 12) + 4;
        st.md5Right = st.md5Coef * x + st.md5Add;
        st.md5Step = 0;
        redraw();
      });
      btns.appendChild(newEq);
      card.append(
        el('div', { html: `
          <svg class="stage-svg" viewBox="0 0 460 175" role="img" aria-label="方程天平">
            <rect width="460" height="175" fill="#f8fafc"/>
            <polygon points="230,115 206,158 254,158" fill="#64748b"/>
            <line x1="80" y1="112" x2="380" y2="112" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
            <rect x="74" y="56" width="128" height="50" rx="12" fill="#dbeafe" stroke="#2563eb" stroke-width="3"/>
            <text x="138" y="88" text-anchor="middle" font-size="22" font-weight="800" fill="#1e3a8a">${cur.left}</text>
            <text x="230" y="88" text-anchor="middle" font-size="26" font-weight="800" fill="#16a34a">=</text>
            <rect x="258" y="56" width="128" height="50" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="3"/>
            <text x="322" y="88" text-anchor="middle" font-size="22" font-weight="800" fill="#92400e">${cur.right}</text>
          </svg>` }),
        el('div', { class: 'formula-box' }, cur.tip),
        btns
      );
      return;
    }

    // md6 平均数“移多补少”
    card.appendChild(el('h3', null, '📈 北师大四下第 6 单元 · 平均数“移多补少”演示台'));
    const sum = st.md6Scores.reduce((a, b) => a + b, 0);
    const avg = (sum / st.md6Scores.length).toFixed(1);
    const avgY = 175 - Number(avg) * 1.3;
    const bars = st.md6Scores.map((v, i) => {
      const h = Math.round(v * 1.3);
      return `<rect x="${68 + i * 92}" y="${175 - h}" width="54" height="${h}" rx="6" fill="#3b82f6" stroke="#1e293b" stroke-width="2"/>
        <text x="${95 + i * 92}" y="${168 - h}" text-anchor="middle" font-size="14" font-weight="800" fill="#1e3a8a">${v}分</text>
        <text x="${95 + i * 92}" y="194" text-anchor="middle" font-size="12" font-weight="700" fill="#475569">第${i + 1}次</text>`;
    }).join('');
    const btns = el('div', { class: 'btn-row' });
    const randBtn = el('button', { type: 'button', class: 'btn btn--sm btn--yellow' }, '🎲 随机生成 4 次成绩');
    randBtn.addEventListener('click', () => {
      st.md6Scores = [0, 1, 2, 3].map(() => Math.floor(Math.random() * 25) + 75);
      redraw();
    });
    const levelBtn = el('button', { type: 'button', class: 'btn btn--sm btn--green' }, '⚖️ 一键“移多补少”拉平');
    levelBtn.addEventListener('click', () => {
      const a = Math.round(sum / st.md6Scores.length);
      st.md6Scores = [a, a, a, a];
      redraw();
    });
    btns.append(randBtn, levelBtn);
    card.append(
      el('div', { html: `
        <svg class="stage-svg" viewBox="0 0 460 205" role="img" aria-label="平均数条形对比图">
          <rect width="460" height="205" fill="#f8fafc"/>
          ${bars}
          <line x1="35" y1="${avgY.toFixed(1)}" x2="430" y2="${avgY.toFixed(1)}" stroke="#dc2626" stroke-width="3" stroke-dasharray="7 5"/>
          <text x="428" y="${(avgY - 6).toFixed(1)}" text-anchor="end" font-size="13" font-weight="800" fill="#dc2626">平均线 ${avg} 分</text>
        </svg>` }),
      el('div', { class: 'formula-box' }, `平均数 = 总和 ÷ 份数 = (${st.md6Scores.join(' + ')}) ÷ 4 = ${sum} ÷ 4 = ${avg} 分`),
      btns
    );
  }

  /* ==================== CHINESE READING VISUAL INTERACTIVE LABS ==================== */
  function renderChinese(labId, container, unit) {
    container.innerHTML = '';
    const redraw = () => renderChinese(labId, container, unit);

    if (labId === 'tide') {
      const stages = [
        { lbl: '1. 潮来前', h: 25, desc: '江面很平静，笼罩着薄薄晨雾，江堤上人山人海。' },
        { lbl: '2. 一条白线', h: 55, desc: '远处闷雷滚动，东边水天相接处出现一条白线，人群沸腾！' },
        { lbl: '3. 两丈水墙', h: 105, desc: '白线拉长变粗横贯江面，白浪翻滚形成两丈多高水墙！' },
        { lbl: '4. 白色战马', h: 145, desc: '犹如千万匹白色战马齐头并进，山崩地裂，大地颤动！' }
      ];
      const cur = stages[st.chTideStep];
      const btns = el('div', { class: 'btn-row' });
      stages.forEach((s, i) => {
        const b = el('button', { type: 'button', class: 'btn btn--sm', 'aria-pressed': String(st.chTideStep === i) }, s.lbl);
        b.addEventListener('click', () => { st.chTideStep = i; redraw(); });
        btns.appendChild(b);
      });
      container.append(
        el('div', { html: `
          <svg class="stage-svg" viewBox="0 0 460 190" role="img" aria-label="${cur.lbl}">
            <rect width="460" height="190" fill="#e0f2fe"/>
            <rect y="${190 - cur.h}" width="460" height="${cur.h}" fill="#0284c7"/>
            <path d="M0 ${190 - cur.h} Q45 ${175 - cur.h} 90 ${190 - cur.h} T180 ${190 - cur.h} T270 ${190 - cur.h} T360 ${190 - cur.h} T460 ${190 - cur.h}" fill="none" stroke="#ffffff" stroke-width="6"/>
            <text x="230" y="34" text-anchor="middle" font-size="16" font-weight="800" fill="#0c4a6e">${cur.lbl}</text>
          </svg>` }),
        el('div', { class: 'formula-box' }, cur.desc),
        btns
      );
      return;
    }

    if (labId === 'radar') {
      const btn = el('button', { type: 'button', class: 'btn btn--sm btn--blue' }, st.chRadarPing ? '🔄 复位重新发射' : '📡 发射超声波 / 无线电波！');
      btn.addEventListener('click', () => { st.chRadarPing = !st.chRadarPing; redraw(); });
      container.append(
        el('div', { html: `
          <svg class="stage-svg" viewBox="0 0 460 190" role="img" aria-label="蝙蝠与雷达回声定位对比">
            <rect width="460" height="190" fill="#0f172a"/>
            <text x="58" y="64" font-size="34">🦇</text><text x="58" y="148" font-size="34">✈️</text>
            <rect x="372" y="28" width="24" height="136" rx="6" fill="#64748b"/>
            <text x="384" y="182" text-anchor="middle" font-size="12" fill="#e2e8f0">障碍物</text>
            ${st.chRadarPing ? `
              <line x1="102" y1="54" x2="366" y2="54" stroke="#38bdf8" stroke-width="3" stroke-dasharray="8 6"/>
              <line x1="366" y1="68" x2="102" y2="68" stroke="#facc15" stroke-width="3"/>
              <text x="234" y="44" text-anchor="middle" font-size="12" fill="#38bdf8">嘴发超声波 → 遇障碍反射回耳朵</text>
              <line x1="102" y1="134" x2="366" y2="134" stroke="#4ade80" stroke-width="3" stroke-dasharray="8 6"/>
              <line x1="366" y1="148" x2="102" y2="148" stroke="#fb923c" stroke-width="3"/>
              <text x="234" y="124" text-anchor="middle" font-size="12" fill="#4ade80">天线发无线电波 → 反射回荧光屏</text>` : '<text x="234" y="100" text-anchor="middle" font-size="15" fill="#94a3b8">点下面按钮发射信号，看仿生学一一对应！</text>'}
          </svg>` }),
        btn
      );
      return;
    }

    if (labId === 'nano') {
      const scales = [
        { lbl: '🌍 地球', size: '直径 ≈ 12,742,000 米', ratio: '把地球缩小成一只乒乓球…' },
        { lbl: '🏓 乒乓球', size: '直径 ≈ 0.04 米（4 厘米）', ratio: '再把乒乓球缩小十亿倍，就相当于 1 纳米小球！' },
        { lbl: '🔬 1 纳米', size: '1 纳米 = 0.000000001 米（十亿分之一米！）', ratio: '碳纳米管、抗菌涂层、纳米医疗机器人都在这个微观世界！' }
      ];
      const cur = scales[st.chNanoIdx];
      const btns = el('div', { class: 'btn-row' });
      scales.forEach((sc, i) => {
        const b = el('button', { type: 'button', class: 'btn btn--sm', 'aria-pressed': String(st.chNanoIdx === i) }, sc.lbl);
        b.addEventListener('click', () => { st.chNanoIdx = i; redraw(); });
        btns.appendChild(b);
      });
      container.append(
        el('div', { class: 'big-display' }, `${cur.lbl} · ${cur.size}`),
        el('div', { class: 'formula-box' }, cur.ratio),
        btns
      );
      return;
    }

    if (labId === 'fairy') {
      const btn = el('button', { type: 'button', class: 'btn btn--sm btn--green' }, st.chFairyOpen ? '🧱 重新砌起高墙（寒冬）' : '🌸 拆掉高墙欢迎孩子（春天！）');
      btn.addEventListener('click', () => { st.chFairyOpen = !st.chFairyOpen; redraw(); });
      container.append(
        el('div', { html: `
          <svg class="stage-svg" viewBox="0 0 460 175" role="img" aria-label="巨人的花园对比">
            <rect width="460" height="175" fill="${st.chFairyOpen ? '#dcfce7' : '#cbd5e1'}"/>
            <text x="230" y="90" text-anchor="middle" font-size="44">${st.chFairyOpen ? '🌸🌳👧👦🐦☀️' : '❄️🧱🌬️🥶🌲'}</text>
            <text x="230" y="146" text-anchor="middle" font-size="16" font-weight="800" fill="${st.chFairyOpen ? '#166534' : '#334155'}">${st.chFairyOpen ? '拆掉心墙与围墙 → 鸟语花香满园春！' : '砌起高墙赶走孩子 → 狂风冰雹永冬来！'}</text>
          </svg>` }),
        btn
      );
      return;
    }

    // Interactive study summary flashcard board for remaining literature units
    const cards = (unit && unit.keywords) || [];
    const wrap = el('div', { class: 'flash-grid' });
    cards.forEach((kw) => {
      const c = el('div', { class: 'flash-card' });
      c.append(el('strong', null, `✨ ${kw.word}`), el('p', { style: 'margin:0.35rem 0 0; font-size:0.9rem;' }, kw.tip));
      wrap.appendChild(c);
    });
    container.append(wrap);
  }

  return { renderMath, renderChinese };
})();
