(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var head = document.getElementById("siteHead");
  var bar = document.getElementById("progressBar");

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";
    if (head) head.classList.toggle("scrolled", y > 8);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var menuBtn = document.getElementById("menuBtn");
  var mobileNav = document.getElementById("mobileNav");

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mobileNav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navLinks.forEach(function (link) {
              link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach(function (s) { spy.observe(s); });
  }

  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  revealEls.forEach(function (el) {
    var parent = el.parentElement;
    if (!parent) return;
    var siblings = Array.prototype.slice.call(parent.children).filter(function (c) {
      return c.classList.contains("reveal");
    });
    var idx = siblings.indexOf(el);
    if (idx > 0) el.style.setProperty("--d", Math.min(idx * 0.05, 0.3) + "s");
  });

  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  function animateNumber(el, target, duration) {
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + "%";
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var skills = Array.prototype.slice.call(document.querySelectorAll(".skill"));

  if ("IntersectionObserver" in window && !reduce) {
    var skillIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var skill = entry.target;
          var val = parseInt(skill.getAttribute("data-val"), 10) || 0;
          var fill = skill.querySelector(".skill-fill");
          var num = skill.querySelector(".skill-val");
          if (fill) fill.style.width = val + "%";
          if (num) animateNumber(num, val, 1400);
          skillIO.unobserve(skill);
        });
      },
      { threshold: 0.5 }
    );
    skills.forEach(function (s) { skillIO.observe(s); });
  } else {
    skills.forEach(function (skill) {
      var val = parseInt(skill.getAttribute("data-val"), 10) || 0;
      var fill = skill.querySelector(".skill-fill");
      var num = skill.querySelector(".skill-val");
      if (fill) fill.style.width = val + "%";
      if (num) num.textContent = val + "%";
    });
  }

  if (fine && !reduce) {
    document.documentElement.classList.add("cursor-on");
    var dot = document.querySelector(".cursor-dot");
    var ring = document.querySelector(".cursor-ring");
    var mx = window.innerWidth / 2;
    var my = window.innerHeight / 2;
    var rx = mx;
    var ry = my;

    window.addEventListener("mousemove", function (e) {
      mx = e.clientX;
      my = e.clientY;
      if (dot) {
        dot.style.opacity = "1";
        dot.style.transform = "translate(" + mx + "px," + my + "px)";
      }
      if (ring) ring.style.opacity = "1";
    });

    function trail() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (ring) ring.style.transform = "translate(" + rx + "px," + ry + "px)";
      requestAnimationFrame(trail);
    }
    requestAnimationFrame(trail);

    document.querySelectorAll("a, button, [data-tilt]").forEach(function (el) {
      el.addEventListener("mouseenter", function () {
        if (ring) ring.classList.add("grow");
      });
      el.addEventListener("mouseleave", function () {
        if (ring) ring.classList.remove("grow");
      });
    });
  }

  var tiltEls = Array.prototype.slice.call(document.querySelectorAll("[data-tilt]"));

  if (fine && !reduce) {
    tiltEls.forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        el.style.setProperty("--rx", ((0.5 - py) * 8).toFixed(2) + "deg");
        el.style.setProperty("--ry", ((px - 0.5) * 10).toFixed(2) + "deg");
        el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });
      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
      });
    });

    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.12;
        var y = (e.clientY - r.top - r.height / 2) * 0.18;
        el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      });
      el.addEventListener("pointerleave", function () {
        el.style.transform = "translate(0,0)";
      });
    });
  }

  var copyBtn = document.getElementById("copyDiscord");
  var toast = document.getElementById("toast");
  var toastTimer;

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = copyBtn.getAttribute("data-copy") || "extrask";
      var done = function () {
        copyBtn.textContent = "Copied";
        copyBtn.classList.add("done");
        if (toast) {
          toast.classList.add("show");
          clearTimeout(toastTimer);
          toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2000);
        }
        setTimeout(function () {
          copyBtn.textContent = "Copy";
          copyBtn.classList.remove("done");
        }, 2000);
      };
      var fail = function () {
        copyBtn.textContent = "Failed";
        setTimeout(function () { copyBtn.textContent = "Copy"; }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fail);
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
          done();
        } catch (err) {
          fail();
        }
        document.body.removeChild(ta);
      }
    });
  }

  var canvas = document.getElementById("field");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var blocks = [];
    var w = 0;
    var h = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pointerX = -999;
    var pointerY = -999;

    function build() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(Math.max(w / 46, 26), 64));
      blocks = [];
      for (var i = 0; i < count; i++) {
        blocks.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: 3 + Math.random() * 13,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -0.06 - Math.random() * 0.22,
          a: 0.03 + Math.random() * 0.07,
          accent: Math.random() > 0.78
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i];
        var dx = b.x - pointerX;
        var dy = b.y - pointerY;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150 && dist > 0.1) {
          var push = (150 - dist) / 150;
          b.x += (dx / dist) * push * 1.6;
          b.y += (dy / dist) * push * 1.6;
        }
        b.x += b.vx;
        b.y += b.vy;
        if (b.y < -30) {
          b.y = h + 20;
          b.x = Math.random() * w;
        }
        if (b.x < -30) b.x = w + 20;
        if (b.x > w + 30) b.x = -20;
        ctx.fillStyle = b.accent
          ? "rgba(194,255,77," + (b.a + 0.03) + ")"
          : "rgba(230,240,235," + b.a + ")";
        ctx.fillRect(b.x, b.y, b.size, b.size);
      }
      requestAnimationFrame(draw);
    }

    build();

    if (reduce) {
      for (var j = 0; j < blocks.length; j++) {
        var bb = blocks[j];
        ctx.fillStyle = "rgba(230,240,235," + bb.a + ")";
        ctx.fillRect(bb.x, bb.y, bb.size, bb.size);
      }
    } else {
      window.addEventListener("resize", build);
      window.addEventListener("pointermove", function (e) {
        pointerX = e.clientX;
        pointerY = e.clientY;
      }, { passive: true });
      window.addEventListener("pointerleave", function () {
        pointerX = -999;
        pointerY = -999;
      });
      requestAnimationFrame(draw);
    }
  }

  var visitCountEl = document.getElementById("visitCount");
  if (visitCountEl) {
    fetch("https://abacus.jasoncameron.dev/get/extrask-site/visits")
      .then(function (res) {
        if (!res.ok) throw new Error("bad response");
        return res.json();
      })
      .then(function (data) {
        var count = null;
        if (data && typeof data.value === "number") count = data.value;
        if (data && typeof data.count === "number") count = data.count;
        visitCountEl.textContent = typeof count === "number" ? count.toLocaleString() : "0";
      })
      .catch(function () {
        visitCountEl.textContent = "0";
      });
  }
})();
