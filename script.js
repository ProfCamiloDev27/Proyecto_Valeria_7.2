/* =====================================================================
   EcoHuella — Lógica e interactividad
   Proyecto: Huella Ecológica · Grado 7.2 · Colegio Comfandi Calipso
   ===================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 1. LOADER DE INICIO ---------- */
  // Oculta el loader cuando la página termina de cargar
  window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    setTimeout(() => loader.classList.add('hidden'), 700);
  });

  /* ---------- 2. CURSOR PERSONALIZADO ---------- */
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

  // Solo activamos el cursor en dispositivos con puntero fino (PC/laptop)
  if (window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    });

    // El anillo sigue al cursor con suavizado (efecto elegante)
    function animateRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateRing);
    }
    animateRing();

    // El anillo crece sobre elementos interactivos
    document.querySelectorAll('a, button, .card, .solution-card, .gallery-item, .team-card, .game-card').forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('grow'));
      el.addEventListener('mouseleave', () => ring.classList.remove('grow'));
    });
  }

  /* ---------- 3. NAVBAR: sombra al hacer scroll + enlace activo ---------- */
  const navbar = document.getElementById('navbar');
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  function onScroll() {
    // Navbar compacta
    navbar.classList.toggle('scrolled', window.scrollY > 60);

    // Barra de progreso de scroll
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    document.getElementById('scrollProgress').style.width = scrolled + '%';

    // Botón volver arriba
    document.getElementById('toTop').classList.toggle('show', window.scrollY > 500);

    // Resaltar enlace de la sección visible
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
    });
    navAnchors.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 4. MENÚ MÓVIL ---------- */
  const burger = document.getElementById('burger');
  const navLinks = document.getElementById('navLinks');
  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  // Cerrar el menú al hacer clic en un enlace
  navAnchors.forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('open');
    navLinks.classList.remove('open');
  }));

  /* ---------- 5. BOTÓN VOLVER ARRIBA ---------- */
  document.getElementById('toTop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- 6. MODO CLARO / OSCURO ---------- */
  const themeToggle = document.getElementById('themeToggle');
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light');
    // Los íconos sol/luna se alternan por CSS según la clase .light del body
  });

  /* ---------- 7. ANIMACIONES AL HACER SCROLL (REVEAL) ---------- */
  // IntersectionObserver muestra los elementos cuando entran en pantalla
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); // animar una sola vez
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ---------- 8. CONTADORES ANIMADOS ---------- */
  const counters = document.querySelectorAll('.counter-num');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  counters.forEach(c => counterObserver.observe(c));

  function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals || '0');
    const suffix = el.dataset.suffix || '';
    const duration = 2000;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      // easing suave (easeOutExpo)
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const value = target * eased;
      // Formato con separador de miles para números grandes
      let display = decimals > 0
        ? value.toFixed(decimals)
        : Math.floor(value).toLocaleString('es-CO');
      el.textContent = display + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- 9. EFECTO TILT EN TARJETAS ---------- */
  // Inclina las tarjetas según la posición del mouse (efecto 3D Apple-style)
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `translateY(-8px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- 10. PARALLAX EN LA GALERÍA ---------- */
  const parallaxItems = document.querySelectorAll('.parallax');
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    parallaxItems.forEach(item => {
      const speed = parseFloat(item.dataset.speed) || 0.15;
      const rect = item.getBoundingClientRect();
      // Solo aplicar cuando está cerca de la pantalla (rendimiento)
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        const offset = (window.innerHeight - rect.top) * speed;
        const img = item.querySelector('.g-img');
        if (img) img.style.transform = `translateY(${-offset * 0.15}px) scale(1.1)`;
      }
    });
  }, { passive: true });

  /* ---------- 11. FORMULARIO DE CONTACTO ---------- */
  const form = document.getElementById('contactForm');
  const feedback = document.getElementById('formFeedback');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = document.getElementById('nombre').value.trim();
    const correo = document.getElementById('correo').value.trim();
    const mensaje = document.getElementById('mensaje').value.trim();

    if (!nombre || !correo || !mensaje) {
      feedback.style.color = '#ff7b7b';
      feedback.textContent = 'Por favor completa todos los campos.';
      return;
    }
    // Validación simple de correo
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) {
      feedback.style.color = '#ff7b7b';
      feedback.textContent = 'Ingresa un correo válido.';
      return;
    }
    feedback.style.color = 'var(--neon)';
    feedback.textContent = `¡Gracias, ${nombre}! Tu mensaje fue enviado correctamente.`;
    form.reset();
    setTimeout(() => feedback.textContent = '', 5000);
  });

  /* ---------- 12. FONDO DE PARTÍCULAS ROJAS ---------- */
  initParticles();
});

/* =====================================================================
   PARTÍCULAS — fondo animado en canvas
   ===================================================================== */
function initParticles() {
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let width, height;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Cantidad de partículas según el tamaño de pantalla (menos en móvil)
  const count = window.innerWidth < 720 ? 40 : 80;

  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2 + 0.5,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      alpha: Math.random() * 0.5 + 0.2
    });
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach((p, i) => {
      // Mover
      p.x += p.vx; p.y += p.vy;
      // Rebotar en los bordes
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;
      // Dibujar partícula
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 107, 107, ${p.alpha})`;
      ctx.fill();
      // Conectar partículas cercanas con líneas
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(255, 107, 107, ${0.12 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    });
    requestAnimationFrame(draw);
  }
  draw();
}
