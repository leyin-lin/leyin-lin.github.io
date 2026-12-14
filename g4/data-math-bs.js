/* 北师大版（BS版）小学数学四年级上册（8 单元）+ 下册（6 单元）= 全 14 单元 + 无限动态变式出题机 + 16 道高频易错题 */
window.G4_MATH_UNITS = [
  /* ===================== 北师大版 · 四年级上册（8 单元） ===================== */
  {
    id: 'mu1', term: 'up', unitNo: '四上 · 第 1 单元', name: '认识更大的数', icon: '🔢',
    keywords: '十万/百万/千万/亿 · 大数读写 · 四舍五入求近似数',
    trap: '易错提醒：读大数先“四位分级”（个级、万级、亿级）；每级末尾的 0 都不读，级中间连续几个 0 只读一个零！'
  },
  {
    id: 'mu2', term: 'up', unitNo: '四上 · 第 2 单元', name: '线与角', icon: '📐',
    keywords: '线段/射线/直线 · 垂直与平行 · 平角180°/周角360° · 量角器',
    trap: '易错提醒：平角不是一条直线、周角不是一条射线，它们都有顶点和两条边！看量角器必须先确认 0° 刻度线在内圈还是外圈！'
  },
  {
    id: 'mu3', term: 'up', unitNo: '四上 · 第 3 单元', name: '乘法', icon: '✖️',
    keywords: '三位数乘两位数 · 大数估算 · 神奇算式规律',
    trap: '易错提醒：用两位数十位上的数去乘三位数时，积的末位一定要和“十位”对齐！因数中间有 0 千万别漏乘！'
  },
  {
    id: 'mu4', term: 'up', unitNo: '四上 · 第 4 单元', name: '运算律', icon: '⚡',
    keywords: '加法/乘法交换结合律 · 乘法分配律 (a+b)×c = a×c + b×c',
    trap: '易错提醒（北师大四上头号必考！）：25×(4+8) = 25×4 + 25×8，括号里两个数都要乘 25，千万别忘了给第二个数也乘 25！'
  },
  {
    id: 'mu5', term: 'up', unitNo: '四上 · 第 5 单元', name: '方向与位置', icon: '🧭',
    keywords: '简单路线图 · 数对 (列, 行) 确定位置',
    trap: '易错提醒：数对口诀“先列后行”——(3, 5) 表示第 3 列、第 5 行；千万别和 (5, 3) 写反！'
  },
  {
    id: 'mu6', term: 'up', unitNo: '四上 · 第 6 单元', name: '除法', icon: '➗',
    keywords: '三位数除以两位数试商 · 商不变规律 · 路程=速度×时间',
    trap: '易错提醒：运用“商不变规律”被除数和除数末尾同时划掉一个 0 计算时，商不变，但如果有余数，余数末尾必须把划掉的 0 补回来！'
  },
  {
    id: 'mu7', term: 'up', unitNo: '四上 · 第 7 单元', name: '生活中的负数', icon: '🌡️',
    keywords: '零上/零下温度 · 正负数意义 · 负数比大小',
    trap: '易错提醒：0 既不是正数也不是负数！负数比大小和正数相反：-10°C 比 -2°C 更冷，所以 -10 < -2！'
  },
  {
    id: 'mu8', term: 'up', unitNo: '四上 · 第 8 单元', name: '可能性', icon: '🎲',
    keywords: '一定 / 可能 / 不可能 · 摸球数量多可能性大',
    trap: '易错提醒：袋子里只要还有 1 个白球，即使红球有 99 个，摸出红球也只能说“可能性很大”，不能说“一定”！'
  },

  /* ===================== 北师大版 · 四年级下册（6 单元） ===================== */
  {
    id: 'md1', term: 'down', unitNo: '四下 · 第 1 单元', name: '小数的意义和加减法', icon: '🔟',
    keywords: '0.1/0.01/0.001 计数单位 · 小数比大小 · 小数点对齐加减',
    trap: '易错提醒：小数加减法不是“末位对齐”，而是【小数点对齐】！位数不够时，可以在小数末尾添 0 占位再算（如 5 - 1.38 = 5.00 - 1.38）！'
  },
  {
    id: 'md2', term: 'down', unitNo: '四下 · 第 2 单元', name: '认识三角形和四边形', icon: '🔺',
    keywords: '三角形内角和=180° · 任意两边之和大于第三边 · 平行四边形/梯形',
    trap: '易错提醒：判断三条线段能否围成三角形，只需检验【两条较短边之和 > 最长边】！等于也不行哦！'
  },
  {
    id: 'md3', term: 'down', unitNo: '四下 · 第 3 单元', name: '小数乘法', icon: '✨',
    keywords: '小数点搬家 (×10/÷10) · 积的小数位数 · 小数简便运算',
    trap: '易错提醒：算小数乘法先按整数乘，再看两个乘数一共有几位小数，从积的右边起数出几位点上小数点；位数不够在前面补 0！'
  },
  {
    id: 'md4', term: 'down', unitNo: '四下 · 第 4 单元', name: '观察物体', icon: '🧊',
    keywords: '正面 / 上面 / 左面三视图 · 根据视图还原正方体',
    trap: '易错提醒：看立体图形三视图时，视线要与被观察面垂直平视，把前后遮挡排压扁成一个平面来看！'
  },
  {
    id: 'md5', term: 'down', unitNo: '四下 · 第 5 单元', name: '认识方程', icon: '⚖️',
    keywords: '用字母表示数 · 等量关系 · 等式性质解方程 x+a=b / ax=b',
    trap: '易错提醒：方程必须同时满足 2 个条件：① 含有未知数；② 是等式（有等号 =）！像 3x + 5 没有等号就不是方程！'
  },
  {
    id: 'md6', term: 'down', unitNo: '四下 · 第 6 单元', name: '数据的表示和分析', icon: '📈',
    keywords: '条形统计图 · 折线统计图变化趋势 · 平均数=总和÷份数',
    trap: '易错提醒：平均数不是这组数里的最大值也不是最小值，而是“移多补少”后的整体平均水平，一定介于最小数和最大数之间！'
  }
];

