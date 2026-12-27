/* 智检行者 · 老人跌倒监测 APP 交互原型（纯前端，无外部依赖，GitHub Pages 可直接预览）
   所有字段口径与课程设计报告 84 项数据字典一致。 */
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
  log: "08:12  检测起床活动  日常",
  toast: ""
};

const elders = [
  { id: "E0001", name: "陈东立（祖父）", room: "客厅", dev: "D-00021", risk: "高",
    online: true, heartbeat: "08:12:30", fps: 20, res: "0.05 m", baseline: "2.4 dB",
    guardian: "张玮城（主监护）", address: "惠州市惠城区 · 3 栋 402", born: "1948-06-12" },
  { id: "E0002", name: "曾家明（外祖母）", room: "卧室", dev: "D-00022", risk: "中",
    online: true, heartbeat: "08:12:29", fps: 15, res: "0.08 m", baseline: "1.8 dB",
    guardian: "张玮城（主监护）", address: "惠州市惠城区 · 3 栋 402", born: "1952-11-03" },
  { id: "E0003", name: "王锦城（祖父）", room: "卫生间", dev: "D-00023", risk: "高",
    online: false, heartbeat: "08:09:12", fps: 25, res: "0.03 m", baseline: "6.1 dB",
    guardian: "张玮城（主监护）", address: "惠州市惠城区 · 3 栋 402", born: "1945-02-20" }
];

const events = [
  { id: "F20261226001", elder: "E0001", dev: "D-00021", time: "08:12:33", pose: "前向跌倒",
    conf: "0.96", accel: "9.4 m/s²", drop: "1.31 m", micro: "21.6 dB", impact: "28.4 dB",
    channel: "APP / 短信", push: "08:12:35", level: "高" },
  { id: "F20261221003", elder: "E0003", dev: "D-00023", time: "21:07:14", pose: "侧向跌倒",
    conf: "0.88", accel: "8.1 m/s²", drop: "1.12 m", micro: "18.2 dB", impact: "24.0 dB",
    channel: "APP / 电话", push: "21:07:16", level: "高" },
  { id: "F20261218002", elder: "E0001", dev: "D-00021", time: "14:35:02", pose: "坐地",
    conf: "0.83", accel: "6.2 m/s²", drop: "0.72 m", micro: "14.1 dB", impact: "17.5 dB",
    channel: "APP", push: "14:35:04", level: "中" }
];

const logs = [
  "08:12  检测起床活动  日常",
  "07:35  卫生间停留 6 分钟  日常",
  "03:20  夜间离床，已自动记录  关注"
];

const TITLES = {
  monitor: "老人跌倒监测",
  alarm: "告警与处置",
  alarmDetail: "告警详情与处置",
  archive: "档案与设备",
  mine: "统计与设置"
};

function el(html) { return html; }

function toast(msg) {
  state.toast = msg;
  render();
  setTimeout(() => { if (state.toast === msg) { state.toast = ""; render(); } }, 3500);
}

function sparkline() {
  const ys = [52, 50, 51, 47, 20, 14, 26, 38, 43, 45, 46, 47];
  const pts = ys.map((y, i) => `${8 + i * 27},${y}`).join(" ");
  return `<svg class="trend" viewBox="0 0 310 78" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="跌倒前后10秒活动强度趋势">
    <line x1="0" y1="60" x2="310" y2="60" stroke="#bcccdc" stroke-width="1" stroke-dasharray="3 3"/>
    <polyline points="${pts}" fill="none" stroke="#b8332a" stroke-width="2"/>
    <line x1="135" y1="0" x2="135" y2="78" stroke="#1b4f8a" stroke-width="1" stroke-dasharray="2 2"/>
    <text x="6" y="74" font-size="9" fill="#486581">-10 s</text>
    <text x="140" y="12" font-size="9" fill="#1b4f8a">跌倒判定</text>
    <text x="276" y="74" font-size="9" fill="#486581">+10 s</text>
  </svg>`;
}

