/**
 * Cinematic Camera Scroll & Parallax Controller
 * Maps scroll percentage to 3D perspective camera transforms (scale, tilt, orbit, dolly).
 */

export class CameraScroll {
  constructor(options = {}) {
    this.heroSection = document.querySelector(options.heroSelector || '#hero');
    this.portraitContainer = document.querySelector(options.portraitSelector || '.hero-portrait-wrap');
    this.portraitImage = document.querySelector(options.imageSelector || '.hero-portrait-img');
    this.spotlightEl = document.querySelector(options.spotlightSelector || '.hero-spotlight');
    this.heroContent = document.querySelector(options.contentSelector || '.hero-content');
    this.scrollCue = document.querySelector(options.scrollCueSelector || '.hero-scroll-cue');

    this.mouseX = 0;
    this.mouseY = 0;
    this.targetMouseX = 0;
    this.targetMouseY = 0;
    this.scrollProgress = 0;
    this.targetScrollProgress = 0;

    this.init();
  }

  init() {
    if (!this.heroSection || !this.portraitImage) return;

    this.bindEvents();
    this.tick();
  }

  bindEvents() {
    window.addEventListener('mousemove', (e) => {
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      this.targetMouseX = (e.clientX - centerX) / centerX; // -1 to 1
      this.targetMouseY = (e.clientY - centerY) / centerY; // -1 to 1
    });

    window.addEventListener('scroll', () => {
      this.updateScrollProgress();
    }, { passive: true });

    this.updateScrollProgress();
  }

  updateScrollProgress() {
    if (!this.heroSection) return;

    const rect = this.heroSection.getBoundingClientRect();
    const totalHeight = this.heroSection.offsetHeight - window.innerHeight;
    if (totalHeight <= 0) return;

    const scrolled = -rect.top;
    const progress = Math.max(0, Math.min(1, scrolled / totalHeight));
    this.targetScrollProgress = progress;
  }

  tick() {
    // Smooth lerp for mouse and scroll
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.06;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.06;
    this.scrollProgress += (this.targetScrollProgress - this.scrollProgress) * 0.08;

    const p = this.scrollProgress;

    // Camera push-in metrics:
    // Scale: 1.0 -> 1.22
    const scale = 1.0 + p * 0.22;

    // Vertical dolly drift:
    const translateY = -(p * 45);

    // Subtle 3D camera tilt + mouse orbit:
    const rotateY = (this.mouseX * 3.5) + (Math.sin(p * Math.PI) * 1.5);
    const rotateX = -(this.mouseY * 2.5) + (p * 2.0);

    // Apply 3D transform to hero portrait
    if (this.portraitContainer) {
      this.portraitContainer.style.transform = `
        perspective(1200px)
        scale(${scale})
        translate3d(${this.mouseX * 8}px, ${translateY + this.mouseY * 6}px, 0)
        rotateY(${rotateY}deg)
        rotateX(${rotateX}deg)
      `;
    }

    // Dynamic Spotlight following
    if (this.spotlightEl) {
      const spotX = 50 + (this.mouseX * 6);
      const spotY = 28 + (this.mouseY * 4) + (p * 10);
      const spotIntensity = 0.95 - (p * 0.35);
      this.spotlightEl.style.background = `
        radial-gradient(
          circle 650px at ${spotX}% ${spotY}%,
          rgba(235, 185, 135, ${0.28 * spotIntensity}) 0%,
          rgba(180, 130, 85, ${0.12 * spotIntensity}) 35%,
          rgba(10, 15, 25, 0.02) 70%,
          transparent 100%
        )
      `;
    }

    // Hero Text Fade & Blur as user scrolls deeper
    if (this.heroContent) {
      const textProgress = Math.max(0, Math.min(1, p * 1.6));
      const opacity = 1 - textProgress;
      const blur = textProgress * 14;
      const textY = -(textProgress * 60);

      this.heroContent.style.opacity = `${opacity}`;
      this.heroContent.style.filter = `blur(${blur}px)`;
      this.heroContent.style.transform = `translateY(${textY}px)`;
      this.heroContent.style.pointerEvents = opacity < 0.1 ? 'none' : 'auto';
    }

    // Scroll Cue Fade
    if (this.scrollCue) {
      const cueOpacity = Math.max(0, 1 - (p * 4));
      this.scrollCue.style.opacity = `${cueOpacity}`;
    }

    requestAnimationFrame(() => this.tick());
  }
}
