const languageLinks = document.querySelectorAll(".language-switch a");
function updateLanguageLinks() {
  for (const link of languageLinks) link.hash = location.hash;
}
window.addEventListener("hashchange", updateLanguageLinks);
updateLanguageLinks();

const links = [...document.querySelectorAll("nav a")];
const sheet = document.querySelector("#mobile-navigation");
const sectionLinks = [...sheet.querySelectorAll("nav a")];
const sections = sectionLinks.map((link) => document.querySelector(link.hash));
const menuTrigger = document.querySelector(".mobile-menu-trigger");
const dockLinks = [...document.querySelectorAll(".mobile-dock a")];
function updateNavigation() {
  const atEnd =
    Math.ceil(window.scrollY + window.innerHeight) >=
    document.documentElement.scrollHeight - 2;
  const index = atEnd
    ? sections.length - 1
    : Math.max(
        0,
        sections.findLastIndex(
          (section) => section.getBoundingClientRect().top <= 150,
        ),
      );
  const inMenu = !dockLinks.some(
    (link) => link.hash === sectionLinks[index].hash,
  );
  menuTrigger.classList.toggle("section-in-menu", inMenu);
  menuTrigger.setAttribute(
    "aria-label",
    inMenu
      ? menuTrigger.dataset.currentLabel + ": " + sectionLinks[index].textContent
      : menuTrigger.dataset.moreLabel,
  );
  for (const link of links) {
    if (link.hash === sectionLinks[index].hash)
      link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);
updateNavigation();

function setupMobileMenu() {
  if (typeof sheet.showModal !== "function") return;
  document.documentElement.classList.add("has-mobile-menu");
  let motion;
  let closing = false;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 760px)");
  function finishClose(destination) {
    motion?.kill();
    sheet.close();
    sheet.removeAttribute("style");
    sectionLinks.forEach((link) => link.removeAttribute("style"));
    document.documentElement.classList.remove("menu-open");
    menuTrigger.setAttribute("aria-expanded", "false");
    closing = false;
    if (destination) {
      const target = document.querySelector(destination);
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      location.hash = destination;
      target.scrollIntoView();
    }
  }
  function close(destination) {
    if (closing) return;
    closing = true;
    motion?.kill();
    if (!window.gsap || reducedMotion.matches) return finishClose(destination);
    motion = gsap.to(sheet, {
      yPercent: 102,
      duration: 0.22,
      ease: "power2.in",
      onComplete: () => finishClose(destination),
    });
  }
  menuTrigger.addEventListener("click", () => {
    sheet.showModal();
    document.documentElement.classList.add("menu-open");
    menuTrigger.setAttribute("aria-expanded", "true");
    if (!window.gsap || reducedMotion.matches) return;
    motion = gsap
      .timeline()
      .fromTo(
        sheet,
        { yPercent: 102 },
        { yPercent: 0, duration: 0.38, ease: "power3.out" },
      )
      .fromTo(
        sectionLinks,
        { x: -12, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.22, stagger: 0.035 },
        0.1,
      );
  });
  const heading = sheet.querySelector(".sheet-heading");
  let drag;
  heading.addEventListener("pointerdown", (event) => {
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      event.target.closest("button") ||
      closing
    )
      return;
    drag = { id: event.pointerId, start: event.clientY };
    heading.setPointerCapture(event.pointerId);
  });
  heading.addEventListener("pointermove", (event) => {
    if (drag?.id !== event.pointerId || reducedMotion.matches) return;
    sheet.style.translate = `0 ${Math.max(0, event.clientY - drag.start)}px`;
  });
  heading.addEventListener("pointerup", (event) => {
    if (drag?.id !== event.pointerId) return;
    const distance = Math.max(0, event.clientY - drag.start);
    if (distance >= 54) close();
    else if (distance && !reducedMotion.matches) {
      sheet.animate([{ translate: `0 ${distance}px` }, { translate: "0 0" }], {
        duration: 160,
        easing: "ease-out",
      });
    }
    if (distance < 54) sheet.style.removeProperty("translate");
    drag = null;
  });
  heading.addEventListener("lostpointercapture", () => {
    drag = null;
    if (!closing) sheet.style.removeProperty("translate");
  });
  sheet.querySelector(".sheet-close").addEventListener("click", () => close());
  sheet.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  sheet.addEventListener("click", (event) => {
    if (event.target.closest('.language-switch a[aria-current="page"]')) {
      event.preventDefault();
      close();
      return;
    }
    const link = event.target.closest(".sheet-links a");
    if (link) {
      event.preventDefault();
      close(link.hash);
    } else if (
      event.target === sheet &&
      (event.clientY < sheet.getBoundingClientRect().top ||
        event.clientX < sheet.getBoundingClientRect().left ||
        event.clientX > sheet.getBoundingClientRect().right)
    )
      close();
  });
  mobile.addEventListener("change", () => {
    if (!mobile.matches && sheet.open) finishClose();
  });
  reducedMotion.addEventListener("change", () => {
    if (sheet.open) finishClose();
  });
}
setupMobileMenu();

