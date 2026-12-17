/* ==========================================================
   Lamcellari · Portfolio script
     1. Explorer: open one section at a time on wide screens
     2. Output panel: hide and show
     3. Showcase videos play in the page
     4. Copy Discord handle
   ========================================================== */


/* ---------- 1. Explorer ---------- */
(function () {
  var wide = window.matchMedia("(min-width: 901px)");
  var root = document.documentElement;
  var panels = Array.prototype.slice.call(document.querySelectorAll(".panel"));
  var nodes = Array.prototype.slice.call(document.querySelectorAll(".node"));
  var tabLabel = document.getElementById("tab-label");
  var scroller = document.querySelector(".panels");
  var ids = panels.map(function (p) { return p.id; });
  var current = "overview";

  // The tab shows the section's name from the Explorer
  function titleOf(id) {
    var n = document.querySelector('.node:not(.child)[data-panel="' + id + '"]');
    return n ? n.textContent.trim() : id;
  }

  function markCurrent(id, target) {
    nodes.forEach(function (n) {
      var isChild = n.classList.contains("child");
      var on = target ? (isChild && n.getAttribute("data-target") === target)
                      : (!isChild && n.getAttribute("data-panel") === id);
      if (on) n.setAttribute("aria-current", "true"); else n.removeAttribute("aria-current");
    });
  }

  function open(id, target, fromUser) {
    if (ids.indexOf(id) === -1) id = "overview";
    current = id;

    if (wide.matches) {
      panels.forEach(function (p) { p.classList.toggle("is-open", p.id === id); });
      if (tabLabel) tabLabel.textContent = titleOf(id);
      scroller.scrollTop = 0;
    }
    markCurrent(id, target);

    if (target) {
      var el = document.getElementById(target);
      if (el) {
        el.scrollIntoView({ block: "start", behavior: fromUser ? "smooth" : "auto" });
        el.classList.add("flash");
        setTimeout(function () { el.classList.remove("flash"); }, 1200);
      }
    } else if (!wide.matches && fromUser) {
      document.getElementById(id).scrollIntoView({ block: "start", behavior: "smooth" });
    }

    if (fromUser && wide.matches) {
      var heading = document.getElementById(id + "-title");
      if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
    }
  }

  // Map a hash (#work, #island, ...) to a panel and an optional card inside it
  function fromHash() {
    var h = location.hash.replace("#", "");
    if (!h) return { id: "overview" };
    if (ids.indexOf(h) !== -1) return { id: h };
    var el = document.getElementById(h);
    var panel = el && el.closest(".panel");
    return panel ? { id: panel.id, target: h } : { id: "overview" };
  }

  function applyMode() {
    root.classList.toggle("js-tabs", wide.matches);
    var s = fromHash();
    open(s.id, s.target, false);
    // On narrow screens every section is on one page: jump to the one in the link
    if (!wide.matches && location.hash && !s.target) {
      document.getElementById(s.id).scrollIntoView({ block: "start" });
    }
  }

  document.addEventListener("click", function (e) {
    var link = e.target.closest("[data-panel]");
    if (!link) return;
    e.preventDefault();
    var id = link.getAttribute("data-panel");
    var target = link.getAttribute("data-target");
    history.replaceState(null, "", "#" + (target || id));
    open(id, target, true);
  });

  window.addEventListener("hashchange", function () {
    var s = fromHash();
    open(s.id, s.target, true);
  });

  if (wide.addEventListener) wide.addEventListener("change", applyMode);
  else if (wide.addListener) wide.addListener(applyMode);

  applyMode();
})();


/* ---------- 2. Output panel ---------- */
(function () {
  var btn = document.querySelector(".output-toggle");
  var log = document.getElementById("output-log");
  if (!btn || !log) return;
  btn.addEventListener("click", function () {
    var hide = !log.hidden;
    log.hidden = hide;
    btn.textContent = hide ? "Show" : "Hide";
    btn.setAttribute("aria-expanded", hide ? "false" : "true");
  });
})();


/* ---------- 3. Showcase videos play in the page ---------- */
// The thumbnail is a button; clicking it swaps in a YouTube player,
// so the iframe only loads when someone wants to watch.
document.querySelectorAll(".yt").forEach(function (btn) {
  btn.addEventListener("click", function () {
    var id = btn.getAttribute("data-video");
    if (!id) return;
    var frame = document.createElement("iframe");
    frame.src = "https://www.youtube.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0";
    frame.title = btn.getAttribute("data-title") || "Video";
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    btn.parentNode.replaceChild(frame, btn);
    frame.focus();
  });
});


/* ---------- 4. Copy Discord handle ---------- */
(function () {
  var btn = document.getElementById("copy-discord");
  var status = document.getElementById("copy-status");
  if (!btn) return;

  var label = btn.textContent;
  var resetTimer = null;

  // fallback for older browsers and non-HTTPS previews
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function show(ok) {
    clearTimeout(resetTimer);
    if (ok) {
      btn.textContent = "Copied";
      btn.classList.add("done");
      if (status) status.textContent = "Paste it into Discord's Add Friend box.";
    } else {
      btn.textContent = label;
      if (status) status.textContent = "Couldn't copy. The handle is lamtrav.";
    }
    resetTimer = setTimeout(function () {
      btn.textContent = label;
      btn.classList.remove("done");
      if (status) status.textContent = "";
    }, 2200);
  }

  btn.addEventListener("click", function () {
    var text = btn.getAttribute("data-copy") || "lamtrav";
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () { show(true); },
        function () { show(legacyCopy(text)); }
      );
    } else {
      show(legacyCopy(text));
    }
  });
})();
