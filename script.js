let zIndex = 10;
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
  }
}

function playSound(f1, f2) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(f1, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(f2, audioCtx.currentTime + 0.15);
  gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.15);
}

setTimeout(() => {
  document.getElementById('boot').style.display = 'none';
}, 2000);

function updateClock() {
  const now = new Date();
  document.getElementById('clock').innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
setInterval(updateClock, 1000);
updateClock();

function toggleStart() {
  const m = document.getElementById('start-menu');
  m.style.display = m.style.display === 'flex' ? 'none' : 'flex';
}

function closeStart() {
  document.getElementById('start-menu').style.display = 'none';
}

function openWin(id) {
  const w = document.getElementById('win-' + id);
  w.style.display = 'flex';
  w.style.zIndex = ++zIndex;
  playSound(500, 750);
}

function closeWin(id) {
  document.getElementById('win-' + id).style.display = 'none';
  playSound(400, 250);
}

function goIE() {
  let url = document.getElementById('ie-url').value.trim();
  if (!url.startsWith('http')) url = 'https://' + url;
  document.getElementById('ie-frame').src = url;
}

function drag(e, id) {
  const el = document.getElementById(id);
  el.style.zIndex = ++zIndex;
  const cx0 = e.touches ? e.touches[0].clientX : e.clientX;
  const cy0 = e.touches ? e.touches[0].clientY : e.clientY;
  const ox = cx0 - el.offsetLeft;
  const oy = cy0 - el.offsetTop;

  function move(ev) {
    const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
    const cy = ev.touches ? ev.touches[0].clientY : ev.clientY;
    el.style.left = (cx - ox) + 'px';
    el.style.top = (cy - oy) + 'px';
  }

  function stop() {
    document.removeEventListener('mousemove', move);
    document.removeEventListener('mouseup', stop);
    document.removeEventListener('touchmove', move);
    document.removeEventListener('touchend', stop);
  }

  document.addEventListener('mousemove', move);
  document.addEventListener('mouseup', stop);
  document.addEventListener('touchmove', move);
  document.addEventListener('touchend', stop);
}

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
let painting = false;

function getPos(e) {
  const r = canvas.getBoundingClientRect();
  const cx = e.touches ? e.touches[0].clientX : e.clientX;
  const cy = e.touches ? e.touches[0].clientY : e.clientY;
  return {
    x: (cx - r.left) * (canvas.width / r.width),
    y: (cy - r.top) * (canvas.height / r.height)
  };
}

canvas.addEventListener('mousedown', e => { painting = true; ctx.beginPath(); const p = getPos(e); ctx.moveTo(p.x, p.y); });
canvas.addEventListener('mousemove', e => { if (painting) { const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); } });
canvas.addEventListener('mouseup', () => painting = false);

canvas.addEventListener('touchstart', e => { painting = true; ctx.beginPath(); const p = getPos(e); ctx.moveTo(p.x, p.y); });
canvas.addEventListener('touchmove', e => { if (painting) { const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); } });
canvas.addEventListener('touchend', () => painting = false);

function clearCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function initMines() {
  const grid = document.getElementById('mine-grid');
  grid.innerHTML = '';
  const size = 8;
  const mines = new Set();
  while (mines.size < 10) {
    mines.add(Math.floor(Math.random() * size * size));
  }

  for (let i = 0; i < size * size; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.onclick = () => {
      if (cell.classList.contains('open')) return;
      cell.classList.add('open');
      if (mines.has(i)) {
        cell.innerText = '💥';
        cell.style.background = '#ff4444';
        playSound(180, 80);
      } else {
        let count = 0;
        const r = Math.floor(i / size);
        const c = i % size;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < size && nc >= 0 && nc < size && mines.has(nr * size + nc)) {
              count++;
            }
          }
        }
        if (count > 0) cell.innerText = count;
        playSound(600, 700);
      }
    };
    grid.appendChild(cell);
  }
}
