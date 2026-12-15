const $ = (s) => document.querySelector(s),
  modal = $("dialog"),
  names = "KOYA RJ SHOOKY MANG CHIMMY TATA COOKY VAN".split(" "),
  colors = [
    "#e2f3ff",
    "#fff0db",
    "#ffebdf",
    "#e8e5ff",
    "#fff5cf",
    "#ffe5eb",
    "#ffe6f4",
    "#e9eef6",
  ],
  titles =
    "记忆卡片 资料整理 随机抽查 错题巩固 每日任务 考试计划 模拟考试 学习统计".split(
      " ",
    ),
  tabs = "首页 复习 专注 收藏 我的".split(" "),
  types = "知识卡片 名词解释 单项选择 多项选择 判断 填空 简答 论述".split(" ");
const esc = (x) =>
    String(x ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  id = () =>
    crypto.randomUUID?.() ||
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join(""),
  day = (n = 0) => {
    let d = new Date();
    d.setDate(d.getDate() + n);
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  },
  days = (d) => Math.round((Date.parse(d) - Date.parse(day())) / 86400000),
  icon = (n) => `<i data-lucide="${n}"></i>`,
  face = (i) =>
    `<img class=face alt="${names[i]}" src="${esc(D.pics[i] || i + ".webp")}">`,
  btn = (label, action, c = "") =>
    `<button type=button class="${c}" onclick="${action}">${label}</button>`,
  plus = (action) => btn(icon("plus"), action, "end"),
  panel = (x) => `<section class=panel>${x}</section>`,
  head = (i, s = titles[i], extra = "") => `<h2>${face(i)} ${s} ${extra}</h2>`,
  progress = (a, b) => `<progress value="${a}" max="${b || 1}"></progress>`,
  list = (a, f) => a.map(f).join(""),
  shuffle = (a) =>
    a
      .map((v) => [Math.random(), v])
      .sort((a, b) => a[0] - b[0])
      .map((v) => v[1]),
  icons = () => lucide.createIcons();
let db,
  D = {
    subs: [],
    qs: [],
    docs: [],
    tasks: [],
    exams: [],
    logs: [],
    checks: [],
    stars: 0,
    theme: -1,
    pics: {},
    work: 25,
    rest: 5,
  },
  page = 0,
  sub = "",
  chapter = "",
  stamp = day(),
  buddy = Math.floor(Math.random() * 8),
  quote = shuffle([
    "今天也一起慢慢进步吧！",
    "每一小步，都算数呀！",
    "认真学习的你，闪闪发光！",
  ])[0],
  toast;
function tell(msg) {
  let o = $("output");
  (modal.open ? modal : document.body).append(o);
  o.hidden = false;
  o.textContent = msg;
  clearTimeout(toast);
  toast = setTimeout(() => (o.hidden = true), 2800);
}
function closeBox() {
  if (modal.querySelector("output")) document.body.append($("output"));
  modal.close();
}
function box(title, html) {
  closeBox();
  modal.innerHTML =
    `<h2>${title}${btn(icon("x"), "closeBox()", "plain end")}</h2>` + html;
  modal.showModal();
  icons();
}
function form(title, html, fn, label = "保存") {
  box(title, `<form>${html}<button class=primary>${label}</button></form>`);
  $("form").onsubmit = (e) => {
    e.preventDefault();
    let f = Object.fromEntries(new FormData(e.target));
    if (fn(f) === false) return;
    closeBox();
    save();
  };
}
const input = (name, title, value = "", type = "text", attrs = "required") =>
    `<label>${title}<input name="${name}" type="${type}" value="${esc(value)}" ${attrs}></label>`,
  options = (a, v) =>
    list(a, (x) => `<option ${v === x ? "selected" : ""}>${esc(x)}</option>`);
let req = indexedDB.open("bora", 1);
req.onupgradeneeded = () => req.result.createObjectStore("data");
req.onerror = () => alert("无法使用本地数据库，请允许浏览器保存数据");
req.onsuccess = () => {
  db = req.result;
  const ringtone = db.transaction("data").objectStore("data").get("ringtone");
  ringtone.onsuccess = () => {
    if (ringtone.result) setTone(ringtone.result);
  };
  let r = db.transaction("data").objectStore("data").get(1);
  r.onsuccess = () => {
    D = r.result || D;
    render();
    tick();
  };
};
function save() {
  let tx = db.transaction("data", "readwrite");
  tx.objectStore("data").put(D, 1);
  tx.onabort = () => alert("本机写入失败，请导出备份并检查存储空间");
  render();
}
function go(p) {
  if (preview) silence();
  closeBox();
  page = p;
  render();
  scrollTo(0, 0);
}
function render() {
  let t = D.theme;
  document.body.style.setProperty("--l", colors[t] || "#eee4ff");
  document.body.style.setProperty(
    "--p",
    [
      "#407eb5",
      "#a46843",
      "#a45734",
      "#7660cd",
      "#9c6a18",
      "#ce5066",
      "#c14c91",
      "#526487",
    ][t] || "#8961d9",
  );
  document.body.style.backgroundColor = D.bg ? "var(--l)" : "";
  $("main").innerHTML =
    `<header>${btn(icon("heart") + "BORA STUDY", "go(0)", "logo")}${btn(icon("star") + D.stars, "go(3)", "star end")}${btn(icon("calendar-check") + (D.checks.includes(day()) ? "已签到" : "每日签到"), "checkin()")}${btn(face(t < 0 ? 0 : t), "go(4)", "plain")}</header>` +
    [home, review, focusPage, collection, profile, stats][page]();
  $("nav").innerHTML = list(tabs, (x, i) =>
    btn(
      icon(["house", "book-open", "timer", "heart", "user-round"][i]) + x,
      `go(${i})`,
      i === (page === 5 ? 4 : page) ? "active" : "",
    ),
  );
  icons();
}
function checkin() {
  if (D.checks.includes(day())) return go(5);
  D.checks.push(day());
  D.stars++;
  save();
  tell("签到成功，获得 1 颗星星");
}
const records = () => D.logs.filter((x) => x.d === day()),
  seconds = (a) => a.reduce((s, x) => s + (x.sec || 0), 0),
  due = () => D.qs.filter((x) => x.due <= day()),
  remaining = () => D.qs.filter((q) => q.level !== 2),
  exams = () => [...D.exams].sort((a, b) => a.date.localeCompare(b.date)),
  quota = () =>
    Math.ceil(
      remaining().length /
        Math.max(
          1,
          days(exams().find((e) => days(e.date) >= 0)?.date) === 0
            ? 1
            : days(exams().find((e) => days(e.date) >= 0)?.date) || 7,
        ),
    );
function streak() {
  let n = 0,
    k = D.checks.includes(day()) ? 0 : 1;
  while (D.checks.includes(day(-k - n))) n++;
  return n;
}
function jobs() {
  let a = records(),
    seen = new Set(a.filter((l) => l.q).map((l) => l.q)),
    n = seen.size,
    target = Math.max(
      1,
      n,
      due().filter((x) => !seen.has(x.id)).length + n,
      Math.ceil(
        D.qs.filter((x) => x.level !== 2 || seen.has(x.id)).length /
          Math.max(
            1,
            days(exams().find((e) => days(e.date) >= 0)?.date) === 0
              ? 1
              : days(exams().find((e) => days(e.date) >= 0)?.date) || 7,
          ),
      ),
    );
  return [
    [
      D.docs.length ? "整理复习资料" : "添加第一份复习资料",
      1,
      !!D.docs.length,
      "library()",
    ],
    [`复习知识点 · ${n} / ${target}`, 0, n >= target, "startPlan()"],
    [`专注学习 ${D.work} 分钟`, 6, seconds(a) >= D.work * 60, "go(2)"],
    ...D.tasks
      .filter((t) => !t.done || t.done === day())
      .map((t) => [esc(t.title), 4, t.done, `finish('${t.id}')`, t.id]),
  ];
}
function finish(k) {
  let t = D.tasks.find((x) => x.id === k);
  if (!t.done) {
    t.done = day();
    D.stars++;
    save();
    tell("完成任务 +1 星");
  }
}
function taskBox() {
  let a = jobs(),
    n = a.filter((x) => x[2]).length;
  return panel(
    head(
      4,
      "今日任务",
      `<small class=end>${n} / ${a.length} 已完成</small>` +
        btn(icon("plus"), "editItem(0)"),
    ) +
      progress(n, a.length) +
      list(
        a,
        ([s, i, done, act, k]) =>
          `<div class=task>${btn(icon(done ? "circle-check" : "circle"), act)}${face(i)}<strong class="${done ? "done" : ""}">${s}</strong>${btn(icon(k ? "pencil" : "chevron-right"), k ? `editItem(0,'${k}')` : act, "plain")}</div>`,
      ),
  );
}
function examBox() {
  return panel(
    head(5, "考试倒计时", plus("editItem(1)")) +
      (D.exams.length
        ? list(
            exams(),
            (x) =>
              `<div class=task><strong>${esc(x.title)}<br><small>${x.date}</small></strong>${days(x.date) < 0 ? "已结束" : days(x.date) ? "还有 " + days(x.date) + " 天" : "今天"}${btn(icon("pencil"), `editItem(1,'${x.id}')`)}</div>`,
          ) + `<p>按最近考试安排，每日建议复习 ${quota()} 个未掌握知识点。</p>`
        : `<div class=empty>${face(5)}设置考试日期，开启倒计时吧！<br>${btn(icon("plus") + " 添加考试", "editItem(1)")}</div>`),
  );
}
function editItem(isExam, k) {
  let a = isExam ? D.exams : D.tasks,
    x = a.find((x) => x.id === k) || { id: id() };
  form(
    isExam ? "考试计划" : "学习任务",
    input("title", "名称", x.title) +
      (isExam ? input("date", "考试日期", x.date || day(), "date") : "") +
      (k
        ? btn(
            "删除",
            `removeItem('${isExam ? "exams" : "tasks"}','${k}')`,
            "plain",
          )
        : ""),
    (f) => {
      Object.assign(x, f);
      if (!k) a.push(x);
    },
  );
}
function removeItem(key, k) {
  if (confirm("确认删除？")) {
    D[key] = D[key].filter((x) => x.id !== k);
    closeBox();
    save();
  }
}
function modules() {
  return `<div class=modules>${list(names, (n, i) => `<button style="background:${colors[i]}" onclick="moduleGo(${i})">${face(i)}${titles[i]}<small>${n}</small></button>`)}</div>`;
}
function moduleGo(i) {
  [
    () => start(pool().filter((q) => q.type === types[0])),
    library,
    () => start(shuffle(pool())),
    () => start(pool().filter((q) => q.wrong || q.level === 1)),
    () => box("学习计划", taskBox()),
    () => box("学习计划", examBox()),
    mock,
    () => go(5),
  ][i]();
}
function home() {
  let d = new Date(),
    h = d.getHours(),
    a = jobs();
  return `<section class=hero><img class=art src=hero.webp alt="一起读书"><div class="row date">${icon("calendar-days")}${d.toLocaleDateString("zh-CN", { month: "long", day: "numeric", weekday: "long" })}</div><h1>${h < 6 ? "夜深了" : h < 12 ? "早上好" : h < 14 ? "中午好" : h < 18 ? "下午好" : "晚上好"}，学习搭子 ${icon("heart")}</h1><p>${quote}</p>${btn(icon("play") + "开始复习 " + icon("arrow-right"), "startPlan()", "primary")}</section>
<section class=stats>${list(
    [
      [
        "chart-pie",
        "今日进度",
        Math.round((100 * a.filter((x) => x[2]).length) / a.length),
        "%",
      ],
      [
        "clock-3",
        "学习时长",
        Math.floor(seconds(records()) / 60),
        "分钟",
        "#ffebef",
        "#ee789a",
      ],
      ["flame", "连续打卡", streak(), "天", "#fff1da", "#f19b4e"],
    ],
    ([i, s, n, u, b = "", c = ""]) =>
      `<div class=line><div class=bubble style="background-color:${b};color:${c}">${icon(i)}</div><div><small>${s}</small><br><b>${n}</b>${u}</div></div>`,
  )}</section><div class=grid>${taskBox()}${examBox()}</div><br>${head(buddy, "学习伙伴")}${modules()}`;
}
const current = () => D.subs.find((s) => s.id === sub),
  pool = (a = D.qs) =>
    a.filter(
      (q) => (!sub || q.sub === sub) && (!chapter || q.chapter === chapter),
    ),
  chapterName = (k) =>
    current()?.chapters.find((c) => c.id === k)?.title || "未分章";
function filters() {
  return `<div class=grid><select aria-label=科目 onchange="sub=this.value;chapter='';render()"><option value="">全部科目</option>${list(D.subs, (x) => `<option value="${x.id}" ${sub === x.id ? "selected" : ""}>${esc(x.title)}</option>`)}</select><select aria-label=章节 onchange="chapter=this.value;render()"><option value="">全部章节</option>${list(current()?.chapters || [], (x) => `<option value="${x.id}" ${chapter === x.id ? "selected" : ""}>${esc(x.title)}</option>`)}</select></div>`;
}
function organize(ch = false, k) {
  let a = ch ? current().chapters : D.subs,
    x = a.find((x) => x.id === k) || { id: id(), chapters: [] };
  form(
    ch ? "管理章节" : "管理科目",
    input("title", "名称", x.title) +
      (k ? btn("删除", `dropGroup(${ch},'${k}')`, "plain") : ""),
    (f) => {
      x.title = f.title;
      if (!k) a.push(x);
      if (ch) chapter = x.id;
      else {
        sub = x.id;
        chapter = "";
      }
    },
  );
}
function dropGroup(ch, k) {
  if (!confirm("同时删除关联的资料和题目？")) return;
  let a = ch ? current().chapters : D.subs;
  a.splice(
    a.findIndex((x) => x.id === k),
    1,
  );
  for (let key of ["docs", "qs"])
    D[key] = D[key].filter((x) => x[ch ? "chapter" : "sub"] !== k);
  if (!ch) sub = "";
  chapter = "";
  closeBox();
  save();
}
function review() {
  return (
    head(1, "我的复习库") +
    panel(
      filters() +
        `<div class=row>${btn("+ 科目", "organize()")}${sub ? btn("编辑科目", "organize(false,sub)") + btn("+ 章节", "organize(true)") : ""}${chapter ? btn("编辑章节", "organize(true,chapter)") : ""}</div><br><div class=row>${btn(icon("upload") + "导入资料", "importDoc()", "primary")}${btn("手动录题", "manual()")}${btn("资料夹 " + pool(D.docs).length, "library()")}</div>`,
    ) +
    panel(
      head(2, "专项练习 · " + pool().length + " 题") +
        `<select id=kind>${options(["全部题型", ...types])}</select><div class=row>${btn("顺序复习", "practice()", "primary")}${btn("随机抽查", "practice(true)")}${btn("限时模拟", "mock()")}${btn("错题本 " + pool().filter((x) => x.wrong).length, "start(pool().filter(x=>x.wrong))")}${btn("到期复习", "start(pool(due()))")}</div>`,
    ) +
    panel(head(0, "知识点与题目") + qList(pool())) +
    "<br>" +
    modules()
  );
}
function qList(a) {
  return a.length
    ? list(
        a,
        (q) =>
          `<div class=task>${btn(icon(q.fav ? "heart-minus" : "heart"), `fav('${q.id}')`)}<strong><small>${q.type} · ${["未掌握", "模糊", "已掌握"][q.level || 0]} ${q.due ? " · " + esc(q.due) : ""}</small><br>${btn(esc(q.text.slice(0, 85)), `single('${q.id}')`, "plain")}</strong>${btn(icon("trash-2"), `removeItem('qs','${q.id}')`, "plain")}</div>`,
      )
    : "<p class=muted>这里还没有题目。导入资料或手动录题后，就可以开始复习啦。</p>";
}
function single(k) {
  start(D.qs.filter((q) => q.id === k));
}
function library() {
  if (page !== 1) {
    sub = chapter = "";
    go(1);
  }
  box(
    "我的资料夹",
    btn("+ 导入资料", "importDoc()") +
      list(
        pool(D.docs),
        (d) =>
          `<div class=task>${btn(esc(d.title), `viewDoc('${d.id}')`, "plain")}${btn(icon("trash-2"), `removeItem('docs','${d.id}')`, "end")}</div>`,
      ),
  );
}
function viewDoc(k) {
  let d = D.docs.find((d) => d.id === k);
  box(
    esc(d.title),
    `<b>知识点摘要 · 原文摘录</b><pre>${esc(lines(d.text).slice(0, 6).join("\n"))}</pre>${d.pic ? `<img width=100% src="${esc(d.pic)}">` : ""}<details><summary>完整原文</summary><pre>${esc(d.text)}</pre></details>${btn("根据原文出题", `generateBox('${k}')`)}`,
  );
}
function autoGroup() {
  if (!sub) {
    let g = D.subs.find((x) => x.title === "综合复习");
    if (!g) {
      g = { id: id(), title: "综合复习", chapters: [] };
      D.subs.push(g);
    }
    sub = g.id;
    chapter = "";
  }
}
const asURL = (f) =>
  new Promise((ok, no) => {
    let r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = no;
    r.readAsDataURL(f);
  });
async function lib(src) {
  return new Promise((ok, no) => {
    let s = document.createElement("script");
    s.src = src;
    s.onload = ok;
    s.onerror = no;
    document.head.append(s);
  });
}
function legacyWord(buf) {
  return new Promise((resolve, reject) => {
    const worker = new Worker("word-worker.js");
    const timer = setTimeout(() => end(null), 30000);
    function end(text) {
      clearTimeout(timer);
      worker.terminate();
      text ? resolve(text) : reject(Error());
    }
    worker.onerror = () => end(null);
    worker.onmessage = (e) => end(e.data.text);
    worker.postMessage(buf, [buf]);
  });
}
async function readFile(f, form) {
  if (!f) return;
  const m = form.elements,
    status = form.querySelector("[role=status]"),
    submit = form.querySelector("button.primary");
  const controls = [...form.querySelectorAll("input[type=file]"), submit];
  controls.forEach((c) => (c.disabled = true));
  status.textContent = "正在读取 " + f.name + "…";
  let advice = "请将文件下载到手机后重试，或复制正文粘贴到下方。";
  try {
    let buf = await new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = r.onabort = () => reject(Error());
        r.readAsArrayBuffer(f);
      }),
      t = "",
      pic = "";
    const bytes = new Uint8Array(buf),
      zip = bytes[0] === 80 && bytes[1] === 75,
      ole = bytes[0] === 208 && bytes[1] === 207;
    if (!bytes.length) throw Error();
    if (
      f.type.startsWith("image/") ||
      /\.(png|jpe?g|webp|gif)$/i.test(f.name)
    ) {
      pic = await asURL(f);
    } else if (
      /\.docx?$/i.test(f.name) ||
      /msword|wordprocessingml/.test(f.type) ||
      ((zip || ole) &&
        !(/\.xlsx?$/i.test(f.name) || /excel|spreadsheet/.test(f.type)))
    ) {
      advice =
        "请用 WPS 打开，另存为未加密的 .docx 后重试，或全选复制正文到下方。";
      if (ole) t = await legacyWord(buf);
      else {
        if (!window.mammoth) await lib("mammoth.browser.min.js");
        t = (await mammoth.extractRawText({ arrayBuffer: buf })).value;
      }
    } else if (/\.xlsx?$/i.test(f.name)) {
      if (!window.XLSX) await lib("xlsx.full.min.js");
      let b = XLSX.read(buf);
      t = b.SheetNames.map((n) =>
        XLSX.utils.sheet_to_csv(b.Sheets[n], { FS: "：" }),
      ).join("\n");
    } else if (/\.pdf$/i.test(f.name)) {
      if (!window.pdfjsLib) await lib("pdf.min.js");
      pdfjsLib.GlobalWorkerOptions.workerSrc = "pdf.worker.min.js";
      let pdf = await pdfjsLib.getDocument({
        data: buf,
        isEvalSupported: false,
      }).promise;
      for (let n = 1; n <= pdf.numPages; n++) {
        let p = await pdf.getPage(n);
        t +=
          (await p.getTextContent()).items
            .map((x) => x.str + (x.hasEOL ? "\n" : ""))
            .join("") + "\n";
      }
      if (!t.trim()) throw Error();
    } else if (/\.(txt|csv|md)$/i.test(f.name)) t = await f.text();
    else throw Error();
    if (!pic && !t.trim()) {
      status.textContent =
        "未提取到正文。纯图片或扫描件请先在 WPS 中识别文字后粘贴。";
      return;
    }
    m.namedItem("title").value = f.name;
    m.namedItem("text").value = t;
    form.pic = pic;
    status.textContent = pic
      ? "图片已附加，可补录文字。"
      : "已读取 " + t.trim().length + " 字，请核对并保存。";
  } catch {
    status.textContent = "无法读取 " + f.name + "。" + advice;
  } finally {
    controls.forEach((c) => (c.disabled = false));
    form.querySelectorAll("input[type=file]").forEach((c) => (c.value = ""));
  }
}
function importDoc() {
  form(
    "导入复习资料",
    `<small>${esc(current()?.title || "综合复习")} · ${esc(chapterName(chapter))}</small>
    <label class="btn picker primary">从文件管理选择<input aria-label="从文件管理选择" type=file></label>
    <small>Word（DOC、DOCX）、PDF、Excel、TXT。请先将 WPS 或微信中的文档保存到手机「下载」目录。</small>
    <div class=row><label class="btn picker">选择图片<input type=file aria-label="选择图片" accept="image/*"></label><button type=button id=pasteDoc>粘贴文字</button></div>
    <div role=status aria-live=polite>若点选无反应，请用系统浏览器打开此网页，或在 WPS 全选复制后粘贴。</div>
    ${input("title", "资料名称（可选）", "", "text", "")}<textarea name=text placeholder="长按粘贴或核对原文"></textarea>`,
    (f) => {
      let pic = $("form").pic;
      if (!pic && !f.text.trim()) {
        $("form [role=status]").textContent = "请先选择文件或粘贴文字。";
        return false;
      }
      f.title = f.title.trim() || f.text.trim().slice(0, 20) || "学习资料";
      autoGroup();
      let d = { ...f, pic, id: id(), sub, chapter };
      D.docs.push(d);
      D.stars++;
      setTimeout(() => viewDoc(d.id));
    },
    "保存并查看摘要",
  );
  const formNode = modal.querySelector("form");
  formNode
    .querySelectorAll("input[type=file]")
    .forEach((el) =>
      el.addEventListener("change", () => readFile(el.files[0], formNode)),
    );
  formNode.querySelector("#pasteDoc").onclick = async () => {
    const field = formNode.elements.namedItem("text");
    field.focus();
    try {
      const content = await navigator.clipboard.readText();
      if (!content.trim()) throw Error();
      field.setRangeText(
        content,
        field.selectionStart,
        field.selectionEnd,
        "end",
      );
      formNode.querySelector("[role=status]").textContent =
        "已粘贴文字，可直接保存。";
    } catch {
      formNode.querySelector("[role=status]").textContent =
        "请长按下方输入框，选择「粘贴」。";
    }
  };
}
function manual() {
  form(
    "手动录题",
    `<select name=type>${options(types)}</select>${input("text", "题目")}<textarea name=opts placeholder="选择题每行一个选项，判断题自动使用 正确、错误"></textarea>${input("answer", "答案（选择题填完整选项，多选用 | 分隔）")}<textarea name=why placeholder="答案解析"></textarea>`,
    (f) => {
      let n = types.indexOf(f.type),
        opts =
          n === 4 ? ["正确", "错误"] : n === 2 || n === 3 ? lines(f.opts) : [],
        answers = f.answer.split("|").map((s) => s.trim());
      if (
        n >= 2 &&
        n <= 4 &&
        (new Set(opts).size < 2 ||
          answers.some((a) => !opts.includes(a)) ||
          (n === 3 ? new Set(answers).size < 2 : answers.length !== 1))
      ) {
        tell("请检查选项及对应答案");
        return false;
      }
      autoGroup();
      D.qs.push({ ...f, opts, id: id(), sub, chapter });
    },
  );
}
const lines = (t) =>
  t
    .split(/[\n。！？；]+/)
    .map((x) => x.trim())
    .filter(Boolean);
