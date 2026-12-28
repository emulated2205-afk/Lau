// ✏️ Personaliza aqui tu mensaje y tu nombre
const MENSAJE = `el sabado fue tu cumple y por hacer esta vaina se me fue mucho tiempo jaja. 🥺

bueno esto es una muestra de lo bien que me caes y de agradecimiento por todo lo que me ayudaste, se me paso el regalo el sabado pero no se me pasa lo importante que eres para i.

deseo que este nuevo año te traiga muchas risas, calma, sueños cumplidos y gente que te quiera bonito. gracias por ser como eres.

feliz cumple, lau (lord faquard)! te quiero mil millones`;
const FIRMA = "con mucho cariño, samu";

const $ = (s) => document.querySelector(s);
const canvas = $("#particulas");
const ctx = canvas.getContext("2d");
const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
const color = "#d6457a";
let particulas = [];

function ajustar() {
  const d = devicePixelRatio || 1;
  canvas.width = innerWidth * d;
  canvas.height = innerHeight * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener("resize", ajustar);
ajustar();

function crear(x, y, explosion) {
  const angulo = Math.random() * Math.PI * 2;
  const fuerza = Math.random() * 7 + 2;
  return {
    x, y, explosion,
    vx: explosion ? Math.cos(angulo) * fuerza : Math.random() - 0.5,
    vy: explosion ? Math.sin(angulo) * fuerza - 3 : Math.random() * 0.8 + 0.4,
    t: Math.random() * 2 + 2,
    vida: 1
  };
}

function explotar(x, y, n = 70) {
  if (calma) return;
  for (let i = 0; i < n; i++) particulas.push(crear(x, y, true));
}

function punto(p) {
  ctx.globalAlpha = Math.max(p.vida, 0) * 0.7;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.t, 0, Math.PI * 2);
  ctx.fill();
}

function animar() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  if (particulas.length < 40) particulas.push(crear(Math.random() * innerWidth, -20, false));
  particulas = particulas.filter((p) => p.vida > 0 && p.y < innerHeight + 30);
  for (const p of particulas) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.explosion) {
      p.vy += 0.15;
      p.vida -= 0.012;
    }
    punto(p);
  }
  requestAnimationFrame(animar);
}
if (!calma) animar();

// Destellos donde se toque
addEventListener("pointerdown", (e) => explotar(e.clientX, e.clientY, 8));

function escribir() {
  const letras = Array.from(MENSAJE);
  let i = 0;
  const paso = () => {
    $("#texto").textContent = letras.slice(0, ++i).join("");
    if (i < letras.length) setTimeout(paso, 30);
    else $("#firma").textContent = FIRMA;
  };
  if (calma) i = letras.length - 1;
  paso();
}

$("#sobre").addEventListener("click", () => {
  const sobre = $("#sobre");
  sobre.classList.add("abierto");
  sobre.disabled = true;
  explotar(innerWidth / 2, innerHeight / 2, 100);
  setTimeout(() => {
    $("#inicio").hidden = true;
    $("#carta").hidden = false;
    scrollTo(0, 0);
    escribir();
  }, calma ? 0 : 1700);
});

document.querySelectorAll(".vela").forEach((vela) => {
  vela.addEventListener("click", () => {
    vela.classList.add("apagada");
    if (document.querySelectorAll(".apagada").length === 3) {
      $("#deseo").textContent = "¡deseo pedido! que se te cumpla, lau ✨";
      $("#sorpresa").hidden = false;
      explotar(innerWidth / 2, innerHeight / 2, 150);
    }
  });
});

$("#sorpresa").addEventListener("click", () => {
  $("#final").hidden = false;
  $("#sorpresa").hidden = true;
  [0.2, 0.5, 0.8].forEach((x, i) =>
    setTimeout(() => explotar(innerWidth * x, innerHeight * 0.35), i * 300)
  );
});

// mini reproductor
const audio = $("#audio");
const sonar = () => audio.play().catch(() => {});
const sinCancion = () => { $("#elegir").hidden = false; };
$("#sorpresa").addEventListener("click", sonar);
$("#play").addEventListener("click", () => (audio.paused ? sonar() : audio.pause()));
audio.addEventListener("play", () => { $("#play").textContent = "❚❚"; });
audio.addEventListener("pause", () => { $("#play").textContent = "▶"; });
audio.addEventListener("timeupdate", () => { $("#barra").value = (audio.currentTime / audio.duration) * 100 || 0; });
$("#barra").addEventListener("input", (e) => { if (audio.duration) audio.currentTime = (e.target.value / 100) * audio.duration; });
audio.addEventListener("error", sinCancion);
if (audio.error) sinCancion();
$("#archivo").addEventListener("change", (e) => {
  if (!e.target.files[0]) return;
  audio.src = URL.createObjectURL(e.target.files[0]);
  $("#elegir").hidden = true;
  sonar();
});

// la foto voladora: aparece en cualquier momento
function volar() {
  const foto = new Image();
  foto.src = "assets/volador.jpeg";
  foto.alt = "";
  foto.className = "volador";
  foto.addEventListener("animationend", () => {
    foto.remove();
    setTimeout(volar, 24000); // 6 s volando + 24 s = cada 30 s
  });
  document.body.append(foto);
}
if (!calma) setTimeout(volar, 2500);
