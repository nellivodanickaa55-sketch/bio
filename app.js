/* WebSpace — app.js */
(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const reduce   = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lowPower = (navigator.hardwareConcurrency || 4) <= 4;

  function start(){
    if (!window.gsap || !window.ScrollTrigger) {
      console.warn('GSAP/ScrollTrigger не загрузились');
      return;
    }

    const preloader = $('#preloader');
    const fill      = $('#preloadFill');

    function boot(){
      gsap.registerPlugin(ScrollTrigger);
      initLenis();
      initProgress();
      initReveal();
      initCounters();
      initParallax();
      initMockup();
      initWhyCards();
      initFAQ();
      initSideLabel();
      initImage();
      initDividers();
      initFloatDecors();
      initCardModal();
      initCardEpicScreen();
      ScrollTrigger.refresh();
    }

    let booted = false;

    function hidePreloader(){
      if (booted) return;
      booted = true;
      if (!preloader) return boot();
      preloader.classList.add('is-done');
      setTimeout(() => { preloader.hidden = true; }, 700);
      boot();
      heroIntro();
      setTimeout(() => {
        document.body.classList.add('is-loaded');
      }, 100);
    }

    function heroIntro(){
      const tl = gsap.timeline({ delay: .1 });
      gsap.set('.hero__sub-name, .hero__phrase-line1, .hero__phrase-line2, .trustbar', { opacity: 0, y: 16 });
      tl.to('.hero__sub-name', { opacity:1, y:0, duration:.6, ease:'power3.out' })
        .to('.hero__phrase-line1', { opacity:1, y:0, duration:.7, ease:'power3.out' }, '-=.35')
        .to('.hero__phrase-line2', { opacity:1, y:0, duration:.7, ease:'power3.out' }, '-=.45')
        .to('.trustbar', { opacity:1, y:0, duration:.8, ease:'power3.out' }, '-=.5');
    }

    if (reduce) {
      fill && (fill.style.transform = 'scaleX(1)');
      setTimeout(hidePreloader, 200);
    } else {
      gsap.to(fill, { scaleX:1, duration:1.1, ease:'power2.inOut', onComplete: hidePreloader });
      setTimeout(hidePreloader, 2600);
    }

    let lenis = null;
    function initLenis(){
      if (reduce || !window.Lenis) return;
      lenis = new Lenis({
        duration: 1.05,
        easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.6
      });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    function initProgress(){
      const bar = $('#progress');
      if (!bar) return;
      const set = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        const p = max > 0 ? scrollY / max : 0;
        bar.style.transform = `scaleX(${p})`;
      };
      addEventListener('scroll', set, { passive:true });
      set();
    }

    function initReveal(){
      $$('[data-reveal]').forEach(el => {
        if (reduce) return;
        const html = el.innerHTML;
        const parts = html.split(/<br\s*\/?>/i);
        el.innerHTML = parts.map(p => {
          const t = p.trim();
          return t ? `<span class="rl"><span>${t}</span></span>` : '';
        }).join('<br>');
        const lines = $$('.rl > span', el);
        if (!lines.length) return;
        gsap.set(lines, { yPercent:112 });
        const isHeading = /^(H1|H2|H3)$/.test(el.tagName);
        gsap.to(lines, {
          yPercent:0,
          duration: isHeading ? 1 : .85,
          ease:'power3.out',
          stagger:.08,
          scrollTrigger: { trigger: el, start:'top 88%', once:true }
        });
      });
    }

    function initCounters(){
      $$('[data-count]').forEach(el => {
        const to = +el.dataset.count;
        const suffix = el.dataset.suffix || '';
        const dur = 1400;
        const run = () => {
          if (reduce) { el.textContent = to + suffix; return; }
          const t0 = performance.now();
          const tick = now => {
            const p = Math.min((now - t0) / dur, 1);
            const e = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(to * e) + suffix;
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        };
        ScrollTrigger.create({ trigger: el, start:'top 92%', once:true, onEnter: run });
      });
    }

    function initParallax(){
      if (reduce) return;
      $$('.bg-type').forEach(el => {
        const depth = parseFloat(el.dataset.depth || '.15');
        gsap.to(el, {
          yPercent: -depth * 260, ease:'none',
          scrollTrigger: {
            trigger: el.closest('section') || el.parentElement,
            start:'top bottom', end:'bottom top', scrub:.8
          }
        });
      });
      $$('.mesh__spot').forEach((el, i) => {
        gsap.to(el, {
          yPercent: i % 2 ? 25 : -25, ease:'none',
          scrollTrigger: {
            trigger: document.body,
            start:'top top', end:'bottom bottom', scrub:1.6
          }
        });
      });
    }

    function initMockup(){
      const frame = $('#mockupFrame');
      const wrap  = $('[data-mockup]');
      if (!frame || !wrap) return;
      if (!reduce) {
        gsap.to(frame, {
          rotationX: 0, rotationY: 0, ease:'none',
          scrollTrigger: {
            trigger: wrap, start:'top 85%', end:'top 25%', scrub:1
          }
        });
      }
      if (canHover) {
        wrap.addEventListener('mousemove', e => {
          const r = wrap.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - .5;
          const y = (e.clientY - r.top) / r.height - .5;
          gsap.to(frame, { rotationY: x * 10, rotationX: -y * 8, duration:.5, ease:'power2.out' });
        });
        wrap.addEventListener('mouseleave', () => {
          gsap.to(frame, { rotationY: 0, rotationX: 0, duration:.7, ease:'elastic.out(1,.6)' });
        });
      }
    }

    function initWhyCards(){
      const cards = $$('.why-card');
      if (!cards.length) return;
      gsap.set(cards, { opacity: 0, y: 40 });
      ScrollTrigger.batch(cards, {
        start:'top 92%',
        onEnter: batch => gsap.to(batch, { opacity:1, y:0, duration:.7, stagger:.09, ease:'power3.out' })
      });
    }

    function initFAQ(){
      const items = $$('.faq__item');
      if (!items.length) return;
      items.forEach((item) => {
        const btn = item.querySelector('.faq__q');
        if (!btn) return;
        btn.onclick = function() {
          const wasOpen = item.classList.contains('open');
          items.forEach(other => {
            other.classList.remove('open');
            const otherBtn = other.querySelector('.faq__q');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          });
          if (!wasOpen) {
            item.classList.add('open');
            btn.setAttribute('aria-expanded', 'true');
          }
        };
      });
    }

    function initSideLabel(){
      const label = $('#sideLabel');
      if (!label) return;
      const map = [
        { sel:'#hero', text:'НАЧАЛО' },
        { sel:'#manifesto', text:'ЗАЧЕМ' },
        { sel:'#showcase', text:'КЕЙС' },
        { sel:'#testimonial', text:'ОТЗЫВ' },
        { sel:'#why', text:'ПОЧЕМУ Я' },
        { sel:'#process', text:'ПРОЦЕСС' },
        { sel:'#faq', text:'ВОПРОСЫ' },
        { sel:'#cta', text:'КОНТАКТЫ' }
      ];
      map.forEach(({ sel, text }) => {
        const el = $(sel);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el, start:'top center', end:'bottom center',
          onEnter: () => label.textContent = text,
          onEnterBack: () => label.textContent = text
        });
      });
    }

    function initImage(){
      const shot = $('#shot');
      const img = $('#shotImg');
      if (!shot || !img) return;
      const onLoad = () => shot.classList.add('is-loaded');
      const onMissing = () => shot.classList.add('is-loaded','is-missing');
      if (img.complete && img.naturalWidth > 0) onLoad();
      else {
        img.addEventListener('load', onLoad);
        img.addEventListener('error', onMissing);
      }
    }

    function initDividers(){
      $$('.divider').forEach(d => {
        ScrollTrigger.create({
          trigger: d, start:'top 88%', once:true,
          onEnter: () => d.classList.add('is-in')
        });
      });
    }

    function initFloatDecors(){
      $$('.float-decor').forEach(el => {
        ScrollTrigger.create({
          trigger: el,
          start:'top 92%',
          once:true,
          onEnter: () => el.classList.add('is-visible')
        });
      });
    }

    function initCardModal(){
      const overlay = $('#modalOverlay');
      const closeBtn = $('#modalClose');
      const ctaBtn = $('#modalCta');
      if (!overlay) return;
      const urlParams = new URLSearchParams(window.location.search);
      const isFromCard = urlParams.has('card');
      if (!isFromCard) return;
      const close = () => {
        overlay.classList.remove('is-visible');
      };
      closeBtn && closeBtn.addEventListener('click', close);
      ctaBtn && ctaBtn.addEventListener('click', close);
      overlay.addEventListener('click', e => {
        if (e.target === overlay) close();
      });
      setTimeout(() => {
        overlay.classList.add('is-visible');
      }, 2200);
    }

   function initCardEpicScreen(){
      const screen = $('#cardScreen');
      if (!screen) return;
      const urlParams = new URLSearchParams(window.location.search);
      if (!urlParams.has('card')) return;
      const canvas = $('#cardCanvas');
      const closeBtn = $('#cardScreenClose');
      const skipBtn = $('#csSkip');
      const ctaBtn = $('#csCta');
      const isMobileDevice = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      let renderer, scene, camera, whale, clock;

      function initThree(){
        if (!window.THREE) return;
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 2000);
        camera.position.set(0, 80, 400);
        clock = new THREE.Clock();

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        scene.add(ambientLight);
        const spotLight = new THREE.SpotLight(0xff9eb0, 1.2);
        spotLight.position.set(200, 300, 200);
        spotLight.castShadow = !isMobileDevice;
        scene.add(spotLight);
        const fillLight = new THREE.DirectionalLight(0x9C4250, 0.6);
        fillLight.position.set(-150, 100, -100);
        scene.add(fillLight);

        // 1. Сразу инициализируем рендерер, не дожидаясь скачивания кита
        renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: !isMobileDevice });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileDevice ? 1.25 : 2));
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.shadowMap.enabled = !isMobileDevice;

        window.addEventListener('resize', () => {
          if (!camera || !renderer) return;
          camera.aspect = window.innerWidth / window.innerHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // 2. Сразу запускаем цикл кадров
        animateThree();

        // 3. Загружаем модель в фоне
        const loader = new window.GLTFLoader();
        loader.load('whale/scene.gltf', (gltf) => {
          whale = gltf.scene;
          const box = new THREE.Box3().setFromObject(whale);
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z);
          const targetSize = 1000;
          const scaleFactor = targetSize / maxDim;
          whale.scale.setScalar(scaleFactor);
          const center = box.getCenter(new THREE.Vector3());
          whale.position.sub(center.multiplyScalar(scaleFactor));
          
          // На мобилке стартуем ближе (-550 вместо -1000)
          whale.position.set(isMobileDevice ? -550 : -850, -190, -150);
          whale.rotation.y = Math.PI / 2;

          whale.traverse(child => {
            if (child.isMesh) {
              child.material.color = new THREE.Color(0x8a4452);
              child.material.emissive = new THREE.Color(0x3D1118);
              child.material.emissiveIntensity = 0.4;
              child.material.roughness = 0.6;
              child.material.metalness = 0.05;
              child.material.transparent = true;
              child.material.opacity = 0.92;
              child.material.needsUpdate = true;
            }
          });
          scene.add(whale);
        }, undefined, (error) => {
          console.warn('Не удалось загрузить модель кита:', error);
        });
      }

      function animateThree(){
        if (!screen.classList.contains('is-active')) return;
        requestAnimationFrame(animateThree);
        const elapsed = clock ? clock.getElapsedTime() : 0;
        if (whale && whale.visible) {
          // Ускоренное движение для мобильных
          const speed = isMobileDevice ? 5.2 : 1.4;
          whale.position.x += speed;
          whale.position.y = -190 + Math.sin(elapsed * 1.3) * 22;
          whale.rotation.z = Math.sin(elapsed * 0.9) * 0.08;
          whale.rotation.x = Math.sin(elapsed * 1.6) * 0.06;
          if (whale.position.x > 0 && whale.position.x < 80) {
            whale.position.x += 0.08;
          }
          if (whale.position.x > 1100) {
            whale.visible = false;
            setTimeout(() => {
              if (whale) {
                whale.position.x = isMobileDevice ? -550 : -850;
                whale.visible = true;
              }
            }, isMobileDevice ? 2000 : 5000);
          }
        }
        if (camera && renderer && scene) {
          camera.lookAt(0, 0, 0);
          renderer.render(scene, camera);
        }
      }

      function dismiss(targetAnchor = null){
        screen.classList.add('is-closing');
        setTimeout(() => {
          screen.classList.remove('is-active', 'is-closing');
          screen.remove();
          if (targetAnchor) {
            const target = $(targetAnchor);
            if (target) {
              if (lenis) lenis.scrollTo(target);
              else target.scrollIntoView({ behavior: 'smooth' });
            }
          }
        }, 800);
      }

      closeBtn && closeBtn.addEventListener('click', () => dismiss());
      skipBtn && skipBtn.addEventListener('click', () => dismiss());
      ctaBtn && ctaBtn.addEventListener('click', e => {
        e.preventDefault();
        dismiss('#cta');
      });

      setTimeout(() => {
        screen.classList.add('is-active');
        initThree();
        const lines = $$('.cs-line > span', screen);
        gsap.set(lines, { yPercent: 120 });
        gsap.set('#csKicker, #csSub, #csAction', { opacity: 0, y: 24 });
        const tl = gsap.timeline({ delay: isMobileDevice ? 0.05 : 0.2 });
        tl.to('#csKicker', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
          .to(lines, { yPercent: 0, duration: 0.95, ease: 'power4.out', stagger: 0.12 }, '-=0.3')
          .to('#csSub', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.4')
          .to('#csAction', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.3');
      }, isMobileDevice ? 10 : 500);
    }

/* ── ЭКРАН ПОСЛЕ ОТПРАВКИ: искры и волны на canvas ── */
    function runParticles(canvas){
      const ctx = canvas.getContext('2d');
      if (!ctx) return () => {};
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const COUNT = lowPower ? 60 : 120;
      const t0 = performance.now();
      const parts = [];
      let w = 0, h = 0, cx = 0, cy = 0, raf = 0;

      function resize(){
        w = innerWidth; h = innerHeight;
        cx = w / 2; cy = h * 0.36;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      resize();
      addEventListener('resize', resize);

      // Стартовый взрыв из центра (где галочка)
      for (let i = 0; i < COUNT; i++){
        const ang = Math.random() * Math.PI * 2;
        const sp  = 2 + Math.random() * 6;
        parts.push({
          x: cx, y: cy,
          vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
          r: 0.8 + Math.random() * 2.2,
          a: 0.45 + Math.random() * 0.5,
          ph: Math.random() * 10
        });
      }

      // Улетевшая искра возвращается снизу и снова поднимается
      function respawn(p){
        p.x = Math.random() * w; p.y = h + 10;
        p.vx = (Math.random() - 0.5) * 0.4; p.vy = -0.3;
      }

      function frame(now){
        const t = (now - t0) / 1000;
        ctx.clearRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'lighter';

        // Три волны от центра в первые секунды
        for (let k = 0; k < 3; k++){
          const lt = t - k * 0.35;
          if (lt < 0 || lt > 2.4) continue;
          const pr = lt / 2.4;
          ctx.beginPath();
          ctx.arc(cx, cy, 40 + pr * Math.max(w, h) * 0.6, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255,190,170,${(1 - pr) * 0.35})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Искры: тормозят после взрыва и медленно поднимаются вверх
        for (const p of parts){
          p.vx *= 0.965;
          p.vy = p.vy * 0.965 - 0.012;
          p.x += p.vx; p.y += p.vy;
          if (p.y < -10 || p.x < -10 || p.x > w + 10) respawn(p);

          const alpha = p.a * (0.6 + 0.4 * Math.sin(t * 3 + p.ph));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,214,196,${alpha})`;
          ctx.fill();
        }

        ctx.globalCompositeOperation = 'source-over';
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);

      // Функция остановки: вызывается при закрытии экрана
      return () => {
        cancelAnimationFrame(raf);
        removeEventListener('resize', resize);
        ctx.clearRect(0, 0, w, h);
      };
    }

    function createThanksScreen(){
      const screen = $('#thanksScreen');
      if (!screen) return { open(){} };

      const canvas  = $('#thanksCanvas');
      const subEl   = $('#tsSub');
      const backBtn = $('#thanksBack');
      const closeBt = $('#thanksClose');
      let stopFx = null;
      let lastFocus = null;
      // Пары фраз: [строка 1, строка 2 с акцентом, подпись]
      const QUOTES = [
        ['Пока другие думают —', 'вы уже строите.', 'Большие компании тоже начинались с одной заявки.'],
        ['Империи не строят за выходные.', 'Их начинают в обычный день.', 'Сегодня как раз такой.'],
        ['Рынок не ждёт готовых.', 'Он ждёт решительных.', 'Вы только что это доказали.'],
        ['Мечтают многие.', 'Строят единицы.', 'И вы среди них.'],
        ['Каждый громкий бренд', 'когда-то был одной заявкой.', 'Ваша уже у меня.'],
        ['Лучшее время начать было вчера.', 'Следующее — сейчас.', 'Вы выбрали сейчас.'],
        ['Масштаб не случается.', 'Его решают.', 'Решение принято. Остальное — моя работа.']
      ];
      const line1El = $('#tsLine1');
      const line2El = $('#tsLine2');
      const mottoEl = $('#tsMotto');
      let lastQuote = -1;

      // Случайная фраза, но не та же, что в прошлый раз
      function pickQuote(){
        let i;
        do { i = Math.floor(Math.random() * QUOTES.length); }
        while (i === lastQuote && QUOTES.length > 1);
        lastQuote = i;
        const [l1, l2, motto] = QUOTES[i];
        if (line1El) line1El.textContent = l1;
        if (line2El) line2El.textContent = l2;
        if (mottoEl) mottoEl.textContent = motto;
      }

      function animateIn(){
        const lines = $$('.ts-line > span', screen);
        const fades = ['#tsKicker', '#tsSub', '#tsMotto', '#tsAction'];

        if (reduce || !window.gsap) {
          if (window.gsap) gsap.set([...lines, ...fades], { clearProps: 'all' });
          return;
        }

        gsap.set('.thanks-check__ring', { strokeDashoffset: 227 });
        gsap.set('.thanks-check__tick', { strokeDashoffset: 48 });
        gsap.set(lines, { yPercent: 120 });
        gsap.set(fades, { opacity: 0, y: 20 });

        gsap.timeline({ delay: 0.15 })
          .to('.thanks-check__ring', { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' })
          .to('.thanks-check__tick', { strokeDashoffset: 0, duration: 0.45, ease: 'power3.out' }, '-=0.25')
          .to('#tsKicker', { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '-=0.1')
          .to(lines, { yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.14 }, '-=0.2')
          .to('#tsSub',    { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.5')
          .to('#tsMotto',  { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.45')
          .to('#tsAction', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.4');
      }

      function open(name){
        lastFocus = document.activeElement;
        // textContent, а не innerHTML: имя вводит посетитель
        subEl.textContent = name
          ? `${name}, заявка у меня. Отвечу в течение дня с идеями и точной сметой.`
          : 'Заявка у меня. Отвечу в течение дня с идеями и точной сметой.';
          pickQuote();
        screen.classList.add('is-active');
        screen.setAttribute('aria-hidden', 'false');
        document.documentElement.classList.add('is-modal-open');
        if (lenis) lenis.stop();

        if (!reduce && canvas) stopFx = runParticles(canvas);
        animateIn();
        setTimeout(() => backBtn && backBtn.focus(), 700);
      }

      function close(){
        screen.classList.remove('is-active');
        screen.setAttribute('aria-hidden', 'true');
        document.documentElement.classList.remove('is-modal-open');
        if (lenis) lenis.start();
        if (stopFx) { stopFx(); stopFx = null; }
        if (lastFocus) lastFocus.focus();
      }

      backBtn && backBtn.addEventListener('click', close);
      closeBt && closeBt.addEventListener('click', close);
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && screen.classList.contains('is-active')) close();
      });

      return { open };
    }

    /* ── ИНТЕРАКТИВНЫЙ БРИФ / КАЛЬКУЛЯТОР ── */
    function initBriefModal(){
      const modal = $('#briefModal');
      const form  = $('#briefForm');
      if (!modal || !form) return;

      const win         = $('.brief-window', modal);
      const openBtn     = $('#openBriefBtn');
      const closeBtn    = $('#briefClose');
      const backdrop    = $('#briefBackdrop');
      const steps       = $$('.brief-step', modal);
      const TOTAL       = steps.length;
      const prevBtn     = $('#briefPrevBtn');
      const nextBtn     = $('#briefNextBtn');
      const submitBtn   = $('#briefSubmitBtn');
      const progressBar = $('#briefProgressBar');
      const priceEl     = $('#calcPrice');
      const daysEl      = $('#calcDays');
      const statusEl    = $('#briefStatus');
      const recapEl     = $('#briefRecap');
      const thanks      = createThanksScreen();

      const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyFnd-YIwu_rvu5TkoYOXdpntKhGK81cL4VIeS861eS873SIz5qMwlaN5Bo75MDEVCXBg/exec';
      const PRICE_CAP = 75000;      // выше этой суммы показываем «индивидуально»
      const PARALLEL_FACTOR = 0.5;  // модули делаются параллельно, добавляют ~половину срока
      const SUBMIT_LABEL = 'Отправить заявку Глебу';

      let currentStep = 1;
      let lastFocus = null;

      // Колесо и свайп внутри окна не отдаём Lenis, иначе окно не прокручивается
      ['wheel', 'touchmove'].forEach(evt =>
        win.addEventListener(evt, e => e.stopPropagation(), { passive: true })
      );

      /* Открытие / закрытие */
      function openModal(){
        lastFocus = document.activeElement;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.documentElement.classList.add('is-modal-open');
        if (lenis) lenis.stop();
        win.scrollTop = 0;
        setTimeout(() => win.focus(), 50);
      }
       if (typeof ym !== 'undefined') {
          ym(114833137, 'reachGoal', 'open_brief');
        }

      function closeModal(restoreFocus = true){
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.documentElement.classList.remove('is-modal-open');
        if (lenis) lenis.start();
        if (restoreFocus && lastFocus) lastFocus.focus();
      }

      openBtn  && openBtn.addEventListener('click', openModal);
      closeBtn && closeBtn.addEventListener('click', () => closeModal());
      backdrop && backdrop.addEventListener('click', () => closeModal());
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
      });

      /* Расчёт цены */
      function pluralDays(n){
        const m10 = n % 10, m100 = n % 100;
        if (m10 === 1 && m100 !== 11) return 'день';
        if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'дня';
        return 'дней';
      }

      function updateCalculation(){
        const type = $('input[name="project_type"]:checked', form);
        if (!type) {
          priceEl.textContent = 'Выберите тип сайта';
          daysEl.textContent = '—';
          return;
        }

        let total = parseInt(type.dataset.price || '0', 10);
        let days  = parseInt(type.dataset.days  || '0', 10);

        $$('input[name="features"]:checked', form).forEach(item => {
          total += parseInt(item.dataset.price || '0', 10);
          days  += Math.ceil(parseInt(item.dataset.days || '0', 10) * PARALLEL_FACTOR);
        });

        if (total > PRICE_CAP) {
          priceEl.textContent = 'Индивидуально';
          daysEl.textContent  = 'Обсудим на брифе';
          return;
        }

        priceEl.textContent = `от ${total.toLocaleString('ru-RU')} ₽`;
        daysEl.textContent  = `≈ ${days} ${pluralDays(days)}`;
      }

      /* Сводка выбора на финальном шаге с кнопками «Изменить» */
      function renderRecap(){
        if (!recapEl) return;
        const type  = $('input[name="project_type"]:checked', form);
        const feats = $$('input[name="features"]:checked', form).map(i => i.value);
        const dl    = $('input[name="deadline"]:checked', form);

        const rows = [
          { label: 'Формат', value: type ? type.value : 'Не выбран',                     step: 1 },
          { label: 'Опции',  value: feats.length ? feats.join(', ') : 'Без доп. опций', step: 2 },
          { label: 'Запуск', value: dl ? dl.value : 'Не выбран',                         step: 3 }
        ];

        recapEl.replaceChildren(...rows.map(r => {
          const li = document.createElement('li');
          li.className = 'brief-recap__row';

          const label = document.createElement('span');
          label.className = 'brief-recap__label';
          label.textContent = r.label;

          const value = document.createElement('span');
          value.className = 'brief-recap__value';
          value.textContent = r.value;

          const edit = document.createElement('button');
          edit.type = 'button';
          edit.className = 'brief-recap__edit';
          edit.textContent = 'Изменить';
          edit.dataset.goto = String(r.step);
          edit.setAttribute('aria-label', `Изменить: ${r.label}`);

          li.append(label, value, edit);
          return li;
        }));
      }

      recapEl && recapEl.addEventListener('click', e => {
        const btn = e.target.closest('[data-goto]');
        if (btn) goToStep(Number(btn.dataset.goto));
      });

      form.addEventListener('change', () => {
        updateCalculation();
        if (currentStep === TOTAL) renderRecap();
      });

      /* Шаги */
      function goToStep(step){
        currentStep = step;
        steps.forEach(s => s.classList.toggle('is-active', Number(s.dataset.step) === step));
        progressBar.style.width = `${(step / TOTAL) * 100}%`;
        prevBtn.hidden = step === 1;
        nextBtn.hidden = step === TOTAL;
        if (step === TOTAL) renderRecap();
        win.scrollTop = 0;
      }

      nextBtn && nextBtn.addEventListener('click', () => {
        if (currentStep < TOTAL) goToStep(currentStep + 1);
      });
      prevBtn && prevBtn.addEventListener('click', () => {
        if (currentStep > 1) goToStep(currentStep - 1);
      });

      function resetForm(){
        form.reset();
        updateCalculation();
        goToStep(1);
        submitBtn.disabled = false;
        submitBtn.textContent = SUBMIT_LABEL;
        statusEl.textContent = '';
      }

      updateCalculation();
      goToStep(1);
      /* Автооткрытие по ссылке ?brief (для постов и переписки) */
      const params = new URLSearchParams(location.search);
      if (params.has('brief') && !params.has('card')) {
        // Ждём, пока уйдёт прелоадер и запустится плавный скролл
        const autoOpen = () => {
          if (document.body.classList.contains('is-loaded')) openModal();
          else setTimeout(autoOpen, 200);
        };
        setTimeout(autoOpen, 300);

        // Убираем ?brief из адреса, чтобы окно не открывалось снова при обновлении
        params.delete('brief');
        const qs = params.toString();
        history.replaceState(null, '', location.pathname + (qs ? `?${qs}` : '') + location.hash);
      }

      /* Отправка: Google Apps Script -> Telegram + таблица */
      form.addEventListener('submit', async e => {
        e.preventDefault();
        if (submitBtn.disabled) return; // защита от двойного нажатия

        submitBtn.disabled = true;
        submitBtn.textContent = 'Отправка...';
        statusEl.textContent = '';

        const fd = new FormData(form);
        const data = {
          name:       String(fd.get('client_name') || '').trim().slice(0, 80),
          contact:    String(fd.get('client_contact') || '').trim().slice(0, 80),
          type:       fd.get('project_type'),
          features:   fd.getAll('features').join(', ') || 'Нет',
          deadline:   fd.get('deadline'),
          calc_price: priceEl.textContent,
          calc_days:  daysEl.textContent
        };

        try {
          // no-cors: ответ сервера прочитать нельзя, ошибка будет только при сбое сети
          await fetch(SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(data)
          });
           if (typeof ym !== 'undefined') {
            ym(114833137, 'reachGoal', 'form_submit_brief');
          }

          closeModal(false);
          thanks.open(data.name);
          resetForm();
        } catch (err) {
          console.warn('Ошибка отправки заявки:', err);
          statusEl.textContent = 'Не удалось отправить. Напишите напрямую: @xaliva_5';
          submitBtn.disabled = false;
          submitBtn.textContent = SUBMIT_LABEL;
        }
      }); // конец обработчика submit
    }     // конец initBriefModal

    initBriefModal();
  }       // конец start

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(start, 1);
  } else {
    addEventListener('DOMContentLoaded', () => setTimeout(start, 1));
  }

  // Отслеживание кликов по всем ссылкам Telegram на сайте
  document.querySelectorAll('a[href*="t.me"]').forEach(link => {
    link.addEventListener('click', () => {
      if (typeof ym !== 'undefined') {
        ym(114833137, 'reachGoal', 'telegram_click');
      } // Закрываем if
    }); // Закрываем addEventListener
  }); // Закрываем forEach

})(); // Закрываем главную функцию (IIFE)