function generateBox(k) {
  let d = D.docs.find((x) => x.id === k);
  form(
    "从原文生成",
    `<p>按句提取，选择题需要至少三组不同的「名词：解释」。仅使用本地规则，生成后请核对。</p><select name=kind>${options(["全部可用题型", ...types])}</select>${input("limit", "最多生成题数", 24, "number", "required min=1 max=300")}`,
    (f) => {
      let a = lines(d.text).filter((x) => x.length > 2),
        pairs = a
          .map((x) => x.match(/^(.{1,30}?)(?:是指|指的是|[:：]|是)(.+)$/))
          .filter(Boolean),
        out = [];
      function add(i, text, answer, why, opts = []) {
        if (
          (f.kind !== types[i] && f.kind !== "全部可用题型") ||
          out.length >= +f.limit
        )
          return;
        out.push({
          type: types[i],
          text,
          answer,
          why: "原文依据 · " + d.title + "\n" + why,
          opts,
          id: id(),
          sub: d.sub,
          chapter: d.chapter,
        });
      }
      for (let [j, x] of a.entries()) {
        let p = pairs.find((p) => p[0] === x),
          term = p?.[1] || x.slice(0, Math.min(6, Math.ceil(x.length / 3))),
          rest = x.slice(term.length),
          others = shuffle([
            ...new Set(
              pairs
                .filter((y) => y[1] !== term && y[2] !== p?.[2])
                .map((y) => y[2]),
            ),
          ]);
        add(0, "回忆并补全：" + term + "……", x, x);
        if (p) {
          add(1, "解释「" + term + "」", p[2], x);
          if (others.length >= 2 && !p[2].includes("|")) {
            add(
              2,
              term + " 对应哪项原文解释？",
              p[2],
              x,
              shuffle([p[2], ...others.slice(0, 3)]),
            );
            let y = pairs.find((z) => z[2] === others[0]);
            if (!y[2].includes("|"))
              add(
                3,
                `选出「${term}」和「${y[1]}」对应的两项原文解释`,
                p[2] + "|" + y[2],
                x + "\n" + y[0],
                shuffle([p[2], ...others.slice(0, 3)]),
              );
          }
          let fake =
            j % 2 &&
            others.length &&
            !pairs.some((y) => y[1] === term && y[2] === others[0]);
          add(
            4,
            "判断是否与原文配对一致：" + (fake ? term + "：" + others[0] : x),
            fake ? "错误" : "正确",
            x,
            ["正确", "错误"],
          );
        }
        add(5, "____" + rest, term, x);
        add(6, "根据资料简述「" + term + "」相关内容。", x, x);
        if (a[j + 1])
          add(
            7,
            "结合原文论述「" + term + "」及后续要点。",
            x + "。" + a[j + 1],
            x + "\n" + a[j + 1],
          );
        if (out.length >= +f.limit) break;
      }
      if (!out.length) {
        tell("原文不足，请补充名词与解释或更换题型");
        return false;
      }
      D.qs.push(...out);
      setTimeout(() => tell("已生成 " + out.length + " 题"));
    },
    "生成题目",
  );
}
let queue = [],
  at = 0,
  deadline = 0,
  correct = 0,
  began,
  answered = false;
