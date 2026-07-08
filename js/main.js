/* ═══════════════════════════════════════════════════════════════
   ROLLS-ROYCE — CONCEPT TRIBUTE · GSAP animation engine
   Preloader → hero intro → scroll choreography (pin, scrub,
   split-text, parallax, horizontal gallery, counters, magnetics)
   ═══════════════════════════════════════════════════════════════ */

(() => {
  "use strict";

  const q = (s, c = document) => c.querySelector(s);
  const qa = (s, c = document) => Array.from(c.querySelectorAll(s));

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* — clone the hero silhouette into the blueprint stage up-front, so
       the Craft section has its line-art even when animation is skipped — */
  const stage = q(".blueprint-stage");
  const heroCarSvg = q(".hero-car .car");
  let carClone = null;
  if (heroCarSvg && stage) {
    carClone = heroCarSvg.cloneNode(true);
    carClone.classList.remove("car--solid");
    carClone.classList.add("car--draw");
    carClone.removeAttribute("role");
    carClone.setAttribute("aria-hidden", "true");
    stage.appendChild(carClone);
  }

  /* — graceful bail-outs: content is visible by default, so if GSAP
       fails to load (offline / blocked CDN) the site still works — */
  if (!window.gsap || !window.ScrollTrigger) {
    q("#preloader")?.remove();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  if (prefersReduced) {
    q("#preloader")?.remove();
    qa(".stat-num").forEach((el) => {
      const v = +el.dataset.value;
      el.textContent = (el.hasAttribute("data-plain") ? String(v) : v.toLocaleString("en-US")) + (el.dataset.suffix || "");
    });
    return; // CSS handles the rest; no motion.
  }

  /* ══════════ smooth scroll (Lenis + ScrollTrigger sync) ══════════ */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4) });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ══════════ text splitting (words → chars, a11y-safe) ══════════ */
  function splitChars(el) {
    el.setAttribute("aria-label", el.innerText.replace(/\s+/g, " ").trim());
    const chars = [];
    const frag = document.createDocumentFragment();
    const splitText = (text) => {
      text.split(/(\s+)/).forEach((token) => {
        if (!token) return;
        if (/^\s+$/.test(token)) return frag.appendChild(document.createTextNode(" "));
        const word = document.createElement("span");
        word.className = "word";
        word.setAttribute("aria-hidden", "true");
        for (const ch of token) {
          const span = document.createElement("span");
          span.className = "char";
          span.textContent = ch;
          word.appendChild(span);
          chars.push(span);
        }
        frag.appendChild(word);
      });
    };
    el.childNodes.forEach((node) => {
      if (node.nodeType === 1 && node.tagName === "BR") frag.appendChild(document.createElement("br"));
      else splitText(node.textContent);
    });
    el.innerHTML = "";
    el.appendChild(frag);
    return chars;
  }

  function splitWords(el) {
    const text = el.textContent;
    el.setAttribute("aria-label", text.trim());
    const words = [];
    const frag = document.createDocumentFragment();
    text.split(/\s+/).forEach((token, i) => {
      if (!token) return;
      if (i) frag.appendChild(document.createTextNode(" "));
      const span = document.createElement("span");
      span.className = "qword";
      span.setAttribute("aria-hidden", "true");
      span.textContent = token;
      frag.appendChild(span);
      words.push(span);
    });
    el.innerHTML = "";
    el.appendChild(frag);
    return words;
  }

  /* ══════════ hero starlight field ══════════ */
  const starField = q(".stars");
  if (starField) {
    for (let i = 0; i < 110; i++) {
      const s = document.createElement("span");
      s.className = "star";
      const size = gsap.utils.random(1, 2.6);
      s.style.cssText = `left:${gsap.utils.random(0, 100)}%;top:${gsap.utils.random(0, 100)}%;width:${size}px;height:${size}px;`;
      starField.appendChild(s);
      gsap.to(s, {
        opacity: gsap.utils.random(0.05, 0.9),
        duration: gsap.utils.random(0.9, 2.6),
        repeat: -1,
        yoyo: true,
        delay: gsap.utils.random(0, 3),
        ease: "sine.inOut",
      });
    }
  }

  /* ══════════ preloader → hero intro ══════════ */
  const heroTitleChars = [
    ...splitChars(q(".hero-title .line-1 em") || q(".hero-title .line-1")),
    ...splitChars(q(".hero-title .line-2")),
  ];
  gsap.set(heroTitleChars, { yPercent: 115, rotateX: -40 });
  gsap.set([".hero-eyebrow", ".hero-sub", ".hero-cta .btn", ".hero-side", ".scroll-cue"], { autoAlpha: 0, y: 24 });
  gsap.set(".site-header", { yPercent: -120, autoAlpha: 0 });
  gsap.set(".hero-car", { autoAlpha: 0, y: 60 });
  gsap.set(".hero-ghost", { autoAlpha: 0 });

  function heroIntro() {
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.to(".site-header", { yPercent: 0, autoAlpha: 1, duration: 0.9 })
      .to(".hero-eyebrow", { autoAlpha: 1, y: 0, duration: 0.7 }, 0.1)
      .to(heroTitleChars, {
        yPercent: 0, rotateX: 0, duration: 1.1,
        stagger: { each: 0.028, from: "start" },
      }, 0.15)
      .to(".hero-sub", { autoAlpha: 1, y: 0, duration: 0.8 }, 0.75)
      .to(".hero-cta .btn", { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.1 }, 0.9)
      .to(".hero-car", { autoAlpha: 1, y: 0, duration: 1.3, ease: "power3.out" }, 0.55)
      .to(".hero-ghost", { autoAlpha: 1, duration: 1.6, ease: "power2.out" }, 1)
      .to([".hero-side", ".scroll-cue"], { autoAlpha: 1, y: 0, duration: 0.8 }, 1.2);

    // recurring light-sweep across the silhouette
    gsap.fromTo(".car-sheen", { xPercent: 0 }, {
      xPercent: 560, duration: 2.4, ease: "power2.inOut",
      repeat: -1, repeatDelay: 3.6, delay: 1.4,
    });
    return tl;
  }

  const preloader = q("#preloader");
  const preChars = splitChars(q(".pre-logo"));
  document.body.classList.add("is-locked");
  lenis?.stop();

  const counter = { v: 0 };
  const preCount = q(".pre-count");
  const preTl = gsap.timeline({
    onComplete: () => {
      preloader.remove();
      document.body.classList.remove("is-locked");
      lenis?.start();
      ScrollTrigger.refresh();
    },
  });

  preTl
    .from(preChars, { yPercent: 120, duration: 0.9, stagger: 0.12, ease: "expo.out" })
    .from(".pre-rule", { scaleX: 0, duration: 0.8, ease: "expo.out" }, 0.3)
    .from(".pre-word", { autoAlpha: 0, letterSpacing: "1em", duration: 0.9, ease: "power2.out" }, 0.45)
    .to(counter, {
      v: 100, duration: 1.6, ease: "power2.inOut",
      onUpdate: () => (preCount.textContent = String(Math.round(counter.v)).padStart(2, "0")),
    }, 0)
    .to(".pre-inner", { autoAlpha: 0, y: -30, duration: 0.5, ease: "power2.in" }, "+=0.25")
    .to(".pre-count", { autoAlpha: 0, duration: 0.4 }, "<")
    .to(preloader, { yPercent: -100, duration: 0.9, ease: "expo.inOut" })
    .add(heroIntro(), "-=0.45");

  /* ══════════ header: hide on scroll down, reveal on scroll up ══════════ */
  const headerSlide = gsap.to(".site-header", { yPercent: -120, duration: 0.35, ease: "power2.inOut", paused: true });
  ScrollTrigger.create({
    start: "top -120",
    onUpdate: (self) => (self.direction === 1 ? headerSlide.play() : headerSlide.reverse()),
    onLeaveBack: () => headerSlide.reverse(),
  });
  ScrollTrigger.create({
    start: "top -40",
    toggleClass: { className: "is-scrolled", targets: ".site-header" },
  });

  /* ══════════ hero parallax ══════════ */
  gsap.to(".hero-ghost", {
    yPercent: 36, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
  gsap.to(".hero-content", {
    yPercent: -14, autoAlpha: 0.25, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom 30%", scrub: true },
  });
  gsap.to(".hero-car", {
    yPercent: 10, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
  qa(".hero-blob").forEach((blob, i) => {
    gsap.to(blob, {
      xPercent: i ? 12 : -10, yPercent: i ? -14 : 12,
      duration: gsap.utils.random(9, 13), repeat: -1, yoyo: true, ease: "sine.inOut",
    });
  });
  gsap.to(".scroll-cue-line", { scaleY: 0.25, duration: 1.1, repeat: -1, yoyo: true, ease: "sine.inOut" });

  /* ══════════ marquee: infinite loop + scroll-velocity boost ══════════ */
  const marqueeTween = gsap.to(".marquee-inner", { xPercent: -50, repeat: -1, ease: "none", duration: 24 });
  ScrollTrigger.create({
    onUpdate: (self) => {
      const boost = gsap.utils.clamp(1, 4, 1 + Math.abs(self.getVelocity()) / 900);
      gsap.to(marqueeTween, { timeScale: boost, duration: 0.4, overwrite: true });
    },
  });

  /* ══════════ generic reveals ══════════ */
  qa("[data-reveal]").forEach((el) => {
    gsap.from(el, {
      autoAlpha: 0, y: 36, duration: 0.9, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
  });

  qa("[data-reveal-title]").forEach((el) => {
    const chars = splitChars(el);
    gsap.from(chars, {
      yPercent: 110, rotateX: -35, duration: 0.8, ease: "expo.out",
      stagger: 0.018,
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });

  /* ══════════ legacy quote: word-by-word scrub reveal ══════════ */
  const quoteWords = splitWords(q(".quote-text"));
  gsap.set(quoteWords, { opacity: 0.12 });
  gsap.to(quoteWords, {
    opacity: 1, stagger: 0.06, ease: "none",
    scrollTrigger: { trigger: ".legacy", start: "top 72%", end: "center 45%", scrub: 0.6 },
  });

  /* ══════════ craft: blueprint self-drawing car ══════════ */
  let drawPaths = [];
  if (carClone) {
    drawPaths = qa("path.cp, circle.cp", carClone);
    drawPaths.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
    });
  }

  const mm = gsap.matchMedia();

  mm.add("(min-width: 821px)", () => {
    /* — pinned blueprint scene (desktop) — */
    if (drawPaths.length) {
      const craftTl = gsap.timeline({
        scrollTrigger: {
          trigger: ".craft", start: "top top", end: "+=170%",
          scrub: 1, pin: true, anticipatePin: 1,
        },
      });
      craftTl
        .to(drawPaths, { strokeDashoffset: 0, ease: "none", duration: 3, stagger: 0.12 })
        .from(qa(".callout"), { autoAlpha: 0, y: 20, duration: 0.6, stagger: 0.35 }, "-=1.4")
        .from(qa(".callout-line"), { scaleY: 0, duration: 0.5, stagger: 0.35 }, "<");
    }

    /* — models: pinned horizontal gallery — */
    const track = q(".models-track");
    const dist = () => track.scrollWidth - document.documentElement.clientWidth;
    const horiz = gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: {
        trigger: ".models", start: "top top",
        end: () => "+=" + dist(),
        scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true,
      },
    });
    gsap.to(".models-progress-bar", {
      scaleX: 1, ease: "none",
      scrollTrigger: {
        trigger: ".models", start: "top top",
        end: () => "+=" + dist(),
        scrub: true, invalidateOnRefresh: true,
      },
    });
    qa(".model-card").forEach((card) => {
      gsap.from(card.querySelector(".model-name"), {
        xPercent: 24, autoAlpha: 0.2, ease: "none",
        scrollTrigger: {
          trigger: card, containerAnimation: horiz,
          start: "left 92%", end: "left 45%", scrub: true,
        },
      });
      gsap.from(card.querySelector(".model-aura"), {
        scale: 0.4, autoAlpha: 0, ease: "none",
        scrollTrigger: {
          trigger: card, containerAnimation: horiz,
          start: "left 95%", end: "left 40%", scrub: true,
        },
      });
    });

    return () => {}; // matchMedia auto-reverts
  });

  mm.add("(max-width: 820px)", () => {
    /* — blueprint draws as it scrolls past (no pin on mobile) — */
    if (drawPaths.length) {
      gsap.to(drawPaths, {
        strokeDashoffset: 0, ease: "none", stagger: 0.1,
        scrollTrigger: { trigger: ".blueprint-stage", start: "top 85%", end: "bottom 55%", scrub: 0.8 },
      });
      gsap.from(qa(".callout"), {
        autoAlpha: 0, y: 20, duration: 0.6, stagger: 0.14, ease: "power2.out",
        scrollTrigger: { trigger: ".craft", start: "top 40%" },
      });
    }
    /* — model cards fade in; horizontal scroll is native snap — */
    qa(".model-card").forEach((card) => {
      gsap.from(card, {
        autoAlpha: 0, y: 40, duration: 0.7, ease: "power2.out",
        scrollTrigger: { trigger: card, start: "top 92%" },
      });
    });
    return () => {};
  });

  /* ══════════ bespoke grid: wave stagger ══════════ */
  gsap.from(".bespoke-card", {
    autoAlpha: 0, y: 44, scale: 0.96, duration: 0.7,
    ease: "power3.out",
    stagger: { each: 0.09, grid: "auto", from: "start" },
    scrollTrigger: { trigger: ".bespoke-grid", start: "top 82%" },
  });

  /* ══════════ counters ══════════ */
  qa(".stat-num").forEach((el) => {
    const target = +el.dataset.value;
    const plain = el.hasAttribute("data-plain");
    const suffix = el.dataset.suffix || "";
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: 2.2, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 86%", once: true },
      onUpdate: () => {
        const n = Math.round(obj.v);
        el.textContent = (plain ? String(n) : n.toLocaleString("en-US")) + suffix;
      },
    });
  });

  /* ══════════ CTA glow breathe ══════════ */
  gsap.to(".cta-glow", { scale: 1.18, duration: 5, repeat: -1, yoyo: true, ease: "sine.inOut" });

  /* ══════════ desktop-only flourishes: cursor, magnetics, tilt ══════════ */
  if (finePointer) {
    const dot = q(".cursor-dot");
    const ring = q(".cursor-ring");
    const dotX = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3.out" });
    const dotY = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3.out" });
    const ringX = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3.out" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3.out" });
    let cursorShown = false;
    window.addEventListener("pointermove", (e) => {
      if (!cursorShown) {
        cursorShown = true;
        gsap.to([dot, ring], { opacity: 1, duration: 0.4 });
      }
      dotX(e.clientX); dotY(e.clientY);
      ringX(e.clientX); ringY(e.clientY);
    }, { passive: true });
    qa("[data-cursor]").forEach((el) => {
      el.addEventListener("pointerenter", () => ring.classList.add("is-hover"));
      el.addEventListener("pointerleave", () => ring.classList.remove("is-hover"));
    });

    /* magnetic pull on buttons/brand */
    qa(".magnetic").forEach((el) => {
      const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "elastic.out(1, 0.5)" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "elastic.out(1, 0.5)" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.3);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      });
      el.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
    });

    /* subtle 3D tilt on bespoke cards */
    qa(".bespoke-card").forEach((card) => {
      const rX = gsap.quickTo(card, "rotationX", { duration: 0.5, ease: "power3.out" });
      const rY = gsap.quickTo(card, "rotationY", { duration: 0.5, ease: "power3.out" });
      gsap.set(card, { transformPerspective: 900 });
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        rX(gsap.utils.mapRange(0, r.height, 4, -4, e.clientY - r.top));
        rY(gsap.utils.mapRange(0, r.width, -4, 4, e.clientX - r.left));
      });
      card.addEventListener("pointerleave", () => { rX(0); rY(0); });
    });
  }

  /* ══════════ anchor navigation (Lenis-aware) ══════════ */
  qa('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = a.hash && a.hash !== "#" ? q(a.hash) : null;
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -70, duration: 1.4 });
      else target.scrollIntoView({ behavior: "smooth" });
    });
  });

  /* ══════════ layout settles → recalculate triggers ══════════ */
  window.addEventListener("load", () => ScrollTrigger.refresh());
  if (document.fonts?.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
