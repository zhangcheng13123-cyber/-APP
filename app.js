/* 轻哨 · 老人跌倒守护 APP 交互原型（纯前端、无外部依赖，可直接静态预览）
   界面面向家属：首页先回答“现在是否安全”，告警页三步完成处理，档案与设置只保留看得懂的信息。 */
const state = {
  tab: "monitor",
  selectedElder: "E0001",
  alarmDetail: false,
  accepted: false,
  archived: false,
  conclusion: "",
  isFalse: 0,
  thresholdHigh: 0.80,
  thresholdMid: 0.85,
  toast: ""
};

const elders = [
  { id: "E0001", name: "陈东立", relation: "祖父", age: 78, tone: "t1", room: "客厅", dev: "D-00021", risk: "高",
    online: true, heartbeat: "08:12", born: "1948-06-12", address: "惠州市惠城区 · 3 栋 402",
    guardian: "张玮城（主监护）", fps: 20, res: "0.05 m", baseline: "2.4 dB", fw: "v2.3.1" },
  { id: "E0002", name: "曾家明", relation: "外祖母", age: 74, tone: "t2", room: "卧室", dev: "D-00022", risk: "中",
    online: true, heartbeat: "08:12", born: "1952-11-03", address: "惠州市惠城区 · 3 栋 402",
    guardian: "张玮城（主监护）", fps: 15, res: "0.08 m", baseline: "1.8 dB", fw: "v2.3.1" },
  { id: "E0003", name: "王锦城", relation: "祖父", age: 81, tone: "t3", room: "卫生间", dev: "D-00023", risk: "高",
    online: false, heartbeat: "08:09", born: "1945-02-20", address: "惠州市惠城区 · 3 栋 402",
    guardian: "张玮城（主监护）", fps: 25, res: "0.03 m", baseline: "6.1 dB", fw: "v2.3.1" }
];

const events = [
  { id: "F20261226001", elderId: "E0001", when: "今天 08:12", place: "客厅", act: "疑似跌倒", sub: "可能性很高",
    state: "pending", pose: "向前摔倒", height: "约 1.3 米", conf: "96%", accel: "9.4 m/s²", micro: "21.6 dB", impact: "28.4 dB" },
  { id: "F20261221003", elderId: "E0003", when: "12 月 21 日 21:07", place: "卫生间", act: "疑似跌倒", sub: "已确认，老人安好", state: "done" },
  { id: "F20261218002", elderId: "E0001", when: "12 月 18 日 14:35", place: "客厅", act: "从沙发滑落", sub: "已确认是误报", state: "false" }
];

const today = [
  { t: "08:12", text: "起床活动", tag: "正常", pill: "ok", dot: "" },
  { t: "07:35", text: "在卫生间停留 6 分钟", tag: "留意", pill: "warn", dot: "watch" },
  { t: "03:20", text: "夜间离床走动", tag: "已记录", pill: "muted", dot: "info" }
];

const monthRows = [
  { id: "E0001", count: 3, miss: 1, avg: "1.4" },
  { id: "E0002", count: 1, miss: 0, avg: "1.1" },
  { id: "E0003", count: 2, miss: 1, avg: "2.0" }
];

