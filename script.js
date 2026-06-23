const slides = Array.from(document.querySelectorAll(".slide"));
const dotNav = document.querySelector(".dot-nav");
const progressBar = document.querySelector(".progress-bar");
const prevButton = document.querySelector(".prev-button");
const nextButton = document.querySelector(".next-button");
const fullscreenButton = document.querySelector(".fullscreen-button");

let activeIndex = 0;

function createDots() {
  slides.forEach((slide, index) => {
    const dot = document.createElement("a");
    dot.href = `#${slide.id}`;
    dot.setAttribute("aria-label", `${index + 1}. ${slide.dataset.title}`);
    dot.addEventListener("click", (event) => {
      event.preventDefault();
      goToSlide(index);
    });
    dotNav.append(dot);
  });
}

function setActive(index) {
  activeIndex = Math.max(0, Math.min(slides.length - 1, index));
  document.querySelectorAll(".dot-nav a").forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === activeIndex);
  });

  const progress = slides.length <= 1 ? 1 : activeIndex / (slides.length - 1);
  progressBar.style.width = `${progress * 100}%`;
  prevButton.disabled = activeIndex === 0;
  nextButton.disabled = activeIndex === slides.length - 1;
}

function goToSlide(index) {
  const target = slides[Math.max(0, Math.min(slides.length - 1, index))];
  target.scrollIntoView({ behavior: "smooth", block: "start" });
}

function getClosestSlideIndex() {
  const viewportCenter = window.scrollY + window.innerHeight / 2;
  let closest = 0;
  let closestDistance = Number.POSITIVE_INFINITY;

  slides.forEach((slide, index) => {
    const center = slide.offsetTop + slide.offsetHeight / 2;
    const distance = Math.abs(center - viewportCenter);
    if (distance < closestDistance) {
      closest = index;
      closestDistance = distance;
    }
  });

  return closest;
}

function updateFromScroll() {
  setActive(getClosestSlideIndex());
}

function jumpToHash() {
  const id = window.location.hash.slice(1);
  if (!id) return;

  const target = document.getElementById(id);
  target?.scrollIntoView({ behavior: "auto", block: "start" });
}

function revealCurrentSlide() {
  const current = getClosestSlideIndex();
  slides[current]?.classList.add("is-visible");
  setActive(current);
}

function handleKeydown(event) {
  const keys = ["ArrowDown", "ArrowRight", "PageDown", "ArrowUp", "ArrowLeft", "PageUp", "Home", "End"];
  if (!keys.includes(event.key)) return;

  event.preventDefault();

  if (event.key === "Home") {
    goToSlide(0);
    return;
  }

  if (event.key === "End") {
    goToSlide(slides.length - 1);
    return;
  }

  const nextKeys = ["ArrowDown", "ArrowRight", "PageDown"];
  goToSlide(activeIndex + (nextKeys.includes(event.key) ? 1 : -1));
}

function setupRevealObserver() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    { threshold: 0.34 },
  );

  slides.forEach((slide) => observer.observe(slide));
}

function setupControls() {
  prevButton.addEventListener("click", () => goToSlide(activeIndex - 1));
  nextButton.addEventListener("click", () => goToSlide(activeIndex + 1));

  fullscreenButton.addEventListener("click", async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen?.();
      return;
    }

    await document.exitFullscreen?.();
  });

  window.addEventListener("keydown", handleKeydown);
  window.addEventListener("scroll", updateFromScroll, { passive: true });
  window.addEventListener("resize", updateFromScroll);
}

createDots();
setupRevealObserver();
setupControls();
jumpToHash();
revealCurrentSlide();
window.addEventListener("hashchange", () => {
  jumpToHash();
  revealCurrentSlide();
});
window.addEventListener("load", () => {
  jumpToHash();
  revealCurrentSlide();
});
requestAnimationFrame(revealCurrentSlide);
