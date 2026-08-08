/**
 * Custom Magnetic Cursor & Hover States
 * Smooth lerp cursor with reactive expansion on interactive elements.
 */

export class CustomCursor {
  constructor() {
    this.dot = document.querySelector('.cursor-dot');
    this.aura = document.querySelector('.cursor-aura');
    this.x = -100;
    this.y = -100;
    this.auraX = -100;
    this.auraY = -100;
    this.targetX = -100;
    this.targetY = -100;
    this.isHovered = false;
    this.isClicking = false;

    this.init();
  }

  init() {
    // Only enable on desktop pointer devices
    if (!window.matchMedia('(pointer: fine)').matches) {
      if (this.dot) this.dot.style.display = 'none';
      if (this.aura) this.aura.style.display = 'none';
      return;
    }

    this.bindEvents();
    this.render();
  }

  bindEvents() {
    window.addEventListener('mousemove', (e) => {
      this.targetX = e.clientX;
      this.targetY = e.clientY;
    });

    window.addEventListener('mousedown', () => {
      this.isClicking = true;
      if (this.aura) this.aura.classList.add('clicking');
    });

    window.addEventListener('mouseup', () => {
      this.isClicking = false;
      if (this.aura) this.aura.classList.remove('clicking');
    });

    // Delegate hover detection
    document.addEventListener('mouseover', (e) => {
      const interactive = e.target.closest('a, button, .interactive, .identity-card, .menu-item, .nav-item, .progress-dot');
      if (interactive) {
        this.isHovered = true;
        if (this.aura) this.aura.classList.add('hovering');
        if (this.dot) this.dot.classList.add('hovering');
      }
    });

    document.addEventListener('mouseout', (e) => {
      const interactive = e.target.closest('a, button, .interactive, .identity-card, .menu-item, .nav-item, .progress-dot');
      if (interactive) {
        this.isHovered = false;
        if (this.aura) this.aura.classList.remove('hovering');
        if (this.dot) this.dot.classList.remove('hovering');
      }
    });
  }

  render() {
    // Direct position for dot
    this.x = this.targetX;
    this.y = this.targetY;

    // Smooth inertia for aura
    this.auraX += (this.targetX - this.auraX) * 0.15;
    this.auraY += (this.targetY - this.auraY) * 0.15;

    if (this.dot) {
      this.dot.style.transform = `translate3d(${this.x}px, ${this.y}px, 0)`;
    }

    if (this.aura) {
      this.aura.style.transform = `translate3d(${this.auraX}px, ${this.auraY}px, 0)`;
    }

    requestAnimationFrame(() => this.render());
  }
}