/* ==================== INFINITE DYNAMIC QUIZ GENERATOR (14 BS UNITS, ZERO BAD OPTIONS) ==================== */
window.G4_MATH_QUIZ_GEN = (() => {
  'use strict';

  function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function pick(arr) { return arr[rand(0, arr.length - 1)]; }
  function shuffle(arr) {
    const c = [...arr];
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    return c;
  }

  function buildNumericOpts(ansStr, candidates) {
    const set = new Set([String(ansStr)]);
    for (const c of candidates) {
      if (set.size >= 4) break;
      const s = String(c);
      if (s && s !== 'NaN' && !s.includes('NaN')) set.add(s);
    }
    let step = 1;
    const m = String(ansStr).match(/^(-?\d+(?:\.\d+)?)(.*)$/);
    while (set.size < 4 && step < 40) {
      if (m) {
        const base = Number(m[1]);
        const dec = m[1].includes('.') ? m[1].split('.')[1].length : 0;
        const delta = dec > 0 ? step / Math.pow(10, dec) : step;
        const val = dec > 0 ? (base + delta).toFixed(dec) : String(base + delta);
        set.add(val + m[2]);
      } else {
        set.add(`${ansStr}（选项${step}）`);
      }
      step++;
    }
    return shuffle(Array.from(set).slice(0, 4));
  }

  function generate(unitId) {
    switch (unitId) {
      case 'mu1': {
        if (rand(0, 1) === 0) {
          const wan = rand(12, 89);
          const ge = rand(1, 9);
          const roundUp = ge >= 5;
          const num = wan * 10000 + ge * 1000 + rand(100, 899);
          const ans = `${roundUp ? wan + 1 : wan}万`;
          return {
            stem: `把大数 ${num.toLocaleString('en-US')} 用“四舍五入”法精确到万位，大约是多少？`,
            options: buildNumericOpts(ans, [`${roundUp ? wan : wan + 1}万`, `${wan + 2}万`, `${Math.max(1, wan - 1)}万`]),
            answer: ans,
            reason: '概念没懂',
            explain: `看千位上的数字是 ${ge}，${roundUp ? '满 5 向万位进 1' : '不满 5 直接舍去'}，所以约等于 ${ans}！`
          };
        }
        const a = rand(2, 9), b = rand(1, 9);
        const ans = `${a}00${b}000`;
        return {
          stem: `一个七位数，百万位上是 ${a}，千位上是 ${b}，其余数位都是 0，这个数写作？`,
          options: shuffle([ans, `${a}0${b}0000`, `${a}000${b}00`, `${a}${b}00000`]),
          answer: ans,
          reason: '粗心看错题',
          explain: `四位分级：万级是 ${a}00，个级是 ${b}000，合起来写作 ${ans}！`
        };
      }

      case 'mu2': {
        const types = [
          { stem: '把一条射线绕着端点旋转半周（180°）形成的角，以及旋转一周（360°）形成的角，分别是？', opts: ['平角、周角', '直角、平角', '钝角、直角', '锐角、周角'], ans: '平角、周角', exp: '1 直角=90°，1 平角=180°=2 直角，1 周角=360°=2 平角=4 直角！' },
          { stem: '在同一个平面内，永不相交的两条直线叫做什么？', opts: ['互相平行', '互相垂直', '锐角', '射线'], ans: '互相平行', exp: '同一平面内不相交的两条直线互相平行；相交成 90° 直角叫互相垂直！' }
        ];
        if (rand(0, 1) === 0) {
          const deg = rand(25, 155);
          const sup = 180 - deg;
          return {
            stem: `如图两条线组成一个平角（180°），已知 ∠1 = ${deg}°，那么它旁边的 ∠2 是多少度？`,
            options: buildNumericOpts(`${sup}°`, [`${deg}°`, `${Math.abs(90 - deg)}°`, `${sup + 10}°`]),
            answer: `${sup}°`,
            reason: '运算顺序错',
            explain: `平角 = 180°，所以 ∠2 = 180° - ${deg}° = ${sup}°！`
          };
        }
        const t = pick(types);
        return { stem: t.stem, options: shuffle(t.opts), answer: t.ans, reason: '概念没懂', explain: t.exp };
      }

      case 'mu3': {
        const a = rand(105, 345);
        const b = rand(12, 48);
        const ans = a * b;
        return {
          stem: `北师大竖式计算：拼装礼盒每盒有 ${a} 颗零件，买 ${b} 盒一共需要多少颗零件？（${a} × ${b}）`,
          options: buildNumericOpts(String(ans), [String(ans + a), String(ans - b), String(a * Math.floor(b / 10) + a * (b % 10))]),
          answer: String(ans),
          reason: '计算马虎',
          explain: `拆成 ${a}×${Math.floor(b / 10) * 10} = ${a * Math.floor(b / 10) * 10}，加上 ${a}×${b % 10} = ${a * (b % 10)}，合计 ${ans}！`
        };
      }

      case 'mu4': {
        const pair = pick([[25, 4], [125, 8], [25, 8], [50, 2]]);
        const c = pair[0];
        const a = pair[1];
        const b = rand(2, 9);
        const ans = c * (a + b);
        if (rand(0, 1) === 0) {
          return {
            stem: `用【乘法分配律】简便计算：${c} × (${a} + ${b}) = ？`,
            options: buildNumericOpts(String(ans), [String(c * a + b), String(c * b + a), String(ans + c)]),
            answer: String(ans),
            reason: '运算律用错',
            explain: `乘法分配律：${c}×${a} + ${c}×${b} = ${c * a} + ${c * b} = ${ans}！千万别漏给 ${b} 也乘 ${c}！`
          };
        }
        const m = rand(12, 45);
        const n = 100 - m;
        const k = rand(13, 67);
        const res = k * 100;
        return {
          stem: `用【乘法分配律】凑整巧算：${k} × ${m} + ${k} × ${n} = ？`,
          options: buildNumericOpts(String(res), [String(k * 10), String(res + k), String(k * (m + 10))]),
          answer: String(res),
          reason: '运算律用错',
          explain: `提取公因数 ${k}：${k} × (${m} + ${n}) = ${k} × 100 = ${res}！`
        };
      }

      case 'mu5': {
        const col = rand(1, 6);
        let row = rand(1, 6);
        const moveR = rand(1, 2);
        const newCol = col + moveR;
        if (row === newCol || row === col) row = (row % 6) + 1;
        if (row === newCol) row = (row % 6) + 1;
        const ans = `(${newCol}, ${row})`;
        const set = new Set([ans, `(${col}, ${row + moveR})`, `(${row}, ${newCol})`, `(${Math.max(1, col - moveR)}, ${row})`, `(${newCol + 1}, ${row})`, `(${col}, ${row})`]);
        return {
          stem: `教室座位图上，小明原本坐在数对 (${col}, ${row}) 的位置，现在向右平移 ${moveR} 列（行不变），他的新数对是？`,
          options: shuffle(Array.from(set).slice(0, 4)),
          answer: ans,
          reason: '概念没懂',
          explain: `数对规则【先列后行】：向右移 ${moveR} 列，第一个数（列）加 ${moveR} 变成 ${newCol}，行数 ${row} 不变 → ${ans}！`
        };
      }

      case 'mu6': {
        if (rand(0, 1) === 0) {
          const speed = rand(45, 95);
          const hrs = rand(3, 8);
          const dist = speed * hrs;
          return {
            stem: `高铁模型车以每小时 ${speed} 千米的速度行驶，跑完 ${dist} 千米一共需要几小时？（时间 = 路程 ÷ 速度）`,
            options: buildNumericOpts(`${hrs} 小时`, [`${hrs + 1} 小时`, `${Math.max(1, hrs - 1)} 小时`, `${hrs + 2} 小时`]),
            answer: `${hrs} 小时`,
            reason: '概念没懂',
            explain: `数量关系：时间 = 路程 ÷ 速度 = ${dist} ÷ ${speed} = ${hrs} 小时！`
          };
        }
        const d = rand(3, 8);
        const q = rand(4, 12);
        const rem = rand(1, d - 1);
        const dividend = (d * q + rem) * 10;
        const divisor = d * 10;
        const ans = `商 ${q} 余 ${rem * 10}`;
        return {
          stem: `用【商不变规律】计算 ${dividend} ÷ ${divisor}，下面结果完全正确的是？`,
          options: shuffle([ans, `商 ${q} 余 ${rem}`, `商 ${q * 10} 余 ${rem * 10}`, `商 ${q + 1} 余 ${rem}`]),
          answer: ans,
          reason: '概念没懂',
          explain: `同时划掉 1 个 0 算出 ${d * q + rem}÷${d}=${q}……${rem}，商不变仍是 ${q}，但余数要把划掉的 0 补回来变成 ${rem * 10}！`
        };
      }

      case 'mu7': {
        const t1 = -rand(6, 18);
        const t2 = -rand(1, 5);
        const ans = `${t2}°C 更高（比 ${t1}°C 暖和 ${t2 - t1}°C）`;
        return {
          stem: `冬天哈尔滨气温 ${t1}°C，北京气温 ${t2}°C，哪个城市的温度更高？高多少度？`,
          options: shuffle([
            ans,
            `${t1}°C 更高（因为 ${Math.abs(t1)} > ${Math.abs(t2)}）`,
            `${t2}°C 更高（高 ${Math.abs(t1) + Math.abs(t2)}°C）`,
            '两个城市一样冷'
          ]),
          answer: ans,
          reason: '概念没懂',
          explain: `零下温度数字越大反而越冷！所以 ${t2}°C > ${t1}°C，相差 ${Math.abs(t1)} - ${Math.abs(t2)} = ${t2 - t1}°C！`
        };
      }

      case 'mu8': {
        const red = rand(6, 10), yel = rand(1, 3);
        return {
          stem: `不透明盒子里装有 ${red} 个红球和 ${yel} 个黄球，闭眼任意摸出 1 个球，下面说法正确的是？`,
          options: shuffle([
            '摸出红球的可能性更大，但也有可能摸出黄球',
            '一定能摸出红球',
            '不可能摸出黄球',
            '摸出黄球的可能性更大'
          ]),
          answer: '摸出红球的可能性更大，但也有可能摸出黄球',
          reason: '概念没懂',
          explain: `红球数量多（${red} > ${yel}），所以摸出红球可能性更大；但盒子里仍有黄球，所以不能说“一定”！`
        };
      }

      case 'md1': {
        const aInt = rand(4, 15);
        const bNum = Number(`${rand(1, 3)}.${rand(12, 89)}`);
        const ans = (aInt - bNum).toFixed(2);
        return {
          stem: `小数退位减法（小数点对齐）：买拼多多小玩具付了 ${aInt} 元，找回多少元？计算 ${aInt} - ${bNum.toFixed(2)} = ？`,
          options: buildNumericOpts(ans, [(aInt - bNum + 1).toFixed(2), (aInt - bNum - 0.1).toFixed(2), (aInt + bNum).toFixed(2)]),
          answer: ans,
          reason: '计算马虎',
          explain: `先把整数 ${aInt} 写成 ${aInt}.00 对齐小数点，再逐位借位减：${aInt}.00 - ${bNum.toFixed(2)} = ${ans}！`
        };
      }

      case 'md2': {
        if (rand(0, 1) === 0) {
          const a = rand(35, 75), b = rand(30, 75);
          const c = 180 - a - b;
          return {
            stem: `一个三角形中，已知 ∠1 = ${a}°，∠2 = ${b}°，根据三角形内角和，∠3 是多少度？`,
            options: buildNumericOpts(`${c}°`, [`${c + 10}°`, `${Math.max(10, c - 10)}°`, `${180 - a}°`]),
            answer: `${c}°`,
            reason: '概念没懂',
            explain: `任何三角形三个内角和永远等于 180°！∠3 = 180° - ${a}° - ${b}° = ${c}°！`
          };
        }
        const s1 = rand(3, 6), s2 = rand(4, 7);
        const okC = s1 + s2 - 1;
        const bad1 = s1 + s2;
        const bad2 = s1 + s2 + 2;
        const ans = `${s1}cm、${s2}cm、${okC}cm`;
        return {
          stem: '下面哪一组三根小棒可以围成一个真正的三角形？（任意两边之和 > 第三边）',
          options: shuffle([ans, `${s1}cm、${s2}cm、${bad1}cm`, `${s1}cm、${s2}cm、${bad2}cm`, `2cm、3cm、6cm`]),
          answer: ans,
          reason: '概念没懂',
          explain: `${s1} + ${s2} = ${s1 + s2} > ${okC}，满足两边之和大于第三边；等于（${bad1}）会压成一条直线围不成！`
        };
      }

      case 'md3': {
        if (rand(0, 1) === 0) {
          const n = Number(`${rand(1, 9)}.${rand(1, 9)}${rand(1, 9)}`);
          const mul = pick([10, 100]);
          const ans = mul === 10 ? (n * 10).toFixed(1) : String(Math.round(n * 100));
          return {
            stem: `【小数点搬家】把 ${n.toFixed(2)} 扩大到原来的 ${mul} 倍（即 × ${mul}），小数点向哪移几位？结果是？`,
            options: shuffle([`向右移 ${mul === 10 ? 1 : 2} 位，得 ${ans}`, `向左移 ${mul === 10 ? 1 : 2} 位`, `向右移 ${mul === 10 ? 2 : 1} 位`, `不变，仍是 ${n.toFixed(2)}`]),
            answer: `向右移 ${mul === 10 ? 1 : 2} 位，得 ${ans}`,
            reason: '概念没懂',
            explain: `乘 10 右移 1 位，乘 100 右移 2 位；除以 10/100 则向左移！`
          };
        }
        const x = rand(12, 36), y = rand(3, 9);
        const prod = ((x * y) / 100).toFixed(2);
        return {
          stem: `已知 ${x} × ${y} = ${x * y}，那么 ${(x / 10).toFixed(1)} × ${(y / 10).toFixed(1)} = ？`,
          options: buildNumericOpts(prod, [((x * y) / 10).toFixed(1), ((x * y) / 1000).toFixed(3), String(x * y)]),
          answer: prod,
          reason: '粗心看错题',
          explain: `两个乘数各有一位小数，合起来积有 1 + 1 = 2 位小数，点上小数点得 ${prod}！`
        };
      }

      case 'md4': {
        const bank = [
          { stem: '用 3 个相同小正方体横着排成一排，从【左面】看过去，能看到几个正方形？', opts: ['1 个正方形', '3 个横排正方形', '2 个竖排正方形', '4 个正方形'], ans: '1 个正方形', exp: '横排 3 个从左侧平视，后面的被第一个完全遮住，只看到 1 个正方形！' },
          { stem: '用 4 个小正方体拼成两层：底层横排 3 个，顶层左边放 1 个。从【上面】俯视看到的形状有几个正方形？', opts: ['横排 3 个正方形', '竖排 2 个正方形', '一共 4 个正方形', '只有 1 个正方形'], ans: '横排 3 个正方形', exp: '顶层那个正好压在底层左边上面，俯视投影后就是横排 3 个正方形！' }
        ];
        const q = pick(bank);
        return { stem: q.stem, options: shuffle(q.opts), answer: q.ans, reason: '概念没懂', explain: q.exp };
      }

      case 'md5': {
        if (rand(0, 1) === 0) {
          const x = rand(4, 18);
          const a = rand(2, 6);
          const b = rand(5, 25);
          const total = a * x + b;
          return {
            stem: `【北师大解方程】天平平衡：${a}x + ${b} = ${total}，未知数 x 等于多少？`,
            options: buildNumericOpts(String(x), [String(x + 2), String(Math.max(1, x - 2)), String(total - b)]),
            answer: String(x),
            reason: '方程漏步骤',
            explain: `两边同时减 ${b} 得 ${a}x = ${total - b}；再两边同时除以 ${a} 得 x = ${x}！代入检验：${a}×${x}+${b}=${total} ✓`
          };
        }
        return {
          stem: '下面四个式子中，哪一个才是真正的【方程】？',
          options: shuffle(['4x - 8 = 20', '3x + 15', '12 + 18 = 30', '5x > 25']),
          answer: '4x - 8 = 20',
          reason: '概念没懂',
          explain: '方程必须同时满足：含有未知数 + 是等式（有等号 =）！'
        };
      }

      default: { // md6 平均数 & 统计图
        const avg = rand(82, 95);
        const d1 = rand(2, 6), d2 = rand(1, 5);
        const s1 = avg - d1, s2 = avg + d1 + d2, s3 = avg - d2;
        return {
          stem: `小宇三次数学小测成绩分别是 ${s1} 分、${s2} 分、${s3} 分，他的【平均分】是多少？`,
          options: buildNumericOpts(`${avg} 分`, [`${avg + 2} 分`, `${avg - 2} 分`, `${s2} 分`]),
          answer: `${avg} 分`,
          reason: '计算马虎',
          explain: `平均数 = 总和 ÷ 份数 = (${s1} + ${s2} + ${s3}) ÷ 3 = ${s1 + s2 + s3} ÷ 3 = ${avg} 分！`
        };
      }
    }
  }

  return { generate };
})();

