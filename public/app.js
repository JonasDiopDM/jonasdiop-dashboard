"use strict";

const NAV = [
  ["overview", "Vue d’ensemble", "◆"],
  ["today", "Aujourd’hui", "☀"],
  ["schedule", "Calendrier", "◷"],
  ["emails", "Emails importants", "✉"],
  ["tasks", "Tâches", "✓"],
  ["projects", "Projets", "◫"],
  ["deadlines", "Échéances", "⚑"],
  ["files", "Documents", "▱"],
  ["plan", "Plan de la journée", "↗"]
];

let dashboard = null;
let currentView = "overview";

const esc = (value = "") => String(value)
  .replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");

const formatDate = () => new Intl.DateTimeFormat("fr-CA", {
  weekday: "long", day: "numeric", month: "long", year: "numeric"
}).format(new Date());

const list = (items, render, empty = "Aucune information à afficher.") =>
  items?.length ? `<div class="list">${items.map(render).join("")}</div>` : `<div class="empty">${empty}</div>`;

const section = (title, subtitle, body, span = 6) => `
  <article class="card section-card span-${span}">
    <div class="section-heading"><h2>${esc(title)}</h2><small>${esc(subtitle)}</small></div>
    ${body}
  </article>`;

const tag = (label, tone = "") => `<span class="tag ${tone}">${esc(label)}</span>`;

function renderNavigation() {
  document.querySelector("#navigation").innerHTML = NAV.map(([id, label, icon]) => `
    <button class="nav-button ${id === currentView ? "active" : ""}" data-view="${id}">
      <span class="nav-icon">${icon}</span><span>${esc(label)}</span>
    </button>`).join("");
  document.querySelectorAll("[data-view]").forEach(button => {
    button.addEventListener("click", () => {
      currentView = button.dataset.view;
      renderNavigation();
      renderContent();
      closeMenu();
    });
  });
}

function taskItem(item) {
  return `<div class="item ${item.done ? "completed" : ""}">
    <div class="item-row">
      <button class="checkbox ${item.done ? "done" : ""}" data-task="${esc(item.id)}" aria-label="Marquer la tâche"></button>
      <div class="item-main">
        <h3 class="item-title">${esc(item.title)}</h3>
        <div class="item-meta">${esc(item.project || "")}${item.deadline ? ` · ${esc(item.deadline)}` : ""}</div>
      </div>
      ${tag(item.priority || "À faire", item.priority === "Urgent" ? "red" : "")}
    </div>
  </div>`;
}

function eventItem(item) {
  return `<div class="item"><div class="item-row">
    <div class="time">${esc(item.start)}${item.end ? `<br><span class="item-meta">${esc(item.end)}</span>` : ""}</div>
    <div class="item-main"><h3 class="item-title">${esc(item.title)}</h3>
      <div class="item-meta">${esc(item.details || item.location || "")}</div></div>
    ${item.conflict ? tag("Conflit", "red") : ""}
  </div></div>`;
}

function emailItem(item) {
  const tone = ["Urgent", "Paiement", "Échéance"].includes(item.label) ? "red" : "";
  return `<div class="item"><div class="item-row">
    <div class="item-main"><h3 class="item-title">${esc(item.subject)}</h3>
      <div class="item-meta">${esc(item.sender)}</div>
      <p class="item-copy">${esc(item.summary)}</p>
      ${item.action ? `<p class="item-copy"><strong>Action :</strong> ${esc(item.action)}</p>` : ""}
    </div>${tag(item.label || "Information", tone)}
  </div></div>`;
}

function fileItem(item) {
  return `<div class="item"><div class="item-row">
    <div class="time">▱</div><div class="item-main"><h3 class="item-title">${esc(item.name)}</h3>
    <div class="item-meta">${esc(item.reason || item.type || "")}</div></div>
    ${item.url ? `<a class="tag" href="${esc(item.url)}" target="_blank" rel="noopener">Ouvrir</a>` : ""}
  </div></div>`;
}

function projectItem(item) {
  const progress = Math.max(0, Math.min(100, Number(item.progress) || 0));
  return `<div class="item"><div class="item-row">
    <div class="item-main"><h3 class="item-title">${esc(item.name)}</h3>
      <div class="item-meta">${esc(item.nextAction || "")}</div>
      <div class="progress"><span style="width:${progress}%"></span></div>
    </div>${tag(`${progress} %`, progress >= 70 ? "green" : "")}
  </div></div>`;
}

function deadlineItem(item) {
  return `<div class="item"><div class="item-row">
    <div class="time">${esc(item.date)}</div>
    <div class="item-main"><h3 class="item-title">${esc(item.title)}</h3>
      <p class="item-copy">${esc(item.preparation || "")}</p></div>
    ${tag(item.status || "À venir", item.urgent ? "red" : "")}
  </div></div>`;
}

function planItem(item) {
  return `<div class="item"><div class="item-row">
    <div class="time">${esc(item.time)}</div>
    <div class="item-main"><h3 class="item-title">${esc(item.title)}</h3>
      <div class="item-meta">${esc(item.type || "")}</div></div>
  </div></div>`;
}