const ICON = {
  pulse: '<path d="M2.5 12h3.8l2.4-6.5 4.4 13 2.3-6.5h6.1"/>',
  bell: '<path d="M18 8.5a6 6 0 0 0-12 0c0 6.5-2.6 8.5-2.6 8.5h17.2S18 15 18 8.5Z"/><path d="M13.8 20.5a2 2 0 0 1-3.6 0"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="3.2"/><circle cx="9" cy="11" r="2"/><path d="M6.2 16c.7-1.7 4.9-1.7 5.6 0"/><path d="M15.5 10.5h3"/><path d="M15.5 14h2.2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5v-1a6 6 0 0 1 6-6h3a6 6 0 0 1 6 6v1"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  arrow: '<path d="M5 12h13"/><path d="m13 6 6 6-6 6"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  phone: '<path d="M21 16.9v2.6a1.6 1.6 0 0 1-1.8 1.6 17.5 17.5 0 0 1-7.6-2.7 17 17 0 0 1-5.2-5.2A17.5 17.5 0 0 1 3.7 5.6 1.6 1.6 0 0 1 5.3 3.8h2.6a1.6 1.6 0 0 1 1.6 1.4c.1.9.3 1.8.6 2.6a1.6 1.6 0 0 1-.4 1.7L8.6 10.6a14 14 0 0 0 5 5l1.1-1.1a1.6 1.6 0 0 1 1.7-.4c.8.3 1.7.5 2.6.6A1.6 1.6 0 0 1 21 16.9Z"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.3 2.4 2.4 4.6-5"/>',
  alert: '<path d="M10.3 3.8 2.5 17.2A1.8 1.8 0 0 0 4 20h16a1.8 1.8 0 0 0 1.5-2.8L13.7 3.8a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 16.6h.01"/>',
  shield: '<path d="M12 3.2 4.5 6v5.4c0 4.6 3 7.7 7.5 9.4 4.5-1.7 7.5-4.8 7.5-9.4V6L12 3.2Z"/><path d="m8.8 12.2 2.2 2.2 4.2-4.4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 1.8"/>',
  pin: '<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>'
};

