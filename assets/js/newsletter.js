// Disregard Prior Prompt — Internal Journal Archive Filters, Search, Sorting & Click-to-Load Embeds
(function () {
  // 1. Click-to-load privacy-enhanced media embeds (YouTube nocookie & official Bandcamp player)
  document.querySelectorAll("[data-load-embed]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const facade = btn.closest("[data-embed-src]");
      if (!facade) return;
      const src = facade.getAttribute("data-embed-src");
      const title = facade.getAttribute("data-embed-title") || "Embedded media player";
      const kind = facade.getAttribute("data-embed-kind") || "youtube";
      if (!src) return;

      const iframe = document.createElement("iframe");
      iframe.src = src;
      iframe.title = title;
      iframe.loading = "lazy";
      iframe.setAttribute("allowfullscreen", "");
      iframe.setAttribute(
        "allow",
        "accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      );
      iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");

      if (kind === "bandcamp") {
        iframe.className = "archive-embed-iframe archive-embed-iframe--audio";
        iframe.style.border = "0";
        iframe.setAttribute("seamless", "");
        facade.replaceChildren(iframe);
        facade.classList.add("is-loaded");
      } else {
        const frameWrap = document.createElement("div");
        frameWrap.className = "archive-embed-ratio";
        iframe.className = "archive-embed-iframe";
        frameWrap.appendChild(iframe);
        facade.replaceWith(frameWrap);
      }
    });
  });

  // 2. Journal Archive Index Filtering, Search & Chronological Sort
  const datedGrid = document.querySelector("[data-journal-dated]");
  if (!datedGrid) return;

  const undatedGrid = document.querySelector("[data-journal-undated]");
  const undatedWrapper = document.querySelector("[data-undated-wrapper]");
  const searchInput = document.querySelector("[data-archive-search]");
  const yearSelect = document.querySelector("[data-archive-year]");
  const sortBtn = document.querySelector("[data-archive-sort]");
  const statusEl = document.querySelector("[data-archive-status]");
  const emptyEl = document.querySelector("[data-archive-empty]");
  const filterBtns = Array.from(document.querySelectorAll("[data-filter-category]"));

  const datedCards = Array.from(datedGrid.querySelectorAll(".archive-card"));
  const undatedCards = undatedGrid ? Array.from(undatedGrid.querySelectorAll(".archive-card")) : [];
  const allCards = [...datedCards, ...undatedCards];

  let activeCategory = "All";
  let sortDir = "desc"; // "desc" = newest first, "asc" = oldest first

  function matches(card, query, year) {
    const cat = card.getAttribute("data-category") || "";
    const cardYear = card.getAttribute("data-year") || "";
    const haystack = card.getAttribute("data-search") || "";

    if (activeCategory !== "All" && cat !== activeCategory) return false;
    if (year !== "all" && cardYear !== year) return false;
    if (query && !haystack.includes(query)) return false;
    return true;
  }

  function applySort() {
    const sorted = datedCards.slice().sort((a, b) => {
      const ka = a.getAttribute("data-sort-key") || "";
      const kb = b.getAttribute("data-sort-key") || "";
      return sortDir === "asc" ? ka.localeCompare(kb) : kb.localeCompare(ka);
    });
    const frag = document.createDocumentFragment();
    sorted.forEach((el) => frag.appendChild(el));
    datedGrid.appendChild(frag);
  }

  function updateView() {
    const query = (searchInput?.value || "").trim().toLowerCase();
    const year = yearSelect?.value || "all";

    let visibleDated = 0;
    datedCards.forEach((card) => {
      const show = matches(card, query, year);
      card.hidden = !show;
      if (show) visibleDated++;
    });

    let visibleUndated = 0;
    undatedCards.forEach((card) => {
      const show = matches(card, query, year);
      card.hidden = !show;
      if (show) visibleUndated++;
    });

    datedGrid.hidden = visibleDated === 0;
    if (undatedWrapper) {
      undatedWrapper.hidden = visibleUndated === 0;
    }

    const totalVisible = visibleDated + visibleUndated;
    if (emptyEl) {
      emptyEl.hidden = totalVisible > 0;
    }
    if (statusEl) {
      statusEl.textContent = `Showing ${totalVisible} of ${allCards.length} entries`;
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.getAttribute("data-filter-category") || "All";
      filterBtns.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle("is-active", isCurrent);
        b.setAttribute("aria-pressed", isCurrent ? "true" : "false");
      });
      updateView();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", updateView);
  }
  if (yearSelect) {
    yearSelect.addEventListener("change", updateView);
  }
  if (sortBtn) {
    sortBtn.addEventListener("click", () => {
      sortDir = sortDir === "desc" ? "asc" : "desc";
      sortBtn.setAttribute("data-sort-dir", sortDir);
      sortBtn.setAttribute("aria-pressed", sortDir === "asc" ? "true" : "false");
      sortBtn.textContent = sortDir === "desc" ? "Newest first ↓" : "Oldest first ↑";
      applySort();
      updateView();
    });
  }

  applySort();
  updateView();
})();
