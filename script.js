/* ==========================================================================
   GERMÁN LEONEL ROBLADILLO PACHECO - INTERACTIVE JAVASCRIPT
   Modern Neo-Brutalist & 3D Isometric Mechanics
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initGuitarSynth();
  initSoccerGame();
  initIsoLab();
  initTiltCards();
  initContactToast();
});

/* ==========================================================================
   1. THEME SWITCHER (DARK / LIGHT)
   ========================================================================== */
function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  
  const savedTheme = localStorage.getItem('german_portfolio_theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  const currentTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', currentTheme);
  updateThemeIcon(currentTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const activeTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('german_portfolio_theme', newTheme);
      updateThemeIcon(newTheme);
    });
  }

  function updateThemeIcon(theme) {
    if (!themeIcon) return;
    themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
  }
}

/* ==========================================================================
   2. GUITAR WEB AUDIO SYNTHESIZER
   ========================================================================== */
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playGuitarString(freq, duration = 1.2) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Oscillator with triangle wave for warm acoustic guitar tone
  const osc = ctx.createOscillator();
  const oscHarmonic = ctx.createOscillator();
  const gainNode = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, now);

  oscHarmonic.type = 'sine';
  oscHarmonic.frequency.setValueAtTime(freq * 2, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 4, now);
  filter.frequency.exponentialRampToValueAtTime(100, now + duration);

  // Pluck attack and exponential decay
  gainNode.gain.setValueAtTime(0.001, now);
  gainNode.gain.linearRampToValueAtTime(0.3, now + 0.015);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(filter);
  oscHarmonic.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start(now);
  oscHarmonic.start(now);
  osc.stop(now + duration);
  oscHarmonic.stop(now + duration);
}

function initGuitarSynth() {
  const stringRows = document.querySelectorAll('.g-string-row');
  const chordBtns = document.querySelectorAll('.btn-chord');

  const stringFrequencies = {
    'E2': 82.41,
    'A2': 110.00,
    'D3': 146.83,
    'G3': 196.00,
    'B3': 246.94,
    'E4': 329.63
  };

  const chords = {
    'C': [130.81, 164.81, 196.00, 261.63, 329.63],
    'G': [98.00, 123.47, 146.83, 196.00, 246.94, 392.00],
    'Am': [110.00, 164.81, 220.00, 261.63, 329.63],
    'F': [87.31, 130.81, 174.61, 220.00, 261.63, 349.23],
    'Em': [82.41, 123.47, 164.81, 196.00, 246.94, 329.63],
    'D': [146.83, 220.00, 293.66, 369.99]
  };

  stringRows.forEach(row => {
    const note = row.getAttribute('data-note');
    const trigger = () => {
      row.classList.add('active');
      playGuitarString(stringFrequencies[note] || 220);
      setTimeout(() => row.classList.remove('active'), 250);
    };

    row.addEventListener('click', trigger);
    row.addEventListener('mouseenter', (e) => {
      if (e.buttons === 1) trigger(); // Play if dragged across
    });
  });

  chordBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const chordName = btn.getAttribute('data-chord');
      const freqs = chords[chordName];
      if (!freqs) return;

      // Strum arpeggio
      freqs.forEach((freq, idx) => {
        setTimeout(() => {
          playGuitarString(freq, 1.4);
        }, idx * 45);
      });

      // Animate strings visually
      stringRows.forEach((row, i) => {
        setTimeout(() => {
          row.classList.add('active');
          setTimeout(() => row.classList.remove('active'), 200);
        }, i * 35);
      });
    });
  });
}

/* ==========================================================================
   3. SOCCER PENALTY KICK MINI-GAME
   ========================================================================== */
function initSoccerGame() {
  const ball = document.getElementById('soccer-ball');
  const goalNet = document.getElementById('soccer-goal-net');
  const scoreCounter = document.getElementById('soccer-score');
  const statusMsg = document.getElementById('soccer-msg');

  if (!ball || !scoreCounter) return;

  let goals = 0;
  let isKicking = false;

  ball.addEventListener('click', () => {
    if (isKicking) return;
    isKicking = true;

    // Randomize shot angle slightly (-25px to +25px)
    const randomOffset = Math.floor(Math.random() * 50) - 25;
    ball.style.transform = `translate(calc(-50% + ${randomOffset}px), -85px) scale(0.8) rotate(720deg)`;

    // Sound effect for kick
    playKickSound();

    setTimeout(() => {
      goals++;
      scoreCounter.textContent = goals;
      statusMsg.textContent = '¡GOLAZO! ⚽🔥';
      statusMsg.style.color = '#F5B92E';

      setTimeout(() => {
        ball.style.transform = 'translateX(-50%)';
        isKicking = false;
        statusMsg.textContent = '¡Haz clic para patear!';
        statusMsg.style.color = '#FFFFFF';
      }, 700);
    }, 400);
  });

  function playKickSound() {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.15);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }
}

