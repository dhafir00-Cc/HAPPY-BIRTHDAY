const canvas = document.getElementById("confettiCanvas");
const ctx = canvas.getContext("2d");
const video = document.getElementById("birthdayVideo");
const playButton = document.getElementById("playButton");
const playButtonText = playButton.querySelector(".button-text");
const videoCover = document.getElementById("videoCover");
const revealButton = document.getElementById("revealButton");
const messagePanel = document.getElementById("messagePanel");
const typedMessage = document.getElementById("typedMessage");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const smallScreen = window.matchMedia("(max-width: 620px)");
const colors = ["#ff5b6e", "#ffc857", "#29d4c5", "#ff8aa7", "#f8f4e3"];
const message =
  "Selamat ulang tahun, Intan. Semoga hari ini jadi awal dari banyak hal baik: tawa yang lebih sering, langkah yang lebih ringan, rezeki yang lapang, dan mimpi yang makin dekat. Terima kasih sudah jadi pribadi yang berharga. Hari ini, kamu layak dirayakan sepenuh hati.";

let width = 0;
let height = 0;
let particles = [];
let messageStarted = false;
let rafId = null;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function createParticle(x, y, burst = false) {
  const angle = randomBetween(0, Math.PI * 2);
  const velocity = burst ? randomBetween(4.4, 9.5) : randomBetween(1.2, 3.4);

  return {
    x,
    y,
    vx: Math.cos(angle) * velocity,
    vy: Math.sin(angle) * velocity - randomBetween(2, 6),
    size: randomBetween(5, 11),
    rotation: randomBetween(0, Math.PI * 2),
    spin: randomBetween(-0.18, 0.18),
    gravity: randomBetween(0.08, 0.16),
    drag: randomBetween(0.982, 0.992),
    color: colors[Math.floor(Math.random() * colors.length)],
    alpha: 1,
    decay: randomBetween(0.006, 0.014)
  };
}

function launchConfetti(amount = 110, originX = width / 2, originY = height * 0.44) {
  if (reducedMotion) {
    return;
  }

  const mobileAmount = Math.max(12, Math.floor(amount * 0.38));
  const finalAmount = smallScreen.matches ? mobileAmount : amount;

  for (let i = 0; i < finalAmount; i += 1) {
    particles.push(createParticle(originX, originY, true));
  }

  startAnimation();
}

function drawParticle(particle) {
  ctx.save();
  ctx.globalAlpha = particle.alpha;
  ctx.translate(particle.x, particle.y);
  ctx.rotate(particle.rotation);
  ctx.fillStyle = particle.color;
  ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 0.58);
  ctx.restore();
}

function tick() {
  ctx.clearRect(0, 0, width, height);

  particles = particles.filter((particle) => {
    particle.vx *= particle.drag;
    particle.vy = particle.vy * particle.drag + particle.gravity;
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.rotation += particle.spin;
    particle.alpha -= particle.decay;

    drawParticle(particle);
    return particle.alpha > 0 && particle.y < height + 40;
  });

  if (particles.length > 0) {
    rafId = requestAnimationFrame(tick);
  } else {
    rafId = null;
  }
}

function startAnimation() {
  if (!rafId) {
    rafId = requestAnimationFrame(tick);
  }
}

async function toggleVideo() {
  if (!video.paused) {
    video.pause();
    return;
  }

  try {
    await video.play();
    launchConfetti(85, width * 0.72, height * 0.34);
  } catch (error) {
    playButtonText.textContent = "Klik Video Untuk Putar";
  }
}

function syncVideoButton() {
  playButton.classList.toggle("is-playing", !video.paused);
  playButtonText.textContent = video.paused ? "Putar Video" : "Jeda Video";
}

function typeMessage(index = 0) {
  if (index === 0) {
    typedMessage.textContent = "";
    typedMessage.classList.remove("is-complete");
  }

  typedMessage.textContent += message.charAt(index);

  if (index < message.length - 1) {
    const delay = message.charAt(index) === "." ? 190 : randomBetween(16, 36);
    window.setTimeout(() => typeMessage(index + 1), delay);
  } else {
    typedMessage.classList.add("is-complete");
  }
}

function revealMessage() {
  messagePanel.classList.remove("is-hidden");
  messagePanel.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
  launchConfetti(150, width * 0.5, height * 0.38);

  if (!messageStarted) {
    messageStarted = true;
    typeMessage();
  }
}

function updatePointerGlow(event) {
  const x = `${event.clientX}px`;
  const y = `${event.clientY}px`;
  document.documentElement.style.setProperty("--x", x);
  document.documentElement.style.setProperty("--y", y);
}

function createAmbientSparkles() {
  if (reducedMotion) {
    return;
  }

  const amount = width < 700 ? 2 : 4;
  for (let i = 0; i < amount; i += 1) {
    particles.push(createParticle(randomBetween(0, width), randomBetween(-30, height * 0.2)));
  }
  startAnimation();
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("pointermove", updatePointerGlow, { passive: true });
playButton.addEventListener("click", toggleVideo);
videoCover.addEventListener("click", toggleVideo);
revealButton.addEventListener("click", revealMessage);
video.addEventListener("play", () => {
  videoCover.classList.add("is-hidden");
  syncVideoButton();
});
video.addEventListener("pause", syncVideoButton);
video.addEventListener("ended", () => {
  videoCover.classList.remove("is-hidden");
  syncVideoButton();
  launchConfetti(180, width / 2, height * 0.36);
});

resizeCanvas();
syncVideoButton();
launchConfetti(90, window.innerWidth * 0.5, window.innerHeight * 0.42);
window.setInterval(createAmbientSparkles, 1300);
