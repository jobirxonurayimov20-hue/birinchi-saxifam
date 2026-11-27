// Kim javob beradi? — tasodifiy ism tanlovchi g'ildirak
const DEFAULT_NAMES = [
  "Ali", "Vali", "Madina", "Dilnoza", "Jasur",
  "Malika", "Sardor", "Zilola", "Bekzod", "Nodira"
];
const COLORS = ["#ff4f5e", "#ffb627", "#2ec4b6", "#6c5ce7", "#ff7aa8", "#3a86ff", "#8ac926", "#fb8500"];
const STORAGE_KEY = "kim-javob-beradi-names";

const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");
const spinBtn = document.getElementById("spinBtn");
const resultEl = document.getElementById("result");
const namesEl = document.getElementById("names");
const countEl = document.getElementById("count");
const removeWinner = document.getElementById("removeWinner");

let names = [];
let angle = 0;        // joriy burilish (radian)
let spinning = false;

function loadNames() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length) return saved;
  } catch (e) {}
  return [...DEFAULT_NAMES];
}

function saveNames() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(names)); } catch (e) {}
}

function setNames(list) {
  names = list;
  namesEl.value = names.join("\n");
  countEl.textContent = `Ro‘yxatda: ${names.length} ta ism`;
  spinBtn.disabled = names.length < 2;
  saveNames();
  draw();
}

function readNamesFromTextarea() {
  return namesEl.value.split("\n").map(s => s.trim()).filter(Boolean);
}

function draw() {
  const size = canvas.width, c = size / 2, r = c - 6;
  ctx.clearRect(0, 0, size, size);
  const n = names.length;
  if (!n) return;
  const step = (Math.PI * 2) / n;

  for (let i = 0; i < n; i++) {
    const start = angle + i * step;
    ctx.beginPath();
    ctx.moveTo(c, c);
    ctx.arc(c, c, r, start, start + step);
    ctx.closePath();
    ctx.fillStyle = COLORS[i % COLORS.length];
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.translate(c, c);
    ctx.rotate(start + step / 2);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.font = `700 ${n > 20 ? 16 : 22}px "Bricolage Grotesque", sans-serif`;
    let label = names[i];
    if (label.length > 16) label = label.slice(0, 15) + "…";
    ctx.fillText(label, r - 18, 0);
    ctx.restore();
  }
}

function spin() {
  if (spinning || names.length < 2) return;
  spinning = true;
  spinBtn.disabled = true;
  resultEl.textContent = "Aylanmoqda…";

  const n = names.length;
  const step = (Math.PI * 2) / n;
  const winner = Math.floor(Math.random() * n);

  // Ko'rsatkich tepada (-90°). G'olib sektori markazi shu yerga kelishi kerak.
  const target = -Math.PI / 2 - (winner * step + step / 2);
  const extra = (5 + Math.floor(Math.random() * 3)) * Math.PI * 2;
  const jitter = (Math.random() - 0.5) * step * 0.7;
  const startAngle = angle % (Math.PI * 2);
  let finalAngle = target + jitter;
  while (finalAngle < startAngle) finalAngle += Math.PI * 2;
  finalAngle += extra;

  const duration = 5000;
  const t0 = performance.now();
  const ease = t => 1 - Math.pow(1 - t, 4);

  function frame(now) {
    const t = Math.min((now - t0) / duration, 1);
    angle = startAngle + (finalAngle - startAngle) * ease(t);
    draw();
    if (t < 1) return requestAnimationFrame(frame);
    spinning = false;
    showWinner(winner);
  }
  requestAnimationFrame(frame);
}

function showWinner(index) {
  const name = names[index];
  resultEl.innerHTML = "";
  resultEl.append("Javob beradi: ");
  const strong = document.createElement("strong");
  strong.textContent = name;
  resultEl.append(strong);

  if (removeWinner.checked) {
    const left = names.filter((_, i) => i !== index);
    setNames(left);
  } else {
    spinBtn.disabled = names.length < 2;
  }
}

document.getElementById("saveBtn").addEventListener("click", () => {
  setNames(readNamesFromTextarea());
  resultEl.textContent = "Ro‘yxat yangilandi";
});
document.getElementById("resetBtn").addEventListener("click", () => {
  setNames([...DEFAULT_NAMES]);
  resultEl.textContent = "Aylantirish tugmasini bosing";
});
spinBtn.addEventListener("click", spin);

setNames(loadNames());
