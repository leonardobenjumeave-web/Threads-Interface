"use strict";

const SAVE_KEY = "atlas-thread-planner-v1";
const STRAND_PLAN = { breach: 6, abyss: 1, legion: 1 };
const LIMITS = { standard: { slots: 3, threads: 8 }, vision: { slots: 1, threads: 10 } };
const ui = Object.fromEntries([
  "tier", "vision", "xp-preset", "clear", "slot-status", "mechanics", "count-note", "plan-summary", "show-locked", "cards", "source-links"
].map(id => [id, document.getElementById(id)]));

function cleanPlan(plan, mode) {
  const limits = LIMITS[mode];
  return Object.fromEntries(Object.entries(plan ?? {})
    .filter(([id, count]) => Object.hasOwn(THREADS, id) && Number.isInteger(count) && count > 0)
    .slice(0, limits.slots)
    .map(([id, count]) => [id, Math.min(count, limits.threads)]));
}

function readState() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(SAVE_KEY));
  } catch {
    // The planner can run without browser storage.
  }
  const tier = Number.isInteger(saved?.tier) && saved.tier >= 1 && saved.tier <= 16 ? saved.tier : 16;
  return {
    tier,
    mode: saved?.mode === "vision" ? "vision" : "standard",
    plans: {
      standard: cleanPlan(saved?.plans?.standard ?? STRAND_PLAN, "standard"),
      vision: saved?.plans?.vision == null ? null : cleanPlan(saved.plans.vision, "vision")
    },
    showLocked: saved?.showLocked !== false
  };
}

const state = readState();
if (state.mode === "vision" && !state.plans.vision) state.plans.vision = cleanPlan(state.plans.standard, "vision");

function html(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function guaranteedRolls(count) {
  if (count >= 8) return 3;
  if (count >= 4) return 2;
  return 1;
}

function canRoll(effect, tier, count) {
  return tier >= (effect.tier ?? 1) && count >= (effect.threads ?? 1);
}

function effectMarkup(effect, id, index, allowed, expanded) {
  const tags = [effect.tier && `T${effect.tier}+`, effect.threads && `${effect.threads}+ Threads`, effect.repeat && `Up to ${effect.repeat}×`].filter(Boolean);
  const detailId = `${id}-effect-${index}`;
  return `
    <li>
      <details class="effect-row${allowed ? "" : " locked"}" id="${detailId}" ${expanded.has(detailId) ? "open" : ""}>
        <summary id="${detailId}-summary"><span class="effect-label">${html(effect.title)}</span>${tags.length ? `<span class="effect-gate">${html(tags.join(" · "))}</span>` : ""}</summary>
        <p>${allowed ? "" : "<strong>Locked for this setup.</strong> "}${html(effect.detail)}</p>
      </details>
    </li>`;
}

function cardMarkup(id, count, cap, expanded) {
  const mechanic = THREADS[id];
  const { name, color, glyph, effects, bonuses } = mechanic;
  const active = THRESHOLDS.filter(threshold => count >= threshold).length - 1;
  const rolls = guaranteedRolls(count);
  const eligible = effects.filter(effect => canRoll(effect, state.tier, count)).length;
  const summary = active >= 0 ? `Guaranteed at ${THRESHOLDS[active]} Threads` : "No fixed bonus yet";
  const bonus = active >= 0 ? bonuses[active] : `At 3 Threads · ${bonuses[0]}`;
  const missing = mechanic.unconfirmed ?? 0;
  const effectList = effects.map((effect, index) => {
    const allowed = canRoll(effect, state.tier, count);
    return allowed || state.showLocked ? effectMarkup(effect, id, index, allowed, expanded) : "";
  }).join("");
  return `
    <article class="card" style="--accent:${color}" aria-labelledby="${id}-title">
      <header class="card-head">
        <h3 class="card-title" id="${id}-title"><span aria-hidden="true">${glyph}</span>${name}</h3>
        <button type="button" class="icon-button" id="${id}-remove" data-action="remove" data-id="${id}" aria-label="Remove ${name}" title="Remove ${name}">×</button>
      </header>
      <div class="card-layout">
        <div class="card-controls">
          <div class="dial-row">
            <button type="button" class="step" id="${id}-minus" data-action="step" data-id="${id}" data-value="-1" aria-label="${count === 1 ? `Remove last ${name} Thread` : `Subtract one ${name} Thread`}">−</button>
            <div class="ring" style="--segment:${360 / cap}deg;--angle:${count / cap}turn">
              <output aria-label="${name} Threads"><strong>${count}</strong><span>${count === 1 ? "Thread" : "Threads"}</span></output>
            </div>
            <button type="button" class="step" id="${id}-plus" data-action="step" data-id="${id}" data-value="1" aria-label="Add one ${name} Thread" ${count === cap ? "disabled" : ""}>+</button>
          </div>
          <div class="fixed-area">
            <div class="thresholds" aria-label="${name} breakpoints">
              ${THRESHOLDS.map((threshold, index) => `<button type="button" class="threshold${index === active ? " active" : ""}" id="${id}-at-${threshold}" data-action="threshold" data-id="${id}" data-value="${threshold}" title="${html(bonuses[index])}" aria-label="Set ${name} to ${threshold} Threads. ${html(bonuses[index])}" ${index === active ? 'aria-current="true"' : ""}>${threshold} Threads</button>`).join("")}
            </div>
            <div class="fixed-effect"><span>${summary}</span><strong>${html(bonus)}</strong></div>
          </div>
        </div>
        <div class="random-section">
          <div class="random-head"><h4>Possible effects</h4><span class="roll-count">${rolls}+ random ${rolls === 1 ? "roll" : "rolls"}</span></div>
          <ul class="effect-list">${effectList}</ul>
          <p class="pool-note">${eligible} of ${effects.length} listed effects eligible.${missing ? ` ${missing} more ${missing === 1 ? "effect is" : "effects are"} reported without verified details.` : ""}</p>
        </div>
      </div>
    </article>`;
}

function render(focusFallback) {
  const plan = state.plans[state.mode];
  const limits = LIMITS[state.mode];
  const entries = Object.entries(plan);
  const focusedId = document.activeElement?.id;
  const expanded = new Set(Array.from(ui.cards.querySelectorAll("details[open]"), row => row.id));
  ui.tier.value = state.tier;
  ui.vision.checked = state.mode === "vision";
  ui["show-locked"].checked = state.showLocked;
  ui["slot-status"].textContent = `${entries.length} / ${limits.slots} mechanics selected`;
  ui["count-note"].textContent = state.mode === "vision"
    ? "Use effective counts, including Vision’s +2 and any free Shaped Region Thread."
    : "Use effective counts, including free Threads from Shaped Regions.";
  ui["plan-summary"].textContent = entries.map(([id, count]) => `${count} ${THREADS[id].name}`).join(" · ");
  ui.mechanics.innerHTML = Object.entries(THREADS).map(([id, { name, color, glyph }]) => {
    const count = plan[id];
    const full = !count && entries.length >= limits.slots;
    return `<button type="button" class="mech-chip" id="choose-${id}" data-id="${id}" aria-pressed="${Boolean(count)}" ${full ? 'aria-disabled="true" title="Remove a selected mechanic to free a slot"' : ""} style="--accent:${color}"><span class="chip-icon" aria-hidden="true">${glyph}</span><span>${name}</span><span class="chip-count" aria-hidden="true">${count ?? ""}</span></button>`;
  }).join("");
  ui.cards.dataset.size = entries.length;
  ui.cards.innerHTML = entries.length
    ? entries.map(([id, count]) => cardMarkup(id, count, limits.threads, expanded)).join("")
    : '<div class="empty"><h3>Choose a mechanic</h3><p>Add a mechanic above to see its Thread breakpoints and possible effects.</p></div>';
  if (focusedId && document.activeElement?.id !== focusedId) {
    const focused = document.getElementById(focusedId);
    (focused && !focused.disabled ? focused : document.getElementById(focusFallback))?.focus({ preventScroll: true });
  }
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be disabled by browser settings.
  }
}

