/**
 * Volumetric Dust & Light Mote Particle System
 * 60fps lightweight canvas rendering subtle floating dust motes caught in the spotlight beam.
 */

export class DustParticles {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.particleCount = 65;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.animationFrameId = null;
    this.mouseX = this.width / 2;
    this.mouseY = this.height / 2;
    this.targetMouseX = this.width / 2;
    this.targetMouseY = this.height / 2;

    this.init();
  }

  init() {
    this.resize();
    this.createParticles();
    this.bindEvents();
    this.render();
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.scale(this.dpr, this.dpr);

    // Adjust particle count for screen size
    this.particleCount = this.width < 768 ? 35 : 70;
  }

  createParticles() {
    this.particles = [];
    for (let i = 0; i < this.particleCount; i++) {
      this.particles.push(this.spawnParticle(true));
    }
  }

  spawnParticle(randomY = false) {
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : this.height + 10,
      size: Math.random() * 1.8 + 0.6,
      speedY: -(Math.random() * 0.4 + 0.15),
      speedX: (Math.random() - 0.5) * 0.25,
      opacity: Math.random() * 0.5 + 0.15,
      maxOpacity: Math.random() * 0.6 + 0.2,
      fadeSpeed: Math.random() * 0.005 + 0.002,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: Math.random() * 0.02 + 0.01,
      // Spotlight sensitivity
      inSpotlightFactor: 1
    };
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.resize();
      this.createParticles();
    });

    window.addEventListener('mousemove', (e) => {
      this.targetMouseX = e.clientX;
      this.targetMouseY = e.clientY;
    });
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    // Smooth mouse interpolation
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

    const centerX = this.width / 2;
    const spotlightTopY = 0;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];

      p.wobble += p.wobbleSpeed;
      p.x += p.speedX + Math.sin(p.wobble) * 0.3;
      p.y += p.speedY;

      // Calculate distance from center spotlight cone
      const distFromCenter = Math.abs(p.x - centerX);
      const coneWidthAtY = 220 + (p.y / this.height) * (this.width * 0.6);
      const isInsideSpotlight = distFromCenter < coneWidthAtY;

      // Spotlight glow enhancement
      const spotlightFactor = isInsideSpotlight ? 1.4 : 0.6;
      p.inSpotlightFactor += (spotlightFactor - p.inSpotlightFactor) * 0.05;

      // Interactive gentle mouse deflection
      const dx = p.x - this.mouseX;
      const dy = p.y - this.mouseY;
      const mouseDist = Math.sqrt(dx * dx + dy * dy);
      if (mouseDist < 120) {
        const force = (120 - mouseDist) / 120;
        p.x += (dx / mouseDist) * force * 1.5;
        p.y += (dy / mouseDist) * force * 1.5;
      }

      // Render glowing mote
      const currentAlpha = Math.min(p.opacity * p.inSpotlightFactor, 0.85);

      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

      // Warm amber-gold tint for particles in the light cone
      const gradient = this.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.2);
      gradient.addColorStop(0, `rgba(235, 195, 145, ${currentAlpha})`);
      gradient.addColorStop(0.6, `rgba(215, 175, 125, ${currentAlpha * 0.5})`);
      gradient.addColorStop(1, `rgba(200, 160, 110, 0)`);

      this.ctx.fillStyle = gradient;
      this.ctx.fill();
      this.ctx.restore();

      // Recycle particles
      if (p.y < -20 || p.x < -30 || p.x > this.width + 30) {
        this.particles[i] = this.spawnParticle(false);
      }
    }

    this.animationFrameId = requestAnimationFrame(() => this.render());
  }

  destroy() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }
}