function viewMonitor() {
  const online = elders.filter(e => e.online).length;
  const todayAlarm = state.archived ? 0 : 1;
  return el(`
    <div class="kpis">
      <div class="kpi"><b>${state.archived ? "已归档" : "待处置"}</b><span>当前状态</span></div>
      <div class="kpi"><b>${elders.length}</b><span>在管老人</span></div>
      <div class="kpi"><b>${todayAlarm}</b><span>今日告警</span></div>
    </div>
    <div class="card">
      <div class="card-title">监测中的老人（${online}/${elders.length} 在线）</div>
      ${elders.map(e => `<div class="row" data-elder="${e.id}" style="cursor:pointer">
        <span><b>${e.name}</b><br><span class="meta">${e.id} · ${e.room} · ${e.dev}</span></span>
        <span class="tag ${e.online ? "" : "hatch"}">${e.online ? "在线 · " + e.risk + "风险" : "离线 · 信号弱"}</span>
      </div>`).join("")}
    </div>
    <div class="card">
      <div class="card-title">今日活动记录</div>
      ${logs.map(l => `<div class="row"><span>${l}</span></div>`).join("")}
      <div class="status-line">最近心跳更新：${elders[0].heartbeat} · 图像采集：关闭（无影像、保护隐私）</div>
    </div>
    <div class="btn-row"><button class="btn" id="sos">一键紧急求助</button><button class="btn" id="gotoAlarm">查看告警列表</button></div>
  `);
}

function viewAlarmList() {
  return el(`
    <div class="card">
      <div class="card-title">跌倒事件与工单（FallEvent / AlarmOrder）</div>
      ${events.map((v, i) => `<div class="row" data-event="${i}" style="cursor:pointer">
        <span><b>${v.time}  ${v.pose}</b><br><span class="meta">${v.id} · ${v.elder} · 置信度 ${v.conf}</span></span>
        <span class="tag ${i === 0 && !state.archived ? "hatch" : ""}">${i === 0 && !state.archived ? "待处置" : "已归档"}</span>
      </div>`).join("")}
    </div>
    <div class="card muted">
      <div class="card-title">闭环说明</div>
      二次确认 30 s 未取消 → T3 生成 FallEvent → T4 行级锁生成 AlarmOrder → 多渠道推送 → 监护人处置（T5）→ 误报样本回流 → T6 月度统计。
    </div>
  `);
}

function viewAlarmDetail() {
  const e = events[0];
  return el(`
    <div class="card">
      <div class="card-title" style="border-color:#b8332a;background:#b8332a;color:#fff;padding:6px 8px;border-radius:4px;">
        高优先级告警 · ${state.archived ? "已归档（T5）" : "待处置（T4 已生成工单）"}
      </div>
      <div class="row"><span><b>${elders[0].name}</b> · ${e.room}</span><span class="tag">${e.id}</span></div>
      <div class="row"><span>跌倒发生时间</span><b>${e.time}</b></div>
      <div class="row"><span>跌倒姿态 / 判决置信度</span><b>${e.pose} / ${e.conf}</b></div>
      <div class="row"><span>下降加速度 / 高度跌落</span><b>${e.accel} / ${e.drop}</b></div>
      <div class="row"><span>微多普勒 / 落地冲击能量</span><b>${e.micro} / ${e.impact}</b></div>
    </div>
    <div class="card">
      <div class="card-title">跌倒前后 10 秒活动强度趋势（供家属初判严重程度）</div>
      ${sparkline()}
      <div class="muted">数据源：RadarFrame / RadarPoint 帧序列，按 30 s 窗口回溯。</div>
    </div>
    <div class="card">
      <div class="card-title">处置表单（UI-02）</div>
      <div class="field"><label>接单时间（计算响应时长终点）</label>
        <div class="row"><span>${state.accepted ? "08:12:41（响应 8 秒）" : "尚未接单"}</span>
        <button class="btn" id="acceptBtn" ${state.accepted ? "disabled" : ""}>接单</button></div>
      </div>
      <div class="field"><label for="conclusion">处置结论（归档前必填，≤200 字）</label>
        <textarea id="conclusion" placeholder="例：已到现场确认老人无大碍，协助起身并观察">${state.conclusion}</textarea>
      </div>
      <div class="field"><label>是否误报（选“是”则样本回流判别模型）</label>
        <div class="radios">
          <label><input type="radio" name="false" value="0" ${state.isFalse === 0 ? "checked" : ""}> 否（真实跌倒）</label>
          <label><input type="radio" name="false" value="1" ${state.isFalse === 1 ? "checked" : ""}> 是（误报）</label>
        </div>
      </div>
      <div class="btn-row">
        <button class="btn" id="submitBtn">提交处置并归档</button>
        <button class="btn" id="backAlarm">返回列表</button>
      </div>
      ${state.toast ? `<div class="status-line"><b>${state.toast}</b></div>` : ""}
    </div>
  `);
}

