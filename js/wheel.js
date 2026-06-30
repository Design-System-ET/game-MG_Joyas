/* ============================================================
   RULETA MG JOYAS - Diseño elegante tipo esfera de reloj
   Sin desbordamiento de texto, minimal, moderno
   ============================================================ */

class Wheel {
  constructor(canvas, prizes) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.prizes = prizes;
    this.currentRotation = 0;
    this.isSpinning = false;
    this.size = 0;
    this.dpr = 0;
    this._initSize();
    this._draw();
    window.addEventListener('resize', () => requestAnimationFrame(() => this._initSize()));
  }

  _initSize() {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = window.devicePixelRatio || 1;
    this.size = Math.min(rect.width, 440);
    if (this.size <= 0) this.size = 300;
    this.canvas.width = this.size * this.dpr;
    this.canvas.height = this.size * this.dpr;
    this.canvas.style.width = `${this.size}px`;
    this.canvas.style.height = `${this.size}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this._draw();
  }

  draw(rotation = this.currentRotation) {
    this.currentRotation = rotation;
    this._draw();
  }

  _getTotalWeight() {
    return this.prizes.reduce((s, p) => s + p.weight, 0);
  }

  _shortLabel(label) {
    if (label === 'Intenta de Nuevo') return 'SIGUE';
    return label;
  }

  _draw() {
    const ctx = this.ctx;
    const s = this.size;
    const cx = s / 2;
    const cy = s / 2;
    const R = s / 2 - 4;
    const total = this._getTotalWeight();

    ctx.clearRect(0, 0, s, s);

    // ================================
    //  SOMBRA
    // ================================
    ctx.save();
    const sh = ctx.createRadialGradient(cx, cy + 6, 0, cx, cy + 6, R + 6);
    sh.addColorStop(0, 'rgba(77,92,4,0.10)');
    sh.addColorStop(0.5, 'rgba(77,92,4,0.04)');
    sh.addColorStop(1, 'rgba(77,92,4,0)');
    ctx.beginPath();
    ctx.ellipse(cx, cy + 10, R * 0.9, R * 0.14, 0, 0, 2 * Math.PI);
    ctx.fillStyle = sh;
    ctx.fill();
    ctx.restore();

    // ================================
    //  FONDO BLANCO
    // ================================
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 2 * Math.PI);
    ctx.fillStyle = '#FDFCFA';
    ctx.fill();
    ctx.restore();

    // ================================
    //  ANILLO EXTERIOR FINO (verde)
    // ================================
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 2 * Math.PI);
    ctx.strokeStyle = '#4D5C04';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Anillo interior finito
    const innerR = R - 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(77,92,4,0.08)';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    ctx.restore();

    // ================================
    //  SEGMENTOS (colores planos con luz sutil)
    // ================================
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((this.currentRotation * Math.PI) / 180);

    let ang = -Math.PI / 2;

    this.prizes.forEach((prize) => {
      const slice = (prize.weight / total) * 2 * Math.PI;
      const mid = ang + slice / 2;

      // Base del segmento
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, innerR - 2, ang + 0.008, ang + slice - 0.008);
      ctx.closePath();

      const grad = ctx.createRadialGradient(
        Math.cos(mid) * 8 - 12, Math.sin(mid) * 8 - 12, 0,
        0, 0, innerR
      );
      grad.addColorStop(0, this._lighten(prize.color, 18));
      grad.addColorStop(0.5, prize.color);
      grad.addColorStop(1, this._darken(prize.color, 12));

      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();

      // Separador fino
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(innerR * Math.cos(ang), innerR * Math.sin(ang));
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 0.5;
      ctx.stroke();
      ctx.restore();

      // TEXTO centrado, sin desbordamiento
      ctx.save();
      ctx.rotate(mid);

      const label = this._shortLabel(prize.label);
      const fs = label === 'SIGUE' ? Math.max(7, s * 0.026) : Math.max(8, s * 0.032);
      ctx.font = `600 ${fs}px 'Montserrat', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Sombra
      ctx.shadowColor = 'rgba(0,0,0,0.08)';
      ctx.shadowBlur = 1;
      ctx.shadowOffsetX = 0.3;
      ctx.shadowOffsetY = 0.3;
      ctx.fillStyle = prize.textColor;
      ctx.fillText(label, innerR * 0.46, 0);

      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      ctx.fillText(label, innerR * 0.46, 0);

      ctx.restore();

      ang += slice;
    });

    ctx.restore();

    // ================================
    //  PUNTOS ENTRE SEGMENTOS
    // ================================
    let dotAng = -Math.PI / 2;
    this.prizes.forEach((prize) => {
      const slice = (prize.weight / total) * 2 * Math.PI;
      const dx = (innerR - 2) * Math.cos(dotAng);
      const dy = (innerR - 2) * Math.sin(dotAng);

      ctx.save();
      const dg = ctx.createRadialGradient(dx - 0.5, dy - 0.5, 0, dx, dy, 2);
      dg.addColorStop(0, '#FFFFFF');
      dg.addColorStop(0.3, '#7A8C30');
      dg.addColorStop(1, '#2A3400');
      ctx.beginPath();
      ctx.arc(dx, dy, 1.8, 0, 2 * Math.PI);
      ctx.fillStyle = dg;
      ctx.fill();
      ctx.restore();

      dotAng += slice;
    });

    // ================================
    //  ARO INTERIOR DELGADO
    // ================================
    const midRib = s * 0.14;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, midRib, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(77,92,4,0.06)';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    ctx.restore();

    // ================================
    //  HUB CENTRAL MINIMAL
    // ================================
    const hubR = s * 0.075;

    ctx.save();
    const hg = ctx.createRadialGradient(cx - hubR*0.2, cy - hubR*0.3, 0, cx, cy, hubR);
    hg.addColorStop(0, '#C0D070');
    hg.addColorStop(0.3, '#7A8C30');
    hg.addColorStop(0.7, '#4D5C04');
    hg.addColorStop(1, '#2A3400');
    ctx.beginPath();
    ctx.arc(cx, cy, hubR, 0, 2 * Math.PI);
    ctx.fillStyle = hg;
    ctx.fill();
    ctx.restore();

    // Punto rosa central
    const dotR = s * 0.025;
    ctx.save();
    const cd = ctx.createRadialGradient(
      cx - dotR*0.2, cy - dotR*0.3, 0, cx, cy, dotR
    );
    cd.addColorStop(0, '#FFFFFF');
    cd.addColorStop(0.3, '#FFD8E0');
    cd.addColorStop(0.7, '#F78DA7');
    cd.addColorStop(1, '#D06078');
    ctx.beginPath();
    ctx.arc(cx, cy, dotR, 0, 2 * Math.PI);
    ctx.fillStyle = cd;
    ctx.fill();
    ctx.restore();

    // ================================
    //  ILUMINACIÓN GLOBAL SUTIL
    // ================================
    ctx.save();
    const gl = ctx.createRadialGradient(
      cx - R*0.3, cy - R*0.3, 0,
      cx - R*0.3, cy - R*0.3, R*0.6
    );
    gl.addColorStop(0, 'rgba(255,255,255,0.05)');
    gl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 2 * Math.PI);
    ctx.fillStyle = gl;
    ctx.fill();
    ctx.restore();
  }

  // ================================
  //  GIRO (velocidad constante)
  // ================================
  spin(prizeIndex, onComplete) {
    if (this.isSpinning) return;
    this.isSpinning = true;

    // Normalizar rotación acumulada para delta consistente
    this.currentRotation = this.currentRotation % 360;

    const prize = this.prizes[prizeIndex];
    if (!prize) { this.isSpinning = false; return; }

    const total = this._getTotalWeight();
    let cum = 0;
    for (let i = 0; i < prizeIndex; i++)
      cum += (this.prizes[i].weight / total) * 360;
    const segA = (prize.weight / total) * 360;
    const startA = cum;

    // Posición ALEATORIA dentro del segmento del premio (10% - 90%)
    const randomOffset = Math.random() * segA * 0.8 + segA * 0.1;
    const targetAngle = startA + randomOffset;

    // Rotación NECESARIA para llevar targetAngle al puntero (arriba/0°)
    const targetRotation = (360 - targetAngle) % 360;

    // Vueltas aleatorias (5-10) para sensación realista
    const extraSpins = 5 + Math.floor(Math.random() * 6);
    const target = targetRotation + extraSpins * 360;
    let tr = target;
    if (tr <= this.currentRotation) tr += 360;

    const start = this.currentRotation;
    const delta = tr - start;
    const dur = 2500;
    const t0 = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 4);

    // Tick segment tracking
    const segSize = 360 / 60;
    let lastTickSeg = Math.floor((this.currentRotation % 360) / segSize);

    SoundManager.click();

    const anim = (now) => {
      const elapsed = now - t0;
      const p = Math.min(elapsed / dur, 1);
      this.currentRotation = start + delta * ease(p);

      // Tick cada ~6°
      const curSeg = Math.floor((this.currentRotation % 360) / segSize);
      if (curSeg !== lastTickSeg) {
        lastTickSeg = curSeg;
        SoundManager.tick();
      }

      this._draw();
      if (p < 1) requestAnimationFrame(anim);
      else {
        this.currentRotation = tr;
        this._draw();
        this.isSpinning = false;
        if (onComplete) onComplete();
      }
    };
    requestAnimationFrame(anim);
  }

  _lighten(h, p) {
    const n = parseInt(h.replace('#',''), 16);
    const a = Math.round(2.55 * p);
    return `rgb(${Math.min(255,(n>>16)+a)},${Math.min(255,((n>>8)&0xFF)+a)},${Math.min(255,(n&0xFF)+a)})`;
  }
  _darken(h, p) {
    const n = parseInt(h.replace('#',''), 16);
    const a = Math.round(2.55 * p);
    return `rgb(${Math.max(0,(n>>16)-a)},${Math.max(0,((n>>8)&0xFF)-a)},${Math.max(0,(n&0xFF)-a)})`;
  }
}
