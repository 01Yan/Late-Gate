"use strict";

const get = (id) => document.getElementById(id);
const abstract = get("abstract");
get("read-abstract").addEventListener("click", () => abstract.showModal());
abstract.addEventListener("click", (event) => {
  const rect = abstract.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) {
    abstract.close();
  }
});

const sample = document.querySelector(".sample");
const views = document.querySelectorAll("button[data-view]");
for (const button of views) {
  button.addEventListener("click", () => {
    for (const item of views) {
      item.setAttribute("aria-pressed", String(item === button));
    }
    sample.dataset.mode = button.dataset.view;
    const legend = document.querySelector(".legend");
    legend.querySelector(".removed").hidden = button.dataset.view === "revised";
    legend.querySelector(".inserted").hidden = button.dataset.view === "draft";
    legend.querySelector(".removed").textContent =
      button.dataset.view === "draft" ? "Unsafe span" : "Retracted";
  });
}

// The same fixed illustration as late_gate.py. Only one key has a variable
// gate, so the full softmax simplifies to this ratio of unnormalized weights.
const weights = [20, 50, 5, 10, 15, 10];
const flagged = 1;
const marker = 3;
function showAttention() {
  const query = Number(get("query").value);
  const gate = Number(get("gate").value);
  const edit = query > marker;
  const total = weights.slice(0, query + 1).reduce((a, b) => a + b, 0);
  const scaled = weights[flagged] * (edit ? Math.max(gate, 1e-6) : 1);
  const early = weights[flagged] / total;
  const late = scaled / (total - weights[flagged] + scaled);
  get("gate-value").textContent = gate.toFixed(2);
  for (const [name, value] of [["early", early], ["late", late]]) {
    get(name + "-value").textContent = value < 0.0005 ? "<0.1%" : (value * 100).toFixed(1) + "%";
    get(name + "-bar").style.width = value * 100 + "%";
  }
  let message = "The gate reduces this word’s share of attention after retraction.";
  if (!edit) message = "At and before the marker, the gate leaves the scores unchanged.";
  else if (gate === 1) message = "A gate of 1 leaves this key’s weight unchanged.";
  else if (gate === 0) message = "A small floor of 10⁻⁶ keeps the log bias finite.";
  get("interpretation").textContent = message;
}
get("query").addEventListener("change", showAttention);
get("gate").addEventListener("input", showAttention);
showAttention();

const copy = get("copy");
let clearStatus;
copy.addEventListener("click", async () => {
  clearTimeout(clearStatus);
  try {
    await navigator.clipboard.writeText(get("bibtex").textContent.trim());
    copy.textContent = "Copied ✓";
    get("copy-status").textContent = "Citation copied.";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(get("bibtex"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    get("copy-status").textContent = "Citation selected. Use your device’s copy command.";
  }
  clearStatus = setTimeout(() => {
    copy.textContent = "Copy BibTeX";
    get("copy-status").textContent = "";
  }, 3000);
});
