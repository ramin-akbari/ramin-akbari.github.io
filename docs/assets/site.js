// Leave ordinary links and the full article usable without JavaScript.
document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector("#quarto-header");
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
      if (e.key === "Escape") {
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
