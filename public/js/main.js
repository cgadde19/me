/* ============================================================
   Chaitanya Gadde — Portfolio
   Vanilla JS. No dependencies.
   typed rotator · research graph · reveals · filters
   terminal emulator · command palette · boot · scroll spy
   ============================================================ */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------------- typed rotator ---------------- */
  const typedEl = document.getElementById("typed");
  const roles = [
    "lead ai engineer @ at&t",
    "ai agents · llm systems · rag",
    "nlp · computer vision · robotics",
    "from research labs to production",
  ];
  const TYPE_MS = 55, ERASE_MS = 28, HOLD_MS = 1900, GAP_MS = 380;

  async function typeLoop() {
    if (!typedEl) return;
    if (reduceMotion) { typedEl.textContent = roles[0]; return; }
    let i = 0;
    await sleep(400);
    for (;;) {
      const word = roles[i % roles.length];
      for (let c = 1; c <= word.length; c++) { typedEl.textContent = word.slice(0, c); await sleep(TYPE_MS); }
      await sleep(HOLD_MS);
      for (let c = word.length - 1; c >= 0; c--) { typedEl.textContent = word.slice(0, c); await sleep(ERASE_MS); }
      await sleep(GAP_MS);
      i++;
    }
  }
  typeLoop();

  /* ---------------- shared project list ---------------- */
  const PROJECT_LIST = [
    ["mHandRehab — Virtual Camera Hand Rehabilitation", "cv data"],
    ["Docu360 — Document Analysis & Knowledge Graphs", "nlp llm"],
    ["Weakly-Supervised Text Classification", "nlp data"],
    ["Document Classification with Transformers", "nlp"],
    ["Abstractive Text Summarizer", "nlp"],
    ["FOAM — Fast Obstacle Avoidance Motion", "robotics cv"],
    ["Autonomous UGV — Lane Following & Avoidance", "robotics cv"],
    ["RIFT — Road Identification, Following & Tracking", "robotics cv"],
    ["Precision Landing for UAVs", "robotics cv"],
    ["Bread Classification with Meta-Cognition", "cv data"],
    ["Class Attendance System", "cv data"],
    ["NewsCategorizer", "nlp data"],
    ["Personality Assessment from Facial Features", "cv"],
  ];

  /* ---------------- research knowledge graph ---------------- */
  const graph = document.getElementById("graph");
  const gCaption = document.getElementById("graphCaption");

  const INK = "#a7a59d";      // resting node color
  const ACCENT = "#d7f459";   // focus / selection
  const G_NODES = [
    { id: "agents", label: "AI Agents", nx: 0.50, ny: 0.13, cap: "Agentic systems shipping at AT&T — planners, tools and memory." },
    { id: "llm", label: "LLM Systems", nx: 0.29, ny: 0.31, cap: "LLM systems in production — GPT-4, Code-LLaMA, fine-tuning." },
    { id: "rag", label: "RAG", nx: 0.55, ny: 0.37, cap: "NL→SQL analytics at Novelis — FAISS retrieval + GPT-4 synthesis." },
    { id: "doc", label: "Doc Intelligence", nx: 0.36, ny: 0.56, cap: "Docu360 @ Intralinks — analysis, summarization, recommendations." },
    { id: "nlp", label: "NLP", nx: 0.15, ny: 0.43, cap: "RoBERTa · BERT · T5 · ELMo — classification, summarization, ethics." },
    { id: "kg", label: "Knowledge Graphs", nx: 0.52, ny: 0.74, cap: "Graphs constructed from unstructured documents at Intralinks." },
    { id: "weak", label: "Weak Supervision", nx: 0.14, ny: 0.74, cap: "Snorkel labeling functions — 86% accuracy, less manual labeling." },
    { id: "cv", label: "Computer Vision", nx: 0.80, ny: 0.34, cap: "YOLO · U-Net · OpenCV — detection, segmentation, tracking." },
    { id: "uav", label: "UAV Autonomy", nx: 0.88, ny: 0.62, cap: "FOAM & RIFT — obstacle avoidance and road tracking, IEEE 2021." },
    { id: "rehab", label: "Rehab AI", nx: 0.68, ny: 0.84, cap: "mHandRehab — MediaPipe hand tracking for stroke rehab, CHASE 2023." },
  ];
  const G_EDGES = [
    ["agents", "llm"], ["agents", "rag"], ["rag", "llm"], ["doc", "llm"],
    ["nlp", "doc"], ["nlp", "weak"], ["doc", "kg"], ["cv", "uav"],
    ["rehab", "cv"], ["weak", "doc"],
  ];

  const gctx = graph.getContext("2d");
  let gW = 0, gH = 0, gDpr = 1;
  let gHover = -1;
  let gSelected = -1;
  let gRaf = null;
  const gState = G_NODES.map((n, i) => ({ ...n, x: 0, y: 0, ph: i * 1.7, sp: 0.4 + (i % 4) * 0.12 }));

  function sizeGraph() {
    gDpr = Math.min(window.devicePixelRatio || 1, 2);
    gW = graph.clientWidth;
    gH = graph.clientHeight;
    graph.width = gW * gDpr;
    graph.height = gH * gDpr;
    gctx.setTransform(gDpr, 0, 0, gDpr, 0, 0);
  }

  function graphPos(t) {
    const amp = reduceMotion ? 0 : 7;
    for (const n of gState) {
      n.x = n.nx * gW + Math.sin(t * n.sp + n.ph) * amp;
      n.y = n.ny * gH + Math.cos(t * n.sp * 0.8 + n.ph * 2) * amp;
    }
  }

  function neighbors(idx) {
    const s = new Set();
    for (const [a, b] of G_EDGES) {
      if (a === G_NODES[idx].id) s.add(G_NODES.findIndex((n) => n.id === b));
      if (b === G_NODES[idx].id) s.add(G_NODES.findIndex((n) => n.id === a));
    }
    return s;
  }

  function drawGraph(t) {
    gctx.clearRect(0, 0, gW, gH);
    const focus = gHover >= 0 ? gHover : gSelected;
    const nb = focus >= 0 ? neighbors(focus) : null;

    for (const [a, b] of G_EDGES) {
      const ia = G_NODES.findIndex((n) => n.id === a);
      const ib = G_NODES.findIndex((n) => n.id === b);
      const A = gState[ia], B = gState[ib];
      const active = focus < 0 || ia === focus || ib === focus;
      gctx.strokeStyle = focus < 0
        ? "rgba(233, 231, 225, 0.16)"
        : active ? "rgba(215, 244, 89, 0.45)" : "rgba(233, 231, 225, 0.07)";
      gctx.lineWidth = active && focus >= 0 ? 1.4 : 1;
      gctx.beginPath(); gctx.moveTo(A.x, A.y); gctx.lineTo(B.x, B.y); gctx.stroke();
    }

    gctx.font = '11px "JetBrains Mono", monospace';
    gctx.textAlign = "center";
    for (let i = 0; i < gState.length; i++) {
      const n = gState[i];
      const active = focus < 0 || i === focus || (nb && nb.has(i));
      const isFocus = i === focus;
      gctx.globalAlpha = active ? 1 : 0.3;
      if (isFocus) {
        gctx.shadowColor = ACCENT;
        gctx.shadowBlur = 16;
      }
      gctx.fillStyle = isFocus ? ACCENT : INK;
      gctx.beginPath(); gctx.arc(n.x, n.y, isFocus ? 6 : 4.5, 0, Math.PI * 2); gctx.fill();
      gctx.shadowBlur = 0;
      gctx.fillStyle = isFocus ? "#e9e7e1" : "rgba(233, 231, 225, 0.72)";
      gctx.fillText(n.label, n.x, n.y + 20);
      gctx.globalAlpha = 1;
    }
  }

  function graphLoop(ts) {
    graphPos(ts / 1000);
    drawGraph(ts / 1000);
    gRaf = requestAnimationFrame(graphLoop);
  }

  function startGraph() {
    sizeGraph();
    graphPos(0);
    drawGraph(0);
    if (reduceMotion) return;
    if (gRaf) cancelAnimationFrame(gRaf);
    gRaf = requestAnimationFrame(graphLoop);
  }

  function graphHit(e) {
    const r = graph.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    let best = -1, bestD = 20;
    for (let i = 0; i < gState.length; i++) {
      const d = Math.hypot(gState[i].x - x, gState[i].y - y);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  if (graph) {
    graph.addEventListener("pointermove", (e) => {
      const h = graphHit(e);
      if (h !== gHover) { gHover = h; graph.style.cursor = h >= 0 ? "pointer" : "crosshair"; }
    });
    graph.addEventListener("pointerleave", () => { gHover = -1; });
    graph.addEventListener("click", (e) => {
      const h = graphHit(e);
      if (h >= 0 && gCaption) {
        gSelected = h;
        const n = gState[h];
        gCaption.innerHTML = `<span class="g-title">${esc(n.label)}</span> — ${esc(n.cap)}`;
      }
    });
    let gResizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(gResizeTimer);
      gResizeTimer = setTimeout(startGraph, 150);
    });
    document.addEventListener("visibilitychange", () => {
      if (reduceMotion) return;
      if (document.hidden) { if (gRaf) { cancelAnimationFrame(gRaf); gRaf = null; } }
      else if (!gRaf) gRaf = requestAnimationFrame(graphLoop);
    });
    startGraph();
  }

  /* ---------------- clipboard + bibtex ---------------- */
  const EMAIL = "cvsgadde@gmail.com";

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      ta.remove();
      return ok;
    }
  }

  const BIB = {
    chase23: [
      "@inproceedings{gadde2023hand,",
      "  title     = {Developing and Characterizing the Baseline Standard to Evaluate",
      "               Virtual Camera Based Hand Rehabilitation},",
      "  booktitle = {IEEE/ACM International Conference on Connected Health:",
      "               Applications, Systems and Engineering Technologies (CHASE)},",
      "  year      = {2023}",
      "}",
    ].join("\n"),
    ieee21: [
      "@inproceedings{gadde2021foam,",
      "  title  = {Fast Obstacle Avoidance Motion in Small Quadcopter Operation",
      "           in a Cluttered Environment},",
      "  booktitle = {IEEE International Conference on Electronics, Computing",
      "               \\& Communication Technologies},",
      "  year   = {2021},",
      "  url    = {https://ieeexplore.ieee.org/document/9622631}",
      "}",
    ].join("\n"),
  };

  document.querySelectorAll(".pub-act[data-bib]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = BIB[btn.dataset.bib];
      if (!text) return;
      const ok = await copyText(text);
      const orig = btn.textContent;
      btn.textContent = ok ? "copied ✓" : "failed";
      setTimeout(() => { btn.textContent = orig; }, 1600);
    });
  });

  /* ---------------- scroll reveals ---------------- */
  const revealEls = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
        const idx = siblings.indexOf(el);
        el.style.transitionDelay = `${Math.min(Math.max(idx, 0), 6) * 55}ms`;
        el.classList.add("visible");
        io.unobserve(el);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el) => io.observe(el));

  /* ---------------- project filters ---------------- */
  const filterBtns = document.querySelectorAll(".pf-btn");
  const projectRows = document.querySelectorAll("#projects .proj-row[data-tags]");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;
      projectRows.forEach((row) => {
        const show = f === "all" || row.dataset.tags.split(" ").includes(f);
        row.style.display = show ? "" : "none";
        if (show) {
          row.classList.remove("visible");
          requestAnimationFrame(() => requestAnimationFrame(() => row.classList.add("visible")));
        }
      });
    });
  });

  /* ---------------- contact ---------------- */
  const copyBtn = document.getElementById("copyEmail");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const ok = await copyText(EMAIL);
      copyBtn.textContent = ok ? "copied ✓" : EMAIL;
      setTimeout(() => { copyBtn.textContent = "copy"; }, 1800);
    });
  }

  /* ---------------- footer year ---------------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------- live visitor stats ---------------- */
  const statsEl = document.getElementById("visitStats");
  async function loadStats() {
    if (!statsEl) return;
    try {
      const r = await fetch("api/stats", { cache: "no-store" });
      if (!r.ok) throw new Error("bad status");
      const s = await r.json();
      const fmt = (n) => Number(n || 0).toLocaleString("en-US");
      statsEl.textContent = `${fmt(s.total)} visits · ${fmt(s.humans)} human · ${fmt(s.agents)} agent`;
      statsEl.hidden = false;
    } catch {
      statsEl.hidden = true;
    }
  }
  loadStats();
  setInterval(loadStats, 60000);

  /* ---------------- terminal emulator ---------------- */
  const termOverlay = document.getElementById("termOverlay");
  const termBody = document.getElementById("termBody");
  const termInput = document.getElementById("termInput");
  const termClose = document.getElementById("termClose");
  const termBtn = document.getElementById("termBtn");
  let termHistory = [];
  let histIdx = -1;
  let termBooted = false;

  function termLine(cls, text) {
    const d = document.createElement("div");
    d.className = "t-line " + cls;
    d.textContent = text;
    return d;
  }

  function tEcho(cmd) {
    const d = document.createElement("div");
    d.className = "t-line";
    d.innerHTML = '<span class="t-prompt">$</span> ';
    d.appendChild(document.createTextNode(esc(cmd)));
    termBody.appendChild(d);
  }
  function tOut(text, cls = "t-out") {
    termBody.appendChild(termLine(cls, text));
  }
  function tScroll() { termBody.scrollTop = termBody.scrollHeight; }

  function tLink(text, href) {
    const d = document.createElement("div");
    d.className = "t-line t-out";
    const a = document.createElement("a");
    a.href = href;
    a.textContent = text;
    a.target = "_blank";
    a.rel = "noopener";
    d.appendChild(a);
    termBody.appendChild(d);
  }

  const CMDS = {
    help: () => {
      tOut("available commands:", "t-out");
      for (const [c, desc] of [
        ["whoami", "who is chaitanya"],
        ["about", "the short version"],
        ["skills", "stack, grouped"],
        ["projects [tag]", "list projects — tags: llm nlp cv robotics data"],
        ["papers", "publications"],
        ["contact", "how to reach me"],
        ["resume", "download resume.pdf"],
        ["github / linkedin", "open profiles"],
        ["stats", "live visitor counts"],
        ["ls", "list the site"],
        ["clear", "clear the terminal"],
      ]) tOut(`  ${c.padEnd(18)} ${desc}`, "t-out");
      tOut("  easter eggs included. try sudo.", "t-faint");
    },
    whoami: () => {
      tOut("chaitanya gadde · lead ai engineer @ at&t", "t-name");
      tOut("atlanta, ga · ms cs (4.0) georgia state · previously novelis, ss&c, iisc", "t-out");
    },
    about: () => {
      tOut("i build agentic AI and LLM systems that turn visionary ideas into reality.", "t-out");
      tOut("from drone perception research at IISc to enterprise AI at AT&T —", "t-out");
      tOut("two peer-reviewed publications, a 4.0 MS, and a habit of shipping.", "t-out");
    },
    skills: () => {
      tOut("ai & genai   llms · agents · rag · fine-tuning · gpt-4 · code-llama", "t-out");
      tOut("nlp          roberta · bert · t5 · elmo · snorkel · knowledge graphs", "t-out");
      tOut("vision       yolo · u-net · opencv · mediapipe · aruco", "t-out");
      tOut("data/cloud   spark sql · delta lake · pyspark · k8s · flask · azure · aws", "t-out");
    },
    projects: (arg) => {
      const tag = (arg || "").trim().toLowerCase();
      const valid = ["llm", "nlp", "cv", "robotics", "data"];
      if (tag && !valid.includes(tag)) { tOut(`unknown tag: ${tag} — try: ${valid.join(", ")}`, "t-err"); return; }
      const list = tag ? PROJECT_LIST.filter(([, t]) => t.split(" ").includes(tag)) : PROJECT_LIST;
      tOut(tag ? `projects tagged [${tag}]:` : `projects (${list.length}):`, "t-out");
      for (const [name] of list) tOut(`  ▸ ${name}`, "t-out");
    },
    papers: () => {
      tOut("[2023] Developing and Characterizing the Baseline Standard to Evaluate", "t-out");
      tOut("       Virtual Camera Based Hand Rehabilitation — IEEE/ACM CHASE", "t-name");
      tOut("[2021] Fast Obstacle Avoidance Motion in Small Quadcopter Operation", "t-out");
      tOut("       in a Cluttered Environment — IEEE ICECUBT", "t-name");
      tLink("→ ieee.ieee.org/document/9622631", "https://ieeexplore.ieee.org/document/9622631");
    },
    contact: () => {
      tOut("email    cvsgadde@gmail.com", "t-name");
      tOut("github   github.com/ChaitanyaGadde98", "t-out");
      tOut("linkedin in.linkedin.com/in/chaitanyagadde98", "t-out");
    },
    resume: () => {
      tOut("downloading resume.pdf ...", "t-ok");
      const a = document.createElement("a");
      a.href = "resume.pdf";
      a.download = "Chaitanya-Gadde-Resume.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
    },
    github: () => tLink("github.com/ChaitanyaGadde98", "https://github.com/ChaitanyaGadde98"),
    linkedin: () => tLink("in.linkedin.com/in/chaitanyagadde98", "https://in.linkedin.com/in/chaitanyagadde98"),
    stats: async () => {
      try {
        const r = await fetch("api/stats", { cache: "no-store" });
        if (!r.ok) throw new Error("bad status");
        const s = await r.json();
        const fmt = (n) => Number(n || 0).toLocaleString("en-US");
        tOut(`total visits ............ ${fmt(s.total)}`, "t-name");
        tOut(`human visits ............ ${fmt(s.humans)}`, "t-out");
        tOut(`agent / bot visits ...... ${fmt(s.agents)}`, "t-out");
      } catch {
        tOut("stats unavailable — the counter runs on the deployed worker", "t-err");
      }
    },
    ls: () => tOut("about/   experience/   research/   projects/   skills/   education/   contact/   resume.pdf", "t-out"),
    sudo: () => {
      tOut("chaitanya is not in the sudoers file.", "t-err");
      tOut("this incident will be reported.", "t-err");
    },
    hire: () => {
      tOut(">>> offer letter draft ............ ok", "t-ok");
      tOut(">>> step 1: email cvsgadde@gmail.com — subject: LET'S BUILD", "t-name");
      tOut(">>> step 2: skip the small talk, ship something wild", "t-out");
    },
  };

  function bootTerm() {
    if (termBooted || !termBody) return;
    termBooted = true;
    tOut("chaitanyaOS v4.0 — type `help` to begin.", "t-name");
    tOut("last login: today, from somewhere curious.", "t-faint");
  }

  function openTerm() {
    if (!termOverlay) return;
    termOverlay.classList.add("open");
    bootTerm();
    tScroll();
    setTimeout(() => termInput && termInput.focus(), 60);
  }

  function closeTerm() {
    if (!termOverlay) return;
    termOverlay.classList.remove("open");
    if (termInput) termInput.blur();
  }

  function runCommand(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    tEcho(cmd);
    termHistory.push(cmd);
    histIdx = termHistory.length;
    const [name, ...rest] = cmd.split(/\s+/);
    const arg = rest.join(" ");
    switch (name.toLowerCase()) {
      case "clear":
        termBody.innerHTML = "";
        return;
      case "help": case "whoami": case "about": case "skills":
      case "projects": case "papers": case "contact": case "resume":
      case "github": case "linkedin": case "stats": case "ls": case "sudo": case "hire":
        CMDS[name.toLowerCase()](arg);
        return;
      default:
        tOut(`command not found: ${name} — try \`help\``, "t-err");
    }
    tScroll();
  }

  if (termInput) {
    termInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const v = termInput.value;
        termInput.value = "";
        runCommand(v);
        tScroll();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (histIdx > 0) { histIdx--; termInput.value = termHistory[histIdx]; }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (histIdx < termHistory.length - 1) { histIdx++; termInput.value = termHistory[histIdx]; }
        else { histIdx = termHistory.length; termInput.value = ""; }
      } else if (e.key === "Escape") {
        closeTerm();
      }
    });
  }
  if (termClose) termClose.addEventListener("click", closeTerm);
  if (termBtn) termBtn.addEventListener("click", openTerm);
  if (termOverlay) {
    termOverlay.addEventListener("click", (e) => { if (e.target === termOverlay) closeTerm(); });
  }

  /* ---------------- command palette ---------------- */
  const paletteOverlay = document.getElementById("paletteOverlay");
  const paletteInput = document.getElementById("paletteInput");
  const paletteList = document.getElementById("paletteList");
  const paletteBtn = document.getElementById("paletteBtn");

  const SECTIONS = [
    { id: "about", label: "About", icon: "◐" },
    { id: "experience", label: "Experience", icon: "◷" },
    { id: "research", label: "Research", icon: "◈" },
    { id: "projects", label: "Projects", icon: "▣" },
    { id: "skills", label: "Skills", icon: "✦" },
    { id: "education", label: "Education", icon: "◈" },
    { id: "contact", label: "Contact", icon: "✉" },
  ];

  const ITEMS = [
    ...SECTIONS.map((s) => ({ group: "jump to", label: s.label, icon: s.icon, hint: "#" + s.id, run: () => { location.hash = "#" + s.id; } })),
    ...PROJECT_LIST.map(([name]) => ({ group: "projects", label: name, icon: "▸", hint: "project", run: () => { location.hash = "#projects"; } })),
    { group: "actions", label: "Open terminal", icon: ">_", hint: "~", run: openTerm },
    { group: "actions", label: "Download resume", icon: "↓", hint: "resume.pdf", run: () => { const a = document.createElement("a"); a.href = "resume.pdf"; a.download = "Chaitanya-Gadde-Resume.pdf"; document.body.appendChild(a); a.click(); a.remove(); } },
    { group: "actions", label: "Copy email", icon: "✉", hint: EMAIL, run: () => copyText(EMAIL) },
    { group: "actions", label: "GitHub", icon: "◇", hint: "ChaitanyaGadde98", run: () => window.open("https://github.com/ChaitanyaGadde98", "_blank", "noopener") },
    { group: "actions", label: "LinkedIn", icon: "◇", hint: "chaitanyagadde98", run: () => window.open("https://in.linkedin.com/in/chaitanyagadde98", "_blank", "noopener") },
  ];

  let pActive = 0;
  let pFiltered = ITEMS;

  function fuzzy(label, q) {
    const l = label.toLowerCase(), s = q.toLowerCase();
    let i = 0;
    for (const ch of l) { if (ch === s[i]) i++; if (i === s.length) return true; }
    return s.length === 0;
  }

  function renderPalette() {
    paletteList.innerHTML = "";
    if (!pFiltered.length) {
      const empty = document.createElement("div");
      empty.className = "palette-empty";
      empty.textContent = "no matches — try a section, project, or action";
      paletteList.appendChild(empty);
      return;
    }
    let lastGroup = null;
    pFiltered.forEach((item, idx) => {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        const g = document.createElement("div");
        g.className = "palette-group";
        g.textContent = item.group;
        paletteList.appendChild(g);
      }
      const row = document.createElement("button");
      row.type = "button";
      row.className = "palette-item" + (idx === pActive ? " active" : "");
      row.innerHTML = `<span class="p-icon">${item.icon}</span><span class="p-label">${esc(item.label)}</span><span class="p-hint">${esc(item.hint)}</span>`;
      row.addEventListener("click", () => { item.run(); closePalette(); });
      row.addEventListener("mousemove", () => { pActive = idx; setActive(); });
      paletteList.appendChild(row);
    });
  }

  function setActive() {
    paletteList.querySelectorAll(".palette-item").forEach((el, i) => {
      el.classList.toggle("active", i === pActive);
      if (i === pActive) el.scrollIntoView({ block: "nearest" });
    });
  }

  function filterPalette(q) {
    pFiltered = q ? ITEMS.filter((it) => fuzzy(it.label, q)) : ITEMS;
    pActive = 0;
    renderPalette();
  }

  function openPalette() {
    if (!paletteOverlay) return;
    paletteOverlay.classList.add("open");
    paletteInput.value = "";
    filterPalette("");
    setTimeout(() => paletteInput.focus(), 40);
  }

  function closePalette() {
    if (!paletteOverlay) return;
    paletteOverlay.classList.remove("open");
    paletteInput.blur();
  }

  if (paletteInput) {
    paletteInput.addEventListener("input", () => filterPalette(paletteInput.value));
    paletteInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); pActive = Math.min(pActive + 1, pFiltered.length - 1); setActive(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); pActive = Math.max(pActive - 1, 0); setActive(); }
      else if (e.key === "Enter") { e.preventDefault(); const it = pFiltered[pActive]; if (it) { it.run(); closePalette(); } }
      else if (e.key === "Escape") { closePalette(); }
    });
  }
  if (paletteBtn) paletteBtn.addEventListener("click", openPalette);
  if (paletteOverlay) {
    paletteOverlay.addEventListener("click", (e) => { if (e.target === paletteOverlay) closePalette(); });
  }

  /* ---------------- global keys ---------------- */
  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    const typing = tag === "INPUT" || tag === "TEXTAREA";

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (paletteOverlay && paletteOverlay.classList.contains("open")) closePalette();
      else openPalette();
      return;
    }
    if (e.key === "`" && !typing) {
      e.preventDefault();
      if (termOverlay && termOverlay.classList.contains("open")) closeTerm();
      else openTerm();
      return;
    }
    if (e.key === "Escape") {
      if (paletteOverlay && paletteOverlay.classList.contains("open")) closePalette();
      else if (termOverlay && termOverlay.classList.contains("open")) closeTerm();
    }
  });

  /* ---------------- boot sequence ---------------- */
  function runBoot() {
    const boot = document.getElementById("boot");
    const inner = document.getElementById("bootInner");
    if (!boot || !inner || reduceMotion) {
      if (boot) boot.remove();
      return Promise.resolve();
    }
    const LINES = [
      '<span class="b-ok">[ ok ]</span> compiling research graph · 10 nodes',
      '<span class="b-ok">[ ok ]</span> loading projects ........... 13',
      '<span class="b-ok">[ ok ]</span> indexing publications ...... 2',
      '<span class="b-ok">[ ok ]</span> starting terminal shell',
      '<span class="b-name">chaitanya gadde · lead ai engineer @ at&amp;t</span>',
    ];
    for (const html of LINES) {
      const d = document.createElement("div");
      d.className = "b-line";
      d.innerHTML = html;
      inner.appendChild(d);
    }
    const caretLine = document.createElement("div");
    caretLine.className = "b-line";
    caretLine.innerHTML = '<span class="b-caret"></span>';
    inner.appendChild(caretLine);
    const lines = [...inner.querySelectorAll(".b-line")];
    return new Promise((resolve) => {
      let i = 0;
      (function next() {
        if (i < lines.length) {
          lines[i].classList.add("on");
          i++;
          setTimeout(next, 110);
        } else {
          setTimeout(() => {
            boot.classList.add("done");
            setTimeout(() => { boot.remove(); resolve(); }, 450);
          }, 380);
        }
      })();
    });
  }
  runBoot();

  /* ---------------- scroll spy ---------------- */
  function setActiveSection(id) {
    document.querySelectorAll('.nav-links a[href^="#"], #navDrawer a[href^="#"]').forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === "#" + id);
    });
  }
  const spyIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActiveSection(e.target.id); });
    },
    { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
  );
  ["about", "experience", "research", "projects", "skills", "education", "contact"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) spyIO.observe(el);
  });

  /* ---------------- mobile drawer ---------------- */
  const navLinksEl = document.querySelector(".nav-links");
  const drawer = document.getElementById("navDrawer");
  const backdrop = document.getElementById("navBackdrop");
  const burger = document.getElementById("navBurger");

  function buildDrawer() {
    if (!drawer || !navLinksEl) return;
    drawer.innerHTML = "";
    const label = document.createElement("div");
    label.className = "d-label";
    label.textContent = "navigate";
    drawer.appendChild(label);
    navLinksEl.querySelectorAll("a").forEach((a) => {
      const c = document.createElement("a");
      c.href = a.getAttribute("href");
      c.textContent = a.textContent;
      c.addEventListener("click", closeDrawer);
      drawer.appendChild(c);
    });
    const sep = document.createElement("div");
    sep.className = "d-sep";
    drawer.appendChild(sep);
    const termItem = document.createElement("button");
    termItem.type = "button";
    termItem.textContent = "[ ~ ]  open terminal";
    termItem.addEventListener("click", () => { closeDrawer(); openTerm(); });
    drawer.appendChild(termItem);
    const palItem = document.createElement("button");
    palItem.type = "button";
    palItem.textContent = "[ ⌘K ]  command palette";
    palItem.addEventListener("click", () => { closeDrawer(); openPalette(); });
    drawer.appendChild(palItem);
  }

  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add("open");
    if (backdrop) backdrop.classList.add("open");
    if (burger) { burger.classList.add("open"); burger.setAttribute("aria-expanded", "true"); }
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("open");
    if (backdrop) backdrop.classList.remove("open");
    if (burger) { burger.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  }

  buildDrawer();
  if (burger) burger.addEventListener("click", () => (drawer.classList.contains("open") ? closeDrawer() : openDrawer()));
  if (backdrop) backdrop.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
  window.addEventListener("resize", () => { if (window.innerWidth > 900) closeDrawer(); });

  /* ---------------- magnetic buttons ---------------- */
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".btn").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${(x * 0.1).toFixed(1)}px, ${(y * 0.14).toFixed(1)}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }
})();