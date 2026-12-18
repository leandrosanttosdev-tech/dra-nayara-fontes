// Dental Harmony — interações e animações
(() => {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.header');
  const progress = document.querySelector('.progress');
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.querySelector('.nav');
  const links = [...nav.querySelectorAll('a[href^="#"]')];

  // Menu do celular
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

  addEventListener('click', e => !e.target.closest('.header') && setMenu(false));

  // Cabeçalho, barra de progresso e link da seção atual
  const sections = links.map(link => document.querySelector(link.hash));
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('scrolled', scrollY > 20);
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    let current = -1;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top < innerHeight * 0.4) current = i;
    });
    links.forEach((link, i) => link.classList.toggle('active', i === current));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Avaliações passando: duplica os cartões para o movimento não ter emenda
  const marquee = document.querySelector('.marquee');
  if (marquee) {
    const track = marquee.querySelector('.marquee-track');
    [...track.children].forEach(card => {
      const copy = card.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.append(copy);
    });
    // no celular, um toque pausa e outro retoma
    marquee.addEventListener('pointerup', e => {
      if (e.pointerType === 'touch') marquee.classList.toggle('paused');
    });
  }

  // Agendamento: monta a mensagem do WhatsApp conforme as escolhas
  const form = document.querySelector('.form');
  if (form) {
    const preview = form.querySelector('.preview');
    const send = form.querySelector('.send');
    const update = () => {
      const data = new FormData(form);
      const nome = data.get('nome').trim();
      const interesse = data.get('interesse');
      const message = `Olá!${nome ? ` Meu nome é ${nome}.` : ''} Gostaria de agendar ${interesse === 'Avaliação' ? 'uma avaliação' : `uma consulta sobre ${interesse.toLowerCase()}`} com a Dra. Nayara, em ${data.get('local')}, no período da ${data.get('periodo').toLowerCase()}.`;
      preview.textContent = message;
      send.href = `https://wa.me/5579974000740?text=${encodeURIComponent(message)}`;
    };
    form.addEventListener('input', update);
    form.addEventListener('submit', e => { e.preventDefault(); send.click(); });
    update();
  }

  // Mapa: só carrega o Google quando a pessoa pede
  const mapBtn = document.querySelector('[data-map]');
  mapBtn?.addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.src = mapBtn.dataset.map;
    frame.title = 'Mapa do consultório em Aracaju';
    const box = mapBtn.parentElement;
    box.classList.add('loaded');
    box.replaceChildren(frame);
  });

  // Contadores
  const count = el => {
    const target = Number(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    const format = n => (el.dataset.prefix || '') + n.toLocaleString('pt-BR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
    if (reduceMotion) return;
    let start;
    const step = time => {
      start ??= time;
      const t = Math.min((time - start) / 1400, 1);
      el.textContent = format(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // Revelação ao rolar, em cascata dentro de cada grupo
  document.querySelectorAll('[data-stagger]').forEach(group => {
    [...group.children].forEach((child, i) => {
      child.setAttribute('data-reveal', '');
      child.style.setProperty('--delay', `${(i % 4) * 0.1}s`);
    });
  });

  const targets = document.querySelectorAll('[data-reveal]');
  const show = el => {
    el.classList.add('visible');
    el.querySelectorAll('[data-count]').forEach(count);
  };
  if (!('IntersectionObserver' in window)) {
    targets.forEach(show);
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      show(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  targets.forEach(el => observer.observe(el));
})();
