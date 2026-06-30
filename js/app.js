/* ============================================================
   APP - Sistema MULTI-SCORE: 4 premios, 100 pts cada uno
   ============================================================ */

(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);

  // ---- Premios ganables (isWin === true) ----
  const WINNING_PRIZES = PRIZES.filter(p => p.isWin);
  // Solo labels únicos (Llavero Exclusivo, 5% OFF, 10% OFF, Envío Gratis)
  const LABELS = WINNING_PRIZES.map((p) => p.label);

  // ---- Estado ----
  const INIT_SCORES = {};
  WINNING_PRIZES.forEach((p) => { INIT_SCORES[p.label] = 0; });

  const state = {
    scores: { ...INIT_SCORES },
    spinsToday: 5,
    maxDailySpins: 5,
    hasWonToday: false,
    currentPrize: null,
    currentCode: null,
  };

  // ---- Variables de sonido para evitar duplicados ----
  var _lastWinTime = 0;

  // ---- DOM ----
  const canvas = $('#wheelCanvas');
  const spinBtn = $('#spinBtn');
  const spinsDots = $('#spinsDots');
  const sidebarTracks = $('#sidebarTracks');
  const noSpinsMsg = $('#noSpinsMessage');
  const prizeModal = $('#prizeModal');
  const closeBtn = $('#closeBtn');
  const copyBtn = $('#copyBtn');
  const modalTitle = $('#modalTitle');
  const modalGraphic = $('#modalGraphic');
  const modalDesc = $('#modalDescription');
  const modalPrizeLabel = $('#modalPrizeLabel');
  const modalPrizeDesc = $('#modalPrizeDesc');
  const modalCodeSection = $('#modalCodeSection');
  const modalCode = $('#modalCode');
  const pointToast = $('#pointToast');

  // ---- Instancias ----
  const wheel = new Wheel(canvas, PRIZES);

  // ---- Construir sidebar dinámicamente ----
  function buildSidebar() {
    sidebarTracks.innerHTML = '';
    WINNING_PRIZES.forEach((prize) => {
      const track = document.createElement('div');
      track.className = 'score-track';
      track.dataset.label = prize.label;
      track.innerHTML =
        '<div class="track-header">' +
        '<span class="track-emoji">' + prize.emoji + '</span>' +
        '<span class="track-label">' + prize.label + '</span>' +
        '<span class="track-value" data-track-value="' + prize.label + '">0</span>' +
        '</div>' +
        '<div class="track-bar-bg">' +
        '<div class="track-bar-fill" data-track-fill="' + prize.label + '" style="width: 0%"></div>' +
        '</div>';
      sidebarTracks.appendChild(track);
    });
  }

  // ---- Confetti ----
  function Confetti(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.p = [];
    this.going = false;
    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  Confetti.prototype._resize = function () {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  };
  Confetti.prototype.fire = function () {
    var colors = ['#4D5C04', '#7A8C30', '#F78DA7', '#FFCEE8', '#C0D070', '#FFFFFF'];
    for (var i = 0; i < 100; i++) {
      this.p.push({
        x: window.innerWidth / 2 + (Math.random() - 0.5) * 300,
        y: window.innerHeight / 2 - 80,
        vx: (Math.random() - 0.5) * 10,
        vy: -Math.random() * 12 - 3,
        s: Math.random() * 7 + 3,
        c: colors[Math.floor(Math.random() * colors.length)],
        r: Math.random() * 360,
        rs: (Math.random() - 0.5) * 8,
        o: 1,
        t: Math.random() > 0.5 ? 'r' : 'c',
      });
    }
    if (!this.going) this._run();
  };
  Confetti.prototype._run = function () {
    this.going = true;
    var ctx = this.ctx;
    var cw = this.canvas.width;
    var ch = this.canvas.height;
    ctx.clearRect(0, 0, cw, ch);
    this.p = this.p.filter(function (pt) {
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.22;
      pt.r += pt.rs;
      pt.o -= 0.003;
      pt.vx *= 0.99;
      if (pt.y > ch + 40 || pt.o <= 0) return false;
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate((pt.r * Math.PI) / 180);
      ctx.globalAlpha = Math.max(0, pt.o);
      ctx.fillStyle = pt.c;
      if (pt.t === 'r') ctx.fillRect(-pt.s / 2, -pt.s / 4, pt.s, pt.s / 2);
      else {
        ctx.beginPath();
        ctx.arc(0, 0, pt.s / 2, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.restore();
      return true;
    });
    if (this.p.length) requestAnimationFrame(function () { this._run(); }.bind(this));
    else { this.going = false; ctx.clearRect(0, 0, cw, ch); }
  };

  var confetti = null;
  function getConfetti() {
    if (!confetti) {
      var canvas = $('#confettiCanvas');
      if (canvas) confetti = new Confetti(canvas);
    }
    return confetti;
  }

  // ---- Toast flotante ----
  var toastTimer = null;
  function showToast(msg) {
    pointToast.textContent = msg;
    pointToast.classList.remove('hidden');
    // re-trigger animation
    pointToast.style.animation = 'none';
    pointToast.offsetHeight;
    pointToast.style.animation = '';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      pointToast.classList.add('hidden');
    }, 1500);
  }

  function playWinEffect() {
    try {
      var now = Date.now();
      if (now - _lastWinTime < 800) return;
      _lastWinTime = now;
      // Confetti
      try {
        var c = getConfetti();
        if (c) c.fire();
      } catch (_) { /* confetti opcional */ }
      // Sonido
      try { SoundManager.win(); } catch (_) {}
    } catch (_) {}
  }

  function showCelebration(prize) {
    pointToast.textContent = '🎉 ¡FELICIDADES! 🎉\n¡+' + prize.emoji + ' ' + prize.label + '!';
    pointToast.style.background = 'linear-gradient(135deg, #4D5C04, #7A8C30, #C89050)';
    pointToast.style.color = '#FFF';
    pointToast.style.fontSize = '1.1rem';
    pointToast.style.padding = '18px 32px';
    pointToast.style.borderRadius = '16px';
    pointToast.style.boxShadow = '0 8px 32px rgba(77,92,4,0.3), 0 0 0 3px rgba(247,141,167,0.3)';
    pointToast.style.textAlign = 'center';
    pointToast.style.lineHeight = '1.4';
    pointToast.style.whiteSpace = 'pre-line';
    pointToast.classList.remove('hidden');
    pointToast.style.animation = 'none';
    pointToast.offsetHeight;
    pointToast.style.animation = 'toast-celebrate 2s ease-out forwards';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      pointToast.classList.add('hidden');
      // Restore default styles
      pointToast.style.background = '';
      pointToast.style.color = '';
      pointToast.style.fontSize = '';
      pointToast.style.padding = '';
      pointToast.style.borderRadius = '';
      pointToast.style.boxShadow = '';
      pointToast.style.textAlign = '';
      pointToast.style.lineHeight = '';
      pointToast.style.whiteSpace = '';
    }, 2500);

    // Confetti + sonido de victoria
    playWinEffect();
  }

  // ---- Estado desde localStorage ----
  function loadState() {
    try {
      var raw = localStorage.getItem('mg_ruleta');
      if (!raw) return;
      var d = JSON.parse(raw);
      var today = new Date().toDateString();
if (d.date === today) {
      state.spinsToday = d.spinsToday !== undefined && d.spinsToday !== null ? d.spinsToday : state.maxDailySpins;
      state.hasWonToday = d.hasWonToday || false;
      } else {
        state.spinsToday = state.maxDailySpins;
        state.hasWonToday = false;
      }
      // Cargar scores guardados (aceptar cualquier label que exista)
      if (d.scores) {
        LABELS.forEach(function (l) {
          state.scores[l] = d.scores[l] || 0;
        });
      }
      // Safety: ningún score puede ser >= 100 (no debería pasar, pero por si acaso)
      LABELS.forEach(function (l) {
        if (state.scores[l] >= 100) state.scores[l] = 0;
      });
    } catch (_) {}
  }

  function saveState() {
    try {
      var data = {
        date: new Date().toDateString(),
        spinsToday: state.spinsToday,
        hasWonToday: state.hasWonToday,
        scores: {},
      };
      LABELS.forEach(function (l) {
        data.scores[l] = state.scores[l];
      });
      localStorage.setItem('mg_ruleta', JSON.stringify(data));
    } catch (_) {}
  }

  // ---- UI Updates ----
  function updateScoresUI() {
    WINNING_PRIZES.forEach(function (prize) {
      var score = state.scores[prize.label] || 0;
      var valueEl = document.querySelector(
        '[data-track-value="' + prize.label + '"]'
      );
      var fillEl = document.querySelector(
        '[data-track-fill="' + prize.label + '"]'
      );
      if (valueEl) valueEl.textContent = score;
      if (fillEl) {
        var pct = Math.min(100, (score / 100) * 100);
        fillEl.style.width = pct + '%';
        fillEl.classList.toggle('high', score >= 75);
      }
    });
  }

  function updateSpinsUI() {
    var dots = spinsDots.querySelectorAll('.dot');
    // Mostrar dots según giros restantes (máximo 5)
    var remaining = Math.max(0, Math.min(state.spinsToday, state.maxDailySpins));
    dots.forEach(function (d, i) {
      d.classList.toggle('active', i < remaining);
    });

    if (state.hasWonToday) {
      spinBtn.disabled = true;
      noSpinsMsg.classList.remove('hidden');
      noSpinsMsg.querySelector('.no-spins-icon').textContent = '🏆';
      noSpinsMsg.querySelector('.no-spins-text').textContent =
        '¡Llegaste a 100 puntos hoy!';
      noSpinsMsg.querySelector('.no-spins-sub').textContent =
        'Reclama tu premio arriba';
    } else if (state.spinsToday <= 0) {
      spinBtn.disabled = true;
      noSpinsMsg.classList.remove('hidden');
      noSpinsMsg.querySelector('.no-spins-icon').textContent = '⏰';
      noSpinsMsg.querySelector('.no-spins-text').textContent =
        'Sin giros por hoy';
      noSpinsMsg.querySelector('.no-spins-sub').textContent =
        'Vuelve mañana';
    } else {
      spinBtn.disabled = false;
      spinBtn.classList.remove('loading');
      noSpinsMsg.classList.add('hidden');
    }
    saveState();
  }

  // ---- Modal ----
  function showPrizeModal(prize) {
    modalGraphic.textContent = prize.emoji;
    modalTitle.textContent = '¡Ganaste ' + prize.label + '!';
    modalDesc.textContent = 'Llegaste a 100 puntos. ¡Felicidades!';
    modalPrizeLabel.textContent = prize.label;
    modalPrizeDesc.textContent = prize.description;

    if (prize.isWin && prize.code) {
      var code = generateCode(prize.code);
      modalCode.textContent = code;
      modalCodeSection.classList.remove('hidden');
      state.currentCode = code;
    } else {
      modalCodeSection.classList.add('hidden');
      state.currentCode = null;
    }

    state.currentPrize = prize;
    prizeModal.classList.remove('hidden');
  }

  function closeModal() {
    prizeModal.classList.add('hidden');
  }

  // ---- GIRAR ----
