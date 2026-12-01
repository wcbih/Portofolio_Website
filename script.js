/* ============================================================
   SCRIPT.JS - Perilaku & animasi halaman
   1. Tahun otomatis & menu aktif
   2. Lenis  : smooth scroll
   3. GSAP + ScrollTrigger : judul muncul per kata saat di-scroll
   4. Motion : animasi masuk card & efek hover
   ============================================================ */

// ---------- 1. Tahun otomatis & menu aktif ----------
document.getElementById('yr').textContent = new Date().getFullYear();

const links = [...document.querySelectorAll('.side nav a')];
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-40% 0px -55% 0px' });
document.querySelectorAll('main section[id]').forEach(s => io.observe(s));

// Hormati pengguna yang mematikan animasi di perangkatnya
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduceMotion) {

  // ---------- 2. LENIS: smooth scroll ----------
  let lenis = null;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.1 });   // lerp kecil = lebih halus/lambat (0.05-0.15)

    // Klik menu (#keahlian dll) ikut menggulir dengan halus
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const target = document.querySelector(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -16 });
      });
    });
  }

  // ---------- 3. GSAP + SCROLLTRIGGER: judul per kata ----------
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    // Sambungkan Lenis ke GSAP supaya sinkron
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    // Pecah teks judul menjadi kata-kata
    function splitWords(el) {
      const text = el.textContent.trim();
      el.setAttribute('aria-label', text);     // pembaca layar tetap membaca utuh
      el.textContent = '';
      text.split(/\s+/).forEach((w, i, arr) => {
        const mask = document.createElement('span');
        mask.className = 'word-mask';
        mask.setAttribute('aria-hidden', 'true');
        const word = document.createElement('span');
        word.className = 'word';
        word.textContent = w;
        mask.appendChild(word);
        el.appendChild(mask);
        if (i < arr.length - 1) el.appendChild(document.createTextNode(' '));
      });
      return el.querySelectorAll('.word');
    }

    // Judul yang dianimasikan: h1 dan h2. Tambah selector di sini bila perlu.
    document.querySelectorAll('h1, h2').forEach(el => {
      const words = splitWords(el);
      gsap.from(words, {
        yPercent: 110,          // naik dari bawah
        opacity: 0,
        duration: 0.8,          // durasi tiap kata
        ease: 'power3.out',
        stagger: 0.08,          // jeda antar kata
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  } else if (lenis) {
    // Tanpa GSAP, Lenis tetap berjalan sendiri
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  // ---------- 4. MOTION: card masuk & hover ----------
  if (typeof Motion !== 'undefined') {
    const { animate, inView, hover, press } = Motion;

    // Elemen yang muncul saat masuk layar
    document.querySelectorAll('.project, .item, .cert, .skills > div').forEach(el => {
      const grouped = el.matches('.cert, .skills > div');
      const index = [...el.parentElement.children].indexOf(el);
      const delay = grouped ? Math.min(index, 5) * 0.08 : 0;   // card sejajar muncul bergantian

      el.style.opacity = 0;                                    // sembunyikan dulu
      inView(el, () => {
        animate(el, { opacity: [0, 1], y: [40, 0] },
                { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] });
      }, { amount: 0.2 });
    });

    // Hover: card terangkat sedikit
    hover('.cert, .shot', el => {
      animate(el, { y: -6, scale: 1.02 }, { duration: 0.25 });
      return () => animate(el, { y: 0, scale: 1 }, { duration: 0.25 });
    });

    // Tombol: membesar saat hover, mengecil saat ditekan
    hover('.btn', el => {
      animate(el, { scale: 1.05 }, { duration: 0.2 });
      return () => animate(el, { scale: 1 }, { duration: 0.2 });
    });
    press('.btn', el => {
      animate(el, { scale: 0.96 }, { duration: 0.1 });
      return () => animate(el, { scale: 1.05 }, { duration: 0.15 });
    });
  }
}