function viewArchive() {
  const e = elders.find(x => x.id === state.selectedElder) || elders[0];
  return el(`
    <div class="card">
      <div class="card-title">老人档案（Elder · S1）</div>
      ${elders.map(x => `<div class="row" data-elder="${x.id}" style="cursor:pointer">
        <span><b>${x.id}  ${x.name}</b></span><span class="tag ${x.id === e.id ? "hatch" : ""}">${x.risk}风险</span>
      </div>`).join("")}
      <div class="row"><span>出生日期 / 居住地址</span><span>${e.born} · ${e.address}</span></div>
      <div class="row"><span>绑定监护人（Bind）</span><span>${e.guardian}</span></div>
    </div>
    <div class="card">
      <div class="card-title">设备与采集参数（Device / RadarConfig）</div>
      <div class="row"><span>设备编号 / 安装房间</span><b>${e.dev} · ${e.room}</b></div>
      <div class="row"><span>设备状态 / 最近心跳时间</span><b>${e.online ? "在线" : "离线"} · ${e.heartbeat}</b></div>
      <div class="row"><span>采集帧率 / 距离分辨率</span><b>${e.fps} fps · ${e.res}</b></div>
      <div class="row"><span>基线偏差值 / 固件版本</span><b>${e.baseline} · v2.3.1</b></div>
      <div class="status-line">雷达不采集任何影像；老人本人不接触任何配置项。</div>
    </div>
  `);
}

function viewMine() {
  const falseRate = state.archived ? "0.0%" : "33.3%";
  return el(`
    <div class="card">
      <div class="card-title">月度跌倒事件统计报表（FallReport · T6）</div>
      <table>
        <tr><th>老人编号</th><th>风险</th><th>事件</th><th>误报</th><th>误报率</th><th>响应(分)</th><th>环比</th></tr>
        <tr><td>E0001</td><td>高</td><td>3</td><td>${state.archived ? "1" : "1"}</td><td>${falseRate}</td><td>1.4</td><td>-25.0%</td></tr>
        <tr><td>E0002</td><td>中</td><td>1</td><td>0</td><td>0.0%</td><td>1.1</td><td>0.0%</td></tr>
        <tr><td>E0003</td><td>高</td><td>2</td><td>1</td><td>50.0%</td><td>2.0</td><td>+100.0%</td></tr>
        <tr><td><b>合计</b></td><td>—</td><td><b>6</b></td><td><b>2</b></td><td><b>33.3%</b></td><td><b>1.5</b></td><td><b>+20.0%</b></td></tr>
      </table>
      <div class="muted" style="margin-top:6px;">口径：事件次数取自 FallEvent；平均响应时长 = SUM(接单时间 − 告警推送时间) / 事件次数，取自 AlarmOrder；环比变化率取自 FallReport。</div>
    </div>
    <div class="card">
      <div class="card-title">告警阈值设置（主监护可改并留痕）</div>
      <div class="field"><label for="thHigh">高风险老人判决阈值（当前 ${state.thresholdHigh.toFixed(2)}）</label>
        <input id="thHigh" type="number" min="0.50" max="0.95" step="0.01" value="${state.thresholdHigh}"></div>
      <div class="field"><label for="thMid">中风险老人判决阈值（当前 ${state.thresholdMid.toFixed(2)}）</label>
        <input id="thMid" type="number" min="0.50" max="0.95" step="0.01" value="${state.thresholdMid}"></div>
      <button class="btn" id="saveTh">保存阈值并写操作日志</button>
      ${state.toast ? `<div class="status-line"><b>${state.toast}</b></div>` : ""}
    </div>
    <div class="card muted">
      <div class="card-title">团队与分工（交叉模式）</div>
      智检行者：张玮城 26% · 曾家明 25% · 陈东立 25% · 王锦城 24%<br>
      12 个数据结构 × 7 项 = 84 个数据项；4 人各承包 3 结构 21 项。
    </div>
  `);
}

