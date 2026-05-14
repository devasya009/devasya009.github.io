const canvas = document.querySelector("#space");
const ctx = canvas.getContext("2d");
const glow = document.querySelector(".cursor-glow");
const cards = document.querySelectorAll(".tilt-card");
const layers = document.querySelectorAll(".scroll-layer");
const revealCards = document.querySelectorAll(".reveal-card");

let width = 0;
let height = 0;
let particles = [];
let pointer = {
  x: window.innerWidth / 2,
  y: window.innerHeight / 2,
};

function resize() {
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * scale);
  canvas.height = Math.floor(height * scale);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  const particleCount = Math.max(58, Math.min(132, Math.floor(width / 11)));
  particles = Array.from({ length: particleCount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    z: Math.random() * 1 + 0.2,
    vx: (Math.random() - 0.5) * 0.45,
    vy: (Math.random() - 0.5) * 0.45,
    size: Math.random() * 2.2 + 0.8,
  }));
}

function draw() {
  ctx.clearRect(0, 0, width, height);

  for (const particle of particles) {
    const dx = pointer.x - particle.x;
    const dy = pointer.y - particle.y;
    const distance = Math.hypot(dx, dy);

    if (distance < 180) {
      particle.x -= dx * 0.002 * particle.z;
      particle.y -= dy * 0.002 * particle.z;
    }

    particle.x += particle.vx * particle.z;
    particle.y += particle.vy * particle.z;

    if (particle.x < -20) particle.x = width + 20;
    if (particle.x > width + 20) particle.x = -20;
    if (particle.y < -20) particle.y = height + 20;
    if (particle.y > height + 20) particle.y = -20;

    const alpha = 0.18 + particle.z * 0.3;
    ctx.beginPath();
    ctx.fillStyle = `rgba(29, 78, 216, ${alpha})`;
    ctx.arc(particle.x, particle.y, particle.size * particle.z, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < particles.length; i += 1) {
    for (let j = i + 1; j < particles.length; j += 1) {
      const a = particles[i];
      const b = particles[j];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);

      if (distance < 118) {
        ctx.strokeStyle = `rgba(9, 198, 255, ${0.22 * (1 - distance / 118)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  requestAnimationFrame(draw);
}

function updatePointer(event) {
  pointer = {
    x: event.clientX,
    y: event.clientY,
  };

  glow.style.left = `${pointer.x}px`;
  glow.style.top = `${pointer.y}px`;
}

cards.forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 14;
    const rotateX = ((y / rect.height) - 0.5) * -14;

    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    card.style.borderColor = "rgba(76, 236, 255, 0.42)";
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
    card.style.borderColor = "";
  });
});

function updateScrollScene() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  document.documentElement.style.setProperty("--scroll-progress", progress.toFixed(4));

  layers.forEach((layer) => {
    const depth = Number(layer.dataset.depth || 0);
    const rect = layer.getBoundingClientRect();
    const centerOffset = (rect.top + rect.height / 2 - height / 2) / height;
    const rotate = centerOffset * -10;
    const lift = centerOffset * depth;
    layer.style.transform = `translate3d(0, ${lift}px, ${Math.abs(depth) * -0.45}px) rotateX(${rotate}deg)`;
  });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  },
  {
    threshold: 0.22,
    rootMargin: "0px 0px -8% 0px",
  },
);

revealCards.forEach((card, index) => {
  card.style.transitionDelay = `${Math.min(index * 80, 360)}ms`;
  revealObserver.observe(card);
});

window.addEventListener("resize", resize);
window.addEventListener("pointermove", updatePointer);
window.addEventListener("scroll", updateScrollScene, { passive: true });

resize();
updateScrollScene();
draw();
