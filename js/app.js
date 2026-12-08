/* ==========================================================
   Git + Forgejo Guide — tabs, copy buttons, theme, step ticks
   ========================================================== */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } },
  };

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  const themeBtn = $("#theme-btn");
  const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
  let theme = store.get("guide-theme") || (prefersLight ? "light" : "dark");

  function applyTheme() {
    root.setAttribute("data-theme", theme);
    if (themeBtn) themeBtn.querySelector("span").textContent = theme === "dark" ? "Light" : "Dark";
  }
  applyTheme();
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      theme = theme === "dark" ? "light" : "dark";
      store.set("guide-theme", theme);
      applyTheme();
    });
  }

  /* ---------- Tabs ---------- */
  const panels = $$(".panel");
  const nav = $("#tab-list");
  const sidebar = $("#sidebar");
  const ids = panels.map((p) => p.id);

  panels.forEach((p, i) => {
    const btn = document.createElement("button");
    btn.className = "tab-btn";
    btn.type = "button";
    btn.dataset.target = p.id;
    btn.innerHTML =
      '<span class="num">' + (i + 1) + "</span>" +
      '<span class="label"><b></b><span></span></span>';
    $("b", btn).textContent = p.dataset.title;
    $(".label span", btn).textContent = p.dataset.sub || "";
    btn.addEventListener("click", () => show(p.id, true));
    nav.appendChild(btn);

    // Pager (previous / next) at the bottom of each panel
    const prev = ids[i - 1];
    const next = ids[i + 1];
    const pager = document.createElement("div");
    pager.className = "pager";
    pager.innerHTML =
      '<button type="button" class="prev"' + (prev ? "" : " hidden") + "><small>Previous</small><b></b></button>" +
      '<button type="button" class="next"' + (next ? "" : " hidden") + "><small>Next</small><b></b></button>";
    if (prev) {
      $(".prev b", pager).textContent = "← " + panels[i - 1].dataset.title;
      $(".prev", pager).addEventListener("click", () => show(prev, true));
    }
    if (next) {
      $(".next b", pager).textContent = panels[i + 1].dataset.title + " →";
      $(".next", pager).addEventListener("click", () => show(next, true));
    }
    p.appendChild(pager);
  });

  function show(id, pushHash) {
    if (!ids.includes(id)) id = ids[0];
    panels.forEach((p) => p.classList.toggle("active", p.id === id));
    $$(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.target === id));
    if (pushHash && location.hash !== "#" + id) {
      try { location.hash = id; } catch (e) { /* ignore */ }
    }
    store.set("guide-tab", id);
    sidebar.classList.remove("open");
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = $("#" + id).dataset.title + " · Git + Forgejo Guide";
  }

  window.addEventListener("hashchange", () => show(location.hash.slice(1), false));
  const start = location.hash.slice(1) || store.get("guide-tab") || ids[0];
  show(start, false);

  // Keyboard: ← / → switch tabs (when not typing)
  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (/input|textarea|select/i.test(e.target.tagName)) return;
    const cur = ids.indexOf($(".panel.active").id);
    if (e.key === "ArrowRight" && cur < ids.length - 1) show(ids[cur + 1], true);
    if (e.key === "ArrowLeft" && cur > 0) show(ids[cur - 1], true);
  });

  // Mobile menu
  const menuBtn = $("#menu-btn");
  if (menuBtn) menuBtn.addEventListener("click", () => sidebar.classList.toggle("open"));

  /* ---------- Code blocks: build header + copy button ---------- */
  $$(".code").forEach((block) => {
    const lang = block.dataset.lang || "code";
    const pre = $("pre", block);
    const head = document.createElement("div");
    head.className = "code-head";
    head.innerHTML =
      '<span class="left"><span class="dots"><i></i><i></i><i></i></span><span></span></span>' +
      '<button type="button" class="copy">Copy</button>';
    $(".left > span:last-child", head).textContent = lang;
    block.insertBefore(head, pre);

    const btn = $(".copy", head);
    btn.addEventListener("click", async () => {
      const text = $("code", pre).innerText.replace(/\n$/, "");
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { ok = legacyCopy(text); }
      btn.textContent = ok ? "Copied ✓" : "Press Ctrl+C";
      btn.classList.toggle("ok", ok);
      setTimeout(() => { btn.textContent = "Copy"; btn.classList.remove("ok"); }, 1600);
    });
  });

  function legacyCopy(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }


  /* ---------- Runner name: type once, every command updates ---------- */
  const nameInput = $("#runner-name");
  const DEFAULT_NAME = "my-runner";
  function cleanName(v) {
    v = (v || "").trim().replace(/[^A-Za-z0-9_.-]/g, "-").replace(/^[^A-Za-z0-9]+/, "").replace(/[-_.]+$/, "");
    return v || DEFAULT_NAME;
  }
  function applyName(raw) {
    const name = cleanName(raw);
    $$(".var-runner").forEach((el) => { el.textContent = name; });
    return name;
  }
  const savedName = store.get("guide-runner") || "";
  if (nameInput) {
    nameInput.value = savedName;
    applyName(savedName);
    nameInput.addEventListener("input", () => {
      const n = applyName(nameInput.value);
      store.set("guide-runner", nameInput.value.trim() ? n : "");
    });
  } else {
    applyName(savedName);
  }

  /* ---------- Steps: click a step title to tick it off ---------- */
  const doneKey = "guide-done";
  let done = {};
  try { done = JSON.parse(store.get(doneKey) || "{}"); } catch (e) { done = {}; }

  $$(".steps").forEach((list, li) => {
    $$(":scope > li", list).forEach((item, i) => {
      const key = list.closest(".panel").id + "-" + li + "-" + i;
      if (done[key]) item.classList.add("done");
      const h = $(":scope > h3", item);
      if (!h) return;
      h.title = "Click to mark this step as done";
      h.addEventListener("click", () => {
        item.classList.toggle("done");
        done[key] = item.classList.contains("done");
        store.set(doneKey, JSON.stringify(done));
      });
    });
  });
})();