function render() {
  const view = document.getElementById("view");
  const title = document.getElementById("pageTitle");
  const badge = document.getElementById("badge");
  title.textContent = TITLES[state.tab] || "";
  badge.style.display = state.archived ? "none" : "inline-block";
  if (state.tab === "monitor") view.innerHTML = viewMonitor();
  else if (state.tab === "alarm") view.innerHTML = state.alarmDetail ? viewAlarmDetail() : viewAlarmList();
  else if (state.tab === "archive") view.innerHTML = viewArchive();
  else view.innerHTML = viewMine();

  document.querySelectorAll(".tab").forEach(b => {
    b.classList.toggle("active", b.dataset.tab === state.tab);
  });

  document.querySelectorAll(".tab").forEach(b => b.onclick = () => {
    state.tab = b.dataset.tab;
    if (state.tab !== "alarm") state.alarmDetail = false;
    state.toast = "";
    render();
  });
  document.querySelectorAll("[data-elder]").forEach(n => n.onclick = () => {
    state.selectedElder = n.dataset.elder; state.tab = "archive"; state.toast = ""; render();
  });
  document.querySelectorAll("[data-event]").forEach(n => n.onclick = () => {
    if (+n.dataset.event === 0) { state.alarmDetail = true; state.tab = "alarm"; render(); }
    else toast("历史工单已归档，可在 Web 管理端回放点云帧");
  });
  const goto = document.getElementById("gotoAlarm");
  if (goto) goto.onclick = () => { state.tab = "alarm"; render(); };
  const sos = document.getElementById("sos");
  if (sos) sos.onclick = () => toast("紧急求助已推送主监护人（留痕写入 AlarmOrder）");
  const accept = document.getElementById("acceptBtn");
  if (accept) accept.onclick = () => { state.accepted = true; toast("接单成功：08:12:41，响应时长 8 秒"); };
  const submit = document.getElementById("submitBtn");
  if (submit) submit.onclick = () => {
    const c = document.getElementById("conclusion");
    const r = document.querySelector('input[name="false"]:checked');
    state.conclusion = c ? c.value.trim() : "";
    state.isFalse = r ? +r.value : 0;
    if (!state.conclusion) { toast("处置结论为必填项，归档前请填写"); return; }
    state.accepted = true;
    state.archived = true;
    state.alarmDetail = false;
    toast(state.isFalse ? "T5 归档完成：已标记误报，样本回流判别模型" : "T5 归档完成：工单已闭环，T6 报表已更新");
  };
  const back = document.getElementById("backAlarm");
  if (back) back.onclick = () => { state.alarmDetail = false; render(); };
  const saveTh = document.getElementById("saveTh");
  if (saveTh) saveTh.onclick = () => {
    const a = +document.getElementById("thHigh").value;
    const b = +document.getElementById("thMid").value;
    if (isNaN(a) || isNaN(b) || a < 0.5 || a > 0.95 || b < 0.5 || b > 0.95) {
      toast("阈值须在 0.50～0.95 之间"); return;
    }
    state.thresholdHigh = a; state.thresholdMid = b;
    toast(`阈值已保存：高 ${a.toFixed(2)} / 中 ${b.toFixed(2)}，修改记录已留痕`);
  };
}

render();