ui.tier.innerHTML = Array.from({ length: 16 }, (_, index) => `<option value="${index + 1}">Tier ${index + 1}</option>`).reverse().join("");
const references = [
  ["Launch patch notes", SOURCES.launch], ["Tier and Thread requirements", SOURCES.gates],
  ["Breakpoints and roll counts", SOURCES.breakpoints], ["3.30.0d changes", SOURCES.patchD],
  ["3.30.0e changes", SOURCES.patchE], ["Unwavering Vision", SOURCES.atlas],
  ["Thread tooltips", SOURCES.client], ["Community effect list", SOURCES.effects]
];
ui["source-links"].innerHTML = references.map(([label, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`).join("");

ui.tier.addEventListener("change", () => {
  state.tier = Number(ui.tier.value);
  render();
});
ui.vision.addEventListener("change", () => {
  state.mode = ui.vision.checked ? "vision" : "standard";
  if (!state.plans.vision) state.plans.vision = cleanPlan(state.plans.standard, "vision");
  render();
});
ui["show-locked"].addEventListener("change", () => {
  state.showLocked = ui["show-locked"].checked;
  render();
});
ui["xp-preset"].addEventListener("click", () => {
  state.mode = "standard";
  state.tier = 16;
  state.plans.standard = { ...STRAND_PLAN };
  render();
});
ui.clear.addEventListener("click", () => {
  state.plans[state.mode] = {};
  render();
});
ui.mechanics.addEventListener("click", event => {
  const chip = event.target.closest("button[data-id]");
  if (!chip || chip.getAttribute("aria-disabled") === "true") return;
  const plan = state.plans[state.mode];
  const { id } = chip.dataset;
  if (plan[id]) delete plan[id];
  else plan[id] = 1;
  render();
});
ui.cards.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id, value } = button.dataset;
  const plan = state.plans[state.mode];
  const count = action === "threshold" ? Number(value) : plan[id] + Number(value);
  if (action === "remove" || count <= 0) {
    delete plan[id];
    render(`choose-${id}`);
  } else {
    plan[id] = Math.min(count, LIMITS[state.mode].threads);
    render(`${id}-minus`);
  }
});

render();
