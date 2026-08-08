/**
 * Dilshan Akhtar — Cinematic Portfolio Main Controller
 * Orchestrates Lenis smooth scroll, camera parallax, dust particles, audio, cursor, and dynamic UI.
 */

import Lenis from 'lenis';
import { PORTFOLIO_DATA } from './data/portfolioData.js';
import { DustParticles } from './fx/DustParticles.js';
import { CameraScroll } from './fx/CameraScroll.js';
import { CustomCursor } from './fx/Cursor.js';
import { SoundEngine } from './audio/SoundEngine.js';

class App {
  constructor() {
    this.lenis = null;
    this.soundEngine = new SoundEngine();
    this.dustParticles = null;
    this.cameraScroll = null;
    this.customCursor = null;
    this.activeSectionIndex = -1;

    this.init();
  }

  async init() {
    this.renderIdentities();
    this.renderProgressRail();
    this.renderDrawerMenu();
    this.renderFooter();

    this.setupSmoothScroll();
    this.setupVisualFX();
    this.setupIntersectionObservers();
    this.setupAudio();
    this.setupDrawer();
    this.setupCopyEmail();
    this.runLoaderSequence();
  }

  setupSmoothScroll() {
    this.lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
      infinite: false
    });

    const raf = (time) => {
      this.lenis.raf(time);
      requestAnimationFrame(raf);
    };

    requestAnimationFrame(raf);
  }

  setupVisualFX() {
    // Ambient dust particles canvas
    const canvas = document.getElementById('particles-canvas');
    if (canvas) {
      this.dustParticles = new DustParticles(canvas);
    }

    // Camera 3D scroll controller
    this.cameraScroll = new CameraScroll({
      heroSelector: '#hero',
      portraitSelector: '.hero-portrait-wrap',
      imageSelector: '.hero-portrait-img',
      spotlightSelector: '.hero-spotlight',
      contentSelector: '.hero-content',
      scrollCueSelector: '.hero-scroll-cue'
    });

    // Magnetic custom cursor
    this.customCursor = new CustomCursor();
  }

  getIconSvg(name) {
    switch (name) {
      case 'linkedin':
        return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`;
      case 'github':
        return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>`;
      case 'instagram':
        return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>`;
      case 'mail':
        return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`;
      case 'code':
        return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`;
      case 'image':
        return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`;
      default:
        return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>`;
    }
  }

  renderIdentities() {
    const container = document.getElementById('identities-list');
    if (!container) return;

    const html = PORTFOLIO_DATA.identities.map((item, idx) => {
      const isEven = idx % 2 === 1;
      const alignClass = isEven ? 'align-right' : 'align-left';

      const statsHtml = item.stats ? `
        <div class="card-stats-grid">
          ${item.stats.map(s => `
            <div class="stat-item">
              <span class="stat-value">${s.value}</span>
              <span class="stat-label">${s.label}</span>
            </div>
          `).join('')}
        </div>
      ` : '';

      const skillsHtml = item.skills ? `
        <div class="card-skills">
          ${item.skills.map(sk => `<span class="skill-pill">${sk}</span>`).join('')}
        </div>
      ` : '';

      const actionsHtml = item.actions ? `
        <div class="card-actions">
          ${item.actions.map(act => `
            <a href="${act.url}" target="_blank" rel="noopener noreferrer" class="${act.primary ? 'btn-action-primary' : 'btn-action-secondary'} interactive">
              ${this.getIconSvg(act.icon)}
              <span>${act.label}</span>
            </a>
          `).join('')}
        </div>
      ` : '';

      return `
        <section id="identity-${item.id}" class="identity-row ${alignClass}" data-index="${idx}" data-freq="${item.soundFreq}">
          <div class="identity-watermark-num">${item.number}</div>
          <div class="identity-card interactive">
            <div class="card-top-meta">
              <span class="card-num-badge">${item.number}</span>
              <span class="card-badge">${item.badge}</span>
            </div>
            <h2 class="card-title">${item.title}</h2>
            <h3 class="card-subtitle">${item.subtitle}</h3>
            <div class="card-divider"></div>
            <p class="card-description">${item.description}</p>
            <ul class="card-highlights">
              ${item.highlights.map(h => `<li>${h}</li>`).join('')}
            </ul>
            ${statsHtml}
            ${skillsHtml}
            ${actionsHtml}
          </div>
        </section>
      `;
    }).join('');

    container.innerHTML = html;
  }

  renderProgressRail() {
    const rail = document.getElementById('progress-rail');
    if (!rail) return;

    const html = PORTFOLIO_DATA.identities.map((item, idx) => `
      <div class="progress-dot interactive" data-target="identity-${item.id}" data-index="${idx}">
        <span class="progress-tooltip">${item.number} — ${item.navTitle}</span>
      </div>
    `).join('');

    rail.innerHTML = html;

    rail.querySelectorAll('.progress-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        const targetId = dot.getAttribute('data-target');
        const targetEl = document.getElementById(targetId);
        if (targetEl && this.lenis) {
          this.lenis.scrollTo(targetEl, { offset: -60, duration: 1.4 });
        }
      });
    });
  }

  renderDrawerMenu() {
    const grid = document.getElementById('drawer-grid');
    if (!grid) return;

    const html = PORTFOLIO_DATA.identities.map((item) => `
      <a href="#identity-${item.id}" class="drawer-item interactive" data-target="identity-${item.id}">
        <span class="drawer-item-num">${item.number}</span>
        <span class="drawer-item-title">${item.navTitle}</span>
        <span class="drawer-item-sub">${item.badge}</span>
      </a>
    `).join('');

    grid.innerHTML = html;

    grid.querySelectorAll('.drawer-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = item.getAttribute('data-target');
        const targetEl = document.getElementById(targetId);
        this.toggleDrawer(false);
        if (targetEl && this.lenis) {
          setTimeout(() => {
            this.lenis.scrollTo(targetEl, { offset: -60, duration: 1.4 });
          }, 300);
        }
      });
    });
  }

  renderFooter() {
    const emailText = document.getElementById('footer-email');
    if (emailText) {
      emailText.textContent = PORTFOLIO_DATA.profile.email;
    }
  }

  setupIntersectionObservers() {
    const cards = document.querySelectorAll('.identity-card');
    const sections = document.querySelectorAll('.identity-row');

    const cardObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    });

    cards.forEach(card => cardObserver.observe(card));

    // Section observer for progress rail active state & sound transitions
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const idx = parseInt(entry.target.getAttribute('data-index'), 10);
          const freq = parseFloat(entry.target.getAttribute('data-freq'));
          this.updateActiveProgress(idx);
          if (freq) {
            this.soundEngine.transitionToIdentity(freq);
          }
        }
      });
    }, {
      threshold: 0.4
    });

    sections.forEach(sec => sectionObserver.observe(sec));
  }

  updateActiveProgress(index) {
    this.activeSectionIndex = index;
    const dots = document.querySelectorAll('.progress-dot');
    dots.forEach((dot, idx) => {
      if (idx === index) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  }

  setupAudio() {
    const audioBtn = document.getElementById('audio-toggle');
    if (!audioBtn) return;

    audioBtn.addEventListener('click', () => {
      const isPlaying = this.soundEngine.toggleAudio();
      if (isPlaying) {
        audioBtn.classList.add('playing');
        audioBtn.querySelector('.audio-label').textContent = 'Sound ON';
      } else {
        audioBtn.classList.remove('playing');
        audioBtn.querySelector('.audio-label').textContent = 'Sound';
      }
    });

    // Subtle audio chime on hover
    document.querySelectorAll('.interactive').forEach(el => {
      el.addEventListener('mouseenter', () => {
        this.soundEngine.playHoverChime();
      });
    });
  }

  setupDrawer() {
    const menuBtn = document.getElementById('menu-toggle');
    const drawer = document.getElementById('drawer-menu');
    const closeBtn = document.getElementById('drawer-close');

    if (!menuBtn || !drawer) return;

    menuBtn.addEventListener('click', () => {
      const isOpen = drawer.classList.contains('open');
      this.toggleDrawer(!isOpen);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.toggleDrawer(false);
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        this.toggleDrawer(false);
      }
    });
  }

  toggleDrawer(open) {
    const menuBtn = document.getElementById('menu-toggle');
    const drawer = document.getElementById('drawer-menu');
    if (!menuBtn || !drawer) return;

    if (open) {
      drawer.classList.add('open');
      menuBtn.classList.add('active');
      if (this.lenis) this.lenis.stop();
    } else {
      drawer.classList.remove('open');
      menuBtn.classList.remove('active');
      if (this.lenis) this.lenis.start();
    }
  }

  setupCopyEmail() {
    const copyBtn = document.getElementById('copy-email-btn');
    const toast = document.getElementById('toast');
    if (!copyBtn) return;

    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(PORTFOLIO_DATA.profile.email);
        if (toast) {
          toast.textContent = '✓ Email copied to clipboard';
          toast.classList.add('show');
          setTimeout(() => {
            toast.classList.remove('show');
          }, 2500);
        }
      } catch (err) {
        console.error('Failed to copy email:', err);
      }
    });
  }

  runLoaderSequence() {
    const loader = document.getElementById('loader-screen');
    const bar = document.getElementById('loader-bar');
    if (!loader || !bar) return;

    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 12) + 8;
      if (progress >= 100) {
        progress = 100;
        bar.style.width = '100%';
        clearInterval(interval);

        setTimeout(() => {
          loader.classList.add('hidden');
        }, 400);
      } else {
        bar.style.width = `${progress}%`;
      }
    }, 45);
  }
}

// Instantiate on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new App();
});