function metrics() {
  return `<div class="hero-side">
    <div class="card metric"><div><strong>${dashboard.tasks.filter(x => !x.done).length}</strong><span>Tâches actives</span></div><div class="metric-icon">✓</div></div>
    <div class="card metric"><div><strong>${dashboard.emails.length}</strong><span>Emails prioritaires</span></div><div class="metric-icon">✉</div></div>
    <div class="card metric"><div><strong>${dashboard.events.length}</strong><span>Rendez-vous</span></div><div class="metric-icon">◷</div></div>
  </div>`;
}

function overview() {
  const s = dashboard.summary;
  return `
    <div class="hero">
      <article class="card hero-main">
        <span class="tag">${esc(s.focusLabel || "Cap du jour")}</span>
        <h2>${esc(s.headline)}</h2>
        <p>${esc(s.intro)}</p>
      </article>
      ${metrics()}
    </div>
    <div class="section-grid">
      ${section("Priorités du jour", "Top 3", list(s.priorities, (x, i) => `<div class="item"><div class="item-row"><div class="time">0${i + 1}</div><h3 class="item-title">${esc(x)}</h3></div></div>`), 5)}
      ${section("Aujourd’hui", dashboard.dateLabel, list(dashboard.events.slice(0, 4), eventItem), 7)}
      ${section("Emails importants", "Action requise", list(dashboard.emails.slice(0, 4), emailItem), 7)}
      ${section("Tâches prioritaires", "Prochaines actions", list(dashboard.tasks.slice(0, 5), taskItem), 5)}
      ${section("Projets en mouvement", "Progression", list(dashboard.projects, projectItem), 6)}
      ${section("Fichiers utiles", "Google Drive", list(dashboard.files.slice(0, 5), fileItem), 6)}
    </div>`;
}

function renderContent() {
  if (!dashboard) return;
  const title = NAV.find(x => x[0] === currentView)?.[1] || "Vue d’ensemble";
  document.querySelector("#page-title").textContent = title;
  let html = "";
  const views = {
    overview,
    today: () => `<div class="section-grid">${section("Résumé quotidien", dashboard.dateLabel, `<div class="notice">${esc(dashboard.summary.intro)}</div>${list(dashboard.summary.priorities, (x, i) => `<div class="item"><div class="item-row"><div class="time">0${i + 1}</div><h3 class="item-title">${esc(x)}</h3></div></div>`)}`, 12)}${section("Agenda", "Ordre chronologique", list(dashboard.events, eventItem), 6)}${section("Plan suggéré", "Sans conflit calendrier", list(dashboard.plan, planItem), 6)}</div>`,
    schedule: () => `<div class="section-grid">${section("Calendrier", "Aujourd’hui et 7 jours", list(dashboard.events, eventItem), 12)}</div>`,
    emails: () => `<div class="section-grid">${section("Emails importants", "Contenu privé résumé", list(dashboard.emails, emailItem), 12)}</div>`,
    tasks: () => `<div class="section-grid">${section("Liste des tâches", "Classées par priorité", list(dashboard.tasks, taskItem), 12)}</div>`,
    projects: () => `<div class="section-grid">${section("Projets actifs", "Prochaines actions", list(dashboard.projects, projectItem), 12)}</div>`,
    deadlines: () => `<div class="section-grid">${section("Échéances à venir", "7 prochains jours", list(dashboard.deadlines, deadlineItem), 12)}</div>`,
    files: () => `<div class="section-grid">${section("Documents utiles", "Liens protégés par votre compte", list(dashboard.files, fileItem), 12)}</div>`,
    plan: () => `<div class="section-grid">${section("Plan réaliste de la journée", "Travail, réunions et pauses", list(dashboard.plan, planItem), 12)}</div>`
  };
  html = (views[currentView] || overview)();
  const query = document.querySelector("#search").value.trim().toLowerCase();
  document.querySelector("#content").innerHTML = html;
  if (query) filterCards(query);
  wireTasks();
}

function filterCards(query) {
  document.querySelectorAll(".item").forEach(item => {
    item.hidden = !item.textContent.toLowerCase().includes(query);
  });
}

function wireTasks() {
  document.querySelectorAll("[data-task]").forEach(button => {
    button.addEventListener("click", () => {
      const item = dashboard.tasks.find(task => String(task.id) === button.dataset.task);
      if (item) item.done = !item.done;
      renderContent();
    });
  });
}

function closeMenu() {
  document.querySelector("#sidebar").classList.remove("open");
  document.querySelector("#scrim").classList.remove("open");
}

async function start() {
  document.querySelector("#today-label").textContent = formatDate().toUpperCase();
  renderNavigation();
  try {
    const response = await fetch(`/data/dashboard.json?v=${Date.now()}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    dashboard = await response.json();
    document.querySelector("#source-status").textContent =
      dashboard.sourceStatus || "Dernières données disponibles";
    renderContent();
  } catch (error) {
    document.querySelector("#content").innerHTML =
      `<div class="empty">Impossible de charger <code>public/data/dashboard.json</code>.<br>${esc(error.message)}</div>`;
    document.querySelector("#source-status").textContent = "Données indisponibles";
  }
}

document.querySelector("#menu-button").addEventListener("click", () => {
  document.querySelector("#sidebar").classList.add("open");
  document.querySelector("#scrim").classList.add("open");
});
document.querySelector("#scrim").addEventListener("click", closeMenu);
document.querySelector("#search").addEventListener("input", event => filterCards(event.target.value.toLowerCase()));
start();