function handleSpin() {
    if (wheel.isSpinning || state.hasWonToday || state.spinsToday <= 0) return;

    state.spinsToday--;
    updateSpinsUI();

    var prize = selectPrize();
    var prizeIndex = PRIZES.indexOf(prize);

    spinBtn.disabled = true;
    spinBtn.classList.add('loading');

    wheel.spin(prizeIndex, function () {
      try {
        spinBtn.classList.remove('loading');

        if (prize.isWin) {
          state.scores[prize.label] = (state.scores[prize.label] || 0) + 1;
          var newScore = state.scores[prize.label];
          updateScoresUI();
          showCelebration(prize);
          saveState();

          if (newScore >= 100) {
            state.hasWonToday = true;
            LABELS.forEach(function (l) { state.scores[l] = 0; });
            updateScoresUI();
            saveState();
            playWinEffect();
            showPrizeModal(prize);
            return; // updateSpinsUI se llama abajo en finally
          }
          // Punto normal - showCelebration ya disparó confetti+win
        } else {
          try { SoundManager.lose(); } catch (_) {}
          showToast('¡Sigue intentando!');
        }
      } catch (e) {
        console.warn('Error en callback de giro:', e);
      } finally {
        // SIEMPRE re-habilitar la UI de giros
        updateSpinsUI();
      }
    });
  }

  // ---- Copiar ----
  function handleCopy() {
    var code = modalCode.textContent;
    if (!code) return;
    navigator.clipboard.writeText(code).then(function () {
      copyBtn.textContent = '✅';
      setTimeout(function () {
        copyBtn.textContent = '📋';
      }, 2000);
    }).catch(function () {
      var r = document.createRange();
      r.selectNodeContents(modalCode);
      var s = window.getSelection();
      s.removeAllRanges();
      s.addRange(r);
    });
  }

  // ---- Intro spin (decorativo al iniciar) ----
  function doIntroSpin() {
    if (state.hasWonToday || state.spinsToday <= 0) return;
    spinBtn.disabled = true;
    var idx = Math.floor(Math.random() * PRIZES.length);
    wheel.spin(idx, function () {
      spinBtn.disabled = false;
      updateSpinsUI();
    });
  }

  // ---- Eventos ----
  spinBtn.addEventListener('click', handleSpin);
  copyBtn.addEventListener('click', handleCopy);
  closeBtn.addEventListener('click', closeModal);
  document.querySelector('.modal-backdrop').addEventListener('click', closeModal);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

  // ---- Init ----
  buildSidebar();
  loadState();
  updateScoresUI();
  updateSpinsUI();

  // Intro spin después de 600ms para que todo cargue
  setTimeout(doIntroSpin, 600);

  console.log('✨ MG Ruleta Multi-Score lista');
  console.log('🏆 Premios:', LABELS);
  console.log('📊 Scores:', JSON.stringify(state.scores));
  console.log('🎯 Giros:', state.spinsToday);
})();
