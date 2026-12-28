// Let Quarto switch its Bootstrap and syntax stylesheets. Both named palettes
// use the dark sheets, so store their names separately from Quarto's light/dark setting.
function installThemePicker(header) {
  const toggle = header?.querySelector(".quarto-color-scheme-toggle");
  if (!toggle || !window.bootstrap?.Dropdown || typeof toggleColorMode !== "function") return;

  const names = {
    system: "System", light: "Light", dark: "Dark",
    "tokyo-night": "Tokyo Night", "rose-pine": "Rosé Pine"
  };
  const schemeKey = "quarto-color-scheme";
  const paletteKey = "site-palette";
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const picker = document.createElement("div");
  picker.className = "dropdown theme-picker";
  picker.innerHTML = `
    <button type="button" class="theme-trigger" data-bs-toggle="dropdown"
            aria-haspopup="menu" aria-expanded="false" aria-controls="site-themes">
      <i class="bi bi-palette" aria-hidden="true"></i><span>Theme</span>
      <i class="bi bi-chevron-down" aria-hidden="true"></i>
    </button>
    <div id="site-themes" class="dropdown-menu dropdown-menu-end" role="menu" aria-label="Theme">
      ${Object.entries(names).map(([id, name]) => `
        <button type="button" class="dropdown-item" role="menuitemradio" data-theme="${id}">
          <span class="swatch" aria-hidden="true"></span>${name}
          <i class="bi bi-check-lg" aria-hidden="true"></i>
        </button>`).join("")}
    </div>`;
  const trigger = picker.querySelector(".theme-trigger");
  const options = picker.querySelectorAll("[data-theme]");
  toggle.replaceWith(picker);

  function preference() {
    try {
      const mode = localStorage.getItem(schemeKey);
      const palette = localStorage.getItem(paletteKey);
      if (palette === "system") return "system";
      if (mode === "default") return "light";
      if (mode === "alternate") {
        return palette === "tokyo-night" || palette === "rose-pine" ? palette : "dark";
      }
    } catch {} // Storage may be disabled. Selection still works on this page.
    return "tokyo-night";
  }

  function apply(id, save = false) {
    const dark = id === "system" ? system.matches : id !== "light";
    const custom = id === "tokyo-night" || id === "rose-pine";
    if (custom) document.documentElement.dataset.palette = id;
    else delete document.documentElement.dataset.palette;
    if (document.body.classList.contains("quarto-dark") !== dark) {
      toggleColorMode(dark);
      window.dispatchEvent(new Event("resize"));
    }
    trigger.title = `Theme · ${names[id]}`;
    trigger.setAttribute("aria-label", `Choose theme, currently ${names[id]}`);
    for (const option of options) {
      option.setAttribute("aria-checked", String(option.dataset.theme === id));
    }
    if (!save) return;
    try {
      // System needs its own marker because Quarto follows the OS with no scheme key.
      if (custom || id === "system") localStorage.setItem(paletteKey, id);
      else localStorage.removeItem(paletteKey);
      if (id === "system") localStorage.removeItem(schemeKey);
      else localStorage.setItem(schemeKey, dark ? "alternate" : "default");
    } catch {}
  }

  apply(preference());
  for (const option of options) {
    option.addEventListener("click", () => {
      apply(option.dataset.theme, true);
      trigger.focus({ preventScroll: true });
    });
  }
  picker.addEventListener("show.bs.dropdown", () => {
    const menu = header.querySelector(".navbar-collapse.show");
    if (menu) bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).hide();
  });
  window.addEventListener("storage", event => {
    if (!event.key || event.key === paletteKey || event.key === schemeKey) apply(preference());
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) apply(preference());
  });
}

// Leave ordinary links and the full article usable without JavaScript.
document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector("#quarto-header");
  installThemePicker(header);
  const toggle = header?.querySelector(".navbar-toggler");
  if (toggle) {
    // Same-page links don't reload the navbar. Close it when a destination is chosen.
    const closeMenu = () => {
      if (toggle.getAttribute("aria-expanded") === "true") toggle.click();
    };
    header.querySelector("#navbarCollapse").addEventListener("click", e => {
      if (e.target.closest("a")) closeMenu();
    });
    document.addEventListener("click", e => {
      if (!header.contains(e.target)) closeMenu();
    });
    header.addEventListener("keydown", e => {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
        toggle.focus();
      }
    });
  }

  // Quarto generates the topic filters as mouse-only divs.
  document.querySelectorAll(".quarto-listing-category .category").forEach(topic => {
    topic.tabIndex = 0;
    topic.setAttribute("role", "button");
    topic.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        topic.click();
      }
    });
  });

  // On phones, offer the same section links inline without duplicating Quarto's IDs.
  const toc = document.querySelector(".post-page #TOC");
  if (!toc) return;
  const contents = document.createElement("details");
  contents.className = "mobile-contents";
  const label = document.createElement("summary");
  label.textContent = toc.querySelector("#toc-title").textContent;
  contents.append(label);
  for (const link of toc.querySelectorAll("a.nav-link")) {
    const jump = document.createElement("a");
    jump.href = link.getAttribute("href");
    jump.textContent = link.textContent;
    jump.addEventListener("click", () => { contents.open = false; });
    contents.append(jump);
  }
  document.querySelector("main > section")?.before(contents);
});

document.addEventListener("DOMContentLoaded", () => {
  // MathJax ignores "% wrap" comments. Use them as optional line breaks
  // only for displays that actually overflow, preserving a single TeX source.
  if (!window.ResizeObserver) return;
  const layouts = new WeakMap();
  // Defer writes so the new heights don't trigger another resize in this frame.
  const equations = new ResizeObserver(entries => requestAnimationFrame(() => {
    for (const { target } of entries) {
      let layout = layouts.get(target);
      if (!layout && target.scrollWidth > target.clientWidth + 1 && target.querySelector("mjx-container")) {
        const [item] = MathJax.startup.document.getMathItemsWithin([target]);
        if (item?.math.includes("% wrap")) {
          layout = {
            original: item.math,
            wrapped: item.math.replace(/(?:\\quad )?% wrap/g, "\\\\").replaceAll("\\quad", "\\;"),
            widthEm: target.scrollWidth / parseFloat(getComputedStyle(target).fontSize),
            compact: false
          };
          layouts.set(target, layout);
        }
      }
      if (layout) {
        const compact = target.clientWidth < layout.widthEm * parseFloat(getComputedStyle(target).fontSize);
        if (compact !== layout.compact) {
          MathJax.typesetClear([target]);
          target.textContent = "\\[" + (compact ? layout.wrapped : layout.original) + "\\]";
          MathJax.typeset([target]);
          layout.compact = compact;
        }
      }

      // Keep any remaining wide expressions scrollable by keyboard.
      const wide = target.scrollWidth > target.clientWidth + 1;
      target.classList.toggle("wide-equation", wide);
      if (wide) {
        target.tabIndex = 0;
        target.setAttribute("role", "region");
        target.setAttribute("aria-label", "Equation. Scroll horizontally to read.");
      } else {
        for (const attr of ["tabindex", "role", "aria-label"]) target.removeAttribute(attr);
      }
    }
  }));
  document.querySelectorAll("main .math.display").forEach(el => equations.observe(el));
});