function practice(random = false) {
  let a = pool().filter(
    (x) => !$("#kind").selectedIndex || x.type === $("#kind").value,
  );
  start(random ? shuffle(a) : a);
}
function startPlan() {
  sub = chapter = "";
  if (!D.qs.length) {
    sub = chapter = "";
    go(1);
    return importDoc();
  }
  start(
    [...new Set([...due(), ...remaining(), ...D.qs])].slice(
      0,
      Math.max(1, quota(), due().length),
    ),
  );
}
function mock() {
  if (!pool().length) return start([]);
  form(
    "限时模拟",
    input("minutes", "考试分钟数", 20, "number", "min=1 max=300 required") +
      input(
        "n",
        "题目数量",
        Math.min(20, pool().length),
        "number",
        `required min=1 max=${pool().length}`,
      ),
    (f) => {
      setTimeout(() => start(shuffle(pool()).slice(0, f.n), +f.minutes));
    },
    "开始模拟",
  );
}
function start(a, m = 0) {
  if (!a.length)
    return box("暂时没有符合条件的题目", btn("前往复习库", "go(1)"));
  queue = a;
  at = correct = 0;
  deadline = m ? Date.now() + m * 60000 : 0;
  ask();
}
function ask() {
  if (at >= queue.length) return result();
  let q = queue[at];
  answered = false;
  began = Date.now();
  box(
    q.type + ` · ${at + 1}/${queue.length} <small id=limit></small>`,
    `<div id=card>${btn(icon("heart") + (q.fav ? "已收藏" : "收藏"), `fav('${q.id}',this)`, "plain")}<h3>${esc(q.text)}</h3>${q.opts.length ? list(q.opts, (o, i) => `<label class=line><input type=${q.type === types[3] ? "checkbox" : "radio"} name=pick value=${i}>${esc(o)}</label>`) : '<textarea id=response placeholder="先回忆或输入答案，再查看原文"></textarea>'}<div id=answer>${btn("提交并查看答案", "reveal()", "primary")}</div></div>`,
  );
}
function fav(k, b) {
  let q = D.qs.find((x) => x.id === k);
  q.fav = !q.fav;
  if (b) b.innerHTML = icon("heart") + (q.fav ? "已收藏" : "收藏");
  save();
}
function reveal() {
  if (deadline && deadline < Date.now()) return result();
  let q = queue[at],
    a = [...modal.querySelectorAll(":checked")].map((i) => q.opts[i.value]),
    objective = q.opts.length > 0;
  if (objective && !a.length) return tell("请先选择答案");
  modal.querySelectorAll("input,textarea").forEach((x) => (x.disabled = true));
  let ok =
    objective &&
    JSON.stringify(a.sort()) ===
      JSON.stringify(
        q.answer
          .split("|")
          .map((x) => x.trim())
          .sort(),
      );
  $("#answer").innerHTML =
    `<h3>${objective ? (ok ? "回答正确" : "回答错误") : "对照答案自评"}</h3><pre>${esc(q.answer)}</pre><pre>${esc(q.why || "请根据录入的标准答案核对。")}</pre><div class=row>${objective ? btn("下一步", `advance(${ok ? 2 : 0})`, "primary") : list(["未掌握", "模糊", "已掌握"], (s, i) => btn(s, `advance(${i})`))}</div>`;
  if (objective) grade(ok ? 2 : 0);
  $("#answer").scrollIntoView({ block: "nearest" });
}
function grade(n) {
  let q = queue[at];
  answered = true;
  correct += +(n === 2);
  q.level = n;
  q.wrong = n !== 2;
  q.run = n === 2 ? (q.run || 0) + 1 : 0;
  q.due = day(n === 2 ? [1, 2, 4, 7, 15, 30][Math.min(5, q.run - 1)] : n);
  D.logs.push({
    q: q.id,
    ok: n === 2,
    d: day(),
    sec:
      D.timer && !D.timer.rest
        ? 0
        : Math.min(600, Math.floor((Date.now() - began) / 1000)),
  });
  D.stars++;
  save();
}
function advance(n) {
  if (deadline && deadline < Date.now()) return result();
  if (!answered) grade(n);
  at++;
  ask();
}
function result() {
  deadline = 0;
  box(
    "练习报告",
    `<p>共 ${queue.length} 题，答对 ${correct} 题，正确率 ${Math.round((correct * 100) / queue.length)}%（未答按零分计）</p>` +
      btn("查看统计", "go(5)"),
  );
}
function timeStr(s) {
  return [Math.floor(s / 60), s % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
function left(t) {
  return t.end ? Math.max(0, Math.ceil((t.end - Date.now()) / 1000)) : t.left;
}
let tone,
  player,
  toneTimeout,
  preview = false,
  preparing = false;
function setTone(file) {
  silence();
  if (player) URL.revokeObjectURL(player.src);
  tone = file;
  player = file ? new Audio(URL.createObjectURL(file)) : null;
  if (player) player.onended = silence;
}
function silence() {
  clearTimeout(toneTimeout);
  document.getElementById("stopSound")?.remove();
  if (player) {
    player.pause();
    player.currentTime = 0;
  }
  preview = false;
}
function unlockTone() {
  silence();
  if (!player) return;
  player.play().catch(() => {});
  player.pause();
}
async function sound(pre = false) {
  if (!player) return;
  silence();
  preview = pre;
  const active = player;
  try {
    await active.play();
    if (active !== player || active.paused) return;
    const stop = document.createElement("button");
    stop.id = "stopSound";
    stop.className = "primary";
    stop.style.cssText =
      "position:fixed;bottom:calc(100px + env(safe-area-inset-bottom));left:50%;translate:-50% 0;z-index:30;white-space:nowrap";
    stop.textContent = pre ? "停止试听" : "关闭铃声";
    stop.onclick = silence;
    (modal.open ? modal : document.body).append(stop);
    toneTimeout = setTimeout(silence, 15000);
  } catch (e) {
    if (e.name !== "AbortError")
      tell("浏览器未允许播放，请在专注页试听并保持页面开启");
  }
}
function toneStatus(message) {
  const el = document.getElementById("toneStatus");
  if (el) el.textContent = message;
  else tell(message);
}
async function storeTone(file) {
  if (preparing) return tell("正在读取，请稍候");
  if (file?.size > 20 * 1024 * 1024)
    return toneStatus("文件太大，请选择不超过 20 MB 的音频");
  preparing = true;
  try {
    if (file) {
      const ext = file.name.split(".").pop().toLowerCase();
      const mime = {
        mp3: "audio/mpeg",
        wav: "audio/wav",
        m4a: "audio/mp4",
        aac: "audio/aac",
        flac: "audio/flac",
        ogg: "audio/ogg",
        opus: "audio/ogg",
        amr: "audio/amr",
      };
      if (
        !file.size ||
        (!file.type.startsWith("audio/") &&
          !Object.prototype.hasOwnProperty.call(mime, ext) &&
          file.type &&
          file.type !== "application/octet-stream")
      )
        return toneStatus(
          "请选择本地音频文件，例如 MP3、M4A 或 WAV。音乐应用的加密缓存无法使用。",
        );
      toneStatus("正在读取 " + file.name + "…");
      try {
        const bytes = await new Promise((ok, no) => {
          const r = new FileReader();
          r.onload = () => ok(r.result);
          r.onerror = r.onabort = no;
          r.readAsArrayBuffer(file);
        });
        file = new File([bytes], file.name, {
          type: Object.prototype.hasOwnProperty.call(mime, ext)
            ? mime[ext]
            : file.type,
        });
      } catch {
        return toneStatus("读取失败，请将音频保存到手机「下载」目录后重试。");
      }
      const url = URL.createObjectURL(file);
      try {
        await new Promise((ok, no) => {
          const sample = new Audio();
          const timeout = setTimeout(() => no(Error()), 12000);
          sample.oncanplay = () => {
            clearTimeout(timeout);
            ok();
          };
          sample.onerror = () => {
            clearTimeout(timeout);
            no(Error());
          };
          sample.src = url;
          sample.load();
        });
      } catch {
        return toneStatus("浏览器无法播放此文件，请换用本地 MP3 或 WAV 音频。");
      } finally {
        URL.revokeObjectURL(url);
      }
    }
    await new Promise((ok, no) => {
      const tx = db.transaction("data", "readwrite");
      tx.oncomplete = ok;
      tx.onabort = no;
      const store = tx.objectStore("data");
      if (file) store.put(file, "ringtone");
      else store.delete("ringtone");
    });
    setTone(file);
    if (page === 2) render();
    tell(file ? "铃声已保存在本机" : "已恢复静音");
  } catch {
    toneStatus("保存失败，请检查设备存储空间");
  } finally {
    preparing = false;
  }
}
function tonePanel() {
  return panel(`<h2>${icon("music")}结束铃声</h2>
    <strong>${tone ? esc(tone.name) : "当前静音"}</strong>
    <div class=row><label class="btn picker">${icon("folder-open")}${tone ? "更换铃声" : "从文件选择铃声"}<input type=file aria-label="上传铃声" onchange="if(this.files.length)storeTone(this.files[0]);this.value=''"></label>
    ${tone ? btn(icon("play") + "试听", "sound(true)") + btn("移除", "storeTone(null)", "plain") : ""}</div>
    <div id="toneStatus" role="status" aria-live="polite">在系统弹窗点「文件」，再从「音频」或「下载」选择 MP3、M4A 或 WAV。</div>
    <small>专注和休息结束时播放前 15 秒。支持本机可播放的音频，最大 20 MB。锁屏或切到后台可能无法响铃。</small>`);
}
function focusPage() {
  let t = D.timer;
  return (
    panel(
      `<div class=center><div class=halo>${face(D.theme < 0 ? 0 : D.theme)}</div><h3>${t?.rest ? "休息一下" : "专注学习"}</h3><div class=clock>${timeStr(t ? left(t) : D.work * 60)}</div><div class=row>${t ? btn(t.end ? "暂停" : "继续", "pauseTimer()", "primary") + btn("结束", "stopTimer()") : btn("开始专注", "timer(false)", "primary") + btn("休息 " + D.rest + " 分钟", "timer(true)") + btn(icon("settings") + "时长", "duration()")}</div></div>`,
    ) + tonePanel()
  );
}
function duration() {
  form(
    "番茄钟设置",
    input("work", "专注分钟", D.work, "number", "min=1 max=180 required") +
      input("rest", "休息分钟", D.rest, "number", "min=1 max=60 required"),
    (f) => {
      D.work = +f.work;
      D.rest = +f.rest;
    },
  );
}
function timer(rest) {
  unlockTone();
  let total = (rest ? D.rest : D.work) * 60;
  D.timer = { rest, total, end: Date.now() + total * 1000 };
  save();
}
function pauseTimer() {
  let t = D.timer;
  if (t.end) {
    t.left = left(t);
    t.end = 0;
  } else {
    unlockTone();
    t.end = Date.now() + t.left * 1000;
  }
  save();
}
function stopTimer() {
  let t = D.timer,
    s = t.total - left(t);
  if (!t.rest && s) {
    D.logs.push({ d: day(), sec: s });
    if (s === t.total) D.stars++;
  }
  if (s === t.total && (!t.end || Date.now() - t.end < 60000)) sound();
  delete D.timer;
  save();
  tell(
    t.rest
      ? "休息结束"
      : s === t.total
        ? "完成专注 +1 星"
        : "已记录 " + timeStr(s),
  );
}
function tick() {
  if (!db) return;
  if (day() !== stamp) {
    stamp = day();
    render();
  }
  if (deadline && modal.open && $("#limit")) {
    let s = Math.ceil((deadline - Date.now()) / 1000);
    if (s <= 0) result();
    else $("#limit").textContent = timeStr(s);
  }
  if (D.timer) {
    let s = left(D.timer);
    if (!s) stopTimer();
    else if ($(".clock")) $(".clock").textContent = timeStr(s);
  }
}
setInterval(tick, 500);
function theme(i) {
  if (i > 0 && D.stars < i * 2)
    return tell("还差 " + (i * 2 - D.stars) + " 颗星");
  D.theme = i;
  save();
}
function collection() {
  let a = D.qs.filter((q) => q.fav);
  return (
    panel(
      head(6, "角色图鉴 · " + D.stars + " 星") +
        `<p>选择已解锁的伙伴，切换配色和专注贴纸。</p><div class=modules>${list(names, (n, i) => `<button style="background:${colors[i]}" onclick="theme(${i})">${face(i)}${n}<small>${D.theme === i ? "使用中" : D.stars >= i * 2 ? "已解锁" : i * 2 + " 星解锁"}</small></button>`)}</div><br><div class=row>${btn("奶油紫", "theme(-1)")}${btn(D.stars < 5 ? "5 星解锁背景" : "切换背景", "if(D.stars>=5){D.bg=!D.bg;save()}else tell('完成学习收集星星吧')")}</div>`,
    ) +
    panel(
      head(
        0,
        "收藏题目 " + a.length,
        btn("复习", "start(D.qs.filter(q=>q.fav))", "end"),
      ) + qList(a),
    )
  );
}
let monthOffset = 0;
function stats() {
  let d = new Date(),
    w = (d.getDay() + 6) % 7,
    m = new Date(d.getFullYear(), d.getMonth() + monthOffset, 1),
    prefix =
      m.getFullYear() + "-" + String(m.getMonth() + 1).padStart(2, "0") + "-",
    logs = D.logs.filter((x) => x.q),
    master = (a) => a.filter((q) => q.level === 2).length;
  return (
    head(7, "学习统计") +
    panel(
      list(
        [
          ["今日", day()],
          ["本周", day(-w)],
          ["本月", day(1 - d.getDate())],
        ],
        ([n, k]) => {
          let s = seconds(D.logs.filter((x) => x.d >= k));
          return `${n} · ${Math.floor(s / 60)} 分 ${s % 60} 秒${progress(s, Math.max(3600, seconds(D.logs.filter((x) => x.d >= day(1 - d.getDate())))))}`;
        },
      ),
    ) +
    panel(
      `<h2>近七日正确率</h2>` +
        list(
          Array.from({ length: 7 }, (_, i) => day(i - 6)),
          (k) => {
            let a = logs.filter((x) => x.d === k),
              n = a.filter((x) => x.ok).length;
            return `<div class=line><small>${k.slice(5)}</small>${progress(n, a.length)}<small>${a.length ? Math.round((100 * n) / a.length) + "%" : "—"}</small></div>`;
          },
        ) +
        `<h2>科目掌握进度</h2>错题 ${D.qs.filter((q) => q.wrong).length} · 模糊 ${D.qs.filter((q) => q.level === 1).length} · 已掌握 ${master(D.qs)}<br>` +
        list(D.subs, (s) => {
          let a = D.qs.filter((q) => q.sub === s.id);
          return (
            esc(s.title) +
            " " +
            master(a) +
            "/" +
            a.length +
            progress(master(a), a.length)
          );
        }),
    ) +
    panel(
      `<h2>${btn("‹", "monthOffset--;render()")}${prefix.slice(0, -1)} 打卡${btn("›", "monthOffset++;render()")}</h2><div class=week>${list([..."一二三四五六日"], (x) => "<b>" + x + "</b>")}${"<span></span>".repeat((m.getDay() + 6) % 7)}${list(
        Array.from(
          { length: new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate() },
          (_, i) => i + 1,
        ),
        (n) =>
          `<span class="${D.checks.includes(prefix + String(n).padStart(2, "0")) ? "marked" : ""}">${n}</span>`,
      )}</div>`,
    )
  );
}
let installEvent;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installEvent = e;
});
function install() {
  if (installEvent) {
    installEvent.prompt();
    installEvent = null;
  } else
    box(
      "添加到桌面",
      "请在系统浏览器打开 HTTPS 地址，点击菜单中的「安装应用」或「添加到桌面」。iOS 使用 Safari 分享菜单。部分鸿蒙浏览器仅支持快捷方式。",
    );
}
function profile() {
  return (
    panel(
      head(7, "我的学习") +
        `<p>已签到 ${D.checks.length} 天 · ${D.stars} 星 · 成就「${D.stars >= 50 ? "学习达人" : D.stars >= 10 ? "勤学之星" : D.stars ? "破晓新星" : "初次见面"}」</p><div class=row>${btn("学习统计", "go(5)")}${btn("角色主题", "go(3)")}${btn("添加到桌面", "install()")}</div>`,
    ) +
    panel(
      `<h2>数据管理</h2><p>数据仅存于此浏览器。清除网站数据、换机前请备份。</p><div class=row>${btn("导出备份", "backup()")}<label class=btn>恢复备份<input hidden style="display:none" type=file accept=".json" onchange="restore(this.files[0])"></label></div>`,
    ) +
    panel(
      `<h2>角色素材</h2><small>内置为非官方生成插画。可导入有使用权的本地图片。</small><select id=who>${options(names)}</select><input type=file accept="image/*" onchange="replacePic(this.files[0])">${btn("恢复默认头像", "delete D.pics[$('#who').selectedIndex];save()")}`,
    )
  );
}
async function replacePic(f) {
  if (!f?.type.startsWith("image/")) return;
  let i = $("#who").selectedIndex;
  D.pics[i] = await asURL(f);
  save();
}
function backup() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ bora: 1, data: D })], {
      type: "application/json",
    }),
  );
  a.download = "BORA-" + day() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
async function restore(f) {
  if (!f) return;
  let old = D;
  try {
    let x = JSON.parse(await f.text(), (k, v) => {
        if (["id", "sub", "chapter"].includes(k) && !/^[a-f0-9-]*$/.test(v))
          throw Error();
        return v;
      }),
      z = x.data;
    if (
      x.bora !== 1 ||
      !["subs", "qs", "docs", "tasks", "exams", "logs", "checks"].every((k) =>
        Array.isArray(z[k]),
      ) ||
      !Number.isInteger(z.stars) ||
      !Number.isInteger(z.theme) ||
      !Number.isInteger(z.work) ||
      !Number.isInteger(z.rest) ||
      z.qs.some((q) => !types.includes(q.type) || !Array.isArray(q.opts)) ||
      z.exams.some((x) => !/^\d{4}-\d\d-\d\d$/.test(x.date))
    )
      throw Error();
    if (confirm("使用备份覆盖当前全部数据？")) {
      sub = chapter = "";
      D = z;
      home();
      review();
      profile();
      save();
      tell("恢复成功");
    }
  } catch {
    D = old;
    tell("备份文件无效");
  }
}
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => tell("离线缓存不可用，请检查 HTTPS"));
