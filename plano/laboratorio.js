"use strict";
const get = id => document.getElementById(id);
const routes = get("routes");
const title = get("task-title");
const prompt = get("prompt");
const status = get("status");
const feedback = get("feedback");
const choices = get("choices");
const next = get("next");
const hint = get("hint");
const modes = [...document.querySelectorAll("[data-mode]")];

let mode = "explore";
let index = 0;
let solved = false;
let usedHelp = false;
let firstTry = 0;
const points = new Map();
const wires = new Map();

function element(tag, name, text) {
  const node = document.createElement(tag);
  node.className = name;
  if (text) node.textContent = text;
  return node;
}

for (const route of moduleData.routes) {
  const group = element("div", "rowgroup");
  group.append(element("h3", "route", route.name));
  for (const [origin, wire, terminal, destination] of route.rows) {
    const row = element("div", "circuit");
    for (const [id, kind, css] of [[origin,"Terminal del accesorio","point"],[wire,"Hilo","wire"],[terminal,"Borna de regleta","point"]]) {
      const button = element("button", css);
      button.type = "button";
      button.setAttribute("aria-label", kind + " " + id);
      button.append(element("span", "", id));
      if (css === "wire") { wires.set(id, [origin, terminal]); const tag = element("small", ""); tag.append(element("b", "", origin + "/"), element("b", "", terminal)); button.append(tag); }
      button.addEventListener("click", () => answer(id, kind));
      points.set(id, button);
      row.append(button);
    }
    const dest = element("div", "dest");
    dest.append(element("span", "", destination));
    row.append(dest);
    group.append(row);
  }
  routes.append(group);
}

function announce(message, type = "") {
  feedback.dataset.type = type;
  feedback.textContent = message;
}

function paint(id, style) {
  for (const button of points.values()) button.classList.remove("selected", "wrong", "guide");
  points.get(id)?.classList.add(style);
}

function render() {
  modes.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.mode === mode)));
  solved = false;
  usedHelp = false;
  next.hidden = true;
  hint.hidden = true;
  choices.hidden = true;
  choices.replaceChildren();
  paint();
  if (mode === "explore") {
    status.textContent = "Exploración";
    title.textContent = "Lee una conexión";
    prompt.textContent = "Selecciona una marca del plano para ver qué identifica.";
    announce("Prueba primero con -X01:15.");
    return;
  }
  const entries = moduleData[mode];
  if (index === entries.length) {
    status.textContent = "Actividad completada";
    title.textContent = mode === "guide" ? "Seguiste la señal de alarma" : "Terminaste los seis retos";
    prompt.textContent = mode === "guide" ? "La ruta del ejemplo fue -BU1:14, hilo 102, -X01:15 y destino Alarma." : "Resolviste los seis retos. Sin pista ni error en el primer intento: " + firstTry + " de " + entries.length + ".";
    announce(mode === "guide" ? "Ahora prueba el plano con preguntas sin resaltar." : "Puedes repetir el módulo para reforzar lo que aprendiste.", "ok");
    next.textContent = mode === "guide" ? "Empezar los retos" : "Repetir los retos";
    next.hidden = false;
    return;
  }
  const task = entries[index];
  status.textContent = (mode === "guide" ? "Paso " : "Reto ") + (index + 1) + " de " + entries.length;
  title.textContent = task.title;
  prompt.textContent = task.text;
  announce(mode === "guide" ? "Sigue el elemento resaltado." : "Selecciona una respuesta para comprobarla.");
  hint.hidden = mode !== "quiz";
  if (mode === "guide") paint(task.id, "guide");
  if (task.choices) {
    choices.hidden = false;
    for (const [id, label] of task.choices) {
      const option = element("button", "secondary", label);
      option.type = "button";
      option.addEventListener("click", () => answer(id));
      choices.append(option);
    }
  }
}

function answer(id, kind) {
  if (mode === "explore") {
    paint(id, "selected");
    if (kind === "Borna de regleta") {
      const [strip, terminal] = id.split(":");
      announce(strip + " es la regleta. " + terminal + " es la borna dentro de esa regleta.");
    } else if (kind === "Hilo") {
      const [o, t] = wires.get(id);
      announce("Hilo " + id + ". Marquilla en el accesorio: " + o + "/" + t + ". Marquilla en la regleta: " + t + "/" + o + ". Antes de la barra, dónde está ese extremo; después, a dónde va.");
    } else {
      const [device, terminal] = id.split(":");
      announce(device + " identifica el accesorio. " + terminal + " es uno de sus terminales.");
    }
    return;
  }
  const task = moduleData[mode][index];
  if (!task || solved) return;
  if (task.choices && kind) {
    announce("Para este reto, selecciona una de las opciones debajo de la pregunta.");
    return;
  }
  if (id !== task.id) {
    usedHelp = true;
    if (mode === "quiz") paint(id, "wrong");
    announce("Intenta de nuevo. " + (task.hint || "Busca el elemento resaltado."), "error");
    return;
  }
  solved = true;
  if (mode === "quiz" && !usedHelp) firstTry++;
  if (task.choices) for (const button of choices.children) button.disabled = true;
  paint(id, "selected");
  announce("Correcto. " + task.explain, "ok");
  hint.hidden = true;
  next.textContent = index + 1 === moduleData[mode].length ? "Ver cierre" : "Continuar";
  next.hidden = false;
  next.focus();
}

function start(newMode) {
  mode = newMode;
  index = 0;
  firstTry = 0;
  render();
}

modes.forEach(button => button.addEventListener("click", () => {
  if (mode !== button.dataset.mode) start(button.dataset.mode);
}));
next.addEventListener("click", () => {
  if (index === moduleData[mode].length) start("quiz");
  else if (solved) { index++; render(); }
  title.focus();
});
hint.addEventListener("click", () => {
  usedHelp = true;
  announce(moduleData.quiz[index].hint);
});
document.querySelector('a[href="#fuente"]').addEventListener("click", () => { get("fuente").open = true; });
start("guide");
if (parent !== window) {
  const resize = () => parent.postMessage({kind:"practice-height",height:document.body.getBoundingClientRect().height}, "*");
  new ResizeObserver(resize).observe(document.body);
  resize();
}
