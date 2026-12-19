/* Homepage v2: cursor-reactive headline, magnetic buttons, and the hiring matcher. No dependencies. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Headline letters swell toward the cursor */
  var hero = $(".hero");
  var chars = $$(".hero__title .c");
  chars.forEach(function (c, i) { c.style.setProperty("--i", i); });
  var fine = window.matchMedia && matchMedia("(pointer: fine)").matches;
  if (hero && fine && !reduce) {
    var mx = -1e4, my = -1e4, raf = 0, rects = [];
    var measure = function () { rects = chars.map(function (c) { var r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); };
    var frame = function () {
      raf = 0;
      for (var i = 0; i < chars.length; i++) {
        var dx = rects[i][0] - mx, dy = rects[i][1] - my, t = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 170);
        chars[i].style.setProperty("--t", (t * t * (3 - 2 * t)).toFixed(3));
      }
    };
    hero.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY;
      var b = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", (e.clientX - b.left) + "px");
      hero.style.setProperty("--my", (e.clientY - b.top) + "px");
      if (!raf) { measure(); raf = requestAnimationFrame(frame); }
    });
    hero.addEventListener("pointerleave", function () { mx = my = -1e4; if (!raf) { measure(); raf = requestAnimationFrame(frame); } });
    $$(".ctas .btn, .badge").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.translate = ((e.clientX - r.left - r.width / 2) * .18) + "px " + ((e.clientY - r.top - r.height / 2) * .28) + "px";
      });
      el.addEventListener("pointerleave", function () { el.style.translate = ""; });
    });
  }

  /* Hiring matcher */
  var P = [
    { url: "/work/clinical-ai", t: "An AI that answers to the psychiatrist", k: ["ai", "agent", "agentic", "llm", "chat", "chatbot", "assistant", "copilot", "health", "healthcare", "clinical", "medical", "hospital", "conversation", "safety", "trust", "dashboard", "data"] },
    { url: "/work/ai-academic-dashboards", t: "Agentic AI and intelligent dashboards for university students", k: ["ai", "agent", "agentic", "llm", "edtech", "education", "learning", "university", "student", "dashboard", "dashboards", "data", "analytics", "design system", "system", "0-1", "0→1", "startup", "b2b", "b2b2c", "saas", "consumer"] },
    { url: "/work/service-forge", t: "Service Forge: repairs for restaurant kitchens", k: ["marketplace", "mobile", "app", "apps", "ios", "android", "0-1", "0→1", "startup", "gig", "operations", "ops", "dashboard", "dashboards", "b2b", "multi", "logistics", "admin"] },
    { url: "/work/field-ops", t: "Field ops under pressure", k: ["enterprise", "field", "industrial", "handheld", "mobile", "ops", "operations", "inspection", "b2b", "workflow", "energy"] },
    { url: "/work/unvoro", t: "One flow for AI SEO", k: ["ai", "seo", "marketing", "saas", "b2b", "workflow", "writing", "content", "agent", "growth"] }
  ];
  var form = $("#hire-form"), input = $("#hire-input"), out = $("#console-out"), state = $("#console-state");
  if (!form) return;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function line(html, dim, delay) {
    var p = document.createElement("p");
    p.className = "tl tl--in" + (dim ? " tl--dim" : "");
    p.style.animationDelay = (delay || 0) + "ms";
    p.innerHTML = html;
    out.appendChild(p);
  }
  function run(q, shown) {
    var words = q.toLowerCase().replace(/[^a-z0-9→\- ]/g, " ").split(/\s+/).filter(Boolean);
    var scored = P.map(function (p) {
      var s = 0;
      words.forEach(function (w) { p.k.forEach(function (k) { if (k === w || (w.length > 3 && k.indexOf(w) === 0)) s += 1; }); });
      return { p: p, s: s };
    }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 3);
    out.innerHTML = "";
    state.textContent = "matching";
    line("<b>›</b><span>" + esc(shown || q) + "</span>");
    if (!scored.length) {
      line("<b></b><span>No exact match, but all my work is about making complex systems clear. Start with <a href=\"#work\">selected work</a>.</span>", true, 160);
    } else {
      line("<b></b><span>" + scored.length + " case stud" + (scored.length > 1 ? "ies" : "y") + " fit:</span>", true, 140);
      scored.forEach(function (x, i) { line("<b>→</b><span><a href=\"" + x.p.url + "\">" + esc(x.p.t) + "</a></span>", false, 260 + i * 140); });
      if (words.some(function (w) { return ["enterprise", "b2b", "accessibility", "wcag", "system", "systems"].indexOf(w) > -1; })) {
        line("<b>+</b><span>Plus 1.5 years of enterprise design and accessibility work at IBM.</span>", true, 260 + scored.length * 140);
      }
    }
    setTimeout(function () { state.textContent = "done"; }, 600);
  }
  form.addEventListener("submit", function (e) { e.preventDefault(); var v = input.value.trim(); if (v) { $$(".console .chip").forEach(function (c) { c.setAttribute("aria-pressed", "false"); }); run(v); } });
  $$(".console .chip").forEach(function (c) {
    c.addEventListener("click", function () {
      $$(".console .chip").forEach(function (o) { o.setAttribute("aria-pressed", o === c ? "true" : "false"); });
      run(c.textContent + " " + c.getAttribute("data-q"), c.textContent);
    });
  });
})();