function animateIntroduction() {
  const name = SplitText.create("h1", { type: "words,chars", tag: "span" });
  gsap
    .timeline({ defaults: { ease: "power3.out" } })
    .from(".intro .eyebrow", { x: -16, opacity: 0, duration: 0.4 })
    .from(
      name.chars,
      {
        yPercent: 70,
        rotation: 8,
        opacity: 0,
        stagger: 0.035,
        duration: 0.68,
        transformOrigin: "left bottom",
      },
      0.08,
    )
    .from(
      ".portrait",
      {
        clipPath: "inset(10% 48% 10% 48% round 16px)",
        duration: 0.9,
      },
      0.04,
    )
    .from(".portrait-photo", { scale: 1.09, duration: 1.05 }, 0.04)
    .from(
      ".intro .lead, .intro .bio, .actions > *, .social",
      {
        y: 12,
        opacity: 0,
        duration: 0.5,
        stagger: 0.06,
      },
      0.35,
    )
    .from(
      "figcaption > *",
      { x: -9, opacity: 0, stagger: 0.09, duration: 0.35 },
      0.62,
    );
}

function animateReading() {
  gsap.to(".reading-progress", {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { start: 0, end: "max", scrub: true },
  });
  for (const row of document.querySelectorAll(".section > .job")) {
    const timeline = gsap.timeline({
      defaults: { ease: "power2.out", duration: 0.45 },
      scrollTrigger: { trigger: row, start: "top 96%", once: true },
    });
    timeline
      .from(row.querySelector(".dates"), { x: -14, opacity: 0 })
      .from(row.querySelector("h3"), { y: 12, opacity: 0 }, 0.08)
      .from(
        row.querySelectorAll("strong, p, .tags li"),
        {
          y: 8,
          opacity: 0.15,
          stagger: 0.035,
        },
        0.14,
      );
  }

  const history = document.querySelector("#resume details");
  const entries = gsap.from(history.querySelectorAll(".job"), {
    paused: true,
    y: 14,
    opacity: 0.2,
    duration: 0.45,
    stagger: 0.055,
    immediateRender: false,
  });
  function updateHistory() {
    if (history.open) entries.restart();
    else entries.pause();
    ScrollTrigger.refresh();
    updateNavigation();
  }
  history.addEventListener("toggle", updateHistory);
  return () => history.removeEventListener("toggle", updateHistory);
}

function animatePortrait() {
  const portrait = document.querySelector(".portrait");
  gsap.set(portrait, { transformPerspective: 950 });
  const options = { duration: 0.45, ease: "power3.out" };
  const tiltX = gsap.quickTo(portrait, "rotationX", options);
  const tiltY = gsap.quickTo(portrait, "rotationY", options);
  function tilt(event) {
    const bounds = portrait.getBoundingClientRect();
    tiltX((0.5 - (event.clientY - bounds.top) / bounds.height) * 8);
    tiltY(((event.clientX - bounds.left) / bounds.width - 0.5) * 10);
  }
  function reset() {
    tiltX(0);
    tiltY(0);
  }
  portrait.addEventListener("pointermove", tilt);
  portrait.addEventListener("pointerleave", reset);
  return () => {
    portrait.removeEventListener("pointermove", tilt);
    portrait.removeEventListener("pointerleave", reset);
  };
}

function animateTechnologies() {
  const viewport = document.querySelector(".tech-window");
  const list = viewport.querySelector(".tech");
  const copy = list.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  viewport.append(copy);

  let visible = false;
  let position = viewport.scrollLeft;
  let width = list.getBoundingClientRect().width;
  const size = new ResizeObserver(() => {
    width = list.getBoundingClientRect().width;
  });
  size.observe(list);

  function advance(time, delta) {
    position = (position + Math.min(delta, 64) * 0.046) % width;
    viewport.scrollLeft = position;
  }
  function update() {
    gsap.ticker.remove(advance);
    if (visible && document.activeElement !== viewport) {
      position = viewport.scrollLeft;
      gsap.ticker.add(advance);
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  observer.observe(viewport);
  viewport.addEventListener("focus", update);
  viewport.addEventListener("blur", update);

  return () => {
    gsap.ticker.remove(advance);
    size.disconnect();
    observer.disconnect();
    viewport.removeEventListener("focus", update);
    viewport.removeEventListener("blur", update);
    copy.remove();
  };
}

if (window.gsap && window.ScrollTrigger && window.SplitText) {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", animateTechnologies);
  media.add("(prefers-reduced-motion: no-preference)", () => {
    animateIntroduction();
    return animateReading();
  });
  media.add(
    "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)",
    animatePortrait,
  );
}
