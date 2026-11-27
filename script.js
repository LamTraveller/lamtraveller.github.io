/* ==========================================================
   Lamcellari · Portfolio script
     1. Animated network background (canvas)
     2. "Show more" toggles
     3. Copy Discord handle
     4. Showcase videos play in the page
   ========================================================== */


/* ---------- 1. Animated network background ---------- */
(function () {
  var canvas = document.getElementById("bg");
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var toggleBtn = document.getElementById("motion");

  // animation is on by default; a visitor can pause it with the footer button
  // and that choice is remembered in their browser
  var animate = true;
  try {
    if (localStorage.getItem("bgMotion") === "off") animate = false;
  } catch (e) { /* storage unavailable: ignore */ }

  var RGB = "56, 189, 248";         // accent color (#38BDF8)
  var w = 0, h = 0, dpr = 1;
  var nodes = [];
  var linkDist = 140;
  var rafId = null;
  var lastTime = 0;
  var resizeTimer = null;

  function makeNode() {
    var angle = Math.random() * Math.PI * 2;
    var speed = 0.12 + Math.random() * 0.18;   // pixels per frame at 60fps
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // fewer nodes and shorter links on small screens (better battery and speed)
    var small = w < 700;
    linkDist = small ? 100 : 140;
    var target = Math.round(Math.min((w * h) / (small ? 16000 : 15000), small ? 40 : 80));

    while (nodes.length < target) nodes.push(makeNode());
    if (nodes.length > target) nodes.length = target;

    if (!animate) draw();
  }

  function step(dt) {
    var margin = 20;
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      n.x += n.vx * dt;
      n.y += n.vy * dt;
      if (n.x < -margin) n.x = w + margin;
      if (n.x > w + margin) n.x = -margin;
      if (n.y < -margin) n.y = h + margin;
      if (n.y > h + margin) n.y = -margin;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);

    // links
    ctx.lineWidth = 1;
    for (var i = 0; i < nodes.length; i++) {
      for (var j = i + 1; j < nodes.length; j++) {
        var dx = nodes[i].x - nodes[j].x;
        var dy = nodes[i].y - nodes[j].y;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < linkDist) {
          ctx.strokeStyle = "rgba(" + RGB + "," + (0.22 * (1 - d / linkDist)).toFixed(3) + ")";
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }

    // dots
    ctx.fillStyle = "rgba(" + RGB + ", 0.45)";
    for (var k = 0; k < nodes.length; k++) {
      ctx.beginPath();
      ctx.arc(nodes[k].x, nodes[k].y, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop(time) {
    // dt = 1 at 60fps, so speed looks the same on 120Hz screens
    var dt = lastTime ? Math.min((time - lastTime) / 16.667, 3) : 1;
    lastTime = time;
    step(dt);
    draw();
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (!animate || rafId) return;
    lastTime = 0;
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });

  // pause when the tab is hidden
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop(); else start();
  });

  // footer toggle
  function updateButton() {
    if (!toggleBtn) return;
    toggleBtn.textContent = "background animation: " + (animate ? "on" : "off");
    toggleBtn.setAttribute("aria-pressed", animate ? "true" : "false");
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      animate = !animate;
      try { localStorage.setItem("bgMotion", animate ? "on" : "off"); } catch (e) { /* ignore */ }
      if (animate) start(); else { stop(); draw(); }
      updateButton();
    });
  }

  resize();
  updateButton();
  if (animate) start(); else draw();
})();


/* ---------- 2. "Show more" toggles ---------- */
document.querySelectorAll(".more").forEach(function (btn) {
  var grid = btn.previousElementSibling;

  // hide the button when the section has nothing extra to reveal
  if (!grid || !grid.querySelector(".extra")) {
    btn.style.display = "none";
    return;
  }

  btn.addEventListener("click", function () {
    var open = grid.classList.toggle("open");
    btn.textContent = open ? "Show less" : "Show more";
  });
});


/* ---------- 4. Showcase videos play in the page ---------- */
// The thumbnail is a button; clicking it swaps in a YouTube player (privacy-friendly
// youtube-nocookie domain), so visitors stay on the site and the iframe loads only on demand.
document.querySelectorAll(".yt").forEach(function (btn) {
  btn.addEventListener("click", function () {
    var id = btn.getAttribute("data-video");
    if (!id) return;
    var frame = document.createElement("iframe");
    frame.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0";
    frame.title = btn.getAttribute("data-title") || "Video";
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    btn.parentNode.replaceChild(frame, btn);
    frame.focus();
  });
});


/* ---------- 3. Copy Discord handle ---------- */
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
      btn.textContent = "Copied!";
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
