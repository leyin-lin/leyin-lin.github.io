window.G2_CHINESE_LABS = (() => {
  'use strict';

  const labState = {
    waterTemp: 34,
    waterStep: 0,
    tadpoleStage: 0,
    plantMode: 'dandelion',
    plantLaunched: false,
    spaceScene: 'sleep',
    spaceZeroG: true,
    seasonIdx: 0,
    caochongStones: 0,
    caochongPhase: 'elephant', // elephant | stones
    towerFloor: 1,
    wellMode: 'bottom', // bottom | top
    dayuMode: 'block', // block | channel
    fogSun: 0, // 0 heavy fog | 50 clearing | 100 clear
    windLevel: 1, // 0 off | 1 good | 2 storm
    springDay: 1, // 1..4
    cakeStep: 0,
    festIdx: 0,
    insectItem: 'dew',
    horseWater: 60, // cm
    compassMode: 'sun', // sun | polaris | tree | snow
    thunderStage: 0, // 0 before | 1 during | 2 after
    mudStep: 0, // 0..4
    sunCount: 10 // 0 | 1 | 10
  };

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

  function render(labId, container) {
    container.innerHTML = '';
    const redraw = () => render(labId, container);

    if (labId === 'water') {
      const stageView = el('div');
      const capEl = el('div', { class: 'stage-caption' });
      const row = el('div', { class: 'control-row' });
      const lbl = el('label', { for: 'lab-water-sl' }, `调温度：${labState.waterTemp}°C`);
      const sl = el('input', { id: 'lab-water-sl', type: 'range', min: '-12', max: '40', value: String(labState.waterTemp) });
      row.append(lbl, sl);

      const updateWater = () => {
        const temp = labState.waterTemp;
        lbl.textContent = `调温度：${temp}°C`;
        const skyColor = temp >= 26 ? '#e0f2fe' : temp >= 10 ? '#dbeafe' : '#cbd5e1';
        const cloudFill = temp >= 24 ? '#ffffff' : temp >= 4 ? '#94a3b8' : '#64748b';
        const showSteam = temp >= 24;
        const showRain = temp < 14 && temp >= 2;
        const showHail = temp < 2 && temp >= -5;
        const showSnow = temp < -5;

        let drops = '', cap = '';
        if (showSteam) {
          drops = `
            <g stroke="#0055bf" stroke-width="3" fill="none" stroke-linecap="round">
              <path d="M105 188 Q97 165 109 140 T105 96"/>
              <path d="M180 192 Q172 168 184 142 T180 98"/>
              <path d="M255 188 Q247 165 259 140 T255 96"/>
            </g>
            <rect x="108" y="118" width="144" height="28" rx="14" fill="#ffffff" fill-opacity="0.94" stroke="#0055bf" stroke-width="1.8"/>
            <text x="180" y="137" text-anchor="middle" font-size="14" font-weight="800" fill="#003e8c">水蒸气 ↑ 往上升</text>`;
          cap = '太阳一晒（高温），池塘和小河里的水蒸发变成看不见的水蒸气往上升！';
        } else if (showRain) {
          drops = `
            <g fill="#0055bf">
              <ellipse cx="140" cy="112" rx="4" ry="8"/><ellipse cx="185" cy="126" rx="4" ry="8"/>
              <ellipse cx="230" cy="114" rx="4" ry="8"/><ellipse cx="275" cy="128" rx="4" ry="8"/>
            </g>
            <rect x="132" y="158" width="156" height="26" rx="13" fill="#ffffff" fill-opacity="0.94" stroke="#0055bf" stroke-width="1.8"/>
            <text x="210" y="176" text-anchor="middle" font-size="14" font-weight="800" fill="#003e8c">雨滴“落”下来 💧</text>`;
          cap = '高空小水滴越聚越重，变成雨滴“落”下来，回到池塘江河海洋！';
        } else if (showHail) {
          drops = `
            <g fill="#e2e8f0" stroke="#1d2432" stroke-width="2">
              <circle cx="145" cy="116" r="8"/><circle cx="205" cy="128" r="9"/><circle cx="265" cy="116" r="8"/>
            </g>
            <rect x="130" y="158" width="160" height="26" rx="13" fill="#ffffff" fill-opacity="0.94" stroke="#9e0b0d" stroke-width="1.8"/>
            <text x="210" y="176" text-anchor="middle" font-size="14" font-weight="800" fill="#9e0b0d">硬冰雹“打”下来！</text>`;
          cap = '遇到强冷空气，小水滴冻成硬冰球，用力“打”下来变成冰雹！';
        } else if (showSnow) {
          drops = `
            <g font-size="22" fill="#0055bf" text-anchor="middle">
              <text x="145" y="122">❄</text><text x="205" y="136">❄</text><text x="265" y="122">❄</text>
            </g>
            <rect x="130" y="158" width="160" height="26" rx="13" fill="#ffffff" fill-opacity="0.94" stroke="#0055bf" stroke-width="1.8"/>
            <text x="210" y="176" text-anchor="middle" font-size="14" font-weight="800" fill="#003e8c">轻雪花“飘”下来 ❄️</text>`;
          cap = '寒冬 0°C 以下，凝成轻柔雪花，随风慢慢“飘”下来！';
        } else {
          drops = `
            <rect x="76" y="124" width="268" height="28" rx="14" fill="#ffffff" fill-opacity="0.94" stroke="#1d2432" stroke-width="1.8"/>
            <text x="210" y="143" text-anchor="middle" font-size="14" font-weight="800" fill="#1d2432">无数小水滴聚成“云”飘浮空中 ☁️</text>`;
          cap = '水蒸气升到高空遇冷，聚成极小的水滴连成一片，变成白云或乌云。';
        }
        stageView.innerHTML = `
          <svg class="stage-svg" viewBox="0 0 460 238" role="img" aria-label="乐高水循环气象站，当前温度 ${temp} 度">
            <title>乐高水循环气象站</title>
            <rect width="460" height="238" fill="${skyColor}"/>
            <circle cx="60" cy="48" r="${temp >= 24 ? 26 : 19}" fill="#f6c90e" stroke="#1d2432" stroke-width="2.5"/>
            <text x="60" y="53" text-anchor="middle" font-size="12" font-weight="800">${temp}°C</text>
            <g transform="translate(125,18)">
              <rect x="20" y="12" width="135" height="44" rx="10" fill="${cloudFill}" stroke="#1d2432" stroke-width="2.5"/>
              <rect x="36" y="4" width="22" height="10" rx="3" fill="${cloudFill}" stroke="#1d2432" stroke-width="2"/>
              <rect x="76" y="4" width="22" height="10" rx="3" fill="${cloudFill}" stroke="#1d2432" stroke-width="2"/>
              <rect x="116" y="4" width="22" height="10" rx="3" fill="${cloudFill}" stroke="#1d2432" stroke-width="2"/>
              <text x="88" y="39" text-anchor="middle" font-size="14" font-weight="700" fill="${temp >= 24 ? '#1d2432' : '#ffffff'}">乐高积木云</text>
            </g>
            ${drops}
            <rect x="0" y="192" width="320" height="46" fill="#3b82f6" stroke="#1d2432" stroke-width="2"/>
            <text x="155" y="220" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">池塘 · 小溪 · 江河 · 海洋</text>
            <rect x="320" y="178" width="140" height="60" fill="#237841" stroke="#1d2432" stroke-width="2"/>
            <g transform="translate(365,118)">
              <rect x="14" y="0" width="22" height="20" rx="5" fill="#f6c90e" stroke="#1d2432" stroke-width="2"/>
              <circle cx="21" cy="9" r="2" fill="#1d2432"/><circle cx="29" cy="9" r="2" fill="#1d2432"/>
              <rect x="10" y="21" width="30" height="26" rx="4" fill="#d01012" stroke="#1d2432" stroke-width="2"/>
              <rect x="12" y="47" width="11" height="13" fill="#0055bf" stroke="#1d2432" stroke-width="2"/>
              <rect x="27" y="47" width="11" height="13" fill="#0055bf" stroke="#1d2432" stroke-width="2"/>
            </g>
            <text x="390" y="222" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">乐高小观察员</text>
          </svg>`;
        capEl.innerHTML = `<strong>当前观察：</strong>${cap}`;
      };
      updateWater();
      sl.addEventListener('input', () => { labState.waterTemp = Number(sl.value); updateWater(); });
      container.append(stageView, row, capEl);
      return;
    }

    if (labId === 'tadpole') {
      const s = labState.tadpoleStage;
      const bodyColor = s >= 3 ? '#237841' : '#334155';
      const tailLen = s <= 2 ? 115 : s === 3 ? 48 : 0;
      const names = ['1. 小蝌蚪', '2. 先长后腿', '3. 再长前腿', '4. 尾巴变短', '5. 变成青蛙'];
      const caps = [
        '黑灰色的身子、大大脑袋、甩着长尾巴，还没有腿。',
        '必考易错点：小蝌蚪是先长出“两条后腿”！',
        '过了几天，前面再长出“两条前腿”。',
        '四条腿长齐，尾巴慢慢被身体吸收变短，衣裳变碧绿。',
        '尾巴彻底不见了！披碧绿衣裳、露雪白肚皮、鼓大眼睛！'
      ];
      container.innerHTML = `
        <svg class="stage-svg" viewBox="0 0 460 220" role="img" aria-label="小蝌蚪变青蛙阶段：${names[s]}">
          <title>${names[s]}</title>
          <rect width="460" height="220" fill="#e0f2fe"/>
          <rect x="0" y="186" width="460" height="34" fill="#93c5fd"/>
          ${s >= 4 ? '<ellipse cx="225" cy="178" rx="110" ry="20" fill="#4ade80" stroke="#14552b" stroke-width="2.5"/>' : ''}
          ${tailLen > 0 ? `<path d="M268 122 Q${268 + tailLen * 0.6} 106 ${268 + tailLen} 124 Q${268 + tailLen * 0.6} 140 268 130 Z" fill="${bodyColor}" stroke="#1d2432" stroke-width="2.5"/>` : ''}
          ${s >= 1 ? '<rect x="242" y="148" width="26" height="16" rx="6" fill="#f6c90e" stroke="#1d2432" stroke-width="2.5"/><text x="274" y="182" text-anchor="middle" font-size="12" font-weight="800" fill="#9e0b0d">①先长后腿</text>' : ''}
          ${s >= 2 ? '<rect x="172" y="148" width="22" height="17" rx="5" fill="#22c55e" stroke="#1d2432" stroke-width="2.5"/><text x="172" y="182" text-anchor="middle" font-size="12" font-weight="800" fill="#14552b">②再长前腿</text>' : ''}
          <rect x="175" y="90" width="96" height="62" rx="26" fill="${bodyColor}" stroke="#1d2432" stroke-width="2.6"/>
          ${s >= 4 ? '<ellipse cx="225" cy="134" rx="32" ry="20" fill="#ffffff" stroke="#1d2432" stroke-width="2"/>' : ''}
          <circle cx="196" cy="90" r="${s >= 4 ? 12 : 9}" fill="#fff" stroke="#1d2432" stroke-width="2.4"/><circle cx="196" cy="90" r="4" fill="#1d2432"/>
          <circle cx="224" cy="90" r="${s >= 4 ? 12 : 9}" fill="#fff" stroke="#1d2432" stroke-width="2.4"/><circle cx="224" cy="90" r="4" fill="#1d2432"/>
        </svg>`;
      const bar = el('div', { class: 'step-bar' });
      names.forEach((n, idx) => {
        const b = el('button', { type: 'button', class: 'step-dot' }, n);
        if (idx === s) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', () => { labState.tadpoleStage = idx; redraw(); });
        bar.appendChild(b);
      });
      container.append(bar, el('div', { class: 'stage-caption', html: `<strong>${names[s]}：</strong>${caps[s]}` }));
      return;
    }

    if (labId === 'plants') {
      const m = labState.plantMode;
      const go = labState.plantLaunched;
      const svgMap = {
        dandelion: `<svg class="stage-svg" viewBox="0 0 460 215" role="img" aria-label="蒲公英风力降落伞"><rect width="460" height="215" fill="#eff6ff"/><rect x="0" y="178" width="460" height="37" fill="#86efac"/><rect x="74" y="102" width="12" height="78" fill="#237841" stroke="#1d2432" stroke-width="2"/><circle cx="80" cy="92" r="22" fill="#fff" stroke="#1d2432" stroke-width="2.4" stroke-dasharray="4 3"/><g transform="translate(${go ? 285 : 135}, ${go ? 42 : 74})"><path d="M0 16 Q14 -2 28 16" fill="none" stroke="#1d2432" stroke-width="2.5"/><line x1="14" y1="6" x2="14" y2="28" stroke="#1d2432" stroke-width="2"/><circle cx="14" cy="32" r="5" fill="#92400e"/></g><text x="230" y="202" text-anchor="middle" font-size="14" font-weight="800" fill="#14552b">${go ? '🌬️ 蒲公英乘着风力降落伞出发啦！' : '蒲公英准备好了：点下方吹起风！'}</text></svg>`,
        cocklebur: `<svg class="stage-svg" viewBox="0 0 460 215" role="img" aria-label="苍耳挂住动物皮毛"><rect width="460" height="215" fill="#fefce8"/><rect x="0" y="178" width="460" height="37" fill="#86efac"/><circle cx="54" cy="136" r="18" fill="#65a30d" stroke="#1d2432" stroke-width="2"/><g transform="translate(${go ? 260 : 108},108)"><rect x="0" y="18" width="84" height="38" rx="8" fill="#e06d06" stroke="#1d2432" stroke-width="2.4"/><rect x="62" y="2" width="30" height="24" rx="6" fill="#e06d06" stroke="#1d2432" stroke-width="2.4"/><circle cx="${go ? 34 : -48}" cy="${go ? 16 : 24}" r="11" fill="#84cc16" stroke="#1d2432" stroke-width="2" stroke-dasharray="3 2"/><text x="42" y="41" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">乐高小狗</text></g><text x="230" y="202" text-anchor="middle" font-size="14" font-weight="800" fill="#14552b">${go ? '🦔 带刺苍耳挂在小狗皮毛上搭顺风车走啦！' : '苍耳准备好了：让乐高小狗走过去！'}</text></svg>`,
        pea: `<svg class="stage-svg" viewBox="0 0 460 215" role="img" aria-label="豌豆晒太阳炸开弹射"><rect width="460" height="215" fill="#fffbeb"/><circle cx="395" cy="44" r="24" fill="#f6c90e" stroke="#1d2432" stroke-width="2.4"/><rect x="0" y="178" width="460" height="37" fill="#86efac"/><path d="M85 128 Q140 ${go ? 82 : 108} 195 128" fill="none" stroke="#15803d" stroke-width="9" stroke-linecap="round"/><path d="M85 136 Q140 ${go ? 176 : 158} 195 136" fill="none" stroke="#15803d" stroke-width="9" stroke-linecap="round"/><circle cx="${go ? 275 : 120}" cy="${go ? 76 : 132}" r="10" fill="#22c55e" stroke="#1d2432" stroke-width="2"/><circle cx="${go ? 320 : 152}" cy="${go ? 124 : 132}" r="10" fill="#22c55e" stroke="#1d2432" stroke-width="2"/><text x="230" y="202" text-anchor="middle" font-size="14" font-weight="800" fill="#14552b">${go ? '💥 啪！太阳晒干豆荚炸开，豌豆弹飞出去！' : '豌豆豆荚准备好了：点下方晒太阳！'}</text></svg>`
      };
      container.innerHTML = svgMap[m];
      const bar = el('div', { class: 'step-bar' });
      [['dandelion', '🌬️ 蒲公英'], ['cocklebur', '🦔 苍耳'], ['pea', '💥 豌豆']].forEach(([k, label]) => {
        const b = el('button', { type: 'button', class: 'step-dot' }, label);
        if (k === m) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', () => { labState.plantMode = k; labState.plantLaunched = false; redraw(); });
        bar.appendChild(b);
      });
      const goBtn = el('button', { type: 'button', class: 'btn btn--sm btn--red' }, go ? '🔄 复位再来一次' : '🚀 启动发射！');
      goBtn.addEventListener('click', () => { labState.plantLaunched = !go; redraw(); });
      bar.appendChild(goBtn);
      container.appendChild(bar);
      return;
    }

    if (labId === 'seasons') {
      const list = [
        { name: '春季 · 植树发芽', bg: '#ecfdf5', tree: '#4ade80', label: '花开草长蝴蝶飞 · 杨树高/榕树壮', icon: '🌱' },
        { name: '夏季 · 采桑插秧', bg: '#eff6ff', tree: '#16a34a', label: '采桑养蚕又插秧 · 梧桐树叶像手掌', icon: '☀️' },
        { name: '秋季 · 稻谷飘香', bg: '#fffbeb', tree: '#ea580c', label: '枫树秋天叶儿红 · 银杏水杉活化石', icon: '🍁' },
        { name: '冬季 · 松柏常青', bg: '#f1f5f9', tree: '#14532d', label: '松柏四季披绿装 · 桦树耐寒守北疆', icon: '❄️' }
      ];
      const cur = list[labState.seasonIdx];
      container.innerHTML = `
        <svg class="stage-svg" viewBox="0 0 460 210" role="img" aria-label="乐高四季树木转盘：${cur.name}">
          <rect width="460" height="210" fill="${cur.bg}"/>
          <rect x="0" y="166" width="460" height="44" fill="#86efac" stroke="#14552b" stroke-width="2"/>
          <rect x="214" y="100" width="32" height="72" rx="4" fill="#92400e" stroke="#1d2432" stroke-width="2.5"/>
          <rect x="160" y="42" width="140" height="66" rx="16" fill="${cur.tree}" stroke="#1d2432" stroke-width="2.5"/>
          <rect x="180" y="34" width="24" height="10" rx="3" fill="${cur.tree}" stroke="#1d2432" stroke-width="2"/>
          <rect x="256" y="34" width="24" height="10" rx="3" fill="${cur.tree}" stroke="#1d2432" stroke-width="2"/>
          <text x="230" y="82" text-anchor="middle" font-size="24">${cur.icon}</text>
          <text x="230" y="194" text-anchor="middle" font-size="14" font-weight="800" fill="#1d2432">${cur.label}</text>
        </svg>`;
      const bar = el('div', { class: 'step-bar' });
      list.forEach((it, i) => {
        const b = el('button', { type: 'button', class: 'step-dot' }, it.name);
        if (i === labState.seasonIdx) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', () => { labState.seasonIdx = i; redraw(); });
        bar.appendChild(b);
      });
      container.appendChild(bar);
      return;
    }

    if (labId === 'caochong') {
      const targetWeight = 6; // 6 LEGO stone blocks = 1 LEGO elephant
      const isEl = labState.caochongPhase === 'elephant';
      const load = isEl ? targetWeight : labState.caochongStones;
      const sinkY = 92 + load * 6; // target waterline at load=6 => y=128
      const targetLineY = 128;
      let stonesSvg = '';
      if (!isEl) {
        for (let i = 0; i < labState.caochongStones; i++) {
          const sx = 148 + (i % 4) * 38;
          const sy = sinkY - 22 - Math.floor(i / 4) * 20;
          stonesSvg += `<rect x="${sx}" y="${sy}" width="32" height="18" rx="4" fill="#94a3b8" stroke="#1d2432" stroke-width="2"/><text x="${sx + 16}" y="${sy + 13}" text-anchor="middle" font-size="10" font-weight="800">500</text>`;
        }
      }
      const matched = !isEl && labState.caochongStones === targetWeight;
      container.innerHTML = `
        <svg class="stage-svg" viewBox="0 0 460 220" role="img" aria-label="曹冲称象乐高浮力实验">
          <rect width="460" height="220" fill="#e0f2fe"/>
          <!-- Boat -->
          <g>
            ${isEl ? `<rect x="138" y="${sinkY - 54}" width="184" height="54" rx="14" fill="#64748b" stroke="#1d2432" stroke-width="2.5"/><text x="230" y="${sinkY - 22}" text-anchor="middle" font-size="15" font-weight="800" fill="#ffffff">🐘 乐高大象 (3000斤)</text>` : stonesSvg}
            <polygon points="120,${sinkY} 340,${sinkY} 312,${sinkY + 38} 148,${sinkY + 38}" fill="#d97706" stroke="#1d2432" stroke-width="2.5"/>
            <!-- Drawn red mark on boat hull -->
            <line x1="138" y1="${sinkY + 26}" x2="322" y2="${sinkY + 26}" stroke="#d01012" stroke-width="3.5" stroke-dasharray="6 3"/>
          </g>
          <!-- Water surface fixed at y = 154 -->
          <rect x="0" y="${targetLineY + 26}" width="460" height="70" fill="#3b82f6" fill-opacity="0.72"/>
          <line x1="0" y1="${targetLineY + 26}" x2="460" y2="${targetLineY + 26}" stroke="#003e8c" stroke-width="2.5"/>
          <text x="230" y="198" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">
            ${isEl ? '步骤 1：大象上船，船身下沉，沿着水面在船舷画一条红线！' : matched ? '🎉 齐平红线！6 块石头 × 500 = 3000 斤，大象重量测出来啦！' : `步骤 2：已装 ${labState.caochongStones} 块石头（${labState.caochongStones * 500} 斤），${labState.caochongStones < targetWeight ? '红线还浮在水面上，继续加石头！' : '装太多沉过红线啦，拿掉几块！'}`}
          </text>
        </svg>`;
      const bar = el('div', { class: 'btn-group', style: 'margin-top:0.65rem;' });
      const b1 = el('button', { type: 'button', class: `btn btn--sm ${isEl ? 'btn--blue' : ''}` }, '① 赶大象上船画红线');
      b1.addEventListener('click', () => { labState.caochongPhase = 'elephant'; redraw(); });
      const b2 = el('button', { type: 'button', class: `btn btn--sm ${!isEl ? 'btn--yellow' : ''}` }, '② 赶象上岸，改搬乐高石头');
      b2.addEventListener('click', () => { labState.caochongPhase = 'stones'; redraw(); });
      bar.append(b1, b2);
      if (!isEl) {
        const addBtn = el('button', { type: 'button', class: 'btn btn--sm btn--green' }, '＋ 搬 1 块石头 (500斤)');
        addBtn.addEventListener('click', () => { labState.caochongStones = Math.min(8, labState.caochongStones + 1); redraw(); });
        const subBtn = el('button', { type: 'button', class: 'btn btn--sm' }, '－ 拿走 1 块');
        subBtn.addEventListener('click', () => { labState.caochongStones = Math.max(0, labState.caochongStones - 1); redraw(); });
        bar.append(addBtn, subBtn);
      }
      container.appendChild(bar);
      return;
    }

    if (labId === 'landscape') {
      const f = labState.towerFloor; // 1..3
      const dist = f === 1 ? '只能看见近处的树和屋顶' : f === 2 ? '看见黄河滚滚流向远方！' : '欲穷千里目，更上一层楼！白日依山尽，黄河入海流全收眼底！';
      container.innerHTML = `
        <svg class="stage-svg" viewBox="0 0 460 215" role="img" aria-label="登鹳雀楼第 ${f} 层视野演示">
          <rect width="460" height="215" fill="#fef3c7"/>
          <circle cx="385" cy="58" r="26" fill="#f97316" opacity="${f >= 2 ? 1 : 0.25}"/>
          <polygon points="280,175 350,85 430,175" fill="#78716c" opacity="${f >= 2 ? 1 : 0.3}"/>
          <path d="M185 182 Q290 155 455 182" stroke="#eab308" stroke-width="12" fill="none" opacity="${f >= 2 ? 1 : 0.2}"/>
          <!-- 3-floor LEGO Tower -->
          <rect x="46" y="140" width="76" height="44" fill="#d01012" stroke="#1d2432" stroke-width="2"/>
          <rect x="52" y="96" width="64" height="44" fill="#e06d06" stroke="#1d2432" stroke-width="2"/>
          <rect x="58" y="52" width="52" height="44" fill="#f6c90e" stroke="#1d2432" stroke-width="2"/>
          <!-- Minifig on floor f -->
          <circle cx="84" cy="${184 - f * 44 + 14}" r="10" fill="#0055bf" stroke="#fff" stroke-width="2"/>
          <!-- Vision cone -->
          <polygon points="96,${184 - f * 44 + 14} ${180 + f * 90},45 ${180 + f * 90},185" fill="#0055bf" fill-opacity="0.16"/>
          <text x="230" y="203" text-anchor="middle" font-size="13" font-weight="800" fill="#1d2432">第 ${f} 层视野：${dist}</text>
        </svg>`;
      const bar = el('div', { class: 'step-bar' });
      [1, 2, 3].forEach((lv) => {
        const b = el('button', { type: 'button', class: 'step-dot' }, `登上第 ${lv} 层楼`);
        if (lv === f) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', () => { labState.towerFloor = lv; redraw(); });
        bar.appendChild(b);
      });
      container.appendChild(bar);
      return;
    }

    if (labId === 'fable_well') {
      const top = labState.wellMode === 'top';
      container.innerHTML = `
        <svg class="stage-svg" viewBox="0 0 460 215" role="img" aria-label="坐井观天视野对比">
          <rect width="460" height="215" fill="${top ? '#bae6fd' : '#1e293b'}"/>
          ${top ? '<text x="230" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#003e8c">☁️ 跳出井口：天无边无际，大得很哪！ 🐦</text>' : '<circle cx="230" cy="48" r="36" fill="#bae6fd" stroke="#f6c90e" stroke-width="3"/><text x="230" y="53" text-anchor="middle" font-size="12" font-weight="800" fill="#003e8c">只有井口大</text>'}
          <!-- Well walls -->
          <rect x="130" y="105" width="44" height="90" fill="#94a3b8" stroke="#1d2432" stroke-width="2.5"/>
          <rect x="286" y="105" width="44" height="90" fill="#94a3b8" stroke="#1d2432" stroke-width="2.5"/>
          <!-- Frog -->
          <circle cx="${top ? 152 : 230}" cy="${top ? 88 : 168}" r="18" fill="#22c55e" stroke="#1d2432" stroke-width="2.5"/>
          <text x="${top ? 152 : 230}" y="${top ? 93 : 173}" text-anchor="middle" font-size="14">🐸</text>
          <text x="230" y="208" text-anchor="middle" font-size="13" font-weight="800" fill="${top ? '#1d2432' : '#fde047'}">${top ? '高处视角：视线不被井壁挡住，看问题更全面！' : '井底视角：两边高高的井壁挡住了青蛙的视线！'}</text>
        </svg>`;
      const bar = el('div', { class: 'btn-group', style: 'margin-top:0.65rem;' });
      const b = el('button', { type: 'button', class: 'btn btn--sm btn--green' }, top ? '回到井底看看青蛙视角' : '🐸 让青蛙跳出井口看看！');
      b.addEventListener('click', () => { labState.wellMode = top ? 'bottom' : 'top'; redraw(); });
      bar.appendChild(b);
      container.appendChild(bar);
      return;
    }

    if (labId === 'dayu') {
      const ch = labState.dayuMode === 'channel';
      container.innerHTML = `
        <svg class="stage-svg" viewBox="0 0 460 215" role="img" aria-label="大禹治水堵水与疏导对比">
          <rect width="460" height="215" fill="#ecfdf5"/>
          <rect x="360" y="0" width="100" height="215" fill="#2563eb"/>
          <text x="410" y="112" text-anchor="middle" font-size="16" font-weight="800" fill="#ffffff">大海</text>
          ${ch
            ? '<path d="M10 92 Q170 72 365 92 L365 130 Q170 112 10 130 Z" fill="#38bdf8" stroke="#0055bf" stroke-width="2.5"/><text x="180" y="116" text-anchor="middle" font-size="14" font-weight="800" fill="#003e8c">大禹挖通河道 → 洪水顺畅流进大海 ➡</text>'
            : '<rect x="10" y="55" width="195" height="115" rx="14" fill="#3b82f6" fill-opacity="0.82"/><rect x="198" y="45" width="22" height="135" fill="#b45309" stroke="#1d2432" stroke-width="2.5"/><text x="105" y="118" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">硬筑高坝堵水 → 越积越满要决堤！</text>'}
        </svg>`;
      const bar = el('div', { class: 'btn-group', style: 'margin-top:0.65rem;' });
      const b1 = el('button', { type: 'button', class: `btn btn--sm ${!ch ? 'btn--red' : ''}` }, '🧱 鲧的方法：硬筑坝堵水');
      b1.addEventListener('click', () => { labState.dayuMode = 'block'; redraw(); });
      const b2 = el('button', { type: 'button', class: `btn btn--sm ${ch ? 'btn--blue' : ''}` }, '🌊 大禹方法：疏通河道入海');
      b2.addEventListener('click', () => { labState.dayuMode = 'channel'; redraw(); });
      bar.append(b1, b2);
      container.appendChild(bar);
      return;
    }

    if (labId === 'fog') {
      const view = el('div');
      const row = el('div', { class: 'control-row' });
      const lbl = el('label', { for: 'lab-fog-sl' }, `太阳光照强度：${labState.fogSun}%`);
      const sl = el('input', { id: 'lab-fog-sl', type: 'range', min: '0', max: '100', value: String(labState.fogSun) });
      row.append(lbl, sl);
      const updateFog = () => {
        const sun = labState.fogSun;
        lbl.textContent = `太阳光照强度：${sun}%`;
        const fogOpacity = ((100 - sun) / 100 * 0.88).toFixed(2);
        view.innerHTML = `
          <svg class="stage-svg" viewBox="0 0 460 210" role="img" aria-label="大雾消散与太阳照射实验">
            <rect width="460" height="210" fill="#bae6fd"/>
            <circle cx="390" cy="48" r="${16 + sun * 0.14}" fill="#f6c90e" stroke="#1d2432" stroke-width="2"/>
            <rect x="40" y="96" width="54" height="74" fill="#d01012" stroke="#1d2432" stroke-width="2"/>
            <rect x="106" y="76" width="54" height="94" fill="#0055bf" stroke="#1d2432" stroke-width="2"/>
            <rect x="172" y="110" width="50" height="60" fill="#f6c90e" stroke="#1d2432" stroke-width="2"/>
            <rect x="0" y="170" width="460" height="40" fill="#2563eb"/>
            <polygon points="275,168 375,168 358,188 292,188" fill="#ffffff" stroke="#1d2432" stroke-width="2"/>
            <rect width="460" height="210" fill="#e2e8f0" fill-opacity="${fogOpacity}"/>
            <rect x="92" y="16" width="276" height="30" rx="14" fill="#ffffff" stroke="#1d2432" stroke-width="2"/>
            <text x="230" y="36" text-anchor="middle" font-size="13" font-weight="800" fill="#1d2432">
              ${sun < 35 ? '🌫️ 淘气的雾把城市和大海全藏起来啦！' : sun < 80 ? '🌤️ 太阳升温，小水滴蒸发，房子慢慢露出来！' : '☀️ 雾全散了！雪孩子变成水汽也升空化作白云！'}
            </text>
          </svg>`;
      };
      updateFog();
      sl.addEventListener('input', () => { labState.fogSun = Number(sl.value); updateFog(); });
      container.append(view, row);
      return;
    }

    if (labId === 'wind') {
      const lv = labState.windLevel;
      const titles = ['无风：风车停着，帆船不动', '温和好风：风车抽水浇田 + 帆船快跑！', '狂风乱吹：吹跑风筝、吹断新栽小树！'];
      container.innerHTML = `
        <svg class="stage-svg" viewBox="0 0 460 210" role="img" aria-label="乐高风娃娃实验：${titles[lv]}">
          <rect width="460" height="210" fill="${lv === 2 ? '#e2e8f0' : '#e0f2fe'}"/>
          <rect x="0" y="168" width="460" height="42" fill="#86efac"/>
          <rect x="122" y="96" width="16" height="74" fill="#d01012" stroke="#1d2432" stroke-width="2"/>
          <g transform="translate(130,96) rotate(${lv * 35})">
            <rect x="-46" y="-7" width="92" height="14" rx="5" fill="#f6c90e" stroke="#1d2432" stroke-width="2"/>
            <rect x="-7" y="-46" width="14" height="92" rx="5" fill="#0055bf" stroke="#1d2432" stroke-width="2"/>
          </g>
          ${lv === 2 ? '<line x1="300" y1="168" x2="352" y2="122" stroke="#92400e" stroke-width="9" stroke-linecap="round"/><text x="350" y="75" font-size="16" font-weight="800" fill="#d01012">🪁 风筝吹跑啦！</text>' : '<line x1="320" y1="168" x2="320" y2="112" stroke="#92400e" stroke-width="9"/><circle cx="320" cy="96" r="24" fill="#22c55e" stroke="#1d2432" stroke-width="2"/>'}
          <text x="230" y="195" text-anchor="middle" font-size="13" font-weight="800" fill="#1d2432">${titles[lv]}</text>
        </svg>`;
      const bar = el('div', { class: 'step-bar' });
      ['0 级无风', '✅ 适中好风', '⚠️ 猛烈狂风'].forEach((t, i) => {
        const b = el('button', { type: 'button', class: 'step-dot' }, t);
        if (i === lv) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', () => { labState.windLevel = i; redraw(); });
        bar.appendChild(b);
      });
      container.appendChild(bar);
      return;
    }

    if (labId === 'spring') {
      const d = labState.springDay;
      const steps = ['1. 挖坑栽树苗', '2. 浇水照阳光', '3. 吐出绿嫩芽', '4. 万条垂下绿丝绦！'];
      container.innerHTML = `
        <svg class="stage-svg" viewBox="0 0 460 210" role="img" aria-label="乐高春日植树发芽：${steps[d - 1]}">
          <rect width="460" height="210" fill="#ecfdf5"/>
          <circle cx="395" cy="44" r="24" fill="#f6c90e" stroke="#1d2432" stroke-width="2"/>
          <rect x="0" y="168" width="460" height="42" fill="#a16207"/>
          <rect x="222" y="${170 - d * 24}" width="16" height="${d * 24}" fill="#78350f" stroke="#1d2432" stroke-width="2"/>
          ${d >= 3 ? `<circle cx="230" cy="${165 - d * 24}" r="${d * 11}" fill="#4ade80" stroke="#14552b" stroke-width="2.5"/>` : ''}
          ${d === 4 ? '<path d="M195 95 Q190 135 198 158 M265 95 Q270 135 262 158" stroke="#16a34a" stroke-width="4" fill="none"/>' : ''}
          <text x="230" y="195" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">${steps[d - 1]}</text>
        </svg>`;
      const bar = el('div', { class: 'step-bar' });
      steps.forEach((t, i) => {
        const b = el('button', { type: 'button', class: 'step-dot' }, t);
        if (i + 1 === d) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', () => { labState.springDay = i + 1; redraw(); });
        bar.appendChild(b);
      });
      container.appendChild(bar);
      return;
    }

    if (labId === 'cake') {
      const stages = [
        { t: '1. 农民种稻子', d: '需要种子、农具、肥料、水和农民伯伯的辛勤耕作！', e: '🌾' },
        { t: '2. 磨成大米粉', d: '工厂工人用机器把稻谷去壳磨成细细的白米粉。', e: '🏭' },
        { t: '3. 甘蔗/甜菜熬糖', d: '另一批农民种甘蔗或甜菜，糖厂工人榨汁熬出白糖。', e: '🍬' },
        { t: '4. 蒸糕包装运输', d: '糕点师蒸熟，包装工装盒，货车司机运到超市。', e: '🚚' },
        { t: '5. 摆上餐桌的千人糕', d: '看似普通的米糕，凝结了成百上千人的劳动协作！', e: '🍰' }
      ];
      const cur = stages[labState.cakeStep];
      container.innerHTML = `
        <svg class="stage-svg" viewBox="0 0 460 185" role="img" aria-label="千人糕产业链：${cur.t}">
          <rect width="460" height="185" fill="#fffbeb"/>
          ${stages.map((s, idx) => `<rect x="${20 + idx * 86}" y="52" width="76" height="68" rx="12" fill="${idx <= labState.cakeStep ? '#f6c90e' : '#e2e8f0'}" stroke="#1d2432" stroke-width="2.2"/><text x="${58 + idx * 86}" y="94" text-anchor="middle" font-size="28">${s.e}</text>`).join('')}
          <text x="230" y="156" text-anchor="middle" font-size="14" font-weight="800" fill="#1d2432">${cur.t}：${cur.d}</text>
        </svg>`;
      const bar = el('div', { class: 'step-bar' });
      stages.forEach((s, idx) => {
        const b = el('button', { type: 'button', class: 'step-dot' }, s.t);
        if (idx === labState.cakeStep) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', () => { labState.cakeStep = idx; redraw(); });
        bar.appendChild(b);
      });
      container.appendChild(bar);
      return;
    }

    if (labId === 'festivals') {
      const fests = [
        { n: '1. 春节 (正月初一)', c: '贴窗花、放鞭炮、吃年夜饭', e: '🧧' },
        { n: '2. 元宵节 (正月十五)', c: '看花灯、猜灯谜、吃汤圆', e: '🏮' },
        { n: '3. 清明节 (公历4月)', c: '雨纷纷、踏青、先人墓前祭扫', e: '🌿' },
        { n: '4. 端午节 (五月初五)', c: '赛龙舟、吃粽子、插艾草', e: '🚣' },
        { n: '5. 乞巧节 (七月初七)', c: '牛郎织女会鹊桥、乞巧', e: '🌌' },
        { n: '6. 中秋节 (八月十五)', c: '全家团圆、赏明月、吃月饼', e: '🥮' },
        { n: '7. 重阳节 (九月初九)', c: '敬老爱老、踏秋赏菊去登高', e: '🌼' }
      ];
      const cur = fests[labState.festIdx];
      container.innerHTML = `
        <div class="formula-banner" style="font-size:1.25rem; margin-top:0;">
          <div style="font-size:2.6rem;" aria-hidden="true">${cur.e}</div>
          <div>${cur.n}</div>
          <div style="font-size:0.96rem; color:#4b5565; margin-top:0.35rem;">传统习俗：${cur.c}</div>
        </div>`;
      const bar = el('div', { class: 'step-bar' });
      fests.forEach((f, idx) => {
        const b = el('button', { type: 'button', class: 'step-dot' }, `${f.e} ${f.n.split(' ')[1]}`);
        if (idx === labState.festIdx) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', () => { labState.festIdx = idx; redraw(); });
        bar.appendChild(b);
      });
      container.appendChild(bar);
      return;
    }

    if (labId === 'insect') {
      const items = {
        dew: { t: '💧 草叶露珠洗脸池', d: '在人类眼里只是一滴小水珠，对小虫子来说就是圆滚滚的超大洗脸盆！' },
        dog: { t: '🐕 免费特快列车', d: '跳到奔跑的小狗背上，一分钟就能去往平时要爬一整天的远方！' },
        mantis: { t: '🦗 螳螂与天牛邻居', d: '螳螂挥舞着大镰刀前足爱吃小虫，屎壳郎推粪球从不看路，大自然真奇妙！' }
      };
      const cur = items[labState.insectItem];
      container.innerHTML = `<div class="formula-banner" style="margin-top:0;">🔍 昆虫放大镜：${cur.t}<div style="font-size:0.95rem; font-weight:600; margin-top:0.45rem;">${cur.d}</div></div>`;
      const bar = el('div', { class: 'step-bar' });
      Object.entries(items).forEach(([k, v]) => {
        const b = el('button', { type: 'button', class: 'step-dot' }, v.t);
        if (k === labState.insectItem) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', () => { labState.insectItem = k; redraw(); });
        bar.appendChild(b);
      });
      container.appendChild(bar);
      return;
    }

    if (labId === 'horse') {
      const view = el('div');
      const row = el('div', { class: 'control-row' });
      const lbl = el('label', { for: 'lab-horse-sl' }, `调节河水深度：${labState.horseWater} 厘米`);
      const sl = el('input', { id: 'lab-horse-sl', type: 'range', min: '20', max: '110', value: String(labState.horseWater) });
      row.append(lbl, sl);
      const updateHorse = () => {
        const w = labState.horseWater;
        lbl.textContent = `调节河水深度：${w} 厘米`;
        const waterTop = 190 - w;
        view.innerHTML = `
          <svg class="stage-svg" viewBox="0 0 460 220" role="img" aria-label="老牛小马松鼠身高与水深对比">
            <rect width="460" height="220" fill="#f0f9ff"/>
            <rect x="64" y="50" width="76" height="140" rx="10" fill="#78350f" stroke="#1d2432" stroke-width="2.5"/>
            <text x="102" y="80" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">🐂 老牛</text>
            <text x="102" y="100" text-anchor="middle" font-size="12" fill="#fde047">身高 140cm</text>
            <rect x="192" y="95" width="76" height="95" rx="10" fill="#e06d06" stroke="#1d2432" stroke-width="2.5"/>
            <text x="230" y="122" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">🐴 小马</text>
            <text x="230" y="140" text-anchor="middle" font-size="12" fill="#fff">身高 95cm</text>
            <rect x="320" y="155" width="76" height="35" rx="8" fill="#d97706" stroke="#1d2432" stroke-width="2.5"/>
            <text x="358" y="177" text-anchor="middle" font-size="12" font-weight="800" fill="#ffffff">🐿️ 松鼠35cm</text>
            <rect x="0" y="${waterTop}" width="460" height="${w + 30}" fill="#38bdf8" fill-opacity="0.58"/>
            <line x1="0" y1="${waterTop}" x2="460" y2="${waterTop}" stroke="#0055bf" stroke-width="3"/>
            <text x="230" y="212" text-anchor="middle" font-size="13" font-weight="800" fill="#003e8c">当前河水深 ${w}cm：对老牛${w < 55 ? '很浅' : '齐肚'}｜对小马${w < 75 ? '刚刚好能蹚过' : '偏深'}｜对松鼠${w >= 35 ? '已经淹过头顶！' : '刚好到脚'}</text>
          </svg>`;
      };
      updateHorse();
      sl.addEventListener('input', () => { labState.horseWater = Number(sl.value); updateHorse(); });
      container.append(view, row);
      return;
    }

    if (labId === 'space') {
      const zeroG = labState.spaceZeroG;
      const sc = labState.spaceScene;
      const bg = zeroG ? '#0f172a' : '#e0f2fe';
      const label = zeroG ? '🚀 太空失重 (0G)' : '🌍 地球重力 (1G)';
      const descMap = {
        sleep: zeroG ? '站着睡在固定睡袋里，系好带子才不会翻身飘走！' : '地球上稳稳躺在床上睡觉。',
        drink: zeroG ? '水失重会飘成圆水球，必须用带吸管的饮水袋！' : '地球上水受重力影响留在杯底。',
        walk: zeroG ? '一用力就会飘到半空，要穿鞋底带钩的鞋钩住网格地板！' : '地球上脚踏实地平稳行走。'
      };
      container.innerHTML = `
        <svg class="stage-svg" viewBox="0 0 460 205" role="img" aria-label="太空生活对比：${label}">
          <rect width="460" height="205" fill="${bg}"/>
          <rect x="14" y="14" width="166" height="30" rx="10" fill="${zeroG ? '#f6c90e' : '#0055bf'}"/>
          <text x="97" y="34" text-anchor="middle" font-size="13" font-weight="800" fill="${zeroG ? '#1d2432' : '#ffffff'}">${label}</text>
          <text x="230" y="114" text-anchor="middle" font-size="40">${sc === 'sleep' ? '🛌' : sc === 'drink' ? '🥤' : '🥾'}</text>
          <text x="230" y="168" text-anchor="middle" font-size="14" font-weight="800" fill="${zeroG ? '#fde047' : '#1d2432'}">${descMap[sc]}</text>
        </svg>`;
      const bar = el('div', { class: 'step-bar' });
      [['sleep', '睡觉'], ['drink', '喝水'], ['walk', '走路']].forEach(([k, t]) => {
        const b = el('button', { type: 'button', class: 'step-dot' }, t);
        if (k === sc) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', () => { labState.spaceScene = k; redraw(); });
        bar.appendChild(b);
      });
      const tg = el('button', { type: 'button', class: 'btn btn--sm btn--blue' }, zeroG ? '切到 🌍 地球对比' : '切到 🚀 太空失重');
      tg.addEventListener('click', () => { labState.spaceZeroG = !zeroG; redraw(); });
      bar.appendChild(tg);
      container.appendChild(bar);
      return;
    }

    if (labId === 'compass') {
      const modes = {
        sun: { t: '☀️ 晴天看太阳', d: '北半球中午时，太阳在正南边，地上的树影正好指着北方！', art: '☀️ (南) ──▶ 🌳 ──▶ 影子指向【北方】' },
        polaris: { t: '⭐ 黑夜看北极星', d: '北极星永远高挂在北方夜空，找到它就认准了北方！', art: '⭐ 北极星 永远指向【北方】' },
        tree: { t: '🌳 阴雨天看大树', d: '南面晒太阳多→枝叶稠密；北面晒太阳少→枝叶稀疏！', art: '枝叶稠密 =【南方】 ｜ 枝叶稀疏 =【北方】' },
        snow: { t: '❄️ 雪后看沟渠积雪（头号易错！）', d: '凹下去的沟渠，北面斜坡朝南晒太阳多→雪化得快（北方）；南面背阴→化得慢（南方）！', art: '沟渠积雪：化得快 =【北方】 ｜ 化得慢 =【南方】' }
      };
      const cur = modes[labState.compassMode];
      container.innerHTML = `
        <div class="formula-banner" style="margin-top:0;">
          <div>${cur.t}</div>
          <div style="margin:0.5rem 0; color:#0055bf; font-size:1.1rem;">${cur.art}</div>
          <div style="font-size:0.92rem; font-weight:600; color:#1d2432;">${cur.d}</div>
        </div>`;
      const bar = el('div', { class: 'step-bar' });
      Object.entries(modes).forEach(([k, v]) => {
        const b = el('button', { type: 'button', class: 'step-dot' }, v.t.split('（')[0]);
        if (k === labState.compassMode) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', () => { labState.compassMode = k; redraw(); });
        bar.appendChild(b);
      });
      container.appendChild(bar);
      return;
    }

    if (labId === 'thunder') {
      const list = [
        { t: '1. 雷雨前', bg: '#64748b', fg: '#ffffff', d: '满天乌云黑沉沉压下来，树叶一动不动，蝉一声不叫，蜘蛛从网上“垂”下来逃走，闪电亮雷声响！', e: '⛈️' },
        { t: '2. 雷雨中', bg: '#475569', fg: '#fde047', d: '哗，哗，哗，雨越下越大！往窗外望去，树啊，房子啊，都看不清了。', e: '🌧️' },
        { t: '3. 雷雨后', bg: '#bae6fd', fg: '#1d2432', d: '太阳出来了，一条彩虹“挂”在天空，空气清新，蝉叫了，蜘蛛又坐在网上，池塘水满青蛙叫起来！', e: '🌈' }
      ];
      const cur = list[labState.thunderStage];
      container.innerHTML = `
        <svg class="stage-svg" viewBox="0 0 460 190" role="img" aria-label="雷雨演变：${cur.t}">
          <rect width="460" height="190" fill="${cur.bg}"/>
          <text x="230" y="88" text-anchor="middle" font-size="52">${cur.e}</text>
          <text x="230" y="148" text-anchor="middle" font-size="14" font-weight="800" fill="${cur.fg}">${cur.t}</text>
        </svg>`;
      const bar = el('div', { class: 'step-bar' });
      list.forEach((it, idx) => {
        const b = el('button', { type: 'button', class: 'step-dot' }, it.t);
        if (idx === labState.thunderStage) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', () => { labState.thunderStage = idx; redraw(); });
        bar.appendChild(b);
      });
      container.append(bar, el('div', { class: 'stage-caption', html: `<strong>${cur.t}：</strong>${cur.d}` }));
      return;
    }

    if (labId === 'mudpond') {
      const steps = [
        { t: '0. 烂泥塘', d: '原本光秃秃又缺水，没人愿意买。', icons: '🟤 🐸' },
        { t: '1. 种草引水', d: '采集草籽撒满池塘边，砍竹子把泉水引过来！', icons: '🌱 💧 🐸' },
        { t: '2. 栽树种花修路', d: '栽上绿树、种满鲜花、修好通往城里的小路并盖好房子！', icons: '🌳 🌸 🏠 🐸' },
        { t: '3. 蝴蝶破茧蜕变', d: '小毛虫吐丝结茧耐心成长，也变成彩色蝴蝶飞来泥塘做客啦！', icons: '🐛 ➡ 🥚 ➡ 🦋 🌈' }
      ];
      const cur = steps[labState.mudStep];
      container.innerHTML = `<div class="formula-banner" style="margin-top:0;"><div style="font-size:2rem;">${cur.icons}</div><div>${cur.t}</div><div style="font-size:0.93rem; font-weight:600; margin-top:0.35rem;">${cur.d}</div></div>`;
      const bar = el('div', { class: 'step-bar' });
      steps.forEach((s, idx) => {
        const b = el('button', { type: 'button', class: 'step-dot' }, s.t);
        if (idx === labState.mudStep) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', () => { labState.mudStep = idx; redraw(); });
        bar.appendChild(b);
      });
      container.appendChild(bar);
      return;
    }

    if (labId === 'archery') {
      const cnt = labState.sunCount;
      const bg = cnt === 10 ? '#fed7aa' : cnt === 1 ? '#dcfce7' : '#cbd5e1';
      const msg = cnt === 10
        ? '🔥 10 个太阳同时炙烤：禾苗晒枯、土地烤焦、江河蒸干！'
        : cnt === 1
          ? '🌿 留下 1 个太阳：温度刚刚好，江河奔流、草木茂盛、生机勃勃！'
          : '🧊 0 个太阳：地球一片漆黑冰冻，万物无法生长！';
      container.innerHTML = `
        <svg class="stage-svg" viewBox="0 0 460 190" role="img" aria-label="羿射九日太阳数量温度实验：${cnt} 个太阳">
          <rect width="460" height="190" fill="${bg}"/>
          ${Array.from({ length: cnt }, (_, i) => `<circle cx="${cnt === 1 ? 230 : 38 + i * 42}" cy="56" r="${cnt === 1 ? 26 : 15}" fill="#f97316" stroke="#9e0b0d" stroke-width="2"/>`).join('')}
          ${cnt === 0 ? '<text x="230" y="72" text-anchor="middle" font-size="36">🌑 ❄️ 🧊</text>' : ''}
          <text x="230" y="148" text-anchor="middle" font-size="14" font-weight="800" fill="#1d2432">${msg}</text>
        </svg>`;
      const bar = el('div', { class: 'step-bar' });
      [[10, '🔥 10个太阳'], [1, '🏹 射下9个留1个'], [0, '❄️ 如果0个太阳']].forEach(([v, t]) => {
        const b = el('button', { type: 'button', class: 'step-dot' }, t);
        if (v === cnt) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', () => { labState.sunCount = v; redraw(); });
        bar.appendChild(b);
      });
      container.appendChild(bar);
      return;
    }

    // Custom user lesson fallback visual
    container.innerHTML = `<div class="formula-banner" style="margin-top:0;">🧱 这是家长/孩子自己添加的专属读物！<div style="font-size:0.92rem; font-weight:600; margin-top:0.35rem;">可以点左侧「朗读精读段」跟读，也可以在下方做题或把生词/错题收到错题修理厂。</div></div>`;
  }

  return { render };
})();
