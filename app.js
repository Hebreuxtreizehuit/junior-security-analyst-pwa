// ---------- Helpers ----------
const $ = (id) => document.getElementById(id);
const LS = {
  state: "jsa_state_v1"
};

function loadState() {
  try { return JSON.parse(localStorage.getItem(LS.state)) || {}; }
  catch { return {}; }
}

function saveState(s) {
  localStorage.setItem(LS.state, JSON.stringify(s));
}

function defaultProgress() {
  return {
    lessonsDone: {},         // key: skillId|lessonIndex -> true
    skillDone: {},           // key: skillId -> true
    labDone: {},             // key: labId -> true
    quiz: { best: 0, attempts: 0, correct: 0, total: 0 }
  };
}

function getProgress() {
  const s = loadState();
  if (!s.progress) s.progress = defaultProgress();
  return s.progress;
}

function setProgress(progress) {
  const s = loadState();
  s.progress = progress;
  saveState(s);
}

// ---------- Network pill ----------
function updateNetPill() {
  const online = navigator.onLine;
  $("netPill").textContent = online ? "Online" : "Offline";
  $("netPill").style.opacity = online ? "1" : ".85";
}
window.addEventListener("online", updateNetPill);
window.addEventListener("offline", updateNetPill);

// ---------- PWA install prompt ----------
let deferredPrompt = null;

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  $("installBtn").hidden = false;
});

$("installBtn").addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  $("installBtn").hidden = true;
});