/* ==========================================================================
   4. ISOMETRIC 3D LAB / PLAYGROUND
   ========================================================================== */
function initIsoLab() {
  const sandbox = document.getElementById('iso-sandbox');
  const btnAddBlock = document.getElementById('btn-add-block');
  const btnRandomColors = document.getElementById('btn-random-colors');
  const btnBounceBlocks = document.getElementById('btn-bounce-blocks');
  const btnResetLab = document.getElementById('btn-reset-lab');

  if (!sandbox) return;

  const palette = ['#1E5FC4', '#E23B2E', '#F2941E', '#F5B92E', '#10B981', '#8B5CF6'];
  const blockTypes = ['', 'tall', 'arch'];
  const icons = ['▲', '■', '●', '✦', '★', '◆'];

  function createBlock(type = '', color = null) {
    const block = document.createElement('div');
    const chosenColor = color || palette[Math.floor(Math.random() * palette.length)];
    const chosenType = type || blockTypes[Math.floor(Math.random() * blockTypes.length)];
    
    block.className = `sandbox-block ${chosenType}`;
    block.style.backgroundColor = chosenColor;
    block.textContent = icons[Math.floor(Math.random() * icons.length)];

    block.addEventListener('click', () => {
      // Cycle colors on click
      const currentBg = block.style.backgroundColor;
      const nextColor = palette[Math.floor(Math.random() * palette.length)];
      block.style.backgroundColor = nextColor;
      
      // Hop animation
      block.style.transform = 'translateY(-30px) scale(1.15) rotate(' + (Math.random() * 20 - 10) + 'deg)';
      setTimeout(() => {
        block.style.transform = '';
      }, 250);
    });

    return block;
  }

  if (btnAddBlock) {
    btnAddBlock.addEventListener('click', () => {
      if (sandbox.children.length < 10) {
        const newBlock = createBlock();
        sandbox.appendChild(newBlock);
        newBlock.style.transform = 'translateY(-40px) scale(0.5)';
        setTimeout(() => { newBlock.style.transform = ''; }, 50);
      }
    });
  }

  if (btnRandomColors) {
    btnRandomColors.addEventListener('click', () => {
      Array.from(sandbox.children).forEach(block => {
        const randomColor = palette[Math.floor(Math.random() * palette.length)];
        block.style.backgroundColor = randomColor;
      });
    });
  }

  if (btnBounceBlocks) {
    btnBounceBlocks.addEventListener('click', () => {
      Array.from(sandbox.children).forEach((block, idx) => {
        setTimeout(() => {
          block.style.transform = 'translateY(-28px) scale(1.1)';
          setTimeout(() => { block.style.transform = ''; }, 220);
        }, idx * 60);
      });
    });
  }

  if (btnResetLab) {
    btnResetLab.addEventListener('click', () => {
      sandbox.innerHTML = '';
      // Initial set
      const defaultBlocks = [
        { type: 'tall', color: '#1E5FC4' },
        { type: '', color: '#E23B2E' },
        { type: 'arch', color: '#F2941E' },
        { type: 'tall', color: '#F5B92E' },
        { type: '', color: '#1E5FC4' },
        { type: '', color: '#F2941E' }
      ];
      defaultBlocks.forEach(item => {
        sandbox.appendChild(createBlock(item.type, item.color));
      });
    });
  }

  // Add click events to initial blocks
  Array.from(sandbox.children).forEach(block => {
    block.addEventListener('click', () => {
      const nextColor = palette[Math.floor(Math.random() * palette.length)];
      block.style.backgroundColor = nextColor;
      block.style.transform = 'translateY(-30px) scale(1.15) rotate(' + (Math.random() * 20 - 10) + 'deg)';
      setTimeout(() => {
        block.style.transform = '';
      }, 250);
    });
  });
}

/* ==========================================================================
   5. BENTO CARD 3D TILT PHYSICS
   ========================================================================== */
function initTiltCards() {
  const cards = document.querySelectorAll('.bento-card, .digital-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;

      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate(-2px, -2px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ==========================================================================
   6. CONTACT TOAST & QUICK ACTIONS
   ========================================================================== */
function initContactToast() {
  const copyBtns = document.querySelectorAll('[data-copy]');
  const toast = document.getElementById('toast');

  copyBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const textToCopy = btn.getAttribute('data-copy');
      if (textToCopy) {
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast(`¡Copiado: ${textToCopy}!`);
        }).catch(() => {
          showToast(`Contacto: ${textToCopy}`);
        });
      }
    });
  });

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2600);
  }
}
