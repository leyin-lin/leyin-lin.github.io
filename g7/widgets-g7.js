/* ============================================================================
 * 初一生地史 v6.0 · 28 套专属可视化互动教具
 * （含 6 大高频压轴课升级动态交互式 SVG 图谱：b2 显微镜&变形虫、b4 导管&筛管、
 *   b7 心脏四腔红蓝双循环、g1 20°W/160°E东西半球经纬网、g3 山地等高线、g4 海底地形剖面）
 * ============================================================================ */

window.NP_G7_WIDGETS = (function () {
  function mkBtn(text, cls, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `btn btn--sm ${cls || ''}`.trim();
    b.textContent = text;
    b.addEventListener('click', onClick);
    return b;
  }

  function makeToggleWidget(host, items, renderer) {
    let idx = 0;
    const draw = () => {
      host.innerHTML = '';
      const ctrls = document.createElement('div');
      ctrls.className = 'manip-controls';
      items.forEach((it, i) => {
        ctrls.appendChild(mkBtn(it.btn, i === idx ? 'btn--blue' : '', () => { idx = i; draw(); }));
      });
      const box = document.createElement('div');
      box.className = 'manip-box';
      box.innerHTML = renderer(items[idx]);
      host.append(ctrls, box);
    };
    draw();
  }

  const map = {
    /* ---- 北师大版生物学 10 套 ---- */
    b1: (host) => makeToggleWidget(host, [
      { btn: '🐍 实验组：毒液咬过的死鼠', title: '实验现象：响尾蛇沿着死鼠气味一路精准追踪过去！', body: '《实验报告册》核心：实验组含有【响尾蛇自身毒液气味】，其他条件（死鼠大小、环境温度、路线长度）完全一致！' },
      { btn: '🐭 对照组：未被咬过的死鼠', title: '对照现象：响尾蛇毫无兴趣，没有去追踪！', body: '唯一变量 = 是否含毒液气味！遵循【对照实验 + 单一变量】原则，得出结论：响尾蛇靠自己毒液气味追踪猎物！' },
      { btn: '🌿 生物多样性三层次', title: '物种多样性 + 遗传(基因)多样性 + 生态系统多样性', body: '高危辨析：同种生物不同品种（如各种杂交水稻、不同品种宠物狗）体现的是【遗传多样性】！生物圈是最大生态系统！' }
    ], (it) => `<strong style="color:#15803d; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    /* v4.0 动态 SVG 升级：显微镜倒像 & 北师大变形虫切割实验 */
    b2: (host) => makeToggleWidget(host, [
      {
        btn: '🔬 动态图：字母 b 倒像移片',
        title: '载玻片“b” → 旋转180° → 视野看见“q”（偏哪往哪移！）',
        body: '放大倍数=目镜×物镜；低倍换高倍“大、少、暗”→换【大光圈+凹面镜】，微调细准焦螺旋！',
        svg: `<svg class="edu-svg" viewBox="0 0 420 120" role="img" aria-label="显微镜倒像原理图：载玻片字母b旋转180度在视野中变为q">
          <rect x="8" y="14" width="145" height="92" rx="12" fill="#eff6ff" stroke="#38bdf8" stroke-width="2"/>
          <text x="80" y="34" text-anchor="middle" font-size="12" font-weight="700" fill="#0369a1">载玻片真实写法</text>
          <text x="80" y="84" text-anchor="middle" font-size="44" font-weight="900" fill="#0f172a">b</text>
          <path d="M164 60 L246 60" stroke="#ea580c" stroke-width="3" stroke-dasharray="5 3"/>
          <polygon points="246,54 258,60 246,66" fill="#ea580c"/>
          <text x="208" y="50" text-anchor="middle" font-size="11" font-weight="800" fill="#c2410c">旋转 180° 倒像</text>
          <circle cx="335" cy="60" r="46" fill="#f0fdf4" stroke="#16a34a" stroke-width="3"/>
          <text x="335" y="30" text-anchor="middle" font-size="11" font-weight="700" fill="#15803d">目镜视野</text>
          <text x="335" y="78" text-anchor="middle" font-size="44" font-weight="900" fill="#15803d">q</text>
        </svg>`
      },
      {
        btn: '🧫 动态图：北师大变形虫切割实验',
        title: '无核部分很快死亡 ｜ 有核部分正常存活繁殖！',
        body: '北师大版必考结论：直接证明【细胞核】是细胞生命活动的控制中心与遗传信息库！',
        svg: `<svg class="edu-svg" viewBox="0 0 420 120" role="img" aria-label="北师大变形虫切割实验示意图：无核死亡、有核存活">
          <ellipse cx="72" cy="60" rx="48" ry="32" fill="#dbeafe" stroke="#0284c7" stroke-width="2.5"/>
          <circle cx="58" cy="60" r="11" fill="#7c3aed"/>
          <line x1="82" y1="22" x2="82" y2="98" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="4 3"/>
          <text x="72" y="109" text-anchor="middle" font-size="11" font-weight="800" fill="#0369a1">切一刀分两半</text>
          <rect x="148" y="16" width="120" height="88" rx="12" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>
          <circle cx="208" cy="54" r="10" fill="#7c3aed"/>
          <text x="208" y="84" text-anchor="middle" font-size="12" font-weight="800" fill="#15803d">有核：正常存活✅</text>
          <rect x="286" y="16" width="124" height="88" rx="12" fill="#fef2f2" stroke="#f87171" stroke-width="2"/>
          <text x="348" y="56" text-anchor="middle" font-size="13" font-weight="800" fill="#b91c1c">无核部分</text>
          <text x="348" y="82" text-anchor="middle" font-size="12" font-weight="800" fill="#b91c1c">很快死亡❌</text>
        </svg>`
      },
      {
        btn: '🧱 植物独有 & 结构层次陷阱',
        title: '植物独有：细胞壁、液泡、绿色部位叶绿体（洋葱内表皮无！）',
        body: '高危坑：人体有【系统】，绿色开花植物（如茶树）没有【系统】！分裂增数目，分化成组织！',
        svg: ''
      }
    ], (it) => `${it.svg || ''}<strong style="color:#0369a1; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    b3: (host) => {
      let mode = '12';
      const draw = () => {
        host.innerHTML = '';
        const ctrls = document.createElement('div'); ctrls.className = 'manip-controls';
        [
          { k: '2', lbl: '🌙 凌晨2点（纯呼吸）' },
          { k: '6', lbl: '🌅 清晨6点（最低点）' },
          { k: '12', lbl: '☀️ 正午12点（强光合）' },
          { k: '18', lbl: '🌇 傍晚18点（最高峰）' },
          { k: 'exp', lbl: '🧪 种子呼吸三实验' }
        ].forEach((x) => ctrls.appendChild(mkBtn(x.lbl, mode === x.k ? 'btn--green' : '', () => { mode = x.k; draw(); })));
        const box = document.createElement('div'); box.className = 'manip-box';
        const info = {
          '2': '🌙 黑夜只有【呼吸作用】消耗有机物、释放 CO₂；大棚夜间降温抑呼吸，瓜果更甜！',
          '6': '🌅 光合刚开始 = 呼吸，消耗一整夜，此时大棚内有机物含量处于全天【最低点】！',
          '12': '☀️ 光合 >> 呼吸，狂造淀粉、放 O₂（木条复燃）！NaOH 溶液吸收 CO₂ 可证光合需 CO₂！',
          '18': '🌇 积累一整天，傍晚光合即将结束时，密闭大棚内有机物积累达到全天【最高峰】！',
          'exp': '🧪 萌发种子 vs 煮熟种子：①保温瓶温度上升（放热）；②燃木条熄灭（耗 O₂）；③澄清石灰水变浑浊（产 CO₂）！'
        }[mode];
        box.innerHTML = `<strong style="color:#b45309; font-size:1.05rem;">☀️ 北师大《实验报告册》光合 & 呼吸压轴台</strong><p style="margin:0.35rem 0 0; font-weight:700;">${info}</p>`;
        host.append(ctrls, box);
      };
      draw();
    },

    /* v4.0 动态 SVG 升级：红墨水导管向上 & 树皮环割筛管向下长瘤 */
    b4: (host) => makeToggleWidget(host, [
      {
        btn: '🔴 动态图：导管向上 vs 筛管向下',
        title: '木质部【导管】向上运水(红墨水) ｜ 树皮韧皮部【筛管】向下运有机物(环割上方长瘤)',
        body: '必考口诀“导水向上，筛有机向下”！环割一圈树皮阻断向下运输，营养堆积在切口【上方】长出肥大节瘤！',
        svg: `<svg class="edu-svg" viewBox="0 0 420 125" role="img" aria-label="导管向上运水与树皮环割筛管向下运有机物长瘤示意图">
          <rect x="24" y="14" width="165" height="98" rx="12" fill="#fff1f2" stroke="#fb7185" stroke-width="2"/>
          <rect x="86" y="26" width="40" height="74" rx="6" fill="#fecdd3" stroke="#e11d48" stroke-width="2"/>
          <path d="M106 90 L106 38" stroke="#e11d48" stroke-width="4"/>
          <polygon points="99,42 106,29 113,42" fill="#e11d48"/>
          <text x="106" y="108" text-anchor="middle" font-size="11" font-weight="800" fill="#9f1239">导管(木质部)：水↑向上</text>
          <rect x="218" y="14" width="182" height="98" rx="12" fill="#f0fdf4" stroke="#4ade80" stroke-width="2"/>
          <rect x="288" y="24" width="42" height="76" rx="6" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>
          <ellipse cx="309" cy="54" rx="28" ry="11" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
          <rect x="286" y="64" width="46" height="8" fill="#ffffff" stroke="#b45309" stroke-width="1.5"/>
          <path d="M309 28 L309 47" stroke="#15803d" stroke-width="3.5"/>
          <text x="309" y="58" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">上方长节瘤</text>
          <text x="309" y="108" text-anchor="middle" font-size="11" font-weight="800" fill="#166534">筛管(树皮)：有机物↓向下</text>
        </svg>`
      },
      {
        btn: '🥕 萝卜条浸清水 vs 浓盐水',
        title: '水往浓度高处流：清水硬挺（吸水）｜ 浓盐水软缩（失水）',
        body: '施肥过多“烧苗”、糖拌番茄出水：都是外界溶液浓度 > 细胞液浓度 → 细胞失水！根尖吸水主要靠【成熟区】！',
        svg: ''
      },
      {
        btn: '🍃 气孔与蒸腾作用',
        title: '移栽剪去部分枝叶 + 遮阴 + 傍晚移栽 → 降低蒸腾作用！',
        body: '气孔由一对半月形保卫细胞围成，是水分散失的门户，也是光合/呼吸气体交换的窗口！',
        svg: ''
      }
    ], (it) => `${it.svg || ''}<strong style="color:#0369a1; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    b5: (host) => makeToggleWidget(host, [
      { btn: '🫘 大豆 vs 🌽 玉米种子', title: '大豆(双子叶)：2片子叶贮营养 ｜ 玉米(单子叶)：胚乳贮淀粉！', body: '剖开玉米滴碘液，变蓝面积最大的是【胚乳】！萌发三外界条件=适温+水分+充足空气，【胚根】最先突破种皮！' },
      { btn: '🌱 根尖与叶芽发育', title: '根长长=分生区(分裂) + 伸长区(伸长) ｜ 幼叶→叶、芽轴→茎', body: '根冠保护、分生区增加细胞数目、伸长区增大体积、成熟区长根毛吸收水无机盐！' },
      { btn: '🌸 桃花变果实配对表', title: '雄蕊+雌蕊(最重要) ｜ 子房→果实 ｜ 子房壁→果皮 ｜ 胚珠→种子', body: '受精卵 → 胚（新植物幼体）！桃子吃的甜果肉是子房壁发育的果皮，核里的仁是胚珠发育的种子！' }
    ], (it) => `<strong style="color:#15803d; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    b6: (host) => makeToggleWidget(host, [
      { btn: '🍚 淀粉消化曲线', title: '起点：口腔（变麦芽糖） → 终点：小肠（彻底变为葡萄糖）', body: '细嚼馒头或米饭变甜，就是口腔里的唾液淀粉酶在把淀粉初步分解成麦芽糖！' },
      { btn: '🥩 蛋白质消化曲线', title: '起点：胃 → 终点：小肠（最终变为氨基酸）', body: '口腔不消化蛋白质！胃液胃蛋白酶初步消化，小肠内彻底变为氨基酸被吸收！' },
      { btn: '🧈 脂肪 & 胆汁无酶坑', title: '起点：小肠 → 终点：小肠（甘油 + 脂肪酸）', body: '高危必考：肝脏分泌的【胆汁】不含消化酶，仅乳化油脂！缺铁贫血、缺维C牙龈出血坏血病、缺维A夜盲！' }
    ], (it) => `<strong style="color:#c2410c; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    /* v4.0 动态 SVG 升级：心脏四腔红蓝双循环与静脉注射追踪图 */
    b7: (host) => makeToggleWidget(host, [
      {
        btn: '❤️ 动态图：心脏四腔与红蓝双循环',
        title: '口诀“上房下室，左动右静” ｜ 打针最先到【右心房】，壁最厚是【左心室】！',
        body: '注意左右镜像：看心脏图时，纸面左边是右心(蓝色静脉血)，纸面右边是左心(红色动脉血)！肺动脉流静脉血！',
        svg: `<svg class="edu-svg" viewBox="0 0 420 132" role="img" aria-label="心脏四腔红蓝双循环与静脉打针路径图">
          <rect x="92" y="14" width="112" height="48" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/>
          <text x="148" y="36" text-anchor="middle" font-size="13" font-weight="900" fill="#1d4ed8">右心房(静脉血)</text>
          <text x="148" y="53" text-anchor="middle" font-size="10" font-weight="700" fill="#1e40af">💉打针最先到达!</text>
          <rect x="92" y="68" width="112" height="50" rx="10" fill="#bfdbfe" stroke="#2563eb" stroke-width="2.5"/>
          <text x="148" y="92" text-anchor="middle" font-size="13" font-weight="900" fill="#1e3a8a">右心室</text>
          <text x="148" y="109" text-anchor="middle" font-size="10" font-weight="700" fill="#1e40af">→肺动脉(静脉血!)</text>
          <rect x="216" y="14" width="112" height="48" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/>
          <text x="272" y="36" text-anchor="middle" font-size="13" font-weight="900" fill="#b91c1c">左心房(动脉血)</text>
          <text x="272" y="53" text-anchor="middle" font-size="10" font-weight="700" fill="#991b1b">←肺静脉(动脉血!)</text>
          <rect x="216" y="68" width="112" height="50" rx="10" fill="#fecaca" stroke="#dc2626" stroke-width="4.5"/>
          <text x="272" y="92" text-anchor="middle" font-size="13" font-weight="900" fill="#991b1b">左心室(壁最厚!)</text>
          <text x="272" y="109" text-anchor="middle" font-size="10" font-weight="700" fill="#991b1b">→主动脉送全身</text>
          <text x="44" y="42" text-anchor="middle" font-size="11" font-weight="800" fill="#1d4ed8">上腔静脉→</text>
          <text x="374" y="96" text-anchor="middle" font-size="11" font-weight="800" fill="#b91c1c">→体循环</text>
        </svg>`
      },
      { btn: '🧪 血常规化验单破案', title: '红细胞少=贫血 ｜ 白细胞高=有炎症 ｜ 血小板少=难止血', body: '红细胞无核运氧、白细胞有核最大吞病菌、血小板最小止血凝血；安全输血原则=【输同型血】！', svg: '' },
      { btn: '💉 静脉注射追踪', title: '手臂静脉 → 上腔静脉 → 【右心房】 → 右心室 → 肺动脉 → 肺', body: '瓣膜（房室瓣和动脉瓣）像单向门，防止血液倒流！', svg: '' }
    ], (it) => `${it.svg || ''}<strong style="color:#dc2626; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    b8: (host) => makeToggleWidget(host, [
      { btn: '🌬️ 模拟吸气（吸缩降）', title: '膈肌/肋间肌【收缩】→ 膈顶【下降】→ 胸廓扩大 → 气压变小', body: '肺内气压 < 外界大气压 → 外界空气顺势压进肺里！' },
      { btn: '😮‍💨 模拟呼气（呼舒升）', title: '膈肌/肋间肌【舒张】→ 膈顶【上升】→ 胸廓缩小 → 气压变大', body: '肺内气压 > 外界大气压 → 肺内气体被挤出体外！' },
      { btn: '⚡ 肺泡交换 → 线粒体产能', title: '肺泡交换：静→动 ｜ 组织细胞交换：动→静（氧气进线粒体！）', body: '等质量营养物质中【脂肪】储存热价最高，【糖类】是人体最主要直接供能物质！' }
    ], (it) => `<strong style="color:#0369a1; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    b9: (host) => makeToggleWidget(host, [
      { btn: '🧪 血尿 / 蛋白尿破案', title: '病因锁定：【肾小球】发炎（滤过膜漏筛大分子！）', body: '正常肾小球滤不过血细胞和大分子蛋白质（原尿不含大分子蛋白），尿中出现它们必查肾小球！' },
      { btn: '🧪 糖尿破案（肾小管/胰岛素）', title: '病因锁定：【肾小管】重吸收故障 或 【胰岛素】分泌不足', body: '正常肾小管把原尿中 100% 全部葡萄糖重吸收回血液！肾脏造尿，膀胱暂存尿！' },
      { btn: '💦 北师大特色：皮肤与排泄坑', title: '天热皮肤血管扩张+排汗散热 ｜ 排粪便叫【排遗】不叫排泄！', body: '排泄三条途径：泌尿（尿液）、呼吸（CO₂水汽）、皮肤（汗液）；排食物残渣粪便不算排泄！' }
    ], (it) => `<strong style="color:#6d28d9; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    b10: (host) => makeToggleWidget(host, [
      { btn: '⚡ 缩手反射弧断路测试', title: '传出神经受损：【能感到痛，但不能缩手】！', body: '感受器→传入神经→脊髓神经中枢（上传大脑感到痛）正常，但传出神经断了肌肉收不到命令！看小说流泪是人类特有语言反射！' },
      { btn: '💪 北师大11章：屈肘 vs 伸肘', title: '屈肘：肱二头肌【收缩】、肱三头肌【舒张】（伸肘正好相反！）', body: '运动物理模型：骨=杠杆、关节=支点（关节软骨+滑液减摩擦）、骨骼肌=动力！至少两组肌肉协同配合！' },
      { btn: '👓 近视矫正 & 激素口诀', title: '近视成像视网膜前 → 戴【凹透镜】', body: '幼年缺生长激素=侏儒症，幼年缺甲状腺激素=呆小症，缺胰岛素=糖尿病！' }
    ], (it) => `<strong style="color:#6d28d9; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    /* ---- 2024新版人教版地理 10 套 ---- */
    /* v4.0 动态 SVG 升级：20°W/160°E 东西半球扇区与南方坐标标点 */
    g1: (host) => makeToggleWidget(host, [
      {
        btn: '🌐 动态图：20°W/160°E东西半球界线',
        title: '口诀“小小为东，大大为西”！(15°W在东半球，170°E在西半球！)',
        body: '赤道(0°)分南北半球；20°W向东到160°E为东半球，南方城市(26.6°N, 118.2°E)稳稳在东半球、北半球！',
        svg: `<svg class="edu-svg" viewBox="0 0 420 112" role="img" aria-label="20度W到160度E东西半球划分标尺图">
          <rect x="12" y="24" width="84" height="44" rx="8" fill="#ffedd5" stroke="#ea580c" stroke-width="2"/>
          <text x="54" y="45" text-anchor="middle" font-size="11" font-weight="900" fill="#9a3412">西半球</text>
          <text x="54" y="60" text-anchor="middle" font-size="10" fill="#c2410c">180°~20°W</text>
          <rect x="98" y="24" width="222" height="44" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>
          <text x="209" y="44" text-anchor="middle" font-size="12" font-weight="900" fill="#166534">东半球（20°W ← 0° → 160°E）</text>
          <text x="209" y="60" text-anchor="middle" font-size="10" font-weight="700" fill="#15803d">15°W✅东 ｜ 📍南方118.2°E✅东</text>
          <rect x="322" y="24" width="86" height="44" rx="8" fill="#ffedd5" stroke="#ea580c" stroke-width="2"/>
          <text x="365" y="45" text-anchor="middle" font-size="11" font-weight="900" fill="#9a3412">西半球</text>
          <text x="365" y="60" text-anchor="middle" font-size="10" fill="#c2410c">170°E⚠️西</text>
          <text x="98" y="88" text-anchor="middle" font-size="11" font-weight="900" fill="#0369a1">20°W界线</text>
          <text x="155" y="88" text-anchor="middle" font-size="10" fill="#475569">0°本初子午线</text>
          <text x="320" y="88" text-anchor="middle" font-size="11" font-weight="900" fill="#0369a1">160°E界线</text>
        </svg>`
      },
      { btn: '🚀 2024新版：太阳系与航天', title: '由近及远：水、金、【地】、火、木、土、天、海', body: '地球紧挨金星(内)和火星(外)，日地距离适中有液态水/温度/大气！中国航天：天宫空间站、嫦娥探月、祝融探火！', svg: '' },
      { btn: '⚠️ 东西半球双陷阱', title: '(10°S, 15°W)在【东半球】 ｜ (25°N, 170°E)在【西半球】！', body: '15°W < 20°W 属东半球；170°E > 160°E 属西半球！', svg: '' }
    ], (it) => `${it.svg || ''}<strong style="color:#0369a1; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    g2: (host) => makeToggleWidget(host, [
      { btn: '🌸 春分(3.21) / 🍁 秋分(9.23)', title: '太阳直射赤道 → 全球昼夜平分（各12小时）', body: '自转（1天，自西向东）带来昼夜更替与东西时差（南方比新疆早天亮）；公转（1年）带来四季和五带！' },
      { btn: '☀️ 夏至(6.21前后)', title: '直射北回归线(23.5°N) → 我国北回归线以北白昼全年最长、旗杆影最短！', body: '北极圈内极昼；热带(南北回归线间)有阳光直射；南半球澳大利亚此时正值【冬季】！' },
      { btn: '❄️ 冬至(12.22前后)', title: '直射南回归线(23.5°S) → 我国北回归线以北白昼全年最短、旗杆影最长！', body: '此时南极极昼暖季，我国春节寒假（1月）去澳大利亚正好是炎热【夏季】！' }
    ], (it) => `<strong style="color:#c2410c; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    /* v4.0 动态 SVG 升级：山地等高线山谷/山脊/陡崖可视化图 */
    g3: (host) => makeToggleWidget(host, [
      {
        btn: '⛰️ 动态图：山地等高线判读',
        title: '凸高为谷（流蓝色溪水！）｜ 凸低为脊 ｜ 重合陡崖 ｜ 疏缓密陡',
        body: '看准海拔数字：弯曲尖端指向“海拔大数(高处)”就是山谷（汇水成河）；每升高 100 米降温 0.6℃！',
        svg: `<svg class="edu-svg" viewBox="0 0 420 124" role="img" aria-label="山地等高线山谷凸高有河、山脊凸低、陡崖重合示意图">
          <rect x="8" y="10" width="132" height="104" rx="12" fill="#eff6ff" stroke="#38bdf8" stroke-width="2"/>
          <path d="M22 36 Q74 88 126 36" fill="none" stroke="#64748b" stroke-width="2"/>
          <path d="M22 56 Q74 104 126 56" fill="none" stroke="#64748b" stroke-width="2"/>
          <path d="M74 30 L74 96" stroke="#0284c7" stroke-width="3.5"/>
          <text x="34" y="30" font-size="10" font-weight="800" fill="#0369a1">400m(高)</text>
          <text x="74" y="108" text-anchor="middle" font-size="11" font-weight="900" fill="#0369a1">凸高为谷(有河💧)</text>
          <rect x="148" y="10" width="128" height="104" rx="12" fill="#f0fdf4" stroke="#4ade80" stroke-width="2"/>
          <path d="M162 84 Q212 34 262 84" fill="none" stroke="#15803d" stroke-width="2"/>
          <path d="M162 64 Q212 20 262 64" fill="none" stroke="#15803d" stroke-width="2"/>
          <text x="212" y="108" text-anchor="middle" font-size="11" font-weight="900" fill="#166534">凸低为脊(无河)</text>
          <rect x="284" y="10" width="128" height="104" rx="12" fill="#fff7ed" stroke="#fb923c" stroke-width="2"/>
          <path d="M300 32 L396 32 M300 37 L396 37 M300 42 L396 42" stroke="#c2410c" stroke-width="2.2"/>
          <text x="348" y="72" text-anchor="middle" font-size="12" font-weight="800" fill="#9a3412">多线重合</text>
          <text x="348" y="108" text-anchor="middle" font-size="11" font-weight="900" fill="#c2410c">陡崖(攀岩/瀑布)</text>
        </svg>`
      },
      { btn: '🗺️ 比例尺大小比较', title: '同图幅：大比例尺=范围小、内容详（如名山景区导览图）', body: '小比例尺=范围大、内容简略（如中国地图）；分层设色图：绿=平原、黄褐=高原山地、蓝=海洋！', svg: '' },
      { btn: '🌡️ 海拔降温秒算', title: '海拔每升高 100 米，气温约降 0.6℃', body: '山脚 200 米处 26℃，爬到 1200 米山顶（高差1000米），降温 6℃ → 山顶约 20℃！', svg: '' }
    ], (it) => `${it.svg || ''}<strong style="color:#15803d; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    /* v4.0 动态 SVG 升级：2024新版海底地形剖面图 */
    g4: (host) => makeToggleWidget(host, [
      {
        btn: '🌊 动态图：2024新版海底地形剖面',
        title: '近岸【大陆架】(<200m油气渔业丰) → 大陆坡 → 洋盆 → 最深【海沟】',
        body: '2024 新版人教七上第三章重点新增！海陆比例=七分海洋(71%)三分陆地(29%)，海洋最深处是海沟！',
        svg: `<svg class="edu-svg" viewBox="0 0 420 120" role="img" aria-label="2024新版人教地理海底地形剖面图：大陆架、大陆坡、洋盆、海沟">
          <rect x="4" y="24" width="412" height="90" rx="10" fill="#dbeafe"/>
          <path d="M4 22 L66 22 L126 36 L166 78 L286 78 L330 108 L368 74 L416 74 L416 114 L4 114 Z" fill="#d6b48a" stroke="#78350f" stroke-width="2"/>
          <text x="34" y="18" text-anchor="middle" font-size="10" font-weight="800" fill="#78350f">陆地</text>
          <text x="102" y="54" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">大陆架</text>
          <text x="102" y="67" text-anchor="middle" font-size="9" fill="#1e40af">&lt;200m油气丰</text>
          <text x="164" y="96" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">大陆坡</text>
          <text x="234" y="69" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">洋盆</text>
          <text x="330" y="96" text-anchor="middle" font-size="11" font-weight="900" fill="#b91c1c">海沟(最深!)</text>
        </svg>`
      },
      { btn: '🗺️ 大洲分界运河', title: '亚非=苏伊士运河 ｜ 南北美=巴拿马运河（连太平洋与大西洋）', body: '七大洲面积排序口诀：亚非北南美，南极欧大洋！面积最大洋是太平洋！', svg: '' },
      { btn: '🌋 板块碰撞与中考地震', title: '板块内部稳定，交界处活跃多火山地震！', body: '喜马拉雅长高=亚欧+印度洋板块挤压；东南沿海与台湾地震带=亚欧+太平洋板块交界处！', svg: '' }
    ], (it) => `${it.svg || ''}<strong style="color:#c2410c; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    g5: (host) => makeToggleWidget(host, [
      { btn: '🍵 南方亚热带季风气候', title: '亚热带季风气候：夏高温多雨、冬温和少雨（雨热同期）', body: '最冷月气温 > 0℃，适合茶叶和水稻；天气短时多变（明天小雨），气候长期稳定（四季如春）！' },
      { btn: '🫒 地中海 vs 温带海洋性', title: '地中海=夏干冬雨(雨热不同期) ｜ 温带海洋性=全年温和湿润', body: '影响气候三因素：纬度、海陆、地形（山地迎风坡多地形雨，背风坡干燥少雨）！' },
      { btn: '🤝 语言文化与南南合作', title: '使用人数最多=汉语、范围最广=英语 ｜ 发展中国家互助=南南合作', body: '发达国家与发展中国家商谈叫“南北对话”；中国与非洲/巴西互助叫“南南合作”！' }
    ], (it) => `<strong style="color:#0369a1; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    g6: (host) => makeToggleWidget(host, [
      { btn: '🏔️ 亚洲地势与放射状水系', title: '中部高（青藏高原）、四周低 → 大河呈【放射状】流向周洋', body: '长江黄河向东入太平洋，鄂毕河向北入北冰洋，恒河印度河向南入印度洋！' },
      { btn: '⚠️ 第一大洲两大易错坑', title: '跨纬度最广=亚洲 ｜ 跨经度最广=【南极洲】！', body: '亚洲分布最广是温带大陆性气候，季风气候最显著，但几乎缺失【温带海洋性气候】！' }
    ], (it) => `<strong style="color:#15803d; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    g7: (host) => makeToggleWidget(host, [
      { btn: '🗾 日本', title: '多火山地震 ｜ 工业集中【太平洋沿岸与濑户内海沿岸】', body: '原因：矿产匮乏依赖进口、产品依赖出口，沿海港湾优良海运最便利！' },
      { btn: '🌴 东南亚', title: '【马六甲海峡】(连太印两洋) ｜ 中南半岛【山河相间、纵列分布】', body: '热带气候盛产天然橡胶、棕榈油、水稻，华侨华人最集中！' },
      { btn: '🍛 印度', title: '【西南季风】不稳定致水旱灾害频发 ｜ “世界办公室”(软件外包)', body: '西南季风来早退晚=水灾；来晚退早=旱灾！' },
      { btn: '🐻 俄罗斯', title: '油气丰富称“世界加油站” ｜ 西伯利亚大铁路沿【南部】修建', body: '南部纬度低气温较暖，且人口城市和矿产工业更集中！' }
    ], (it) => `<strong style="color:#0369a1; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    g8: (host) => makeToggleWidget(host, [
      { btn: '🛢️ 2024新版：西亚（原中东）', title: '波斯湾及其沿岸盛产石油 → 必经“世界油阀”【霍尔木兹海峡】', body: '三洲五海之地，热带沙漠气候水资源极度匮乏（节水滴灌、海水淡化）！' },
      { btn: '🧀 欧洲西部', title: '温带海洋性气候 + 平原广布 → 多汁牧草 → 【乳畜业】发达', body: '发达国家最集中、旅游业繁荣，餐桌多牛排牛奶奶酪！' },
      { btn: '🦁 非洲 & 🦘 澳大利亚', title: '撒哈拉以南非洲：出口初级农矿产品 ｜ 澳大利亚：东南沿海人口集中', body: '澳大利亚长期孤立海洋保留袋鼠考拉（活化石博物馆），还有“骑在羊背上、坐在矿车上”美称！' }
    ], (it) => `<strong style="color:#c2410c; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    g9: (host) => makeToggleWidget(host, [
      { btn: '🇺🇸 美国农业与硅谷', title: '农业地区专业化（密西西比河灌溉） ｜ 旧金山东南【硅谷】高新', body: '五大湖【乳畜带】满分双因：自然（气候冷湿宜长牧草）+ 社会（东北部城市人口密集市场大）！' },
      { btn: '🇧🇷 巴西亚马孙雨林', title: '“地球之肺”：造氧、调气候、涵养水源、护生物多样性', body: '过度砍伐会导致水土流失、生物锐减、全球变暖！' },
      { btn: '📌 澳巴跨洲共性规律', title: '澳大利亚 & 巴西：人口城市都高度集中在【东南沿海】！', body: '原因一致：东南沿海气候温暖湿润、交通便利、开发历史悠久！' }
    ], (it) => `<strong style="color:#15803d; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    g10: (host) => makeToggleWidget(host, [
      { btn: '🏗️ 南极秦岭站科考时间', title: '每年【11 月 — 次年 3 月】：南极暖季 + 极昼！', body: '南极三特征：酷寒、干燥（白色荒漠）、烈风（风库）；南极代表动物企鹅、北极代表动物北极熊（南企北熊）！' },
      { btn: '❄️ 为何南极比北极更冷？', title: '南极是冰雪高原（陆地海拔高+冰面强反光），北极主要是海洋！', body: '《南极条约》严守生态红线：科考站生活垃圾必须分类打包全部运回国内处理！' },
      { btn: '🧭 南极俯视图定向罗盘', title: '站南极点四周全朝【正北】 ｜ 从南极上空看地球【顺时针】自转！', body: '口诀“南顺北逆”：顺着自转箭头指向为东，逆着指向为西！' }
    ], (it) => `<strong style="color:#0369a1; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    /* ---- 2024新版统编人教版历史 8 套 ---- */
    h1: (host) => makeToggleWidget(host, [
      { btn: '🌾 河姆渡 vs 半坡', title: '河姆渡（长江/干栏式/水稻）vs 半坡（黄河/半地穴/粟）', body: '南方多雨架高防潮住干栏；北方寒冷挖坑保暖住半地穴！' },
      { btn: '⚔️ 商鞅变法', title: '废井田、奖耕织、奖军功、立县制 → 秦国最强！', body: '为日后秦始皇统一六国奠定了坚实的经济与军事基础！' },
      { btn: '📚 百家争鸣', title: '孔子(仁/有教无类) · 老子(无为) · 墨子(兼爱非攻) · 韩非(法治)', body: '记准代表人物+核心主张，选择题稳稳秒杀！' }
    ], (it) => `<strong style="color:#92400e; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    h2: (host) => makeToggleWidget(host, [
      { btn: '👑 秦始皇（前221年）', title: '首建统一多民族封建国家：郡县制 + 小篆 + 半两钱', body: '北击匈奴修长城，南凿灵渠，奠定两千多年中央集权制度基本格局！' },
      { btn: '🐉 汉武帝大一统', title: '推恩令（主父偃）+ 尊崇儒术（董仲舒）+ 盐铁专卖五铢钱', body: '把西汉推向鼎盛！前 60 年设【西域都护府】，新疆正式归属中央！' },
      { btn: '🐪 丝绸之路', title: '长安 → 河西走廊 → 西域 → 中亚西亚 → 欧洲', body: '张骞两次出使西域开辟东西方经济文化交流大动脉！东汉蔡伦【改进】造纸术！' }
    ], (it) => `<strong style="color:#92400e; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    h3: (host) => makeToggleWidget(host, [
      { btn: '🔥 官渡 vs 赤壁', title: '官渡之战(200年)统北方 ｜ 赤壁之战(208年)定三国鼎立', body: '高危坑：220 年称帝建魏的是【曹丕】，不是曹操！' },
      { btn: '🌾 江南大开发', title: '最主要原因：北方人南迁带来大量劳动力和先进生产技术！', body: '为后来唐宋时期“经济重心南移”打下了坚实基础！' },
      { btn: '🤝 孝文帝改革', title: '迁都洛阳 + 说汉语、穿汉服、改汉姓、联汉姻', body: '大大促进了北方民族大交融，增强了北魏实力！' }
    ], (it) => `<strong style="color:#92400e; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    h4: (host) => makeToggleWidget(host, [
      { btn: '⏳ 七上朝代时间轴', title: '夏 → 商 → 西周 → 春秋战国 → 秦 → 西汉 → 东汉 → 三国 → 两晋南北朝', body: '背熟朝代顺序，材料题一看时间或帝王名立刻锁定课本单元！' },
      { btn: '✍️ 材料题三步公式', title: '①看设问定角度 → ②圈材料关键词 → ③译成课本术语分点答', body: '答影响永远扣住：经济交流 / 巩固统一 / 民族交融 / 文化繁荣！' }
    ], (it) => `<strong style="color:#6d28d9; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    h5: (host) => makeToggleWidget(host, [
      { btn: '🚢 隋朝大运河与科举', title: '大运河中心【洛阳】(北涿郡南余杭) ｜ 隋炀帝设进士科确立科举制', body: '加强南北经济文化交流；科举制扩大选官范围、促社会阶层流动！' },
      { btn: '🏮 盛唐与交流', title: '贞观之治/开元盛世 · 曲辕犁/筒车 · 文成公主入藏', body: '鉴真东渡日本传佛法，玄奘西行天竺取经著《大唐西域记》；【安史之乱】由盛转衰！' }
    ], (it) => `<strong style="color:#c2410c; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    h6: (host) => makeToggleWidget(host, [
      { btn: '💰 宋元经济与中考', title: '南宋完成经济重心南移 · 北宋四川“交子” · 元朝泉州港世界第一大港', body: '咱们东南名山是南宋理学大师【朱熹】长期讲学著书之地！' },
      { btn: '🗺️ 元朝三大管辖制度', title: '行省制度（省的开端）｜ 宣政院（管西藏）｜ 澎湖巡检司（管台湾）', body: '三大制度是初中中考最高频必考选择题与材料题！' },
      { btn: '🧭 宋元科技', title: '北宋毕昇活字印刷 · 北宋末年指南针用于航海 · 宋元火药广泛用于战争', body: '三大发明经阿拉伯人传入欧洲，极大推动世界文明进程！' }
    ], (it) => `<strong style="color:#0369a1; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    h7: (host) => makeToggleWidget(host, [
      { btn: '🏝️ 台湾（中考必考）', title: '1662 郑成功逐荷收复台湾 → 1684 清朝设台湾府（巩固东南海防！）', body: '元朝澎湖巡检司 → 1662 郑成功 → 1684 清台湾府 → 1885 建台湾省！' },
      { btn: '🏔️ 西藏 & 新疆 & 东北', title: '西藏：驻藏大臣+金瓶掣签 ｜ 新疆：伊犁将军 ｜ 东北：《尼布楚条约》', body: '清朝牢牢奠定了现代中国辽阔的统一多民族国家版图！' },
      { btn: '🔒 专制顶峰与闭关', title: '朱元璋废丞相 → 雍正设【军机处】顶峰 ｜ 广州十三行闭关政策导致落伍', body: '郑和七下西洋最远到非洲东海岸和红海沿岸；戚继光在东南沿海抗倭！' }
    ], (it) => `<strong style="color:#92400e; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`),

    h8: (host) => makeToggleWidget(host, [
      { btn: '1️⃣ 写观点(2分)', title: '【观点】开放交流促进国家繁荣，闭关保守导致国家落后。', body: '要求：必须是一句完整的判断句或因果句，绝不写残缺词组！' },
      { btn: '2️⃣ 摆两史实(8分)', title: '【论述】唐朝鉴真东渡、玄奘西行促盛唐繁荣；清朝实行闭关政策致中国逐渐落伍。', body: '每个史实必须包含“朝代事件 + 历史作用/影响”，史论结合！' },
      { btn: '3️⃣ 做总结(2分)', title: '【结论】综上所述，开放带来进步，封闭必然落后，今天我们要坚定推进高水平对外开放！', body: '回扣观点 + 联系现实启示一句，稳拿 12 分小论文高分！' }
    ], (it) => `<strong style="color:#6d28d9; font-size:1.05rem;">${it.title}</strong><p style="margin:0.35rem 0 0;">${it.body}</p>`)
  };

  return {
    render(id, host) {
      host.innerHTML = '';
      if (map[id]) map[id](host);
    }
  };
})();