// ---------- Service worker registration ----------
async function registerSW() {
  if (!("serviceWorker" in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.register("./sw.js");
    // Optional: simple update check
    reg.addEventListener("updatefound", () => {
      // new SW installing...
    });
  } catch (err) {
    console.warn("SW registration failed:", err);
  }
}

// ---------- Views / navigation ----------
function showView(name) {
  document.querySelectorAll(".view").forEach(v => v.classList.add("hidden"));
  $("view-" + name).classList.remove("hidden");

  document.querySelectorAll(".navBtn").forEach(b => b.classList.remove("active"));
  document.querySelector(`.navBtn[data-view="${name}"]`).classList.add("active");
}

document.querySelectorAll(".navBtn").forEach(btn => {
  btn.addEventListener("click", () => {
    const v = btn.dataset.view;
    showView(v);
    if (v === "dashboard") renderDashboard();
    if (v === "modules") renderModules();
    if (v === "flashcards") renderFlashcards();
    if (v === "labs") renderLabs();
  });
});

// ---------- Dashboard ----------
function renderDashboard() {
  const progress = getProgress();

  const totalSkills = window.DATA.skills.length;
  const doneSkills = Object.values(progress.skillDone).filter(Boolean).length;

  const lessonsDoneCount = Object.values(progress.lessonsDone).filter(Boolean).length;

  const quizTotal = progress.quiz.total || 0;
  const quizCorrect = progress.quiz.correct || 0;
  const accuracy = quizTotal ? Math.round((quizCorrect / quizTotal) * 100) : 0;

  $("statDone").textContent = `${doneSkills}/${totalSkills}`;
  $("statLessons").textContent = `${lessonsDoneCount}`;
  $("statAccuracy").textContent = `${accuracy}%`;

  const checklist = $("checklist");
  checklist.innerHTML = "";

  window.DATA.skills.forEach((sk) => {
    const isDone = !!progress.skillDone[sk.id];
    const div = document.createElement("div");
    div.className = "checklistItem";
    div.innerHTML = `
      <div class="grow">
        <div style="font-weight:800">${sk.title}</div>
        <div class="muted" style="margin-top:4px">${sk.desc}</div>
      </div>
      <div class="badge ${isDone ? "ok" : "warn"}">${isDone ? "Done" : "In progress"}</div>
    `;
    checklist.appendChild(div);
  });

  // Recommended path + bullets
  const path = $("path");
  path.innerHTML = "";
  window.DATA.skills.slice(0, 5).forEach(s => {
    const li = document.createElement("li");
    li.textContent = s.title;
    path.appendChild(li);
  });

  const bullets = $("roleBullets");
  bullets.innerHTML = "";
  window.DATA.roleBullets.forEach(b => {
    const li = document.createElement("li");
    li.textContent = b;
    bullets.appendChild(li);
  });
}

// ---------- Modules / lessons ----------
let currentSkill = null;
let currentLessonIndex = 0;

function renderModules() {
  const grid = $("moduleGrid");
  const q = ($("search").value || "").toLowerCase().trim();

  grid.innerHTML = "";
  window.DATA.skills
    .filter(s => !q || (s.title + " " + s.desc).toLowerCase().includes(q))
    .forEach((sk) => {
      const card = document.createElement("div");
      card.className = "module";
      card.innerHTML = `
        <h3>${sk.title}</h3>
        <div class="muted">${sk.desc}</div>
        <div class="row wrap">
          <button class="primary">Open lessons</button>
          <button class="ghost" data-done>Mark skill done</button>
        </div>
      `;
      card.querySelector(".primary").addEventListener("click", () => openSkill(sk.id));
      card.querySelector("[data-done]").addEventListener("click", () => {
        const p = getProgress();
        p.skillDone[sk.id] = true;
        setProgress(p);
        renderDashboard();
        renderModules();
      });
      grid.appendChild(card);
    });
}

$("search").addEventListener("input", renderModules);

function openSkill(skillId) {
  currentSkill = window.DATA.skills.find(s => s.id === skillId);
  currentLessonIndex = 0;
  $("lessonCard").classList.remove("hidden");
  renderLesson();
  $("lessonCard").scrollIntoView({ behavior: "smooth", block: "start" });
}

function lessonKey(skillId, idx) {
  return `${skillId}|${idx}`;
}

function renderLesson() {
  if (!currentSkill) return;

  const progress = getProgress();
  const idx = currentLessonIndex;
  const lesson = currentSkill.lessons[idx];

  $("lessonTitle").textContent = lesson.title;
  $("lessonMeta").textContent = `${currentSkill.title} • Lesson ${idx + 1}/${currentSkill.lessons.length}`;
  $("lessonBody").innerHTML = lesson.body || "";

  const key = lessonKey(currentSkill.id, idx);
  $("lessonDone").checked = !!progress.lessonsDone[key];

  $("prevLesson").disabled = idx === 0;
  $("nextLesson").disabled = idx === currentSkill.lessons.length - 1;
}

$("prevLesson").addEventListener("click", () => {
  if (currentLessonIndex > 0) {
    currentLessonIndex--;
    renderLesson();
  }
});
$("nextLesson").addEventListener("click", () => {
  if (!currentSkill) return;
  if (currentLessonIndex < currentSkill.lessons.length - 1) {
    currentLessonIndex++;
    renderLesson();
  }
});

$("lessonDone").addEventListener("change", () => {
  if (!currentSkill) return;
  const progress = getProgress();
  const key = lessonKey(currentSkill.id, currentLessonIndex);
  progress.lessonsDone[key] = $("lessonDone").checked;
  setProgress(progress);
  renderDashboard();
});

$("copyBtn").addEventListener("click", async () => {
  const text = $("lessonBody").innerText || "";
  try {
    await navigator.clipboard.writeText(text.trim());
    alert("Notes copied.");
  } catch {
    alert("Copy failed (browser blocked clipboard).");
  }
});

// ---------- Flashcards (simple) ----------
let flashIndex = 0;

function renderFlashcards() {
  // Build decks from skills
  const decks = window.DATA.skills.map(s => ({ id: s.id, title: s.title, cards: s.lessons.map(l => ({ front: l.title, back: stripHtml(l.body || "") })) }));

  const select = $("deckSelect");
  select.innerHTML = "";
  decks.forEach(d => {
    const opt = document.createElement("option");
    opt.value = d.id;
    opt.textContent = d.title;
    select.appendChild(opt);
  });

  function getDeck() {
    const id = select.value || decks[0].id;
    return decks.find(d => d.id === id) || decks[0];
  }

  function showCard() {
    const deck = getDeck();
    const card = deck.cards[flashIndex % Math.max(1, deck.cards.length)] || { front: "No cards", back: "" };
    $("cardFront").textContent = card.front;
    $("cardBack").textContent = card.back;
    $("cardBack").dataset.hidden = "true";
    $("cardBack").style.display = "none";
  }

  $("newCard").onclick = () => {
    flashIndex++;
    showCard();
  };

  $("cardBox").onclick = () => {
    const isHidden = $("cardBack").style.display === "none";
    $("cardBack").style.display = isHidden ? "block" : "none";
  };

  select.onchange = () => {
    flashIndex = 0;
    showCard();
  };

  flashIndex = 0;
  showCard();
}

function stripHtml(html) {
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return (tmp.textContent || tmp.innerText || "").trim();
}

// ---------- Quiz ----------
let quizOrder = [];
let qIndex = 0;
let qLocked = false;

$("startQuiz").addEventListener("click", () => startQuiz());
$("quitQuiz").addEventListener("click", () => endQuiz());
$("nextQ").addEventListener("click", () => nextQuestion());

function startQuiz() {
  const quiz = window.DATA.quiz;
  if (!quiz.length) return;

  quizOrder = [...Array(quiz.length).keys()].sort(() => Math.random() - 0.5);
  qIndex = 0;

  $("quizBox").classList.remove("hidden");
  $("qExplain").textContent = "";
  renderQuestion();
}

function renderQuestion() {
  const quiz = window.DATA.quiz;
  const qi = quizOrder[qIndex];
  const item = quiz[qi];

  qLocked = false;
  $("nextQ").disabled = true;
  $("qExplain").textContent = "";

  $("quizMeta").textContent = `Question ${qIndex + 1}/${quizOrder.length}`;
  $("qText").textContent = item.q;

  const box = $("qChoices");
  box.innerHTML = "";
  item.choices.forEach((c, idx) => {
    const b = document.createElement("button");
    b.className = "choiceBtn";
    b.textContent = c;
    b.addEventListener("click", () => chooseAnswer(idx, item.answer, item.explain, b));
    box.appendChild(b);
  });
}

function chooseAnswer(chosen, correct, explain, btn) {
  if (qLocked) return;
  qLocked = true;

  const progress = getProgress();
  progress.quiz.attempts += 1;
  progress.quiz.total += 1;

  if (chosen === correct) {
    progress.quiz.correct += 1;
    btn.classList.add("correct");
  } else {
    btn.classList.add("wrong");
    // highlight correct
    const buttons = [...document.querySelectorAll(".choiceBtn")];
    if (buttons[correct]) buttons[correct].classList.add("correct");
  }

  // best score isn't calculated per run here; simple accuracy kept
  setProgress(progress);
  renderDashboard();

  $("qExplain").textContent = explain || "";
  $("nextQ").disabled = false;
}

function nextQuestion() {
  if (qIndex < quizOrder.length - 1) {
    qIndex++;
    renderQuestion();
  } else {
    alert("Quiz complete!");
    endQuiz();
  }
}

function endQuiz() {
  $("quizBox").classList.add("hidden");
}

// ---------- Labs ----------
function renderLabs() {
  const progress = getProgress();
  const wrap = $("labList");
  wrap.innerHTML = "";

  window.DATA.labs.forEach((lab) => {
    const done = !!progress.labDone[lab.id];
    const card = document.createElement("div");
    card.className = "card";

    const steps = lab.steps.map(s => `<li>${s}</li>`).join("");
    card.innerHTML = `
      <div class="row wrap" style="justify-content:space-between">
        <div class="grow">
          <h2 style="margin:0 0 6px 0">${lab.title}</h2>
          <div class="muted">Lab ID: ${lab.id}</div>
        </div>
        <div class="badge ${done ? "ok" : "warn"}">${done ? "Completed" : "Not done"}</div>
      </div>
      <div class="divider"></div>
      <ol class="bullets">${steps}</ol>
      <div class="divider"></div>
      <button class="primary">${done ? "Mark as not done" : "Mark complete"}</button>
    `;

    card.querySelector("button").addEventListener("click", () => {
      const p = getProgress();
      p.labDone[lab.id] = !done;
      setProgress(p);
      renderDashboard();
      renderLabs();
    });

    wrap.appendChild(card);
  });
}

// ---------- Ask ----------
function offlineAnswer(q) {
  const query = (q || "").toLowerCase();
  const hits = window.DATA.askOfflineFallback || [];
  for (const h of hits) {
    if (h.k.some(k => query.includes(k))) return h.a;
  }

  // Search modules as fallback
  for (const sk of window.DATA.skills) {
    if (sk.title.toLowerCase().includes(query) || sk.desc.toLowerCase().includes(query)) {
      return `Try Modules → ${sk.title}. It covers: ${sk.desc}`;
    }
  }
  return "Offline answer: I couldn’t find a direct match. Try searching Modules and reading the related lessons.";
}

async function onlineAnswer(q) {
  // Optional: your own endpoint (only if you create it)
  const res = await fetch("./api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question: q })
  });
  if (!res.ok) throw new Error("Online endpoint failed");
  const data = await res.json();
  return data.answer || "No answer returned.";
}

