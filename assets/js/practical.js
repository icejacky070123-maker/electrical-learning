/* ============ 实操页：标签页、隐患互动、K3 项目与自测 ============ */
(function () {
  "use strict";

  const CHECKS = [
    { key: "power", text: "已确认停电、验电、放电，并挂好标示牌" },
    { key: "gloves", text: "绝缘手套、绝缘靴在试验有效期内，无破损" },
    { key: "helmet", text: "安全帽帽壳完好，下颏带已系紧" },
    { key: "tester", text: "验电器已自检，电压等级与被测设备匹配" },
    { key: "drawing", text: "接线前核对图纸、线号和端子编号" },
    { key: "circuit", text: "主电路与控制电路分清，自锁、互锁接法正确" },
    { key: "short", text: "通电前用万用表检查相间、相对地无短路" },
    { key: "pe", text: "配电箱 N 排与 PE 排分开，PE 线连接可靠" },
    { key: "rcd", text: "漏保试验按钮动作正常，参数匹配" },
    { key: "tools", text: "工具清点完毕，设备内无遗留" },
    { key: "firstaid", text: "急救时先断电、后接触，绝不直接拉人" },
    { key: "fire", text: "电气火灾先断电，选用干粉或二氧化碳灭火器" }
  ];

  const HAZARDS = {
    1: {
      title: "配电箱门敞开，带电端子外露",
      location: "左侧配电箱",
      basis: "屏护缺失；带电部分应封闭在箱体内，箱门应完好并上锁。",
      fix: "停电后检查箱门、门锁和闭锁装置；无法停电时设置遮栏和警示，禁止人员靠近。"
    },
    2: {
      title: "临时电缆拖地并泡在水里",
      location: "地面蓝色电缆与积水处",
      basis: "临时线路应埋地或架空，严禁沿地面明拖、泡水或被车辆碾压。",
      fix: "停电后把电缆架空或穿管保护，排除积水，检查绝缘；破损电缆更换。"
    },
    3: {
      title: "三孔插座 PE 孔未接，外壳有破损",
      location: "右侧墙面插座",
      basis: "插座应左零右火上接地；PE 线缺失会使设备外壳失去保护。",
      fix: "停电后补接黄绿双色 PE 线，更换破损插座，测量接地导通和绝缘。"
    },
    4: {
      title: "两台设备共用一个开关（一闸多机）",
      location: "中部两台设备之间的开关",
      basis: "每台设备应有专用开关箱，做到“一机一闸一漏一箱”，便于单独隔离。",
      fix: "为每台设备设置独立开关和漏保；无法整改时停止使用并挂牌。"
    },
    5: {
      title: "熔断器用铜丝代替熔体",
      location: "配电箱内 FU",
      basis: "熔体规格经过计算，铜丝不能按原规格熔断，会使短路保护失效。",
      fix: "停电后更换同规格合格熔体，查明熔断原因，严禁铜丝、铁丝代替。"
    },
    6: {
      title: "湿手操作，未戴绝缘手套",
      location: "右侧操作人员",
      basis: "潮湿会显著降低人体电阻；应按作业要求佩戴绝缘防护用品。",
      fix: "停止操作，擦干双手，戴合格绝缘手套；潮湿场所使用安全电压和漏保。"
    },
    7: {
      title: "灭火器被杂物遮挡，类型不清",
      location: "右下角灭火器",
      basis: "灭火器应设置在明显、便于取用的位置，不得被遮挡；电气火灾应选干粉或二氧化碳。",
      fix: "清理通道，检查压力表和有效期，确认适用类型并设置标识。"
    },
    8: {
      title: "配电箱前堆放杂物，操作通道堵塞",
      location: "配电箱前方",
      basis: "配电箱前应留有操作和检修空间，不得堆放易燃物或杂物。",
      fix: "清理通道，保持箱前净空；设置警示，禁止在配电箱周围堆物。"
    }
  };

  const K3_PROJECTS = [
    {
      id: "k3-1",
      title: "三相异步电动机单向连续运转接线（带点动控制）",
      tag: "接线 · 控制",
      summary: "主电路 QF→KM→FR→M；控制回路实现连续运行和点动。",
      diagram: '<svg viewBox="0 0 620 220" role="img" aria-label="单向连续运转带点动控制示意图"><g fill="none" stroke="#223149" stroke-width="3"><path d="M30 110h40M70 80v60M70 80h35M70 140h35"/><rect x="105" y="62" width="45" height="36"/><text x="112" y="85" font-size="12" fill="#223149" stroke="none">KM</text><rect x="170" y="62" width="45" height="36"/><text x="177" y="85" font-size="12" fill="#223149" stroke="none">FR</text><circle cx="270" cy="80" r="24"/><text x="264" y="85" font-size="13" fill="#223149" stroke="none">M</text><path d="M150 80h20M215 80h31M215 140h55v-36"/><path d="M330 40h210M330 70h50M380 70v-30M380 40h160M540 40v30M380 70h160M380 100h30M410 100h40"/><text x="340" y="24" font-size="12" fill="#223149" stroke="none">控制电源</text><text x="336" y="66" font-size="11" fill="#6e7787" stroke="none">SB1 停止</text><text x="430" y="66" font-size="11" fill="#6e7787" stroke="none">SB2 连续启动 + KM 自锁</text><text x="380" y="126" font-size="11" fill="#6e7787" stroke="none">SB3 点动（按考点图纸实现）</text></g></svg>',
      points: [
        "主电路按 QF→KM 主触点→FR 热元件→电动机接线，PE 线接电机外壳。",
        "连续运行：启动按钮与 KM 常开辅助触点并联，实现自锁。",
        "点动：按考点图纸实现“按下运行、松开停止”，常见做法是用复合按钮切断自锁回路；不要凭记忆改线。",
        "停止按钮、FR 常闭触点串在控制回路；热继电器整定值按电机铭牌电流。",
        "通电前用万用表查相间、相对地短路；先点动，再连续试车。"
      ],
      check: ["主电路 QF/KM/FR/M 顺序正确", "自锁触点与启动按钮并联", "点动功能按下运行、松开停止", "FR 常闭触点串入控制回路", "通电前查短路并先点动"]
    },
    {
      id: "k3-2",
      title: "三相异步电动机正反转运行接线及安全操作",
      tag: "接线 · 互锁",
      summary: "交换任意两相；按钮互锁 + 接触器互锁，防止电源短路。",
      diagram: '<svg viewBox="0 0 620 230" role="img" aria-label="正反转主电路示意图"><g fill="none" stroke="#223149" stroke-width="3"><path d="M40 40h60M40 70h60M40 100h60M100 40v90M100 40h35M100 70h35M100 100h35"/><rect x="140" y="24" width="55" height="28"/><text x="149" y="44" font-size="11" fill="#223149" stroke="none">KM1</text><rect x="140" y="86" width="55" height="28"/><text x="149" y="106" font-size="11" fill="#223149" stroke="none">KM2</text><path d="M195 38h100M195 100h100M295 38v62M295 38h30M295 100h30M325 38v62"/><circle cx="370" cy="70" r="24"/><text x="364" y="75" font-size="13" fill="#223149" stroke="none">M</text><path d="M240 38v20M240 100v-20M240 58h55M240 82h55"/><text x="250" y="54" font-size="10" fill="#e9693c" stroke="none">交换两相</text><text x="420" y="50" font-size="12" fill="#6e7787" stroke="none">双重互锁</text><text x="420" y="72" font-size="12" fill="#6e7787" stroke="none">按钮 + 接触器</text></g></svg>',
      points: [
        "反转接触器交换主电路任意两相，不能只交换控制线。",
        "正转接触器常闭辅助触点串入反转线圈，反转常闭串入正转线圈。",
        "正转/反转启动按钮的常闭触点互相串入对方回路，形成按钮互锁。",
        "停止按钮、FR 常闭触点串在总控制回路；两个接触器必须互锁。",
        "试车前确认相序和电机转向；需要改变转向时先停机。"
      ],
      check: ["反转主电路交换了两相", "两个接触器常闭触点互锁", "按钮常闭触点互锁", "停止和 FR 常闭串入总回路", "试车时先点动确认转向"]
    },
    {
      id: "k3-3",
      title: "单相电能表带照明灯的安装及接线",
      tag: "计量 · 照明",
      summary: "电能表按表盖图接线，火线进开关，零线进灯座。",
      diagram: '<svg viewBox="0 0 620 220" role="img" aria-label="单相电能表带照明灯示意图"><g fill="none" stroke="#223149" stroke-width="3"><rect x="50" y="40" width="130" height="100" rx="6"/><text x="78" y="92" font-size="13" fill="#223149" stroke="none">kWh</text><text x="62" y="168" font-size="10" fill="#6e7787" stroke="none">接线以表盖图为准</text><path d="M180 60h50M180 90h50M180 120h50"/><rect x="245" y="46" width="40" height="28"/><text x="250" y="65" font-size="10" fill="#223149" stroke="none">QF</text><rect x="315" y="46" width="45" height="28"/><text x="320" y="65" font-size="10" fill="#223149" stroke="none">开关</text><circle cx="445" cy="60" r="22"/><text x="438" y="66" font-size="12" fill="#223149" stroke="none">灯</text><path d="M360 60h63M467 60h40M507 60v40M507 100h-80v-40"/><path d="M230 120h280v40H230z" stroke-dasharray="4 4"/><text x="300" y="145" font-size="11" fill="#6e7787" stroke="none">N 线直接进灯座；开关控制 L</text></g></svg>',
      points: [
        "单相电能表直接接入式的端子排列随型号不同，必须按表盖接线图接线，不能只背“1、2、3、4”。",
        "常见直接接入式为 1 火进、2 火出、3 零进、4 零出；以考点表计为准。",
        "火线进开关，开关出线接灯座中心；零线直接接灯座螺纹口。",
        "接线前断电、验电；端子螺丝压紧，线芯不外露；通电前检查短路。",
        "通电后观察表计转向/计量是否正常，灯开关是否控制火线。"
      ],
      check: ["按表盖接线图核对端子", "火线进开关、零线进灯座", "螺口灯座中心接火线", "端子压紧、无铜丝外露", "通电前查短路并确认漏保"]
    },
    {
      id: "k3-4",
      title: "带熔断器（断路器）、仪表、电流互感器的电动机控制电路接线",
      tag: "CT · 仪表",
      summary: "主电路带 CT，二次侧接电流表；CT 二次不得开路。",
      diagram: '<svg viewBox="0 0 640 230" role="img" aria-label="电流互感器与电流表接线示意图"><g fill="none" stroke="#223149" stroke-width="3"><path d="M30 60h60v110M60 60h45M60 85h45M60 110h45"/><rect x="105" y="45" width="50" height="28"/><text x="112" y="64" font-size="10" fill="#223149" stroke="none">QF</text><rect x="175" y="45" width="50" height="28"/><text x="182" y="64" font-size="10" fill="#223149" stroke="none">KM</text><circle cx="285" cy="110" r="24"/><text x="279" y="115" font-size="13" fill="#223149" stroke="none">M</text><path d="M225 60h40v25M225 85h40v25M265 85h-40M285 134v40M265 174h40"/><path d="M105 110h55M160 110h80" stroke-width="2"/><text x="330" y="65" font-size="11" fill="#6e7787" stroke="none">CT 二次侧：不得开路</text><text x="330" y="90" font-size="11" fill="#6e7787" stroke="none">一端接地，电流表串联</text><circle cx="470" cy="110" r="28"/><text x="463" y="116" font-size="13" fill="#223149" stroke="none">A</text><path d="M420 110h22M498 110h40"/></g></svg>',
      points: [
        "主电路经 QF、KM 主触点、FR 热元件到电动机；CT 一次侧串入被测相。",
        "电流互感器二次侧不得开路；开路会产生危险高电压。",
        "CT 二次侧一端应可靠接地，电流表/仪表串联接入，极性按图纸。",
        "接线前断电、验电、放电；CT 二次端子要短接后再拆表（按规程）。",
        "通电后核对电流表指示、CT 变比和电机转向；异常立即断电。"
      ],
      check: ["CT 一次侧串入被测相", "CT 二次侧未开路", "二次侧一端接地", "电流表串联、极性正确", "通电前检查并核对变比"]
    },
    {
      id: "k3-5",
      title: "导线的连接",
      tag: "工艺 · 绝缘",
      summary: "不伤线芯、连接牢固、绝缘恢复可靠。",
      diagram: '<svg viewBox="0 0 620 180" role="img" aria-label="导线连接示意图"><g fill="none" stroke="#223149" stroke-width="4"><path d="M50 80h180M230 80h160M390 80h180"/><path d="M230 80c20-35 60-35 80 0s60 35 80 0" stroke="#e9693c" stroke-width="5"/></g><text x="60" y="60" font-size="11" fill="#6e7787">剥线不伤芯</text><text x="245" y="40" font-size="11" fill="#e9693c">缠绕/压接</text><text x="430" y="60" font-size="11" fill="#6e7787">绝缘胶带半叠压</text></svg>',
      points: [
        "剥线钳按线径选孔，剥线长度适中，不伤线芯、不断股。",
        "单股铜线直线连接缠绕 5～7 圈，端头压紧；T 形分支紧密缠绕。",
        "多股线先拧紧，再压接端子或搪锡；铜铝不能直接连接。",
        "绝缘胶带半叠压，覆盖两端完好绝缘层各 20～30 mm。",
        "连接后拉拽检查机械强度，测绝缘电阻，盒内留有余量。"
      ],
      check: ["剥线不伤线芯", "缠绕/压接牢固", "铜铝未直接连接", "绝缘胶带半叠压到位", "拉拽和绝缘检查合格"]
    },
    {
      id: "k3-6",
      title: "低压配电柜的电气安全操作及运行维护",
      tag: "配电柜 · 运维",
      summary: "先安全隔离，再检查；不带电开门、不擅自操作。",
      diagram: '<svg viewBox="0 0 620 220" role="img" aria-label="低压配电柜示意图"><g fill="none" stroke="#223149" stroke-width="3"><rect x="90" y="30" width="300" height="150" rx="4"/><path d="M120 30v150M180 30v150M240 30v150M300 30v150M360 30v150"/><rect x="130" y="50" width="35" height="50"/><rect x="190" y="50" width="35" height="50"/><circle cx="145" cy="125" r="10"/><circle cx="205" cy="125" r="10"/><path d="M400 80h80M400 120h80M400 160h80" stroke="#e9693c" stroke-width="2"/><text x="420" y="70" font-size="11" fill="#6e7787">L1/L2/L3</text><text x="420" y="188" font-size="11" fill="#6e7787">PE 排独立</text><text x="110" y="205" font-size="11" fill="#6e7787">N 排与 PE 排分开</text></g></svg>',
      points: [
        "操作前核对柜号、回路名称和状态；戴绝缘手套、护目镜，站在绝缘垫上。",
        "停电、验电、放电、装接地线、挂牌上锁；确认无电压后再开门检修。",
        "运行检查看电压/电流/功率因数、指示灯、异响、异味、过热、放电痕迹。",
        "检查母排、端子、断路器触头是否过热、松动、氧化；按周期紧固和清扫。",
        "严禁带电开门、带电插拔、带负荷拉隔离开关；异常先断电再处理。"
      ],
      check: ["核对柜号和回路", "停电验电放电挂牌", "佩戴绝缘防护用品", "检查过热/异响/放电痕迹", "N 排 PE 排分开且连接可靠"]
    },
    {
      id: "k3-7",
      title: "临时用电系统的设置",
      tag: "TN-S · 三级配电",
      summary: "TN-S、三级配电、两级保护、一机一闸一漏一箱。",
      diagram: '<svg viewBox="0 0 660 230" role="img" aria-label="临时用电三级配电示意图"><g fill="none" stroke="#223149" stroke-width="3"><rect x="30" y="70" width="90" height="70"/><text x="45" y="110" font-size="11" fill="#223149" stroke="none">总配电箱</text><rect x="190" y="70" width="100" height="70"/><text x="205" y="110" font-size="11" fill="#223149" stroke="none">分配电箱</text><rect x="360" y="55" width="90" height="50"/><text x="370" y="85" font-size="10" fill="#223149" stroke="none">开关箱</text><rect x="360" y="125" width="90" height="50"/><text x="370" y="155" font-size="10" fill="#223149" stroke="none">开关箱</text><circle cx="540" cy="80" r="18"/><text x="535" y="85" font-size="11" fill="#223149" stroke="none">M</text><circle cx="540" cy="150" r="18"/><text x="535" y="155" font-size="11" fill="#223149" stroke="none">M</text><path d="M120 105h70M290 105h70M450 80h72M450 150h72"/><text x="205" y="200" font-size="11" fill="#6e7787" stroke="none">总箱漏保 + 开关箱漏保；PE 线全程独立</text></g></svg>',
      points: [
        "采用 TN-S 三相五线制，PE 线与 N 线从总配电箱起分开，PE 不装开关/熔断器。",
        "三级配电：总配电箱→分配电箱→开关箱；开关箱与设备距离不宜超过 3 m。",
        "两级漏保：总箱和开关箱均设漏保；开关箱 ≤30 mA/0.1 s，潮湿场所 15 mA/0.1 s。",
        "一机一闸一漏一箱；配电箱防雨、防尘、上锁，N 排/PE 排分开。",
        "电缆埋地或架空，不拖地、不泡水；设备金属外壳接 PE；送电前查绝缘和漏保试验。"
      ],
      check: ["TN-S 三相五线，PE 独立", "三级配电箱设置正确", "开关箱与设备 ≤3 m", "两级漏保参数正确", "一机一闸一漏一箱"]
    }
  ];

  const MINI_QUIZZES = {
    k1: [
      { q: "检修作业中确认低压设备无电压，应优先使用？", options: ["氖泡试电笔点一下", "电压等级匹配且合格的低压验电器，逐相验电", "万用表电阻档", "看指示灯熄灭"], answer: 1, exp: "应用合格低压验电器，先在有电处验证，逐相验电并复核。" },
      { q: "氖泡试电笔不发光，说明设备一定没有电压。", options: ["正确", "错误"], answer: 1, exp: "试电笔受人体回路、环境和绝缘影响，不能作为确认无电压的唯一依据。" },
      { q: "绝缘手套使用前应如何检查？", options: ["只看颜色", "充气检查并查看试验有效期", "用水浸湿", "不需要检查"], answer: 1, exp: "绝缘手套应充气检查无漏气、破损，并在试验有效期内。" },
      { q: "佩戴安全帽时，下颏带应？", options: ["系紧", "松开", "拆掉", "放在帽内"], answer: 0, exp: "安全帽下颏带应系紧，才能起到防护作用。" },
      { q: "选择安全用具时，首先要考虑什么？", options: ["价格", "颜色", "作业电压、环境和测量对象", "品牌"], answer: 2, exp: "器具必须与电压等级、作业环境和测量对象匹配。" }
    ],
    k2: [
      { q: "配电箱前堆放杂物，主要风险是什么？", options: ["影响美观", "操作通道堵塞，故障时无法及时断电", "增加电压", "降低功率"], answer: 1, exp: "配电箱前应保持操作和检修空间，不能堆物。" },
      { q: "三孔插座上方 PE 孔未接线，可能造成什么后果？", options: ["电压升高", "设备外壳漏电时失去保护", "电表反转", "功率因数降低"], answer: 1, exp: "PE 线缺失会使设备外壳失去接地保护，漏电时可能触电。" },
      { q: "熔断器用铜丝代替熔体，会导致什么？", options: ["短路保护失效", "漏电保护更灵敏", "电压更稳定", "电流变小"], answer: 0, exp: "铜丝不能按原规格熔断，短路时导线可能先烧毁。" },
      { q: "临时电缆泡在水里，主要风险是什么？", options: ["绝缘损坏导致触电或短路", "电缆变轻", "电压下降", "电表停走"], answer: 0, exp: "电缆应埋地或架空，不能拖地、泡水或被碾压。" },
      { q: "一闸多机的主要问题是什么？", options: ["不能单独隔离检修", "设备转速变快", "电压升高", "漏保更灵敏"], answer: 0, exp: "每台设备应有专用开关箱，便于单独隔离和故障处理。" }
    ],
    k3: [
      { q: "三相异步电动机正反转，应交换主电路的几根相线？", options: ["一根", "任意两根", "三根", "零线"], answer: 1, exp: "交换任意两相改变相序；交换三根等于没改变。" },
      { q: "自锁触点应与什么并联？", options: ["停止按钮", "启动按钮", "热继电器", "电源开关"], answer: 1, exp: "自锁触点与启动按钮并联，松开按钮后线圈继续得电。" },
      { q: "星三角启动适用于哪种电动机？", options: ["正常运行为星形接法", "正常运行为三角形接法", "所有单相电机", "所有直流电机"], answer: 1, exp: "只适用于正常运行为三角形接法、额定电压匹配的电动机。" },
      { q: "电流互感器二次侧在运行中能否开路？", options: ["可以", "不得开路", "无所谓", "短接即可"], answer: 1, exp: "CT 二次开路会产生危险高电压，二次侧不得开路。" },
      { q: "单相电能表接线最重要的依据是什么？", options: ["颜色", "表盖接线图", "经验", "线径"], answer: 1, exp: "不同型号端子排列不同，必须按表盖接线图接线。" }
    ],
    k4: [
      { q: "触电急救的第一步是？", options: ["做心肺复苏", "使触电者脱离电源", "喂水", "拍照"], answer: 1, exp: "先脱离电源，再判断意识呼吸、呼救和施救。" },
      { q: "成人心肺复苏按压与通气比例是？", options: ["15∶2", "30∶2", "10∶1", "5∶1"], answer: 1, exp: "成人 CPR 按压通气比为 30∶2。" },
      { q: "电气火灾应首先做什么？", options: ["用水灭火", "切断电源", "开窗", "乘电梯"], answer: 1, exp: "先断电，再用干粉或二氧化碳灭火。" },
      { q: "未断电时扑救电气火灾，可选用？", options: ["水", "泡沫", "干粉或二氧化碳", "湿毛巾"], answer: 2, exp: "干粉和二氧化碳不导电；水和泡沫未断电时禁用。" },
      { q: "AED 分析心律时，应？", options: ["继续按压", "所有人离开患者身体", "喂水", "扶起患者"], answer: 1, exp: "分析心律和放电时所有人离开，放电后立即继续心肺复苏。" }
    ]
  };

  function initTabs() {
    const tabs = document.querySelectorAll("[data-tab]");
    const panels = document.querySelectorAll(".tab-panel");

    function activate(name, updateHash) {
      tabs.forEach(function (tab) {
        const on = tab.getAttribute("data-tab") === name;
        tab.classList.toggle("active", on);
        tab.setAttribute("aria-selected", on ? "true" : "false");
      });
      panels.forEach(function (panel) {
        panel.classList.toggle("active", panel.id === "panel-" + name);
      });
      if (updateHash) DGIcons.replaceUrl(name === "emergency" ? "#firstaid" : "#" + name);
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        activate(tab.getAttribute("data-tab"), true);
        const main = document.querySelector(".prac-layout");
        if (main) {
          const top = main.getBoundingClientRect().top + window.pageYOffset - 100;
          window.scrollTo({ top: top, behavior: "smooth" });
        }
      });
    });

    if (location.hash === "#firstaid" || location.hash === "#emergency") activate("emergency", false);
    else if (location.hash === "#hazard") activate("hazard", false);
    else if (location.hash === "#operate") activate("operate", false);
    else if (location.hash === "#use") activate("use", false);
  }

  function initChecks() {
    const list = document.getElementById("checkList");
    if (!list) return;
    const saved = DG.getChecks();

    list.innerHTML = CHECKS.map(function (item) {
      const checked = !!saved[item.key];
      return '<label class="check-item"><input type="checkbox" data-check="' + item.key + '"' + (checked ? " checked" : "") + '><span>' + item.text + "</span></label>";
    }).join("");

    function update() {
      const boxes = Array.prototype.slice.call(list.querySelectorAll("input"));
      const done = boxes.filter(function (b) { return b.checked; }).length;
      document.getElementById("checkCount").textContent = done + " / " + boxes.length;
      document.getElementById("checkBar").style.width = Math.round((done / boxes.length) * 100) + "%";
    }

    list.querySelectorAll("input").forEach(function (box) {
      box.addEventListener("change", function () {
        DG.setCheck(box.getAttribute("data-check"), box.checked);
        update();
      });
    });

    document.getElementById("resetChecks").addEventListener("click", function () {
      list.querySelectorAll("input").forEach(function (box) {
        box.checked = false;
        DG.setCheck(box.getAttribute("data-check"), false);
      });
      update();
      DGIcons.toast("检查清单已重置");
    });

    update();
  }

  function initHazards() {
    const scene = document.getElementById("hazardScene");
    const detail = document.getElementById("hazardDetail");
    const list = document.getElementById("hazardList");
    if (!scene || !detail) return;
    const found = new Set();

    function renderList() {
      list.innerHTML = Object.keys(HAZARDS).map(function (key) {
        const h = HAZARDS[key];
        return '<div class="hazard-list-item"><b>' + key + "</b><div><strong>" + h.title + "</strong><p>" + h.location + "；依据：" + h.basis + "；排除：" + h.fix + "</p></div></div>";
      }).join("");
    }

    function show(key) {
      const h = HAZARDS[key];
      if (!h) return;
      found.add(String(key));
      scene.querySelectorAll(".hotspot").forEach(function (b) {
        if (b.getAttribute("data-hazard") === String(key)) b.classList.add("found");
      });
      document.getElementById("hazardFound").textContent = found.size;
      detail.innerHTML = "<strong>" + key + " · " + h.title + "</strong><p><b>位置：</b>" + h.location + "</p><p><b>依据：</b>" + h.basis + "</p><p><b>排除：</b>" + h.fix + "</p><span class=\"tag orange\">练习图 · 非官方考题</span>";
    }

    scene.querySelectorAll("[data-hazard]").forEach(function (btn) {
      btn.addEventListener("click", function () { show(btn.getAttribute("data-hazard")); });
    });
    document.getElementById("revealHazards").addEventListener("click", function () {
      Object.keys(HAZARDS).forEach(function (k) {
        found.add(String(k));
        scene.querySelectorAll(".hotspot").forEach(function (b) {
          if (b.getAttribute("data-hazard") === k) b.classList.add("found");
        });
      });
      document.getElementById("hazardFound").textContent = found.size;
      detail.innerHTML = "<strong>全部隐患已展开</strong><p>对照下方列表，检查自己是否漏掉了“电、线、设备、环境、人”中的某一类。</p>";
      renderList();
    });
    document.getElementById("resetHazards").addEventListener("click", function () {
      found.clear();
      scene.querySelectorAll(".hotspot").forEach(function (b) { b.classList.remove("found"); });
      document.getElementById("hazardFound").textContent = "0";
      detail.innerHTML = "<strong>点击编号开始</strong><p>每个隐患都会给出位置、判断依据和排除思路。练习图不是官方考题。</p>";
      list.innerHTML = "";
    });
  }

  function renderK3() {
    const box = document.getElementById("k3Projects");
    if (!box) return;
    box.innerHTML = K3_PROJECTS.map(function (p, idx) {
      return '<details class="project-card"' + (idx === 0 ? " open" : "") + '>' +
        '<summary><span class="project-no">' + String(idx + 1).padStart(2, "0") + '</span>' +
          '<span class="project-title"><strong>' + p.title + "</strong><small>" + p.summary + "</small></span>" +
          '<span class="tag teal">' + p.tag + "</span></summary>" +
        '<div class="project-body">' +
          '<div class="project-diagram">' + p.diagram + "</div>" +
          '<div class="project-points"><h4>考核要点</h4><ul>' + p.points.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div>" +
          '<div class="project-checks"><h4>自检清单 <span class="tag">练习用</span></h4>' + p.check.map(function (x, i) {
            const key = p.id + "-" + i;
            const on = !!DG.getChecks()[key];
            return '<label class="check-item"><input type="checkbox" data-k3check="' + key + '"' + (on ? " checked" : "") + '><span>' + x + "</span></label>";
          }).join("") + "</div>" +
          '<p class="source-note">依据：59号 4.2.3.3/5.2.3.3；具体评分表、设备和时限以当次考点为准。自检清单为本站练习用。</p>' +
        "</div></details>";
    }).join("");
    box.querySelectorAll("[data-k3check]").forEach(function (boxEl) {
      boxEl.addEventListener("change", function () {
        DG.setCheck(boxEl.getAttribute("data-k3check"), boxEl.checked);
      });
    });
  }

  function renderMiniQuiz(id, questions) {
    const box = document.getElementById(id);
    if (!box) return;
    box.innerHTML = '<div class="mini-quiz"><div class="mini-quiz-head"><span class="tag orange">练习用 · 非官方题库</span><span>共 ' + questions.length + ' 题</span></div>' +
      questions.map(function (q, qi) {
        return '<div class="mq-item" data-q="' + qi + '"><p class="mq-q"><b>' + (qi + 1) + ".</b> " + q.q + "</p><div class=\"mq-options\">" +
          q.options.map(function (opt, oi) {
            return '<label class="mq-option"><input type="radio" name="' + id + "-" + qi + '" value="' + oi + '"><span>' + opt + "</span></label>";
          }).join("") + "</div></div>";
      }).join("") +
      '<div class="mq-actions"><button class="btn btn-primary btn-sm" type="button" data-submit="' + id + '">提交自测</button><span class="mq-score" id="' + id + '-score"></span></div>' +
      '<div id="' + id + '-result"></div></div>';

    const submit = box.querySelector("[data-submit]");
    submit.addEventListener("click", function () {
      let correct = 0;
      questions.forEach(function (q, qi) {
        const item = box.querySelector('.mq-item[data-q="' + qi + '"]');
        const picked = item.querySelector('input[name="' + id + "-" + qi + '"]:checked');
        const val = picked ? Number(picked.value) : -1;
        const ok = val === q.answer;
        if (ok) correct += 1;
        item.querySelectorAll(".mq-option").forEach(function (label, oi) {
          label.classList.add("disabled");
          if (oi === q.answer) label.classList.add("correct");
          if (val === oi && !ok) label.classList.add("wrong");
          const input = label.querySelector("input");
          if (input) input.disabled = true;
        });
        item.querySelectorAll(".mq-option input").forEach(function (inp) { inp.disabled = true; });
        if (!item.querySelector(".mq-explain")) {
          const div = document.createElement("div");
          div.className = "mq-explain" + (ok ? "" : " bad");
          div.innerHTML = "<strong>" + (ok ? "答对" : "答错") + "</strong> 正确答案：" + q.options[q.answer] + "。" + q.exp;
          item.appendChild(div);
        }
      });
      document.getElementById(id + "-score").textContent = "答对 " + correct + " / " + questions.length;
      submit.disabled = true;
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTabs();
    initChecks();
    initHazards();
    renderK3();
    renderMiniQuiz("quiz-k1", MINI_QUIZZES.k1);
    renderMiniQuiz("quiz-k2", MINI_QUIZZES.k2);
    renderMiniQuiz("quiz-k3", MINI_QUIZZES.k3);
    renderMiniQuiz("quiz-k4", MINI_QUIZZES.k4);
  });
})();
