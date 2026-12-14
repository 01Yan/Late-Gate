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

const sample = get("sample");
const views = document.querySelectorAll("button[data-view]");
for (const button of views) {
  button.addEventListener("click", () => {
    for (const item of views) {
      item.setAttribute("aria-pressed", String(item === button));
    }
    sample.dataset.mode = button.dataset.view;
  });
}

// Eq. 2: exp(score + bias) / exp(score) = exp(bias). This is a within-layer
// ratio before normalization over keys. No measured attention scores are used.
function showAttention() {
  const query = get("query").value;
  const gate = get("gate").valueAsNumber;
  const edit = query === "replacement" || query === "continuation";
  const late = edit ? Math.max(gate, 1e-6) : 1;
  get("gate-value").textContent = gate.toFixed(2);
  get("gate").setAttribute("aria-valuetext", gate.toFixed(2));
  get("late-value").textContent = late === 1e-6 ? "10⁻⁶×" : late.toFixed(2) + "×";
  get("late-bar").style.width = (100 * late).toFixed(4) + "%";

  let message;
  if (query === "draft") {
    message = "“Tracks” occurs before retraction. The gate leaves attention to “cover” unchanged at every layer.";
  } else if (query === "marker") {
    message = "[BACKTRACK] itself receives no gate bias. Gating begins at the next query.";
  } else if (gate === 0) {
    message = "Equation 2 uses a floor of 10⁻⁶ to keep the log bias finite. One millionth of the original weight remains in each late layer.";
  } else if (gate === 1) {
    message = "A gate of 1 adds zero to the attention score. This key keeps its full weight at every layer.";
  } else {
    const word = query === "replacement" ? "carefully" : "transparency";
    message = "At “" + word + "”, the key “cover” retains " + Math.round(gate * 100) +
      "% of its ungated weight in each late layer, before normalization.";
  }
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