$("askBtn").addEventListener("click", async () => {
  const q = $("askInput").value.trim();
  if (!q) return;

  $("answerBox").textContent = "Thinking...";
  const useOnline = $("useOnline").checked;

  try {
    if (useOnline && navigator.onLine) {
      // If no backend exists, this will fail and we fall back
      const a = await onlineAnswer(q);
      $("answerBox").textContent = a;
    } else {
      $("answerBox").textContent = offlineAnswer(q);
    }
  } catch (e) {
    $("answerBox").textContent = offlineAnswer(q) + "\n\n(Online mode failed — using offline answer.)";
  }
});

// ---------- Reset ----------
$("resetBtn").addEventListener("click", () => {
  if (!confirm("Reset progress (lessons, labs, quiz stats)?")) return;
  const s = loadState();
  s.progress = defaultProgress();
  saveState(s);
  $("lessonCard").classList.add("hidden");
  currentSkill = null;
  renderDashboard();
  if (!document.getElementById("view-modules").classList.contains("hidden")) renderModules();
  if (!document.getElementById("view-labs").classList.contains("hidden")) renderLabs();
  alert("Progress reset.");
});

// ---------- Boot ----------
(async function init() {
  updateNetPill();
  await registerSW();
  renderDashboard();
  renderModules();
})();
