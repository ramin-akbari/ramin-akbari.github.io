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

  // MathJax sizes the contents asynchronously. Mark only actual overflows.
  if (!window.ResizeObserver) return;
  const equations = new ResizeObserver(entries => {
    for (const { target } of entries) {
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
  });
  document.querySelectorAll("main .math.display").forEach(el => equations.observe(el));
});