function icon(name, size = 20, cls = "") {
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name] || ""}</svg>`;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function elder(id) {
  return elders.find(x => x.id === id) || elders[0];
}

/* ---------- 顶部区域 ---------- */
function headerHTML() {
  if (state.tab === "monitor") {
    const on = elders.filter(x => x.online).length;
    return `<div class="hello">
      <div>
        <p class="hello-date">12 月 26 日 · 周六</p>
        <h1>早上好，玮城</h1>
        <p class="hello-sub"><i class="live-dot"></i>正在守护 3 位老人，${on} 台设备在线</p>
      </div>
      <div class="avatar">城</div>
    </div>`;
  }
  if (state.tab === "alarm" && state.alarmDetail) {
    return `<div class="bar with-back">
      <button class="back" id="navBack" type="button" aria-label="返回">${icon("back", 20)}</button>
      <h1>告警详情</h1>
    </div>`;
  }
  if (state.tab === "alarm") {
    return `<div class="bar"><h1>告警记录</h1><p>共 3 条 · ${state.archived ? "全部已处理" : "1 条待处理"}</p></div>`;
  }
  if (state.tab === "archive") {
    const on = elders.filter(x => x.online).length;
    return `<div class="bar"><h1>照护档案</h1><p>3 位老人 · ${on} 台设备在线</p></div>`;
  }
  return `<div class="bar"><h1>我的</h1></div>`;
}

/* ---------- 首页：监测 ---------- */
function viewMonitor() {
  const e0 = elders[0];
  const hero = state.archived
    ? `<div class="calm">
        <div class="ico-wrap">${icon("check", 24)}</div>
        <div><h2>现在一切安好</h2><p>最近一次告警已妥善处理，家中平稳</p></div>
      </div>`
    : `<div class="hero">
        <div class="hero-top">
          <span class="hero-tag"><i class="pulse-dot"></i>紧急告警 · 待处理</span>
          <span class="hero-time">08:12</span>
        </div>
        <h2>${e0.relation}可能跌倒了</h2>
        <p class="hero-meta">${icon("pin", 14)} ${e0.room} · 请尽快确认老人情况</p>
        <button class="hero-btn" id="gotoAlert" type="button">立即查看 ${icon("arrow", 17)}</button>
      </div>`;

  const rows = elders.map(e => {
    const sub = e.online
      ? `${e.relation} · ${e.room} · 实时监测中`
      : `${e.relation} · ${e.room} · 最近上报 ${e.heartbeat}`;
    return `<button class="item" data-elder="${e.id}" type="button">
      <span class="init ${e.tone}">${e.name[0]}</span>
      <span class="item-main"><b>${e.name}</b><span>${sub}</span></span>
      <span class="item-end">
        <span class="pill ${e.online ? "ok" : "warn"}"><i class="dot"></i>${e.online ? "在线" : "离线"}</span>
        ${icon("chevron", 18, "chev")}
      </span>
    </button>`;
  }).join("");

  const days = today.map(d => `<div class="day">
    <time>${d.t}</time>
    <i class="day-dot ${d.dot}"></i>
    <span class="day-main"><span>${d.text}</span><span class="pill mini ${d.pill}">${d.tag}</span></span>
  </div>`).join("");

  return `
    ${hero}
    <div class="card">
      <div class="card-head"><span class="card-title">家中的老人</span><span class="card-more">${elders.filter(x => x.online).length} 台设备在线</span></div>
      <div class="list">${rows}</div>
    </div>
    <div class="card">
      <div class="card-head"><span class="card-title">今日动态</span><span class="card-more">自动记录</span></div>
      <div class="day-list">${days}</div>
    </div>
    <button class="sos" id="sos" type="button">${icon("phone", 18)} 一键求助</button>`;
}

/* ---------- 告警记录 ---------- */
function viewAlarmList() {
  const cards = events.map((v, i) => {
    const who = elder(v.elderId);
    const pending = i === 0 && !state.archived;
    const isFalse = i === 2;
    const pill = pending
      ? `<span class="pill danger">待处理</span>`
      : `<span class="pill muted">${isFalse ? "误报" : "已处理"}</span>`;
    return `<button class="ev ${pending ? "pending" : ""}" data-event="${i}" type="button">
      <span class="ev-ico ${pending ? "" : "done"}">${pending ? icon("alert", 20) : icon("check", 20)}</span>
      <span class="ev-main">
        <span class="ev-top"><span class="ev-title">${who.name} · ${v.place} ${v.act}</span>${pill}</span>
        <span class="ev-sub">${v.when} · ${v.sub}</span>
      </span>
      ${icon("chevron", 18, "chev")}
    </button>`;
  }).join("");

  return `
    ${cards}
    <div class="card">
      <div class="card-head"><span class="card-title">处理流程</span><span class="card-more">3 步完成</span></div>
      <ol class="steps">
        <li><b>1</b><p>跌倒后 30 秒内无人取消，系统会立即通知所有家人</p></li>
        <li><b>2</b><p>到老人身边确认情况，并在详情页点击“我已看到”</p></li>
        <li><b>3</b><p>填写老人状态后完成处理，误报也会被记录以便减少误报</p></li>
      </ol>
    </div>`;
}

/* ---------- 告警详情 ---------- */
function sparkline() {
  const ys = [54, 52, 53, 48, 20, 14, 26, 38, 43, 45, 46, 47];
  const pts = ys.map((y, i) => `${8 + i * 26},${y}`).join(" ");
  return `<svg class="trend" viewBox="0 0 310 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="跌倒前后活动量变化">
    <line x1="0" y1="64" x2="310" y2="64" stroke="#E3EAF2" stroke-width="1" stroke-dasharray="3 4"/>
    <polygon points="${pts} 294,78 8,78" fill="rgba(229,72,77,.07)"/>
    <polyline points="${pts}" fill="none" stroke="#E5484D" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="135" y1="6" x2="135" y2="78" stroke="#0B6FC2" stroke-width="1" stroke-dasharray="3 3"/>
    <text x="5" y="84" font-size="9.5" fill="#8A9AAB">10 秒前</text>
    <text x="141" y="14" font-size="9.5" fill="#0B6FC2" font-weight="700">跌倒瞬间</text>
    <text x="264" y="84" font-size="9.5" fill="#8A9AAB">10 秒后</text>
  </svg>`;
}

function viewAlarmDetail() {
  const e = events[0];
  const who = elder(e.elderId);
  const acceptedNote = state.accepted
    ? `<div class="hero-note">${icon("clock", 16)} 已接单 08:12:41 · 响应 8 秒</div>`
    : `<button class="hero-btn" id="acceptBtn" type="button">${icon("check", 18)} 我已看到，马上处理</button>`;

  return `
    <div class="hero">
      <div class="hero-top">
        <span class="hero-tag"><i class="pulse-dot"></i>${state.accepted ? "正在处理" : "紧急告警 · 待处理"}</span>
        <span class="hero-time">08:12</span>
      </div>
      <h2>${who.relation}可能跌倒了</h2>
      <p class="hero-meta">${icon("pin", 14)} ${e.place} · ${who.name}，${who.age} 岁</p>
      ${acceptedNote}
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title">现场情况</span></div>
      <div class="detail-grid">
        <div class="stat"><b>${e.pose}</b><span>摔倒姿势</span></div>
        <div class="stat"><b>${e.height}</b><span>跌落高度</span></div>
        <div class="stat"><b>${e.conf}</b><span>判断可信度</span></div>
      </div>
      <details class="more">
        <summary>查看设备详细记录</summary>
        <div class="mono-line">告警编号 ${e.id} · 设备 ${who.dev}<br>冲击加速度 ${e.accel} · 微多普勒 ${e.micro} · 落地冲击 ${e.impact}</div>
      </details>
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title">处理记录</span></div>
      <div class="field">
        <label for="conclusion">老人现在怎么样？</label>
        <textarea id="conclusion" maxlength="200" placeholder="例如：老人坐在沙发上，意识清醒，能正常说话，没有外伤">${esc(state.conclusion)}</textarea>
      </div>
      <div class="field">
        <label>这次是误报吗？</label>
        <div class="seg">
          <button class="seg-btn ${state.isFalse === 0 ? "on" : ""}" data-flag="0" type="button"><b>确实跌倒了</b><span>需要重点关注</span></button>
          <button class="seg-btn ${state.isFalse === 1 ? "on error" : ""}" data-flag="1" type="button"><b>是误报</b><span>老人其实没事</span></button>
        </div>
      </div>
      <button class="primary" id="submitBtn" type="button">完成处理</button>
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title">跌倒前后的活动量</span><span class="card-more">前后各 10 秒</span></div>
      ${sparkline()}
      <p class="chart-note">活动量在跌倒瞬间骤降，之后缓慢回升，符合跌倒后短暂静止的情况。</p>
    </div>`;
}

/* ---------- 照护档案 ---------- */
function viewArchive() {
  const e = elder(state.selectedElder);
  const chips = elders.map(x => `<button class="chip ${x.id === e.id ? "on" : ""}" data-elder="${x.id}" type="button">
    <span class="init ${x.tone}">${x.name[0]}</span><span class="nm">${x.name}</span>
  </button>`).join("");

  const offline = e.online ? "" : `<div class="notice">${icon("alert", 16)}<span>设备已离线，可能是断电或网络中断，建议到${e.room}检查插座和路由器。</span></div>`;
  const risk = e.risk === "高" ? "需重点关注" : "常规关注";

  return `
    <div class="chips">${chips}</div>

    <div class="card">
      <div class="profile">
        <div class="avatar big ${e.tone}">${e.name[0]}</div>
        <div class="profile-txt"><b>${e.name}</b><span>${e.relation} · ${e.age} 岁 · ${risk}</span></div>
        <span class="pill ${e.online ? "ok" : "warn"}"><i class="dot"></i>${e.online ? "在线" : "离线"}</span>
      </div>
      <div class="kv-list">
        <div class="kv"><span class="k">出生日期</span><span class="v">${e.born}</span></div>
        <div class="kv"><span class="k">居住地址</span><span class="v">${e.address}</span></div>
        <div class="kv"><span class="k">监护人</span><span class="v">${e.guardian}</span></div>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title">监测设备</span><span class="card-more">${e.online ? "运行正常" : "需要检查"}</span></div>
      <div class="kv"><span class="k">安装位置</span><span class="v">${e.room}</span></div>
      <div class="kv"><span class="k">设备状态</span><span class="v"><span class="pill ${e.online ? "ok" : "warn"}"><i class="dot"></i>${e.online ? "在线" : "离线"}</span></span></div>
      <div class="kv"><span class="k">最近上报</span><span class="v">今天 ${e.heartbeat}</span></div>
      <div class="kv"><span class="k">关注程度</span><span class="v">${risk}</span></div>
      ${offline}
      <div class="privacy">${icon("shield", 16)}<span>只感知走动与跌倒，不拍照、不录像，也不会录下谈话，保护老人隐私。</span></div>
      <details class="more">
        <summary>设备参数（供安装与维护人员查看）</summary>
        <div class="mono-line">设备编号 ${e.dev} · 固件 ${e.fw}<br>采集帧率 ${e.fps} fps · 距离精度 ${e.res} · 基线偏差 ${e.baseline}</div>
      </details>
    </div>`;
}

/* ---------- 我的 ---------- */
function viewMine() {
  const rows = monthRows.map(r => {
    const x = elder(r.id);
    return `<div class="item static">
      <span class="init ${x.tone}">${x.name[0]}</span>
      <span class="item-main"><b>${x.name}</b><span>${r.count} 次告警 · 误报 ${r.miss} 次</span></span>
      <span class="avg"><b>${r.avg}</b><i>分钟</i></span>
    </div>`;
  }).join("");

  const pct = (v, min, max) => ((v - min) / (max - min) * 100).toFixed(1) + "%";

  return `
    <div class="card banner">
      <div class="avatar">城</div>
      <div class="banner-txt"><b>张玮城</b><span>主监护人 · 照看 3 位老人</span></div>
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title">本月小结</span><span class="card-more">12 月 1 日至今</span></div>
      <div class="mstat">
        <div class="tile"><span class="tile-ico">${icon("bell", 16)}</span><b>6</b><span>次告警</span></div>
        <div class="tile"><span class="tile-ico green">${icon("clock", 16)}</span><b>1.5</b><span>分钟平均响应</span></div>
        <div class="tile"><span class="tile-ico amber">${icon("alert", 16)}</span><b>33%</b><span>误报占比</span></div>
      </div>
      <div class="card-sub list">${rows}</div>
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title">告警灵敏度</span><span class="card-more">仅主监护人可改</span></div>
      <div class="slider-row">
        <div class="slider-top"><span>高风险老人</span><output id="outHigh">${state.thresholdHigh.toFixed(2)}</output></div>
        <input id="thHigh" type="range" min="0.50" max="0.95" step="0.01" value="${state.thresholdHigh}" style="--p:${pct(state.thresholdHigh, 0.5, 0.95)}" aria-label="高风险老人告警灵敏度">
      </div>
      <div class="slider-row">
        <div class="slider-top"><span>中风险老人</span><output id="outMid">${state.thresholdMid.toFixed(2)}</output></div>
        <input id="thMid" type="range" min="0.50" max="0.95" step="0.01" value="${state.thresholdMid}" style="--p:${pct(state.thresholdMid, 0.5, 0.95)}" aria-label="中风险老人告警灵敏度">
      </div>
      <p class="hint-line">数值越低越灵敏，误报也会增多，修改会留下记录。</p>
      <button class="primary" id="saveTh" type="button">保存设置</button>
    </div>`;
}

/* ---------- 渲染与交互 ---------- */
let toastTimer = null;

function toast(msg) {
  state.toast = msg;
  render();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    if (state.toast === msg) { state.toast = ""; render(); }
  }, 2600);
}

function setRangeFill(el) {
  const min = +el.min, max = +el.max, v = +el.value;
  el.style.setProperty("--p", ((v - min) / (max - min) * 100).toFixed(1) + "%");
}

function render(resetScroll) {
  const view = document.getElementById("view");
  const topbar = document.getElementById("topbar");
  const badge = document.getElementById("badge");
  const toastEl = document.getElementById("toast");

  const keep = view.scrollTop;
  topbar.innerHTML = headerHTML();
  if (state.tab === "monitor") view.innerHTML = viewMonitor();
  else if (state.tab === "alarm") view.innerHTML = state.alarmDetail ? viewAlarmDetail() : viewAlarmList();
  else if (state.tab === "archive") view.innerHTML = viewArchive();
  else view.innerHTML = viewMine();
  view.scrollTop = resetScroll ? 0 : keep;

  badge.style.display = state.archived ? "none" : "grid";
  toastEl.textContent = state.toast;
  toastEl.classList.toggle("show", !!state.toast);

  document.querySelectorAll(".tab").forEach(b => {
    b.classList.toggle("active", b.dataset.tab === state.tab);
    b.onclick = () => {
      const t = b.dataset.tab;
      if (t === state.tab) {
        if (t === "alarm" && state.alarmDetail) { state.alarmDetail = false; state.toast = ""; render(true); }
        return;
      }
      state.tab = t;
      state.alarmDetail = false;
      state.toast = "";
      render(true);
    };
  });

  const back = document.getElementById("navBack");
  if (back) back.onclick = () => { state.alarmDetail = false; state.toast = ""; render(true); };

  document.querySelectorAll("[data-elder]").forEach(n => {
    n.onclick = () => {
      state.selectedElder = n.dataset.elder;
      state.tab = "archive";
      state.alarmDetail = false;
      state.toast = "";
      render(true);
    };
  });

  document.querySelectorAll("[data-event]").forEach(n => {
    n.onclick = () => {
      const i = +n.dataset.event;
      if (i === 0 && !state.archived) {
        state.alarmDetail = true;
        state.tab = "alarm";
        state.toast = "";
        render(true);
      } else {
        toast("这条记录已处理完成，无需再操作");
      }
    };
  });

  const go = document.getElementById("gotoAlert");
  if (go) go.onclick = () => { state.tab = "alarm"; state.alarmDetail = true; state.toast = ""; render(true); };

  const sos = document.getElementById("sos");
  if (sos) sos.onclick = () => toast("求助已发出，其他家人会立即收到提醒");

  const accept = document.getElementById("acceptBtn");
  if (accept) accept.onclick = () => { state.accepted = true; toast("已接单，请尽快确认老人的情况"); };

  const segs = document.querySelectorAll(".seg-btn");
  segs.forEach(b => {
    b.onclick = () => { state.isFalse = +b.dataset.flag; render(); };
  });

  const conclusion = document.getElementById("conclusion");
  if (conclusion) conclusion.oninput = ev => { state.conclusion = ev.target.value; };

  const submit = document.getElementById("submitBtn");
  if (submit) {
    submit.onclick = () => {
      const box = document.getElementById("conclusion");
      state.conclusion = box ? box.value.trim() : "";
      if (!state.conclusion) { toast("请先填写老人现在的情况"); return; }
      state.accepted = true;
      state.archived = true;
      state.alarmDetail = false;
      toast(state.isFalse ? "已记录为误报，感谢您的反馈" : "已记录，感谢您的及时处理");
      render(true);
    };
  }

  const thHigh = document.getElementById("thHigh");
  const thMid = document.getElementById("thMid");
  if (thHigh) { setRangeFill(thHigh); thHigh.oninput = ev => {
    state.thresholdHigh = +ev.target.value;
    document.getElementById("outHigh").textContent = (+ev.target.value).toFixed(2);
    setRangeFill(ev.target);
  }; }
  if (thMid) { setRangeFill(thMid); thMid.oninput = ev => {
    state.thresholdMid = +ev.target.value;
    document.getElementById("outMid").textContent = (+ev.target.value).toFixed(2);
    setRangeFill(ev.target);
  }; }

  const saveTh = document.getElementById("saveTh");
  if (saveTh) {
    saveTh.onclick = () => {
      const a = +document.getElementById("thHigh").value;
      const b = +document.getElementById("thMid").value;
      if (isNaN(a) || isNaN(b) || a < 0.5 || a > 0.95 || b < 0.5 || b > 0.95) {
        toast("灵敏度需在 0.50 到 0.95 之间");
        return;
      }
      state.thresholdHigh = a;
      state.thresholdMid = b;
      toast(`已保存：高风险老人 ${a.toFixed(2)}，中风险老人 ${b.toFixed(2)}`);
    };
  }
}

render(true);
