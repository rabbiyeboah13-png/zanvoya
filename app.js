"use strict";

const cards = [...document.querySelectorAll(".card")];
const search = document.querySelector("#search");
const category = document.querySelector("#category");
const savedList = document.querySelector("#saved");
const empty = document.querySelector("#empty");
const status = document.querySelector("#save-status");
const storageKey = "zanvoya.saved.v1";

let saved = new Set();
try {
  const values = JSON.parse(localStorage.getItem(storageKey) || "[]");
  if (Array.isArray(values)) {
    saved = new Set(values.filter(id => cards.some(card => card.dataset.id === id)));
  }
} catch {
  // The planner remains usable for the current visit.
}

function normalize(value) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

function filterDestinations() {
  const query = normalize(search.value);
  let count = 0;
  for (const card of cards) {
    const matchesText = normalize(card.textContent).includes(query);
    const matchesCategory = !category.value || card.dataset.category === category.value;
    card.hidden = !(matchesText && matchesCategory);
    if (!card.hidden) count++;
  }
  document.querySelector("#results").textContent = count
    ? new Intl.NumberFormat("es").format(count) + (count === 1 ? " destino" : " destinos")
    : "No se han encontrado destinos.";
}

function renderSaved() {
  savedList.replaceChildren();
  empty.hidden = saved.size > 0;
  for (const card of cards) {
    const name = card.querySelector("h3").textContent;
    const button = card.querySelector(".save");
    const isSaved = saved.has(card.dataset.id);
    button.setAttribute("aria-pressed", String(isSaved));
    button.setAttribute("aria-label", isSaved ? "Quitar " + name : "Guardar " + name);
    button.textContent = isSaved ? "Quitar" : "Guardar";
    if (isSaved) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = "#destino-" + card.dataset.id;
      link.textContent = name;
      link.addEventListener("click", () => {
        search.value = "";
        category.value = "";
        filterDestinations();
        card.querySelector("details").open = true;
        card.querySelector("summary").focus();
      });
      item.append(link);
      savedList.append(item);
    }
  }
}

for (const card of cards) {
  const id = card.dataset.id;
  card.id = "destino-" + id;
  const button = card.querySelector(".save");
  button.hidden = false;
  button.addEventListener("click", () => {
    const wasSaved = saved.delete(id);
    if (!wasSaved) saved.add(id);
    renderSaved();
    const message = card.querySelector("h3").textContent + (wasSaved ? " eliminado de tu viaje." : " añadido a tu viaje.");
    try {
      localStorage.setItem(storageKey, JSON.stringify([...saved]));
      status.textContent = message;
    } catch {
      status.textContent = message + " El navegador solo conservará la lista durante esta visita.";
    }
  });
}

document.querySelector(".filters").hidden = false;
search.addEventListener("input", filterDestinations);
category.addEventListener("change", filterDestinations);
filterDestinations();
renderSaved();