/* ==================== 16 DEFAULT HIGH-FREQUENCY GRADE 4 MISTAKES ==================== */
window.G4_DEFAULT_MISTAKES = [
  {
    id: 'm1', unitId: 'mu4', term: 'up', subject: 'math', unit: '四上 · 运算律（北师大）',
    stem: '用乘法分配律计算 25 × (4 + 8)，正确的展开步骤和结果是？',
    wrongAns: '25 × 4 + 8 = 108',
    answer: '25 × 4 + 25 × 8 = 300',
    options: ['25 × 4 + 25 × 8 = 300', '25 × 4 + 8 = 108', '25 × 4 × 8 = 800', '25 + 4 + 8 = 37'],
    reason: '运算律用错',
    explain: '分配律口诀“括号里的每个朋友都要和外面相乘”：25×4 + 25×8 = 100 + 200 = 300！',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm2', unitId: 'mu6', term: 'up', subject: 'math', unit: '四上 · 除法（北师大）',
    stem: '用商不变规律算 370 ÷ 50 时，把末尾的 0 同时划掉算出 37 ÷ 5 = 7……2，原题余数应该是？',
    wrongAns: '余 2',
    answer: '余 20（即 7……20）',
    options: ['余 20（即 7……20）', '余 2（即 7……2）', '余 200', '没有余数'],
    reason: '概念没懂',
    explain: '被除数和除数同时除以 10，商不变，但余数缩小了 10 倍，必须乘回 10 变成 20！验算：50×7+20=370！',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm3', unitId: 'mu7', term: 'up', subject: 'math', unit: '四上 · 生活中的负数（北师大）',
    stem: '比较两个冬天气温的高低：-12°C 和 -3°C，哪一个温度更高？',
    wrongAns: '-12°C 更高',
    answer: '-3°C 更高（-3 > -12）',
    options: ['-3°C 更高（-3 > -12）', '-12°C 更高（-12 > -3）', '一样高', '没法比较'],
    reason: '概念没懂',
    explain: '负号后面的数越大代表零下越冷、温度越低！零下 3 度比零下 12 度暖和 9 度。',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm4', unitId: 'mu5', term: 'up', subject: 'math', unit: '四上 · 方向与位置（北师大）',
    stem: '数对 (4, 2) 和数对 (2, 4) 表示的是同一个位置吗？',
    wrongAns: '是同一个位置',
    answer: '不是！(4,2)是第4列第2行，(2,4)是第2列第4行',
    options: ['不是！(4,2)是第4列第2行，(2,4)是第2列第4行', '是同一个位置', '都在第 4 列', '都在第 2 行'],
    reason: '概念没懂',
    explain: '数对铁律【先列后行】：两个数字交换顺序，列和行就全变了！',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm5', unitId: 'md1', term: 'down', subject: 'math', unit: '四下 · 小数的意义和加减法（北师大）',
    stem: '计算 10 - 2.35，竖式对齐后正确答案是？',
    wrongAns: '8.35',
    answer: '7.65',
    options: ['7.65', '8.35', '8.65', '7.75'],
    reason: '计算马虎',
    explain: '把 10 改写为 10.00，小数点对齐连续退位减：10.00 - 2.35 = 7.65！',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm6', unitId: 'md2', term: 'down', subject: 'math', unit: '四下 · 三角形和四边形（北师大）',
    stem: '用长度分别为 4cm、5cm、9cm 的三根小棒，能围成一个三角形吗？',
    wrongAns: '能围成',
    answer: '不能，因为 4 + 5 = 9，两边之和没有大于第三边',
    options: ['不能，因为 4 + 5 = 9，两边之和没有大于第三边', '能围成锐角三角形', '能围成钝角三角形', '只要有三条边都能围成'],
    reason: '概念没懂',
    explain: '三角形三边关系必须严格“大于”（4+5=9 只会平铺重合，撑不起来！）。',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm7', unitId: 'md5', term: 'down', subject: 'math', unit: '四下 · 认识方程（北师大）',
    stem: '判断：式子 “6x + 12” 是方程吗？',
    wrongAns: '是方程',
    answer: '不是方程，因为没有等号（不是等式）',
    options: ['不是方程，因为没有等号（不是等式）', '是方程，因为有未知数 x', '是方程，只要有加号就行', '无法判断'],
    reason: '概念没懂',
    explain: '方程两大缺一不可的条件：① 有未知数；② 必须是等式（带 = 号）！',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm8', unitId: 'md3', term: 'down', subject: 'math', unit: '四下 · 小数乘法（北师大）',
    stem: '把 0.45 的小数点先向右移动两位，再向左移动一位，得到的新数是？',
    wrongAns: '45',
    answer: '4.5',
    options: ['4.5', '45', '0.045', '0.45'],
    reason: '粗心看错题',
    explain: '右移两位 ×100 得 45，再左移一位 ÷10 得 4.5（相当于净右移 1 位）！',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm9', unitId: 'cu2', term: 'up', subject: 'chinese', unit: '四上 · 第 2 单元（人教版）',
    stem: '仿生学对应：飞机雷达的“天线”和“无线电波”分别相当于蝙蝠的什么？',
    wrongAns: '眼睛和翅膀',
    answer: '嘴和超声波',
    options: ['嘴和超声波', '眼睛和翅膀', '耳朵和嘴', '翅膀和声波'],
    reason: '概念没懂',
    explain: '嘴→天线，超声波→无线电波，耳朵→荧光屏！',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm10', unitId: 'cu4', term: 'up', subject: 'chinese', unit: '四上 · 第 4 单元（人教版）',
    stem: '《精卫填海》“炎帝之少女，名曰女娃……以堙于东海”中，“少女”和“堙”的意思分别是？',
    wrongAns: '年轻女孩、淹没',
    answer: '小女儿、填塞',
    options: ['小女儿、填塞', '年轻女孩、淹没', '大女儿、隐藏', '仙女、游泳'],
    reason: '古今异义',
    explain: '文言里“少”=排行最小，“少女”=小女儿；“堙(yīn)”=填塞！',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm11', unitId: 'cu8', term: 'up', subject: 'chinese', unit: '四上 · 第 8 单元（人教版）',
    stem: '《王戎不取道旁李》中“诸儿竞走取之”的“竞走”在古文里意思是？',
    wrongAns: '比赛快走',
    answer: '争着跑过去',
    options: ['争着跑过去', '比赛快走', '慢慢散步', '站在原地'],
    reason: '古今异义',
    explain: '古代“走”指奔跑，“行”才是走路；“竞走”就是争先恐后跑过去！',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm12', unitId: 'cd2', term: 'down', subject: 'chinese', unit: '四下 · 第 2 单元（人教版）',
    stem: '1 纳米到底有多小？《纳米技术就在我们身边》中给出的准确长度是？',
    wrongAns: '一百万分之一米',
    answer: '十亿分之一米',
    options: ['十亿分之一米', '一百万分之一米', '一万分之一米', '一千分之一米'],
    reason: '概念没懂',
    explain: '1 纳米 = 10⁻⁹ 米 = 十亿分之一米！',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm13', unitId: 'cd6', term: 'down', subject: 'chinese', unit: '四下 · 第 6 单元（人教版）',
    stem: '《铁杵成针》“过是溪，逢老媪方磨铁杵”中的“是”和“方”分别解释为？',
    wrongAns: '是的、方向',
    answer: '这、正在',
    options: ['这、正在', '是的、方向', '于是、四方', '对、刚刚'],
    reason: '古今异义',
    explain: '路过【这】条小溪，碰见老奶奶【正在】磨铁棒！',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm14', unitId: 'cd1', term: 'down', subject: 'chinese', unit: '四下 · 第 1 单元（人教版）',
    stem: '辛弃疾《清平乐·村居》“最喜小儿亡赖”中的“亡赖”读音和感情色彩是？',
    wrongAns: 'wáng lài，贬义骂小孩',
    answer: 'wú lài，顽皮淘气（含浓浓喜爱之情）',
    options: ['wú lài，顽皮淘气（含浓浓喜爱之情）', 'wáng lài，贬义骂小孩', 'wú lài，懒惰不干活', 'wáng lài，找不到东西'],
    reason: '古今异义',
    explain: '“亡”通“无”，这里形容小儿子天真顽皮，充满诗人的喜爱！',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm15', unitId: 'md6', term: 'down', subject: 'math', unit: '四下 · 数据的表示和分析（北师大）',
    stem: '要清楚看出某地区一周每天气温的【增减变化趋势】，最适合选用哪一种统计图？',
    wrongAns: '条形统计图',
    answer: '折线统计图',
    options: ['折线统计图', '条形统计图', '画正字表', '纯文字列表'],
    reason: '概念没懂',
    explain: '条形统计图看数量多少，折线统计图既看数量又能一眼看出上升/下降变化趋势！',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm16', unitId: 'mu2', term: 'up', subject: 'math', unit: '四上 · 线与角（北师大）',
    stem: '判断：平角就是一条直线，周角就是一条射线。这种说法对吗？',
    wrongAns: '完全正确',
    answer: '错误！平角和周角都是由一个顶点和两条边组成的角',
    options: ['错误！平角和周角都是由一个顶点和两条边组成的角', '完全正确', '平角对、周角错', '平角错、周角对'],
    reason: '概念没懂',
    explain: '角必须有顶点和两条射线边！平角是两条边成一条直线，周角是两条边重合在一起。',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm17', unitId: 'eu5', term: 'up', subject: 'english', unit: '四上 · Unit 5（仁爱版）',
    stem: '仁爱英语拼写易错题：“四十”的正确英文拼写是哪一个？',
    wrongAns: 'fourty',
    answer: 'forty',
    options: ['forty', 'fourty', 'fortty', 'fourteen'],
    reason: '拼写易错',
    explain: '记住陷阱：four 有 u，fourteen 有 u，唯独四十 forty 没有 u！',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm18', unitId: 'ed3', term: 'down', subject: 'english', unit: '四下 · Unit 3（仁爱版）',
    stem: '仁爱英语单复数易错：“农场上有 8 只绵羊”应该写作？',
    wrongAns: 'eight sheeps',
    answer: 'eight sheep',
    options: ['eight sheep', 'eight sheeps', 'eight sheepes', 'a sheep'],
    reason: '语法易错',
    explain: 'sheep（绵羊）单复数同形，8 只绵羊依然写 eight sheep，不加 s！',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm19', unitId: 'ed4', term: 'down', subject: 'english', unit: '四下 · Unit 4（仁爱版）',
    stem: 'It\'s time ______ English class. / It\'s time ______ go to bed. 两空依次应填？',
    wrongAns: 'to, for',
    answer: 'for, to',
    options: ['for, to', 'to, for', 'for, for', 'to, to'],
    reason: '语法易错',
    explain: '口诀：for + 名词（English class），to + 动词原形（go to bed）！',
    repairCount: 0, createdAt: '2026-12-14'
  },
  {
    id: 'm20', unitId: 'ed6', term: 'down', subject: 'english', unit: '四下 · Unit 6（仁爱版）',
    stem: '时间介词填空：We have science ______ 9:00 ______ Wednesday ______ spring.',
    wrongAns: 'in, at, on',
    answer: 'at, on, in',
    options: ['at, on, in', 'in, on, at', 'on, at, in', 'at, in, on'],
    reason: '语法易错',
    explain: '时刻用 at（at 9:00），星期用 on（on Wednesday），季节用 in（in spring）！',
    repairCount: 0, createdAt: '2026-12-14'
  }
];
