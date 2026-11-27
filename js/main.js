const WHATSAPP_NUMBER = '5532998008760';

function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

document.addEventListener('DOMContentLoaded', () => {
  // 1. Sticky Navbar & Mobile Menu
  const navbar = document.getElementById('navbar');
  const mobileToggle = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');

  const onScroll = () => {
    if (window.scrollY > 36) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }

  // 2. Wire quick WhatsApp triggers with custom pre-filled messages
  document.querySelectorAll('[data-wa-msg]').forEach((el) => {
    const msg = el.getAttribute('data-wa-msg');
    if (el.tagName === 'A') {
      el.href = buildWhatsAppUrl(msg);
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    } else {
      el.addEventListener('click', () => {
        window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
      });
    }
  });

  // 3. Portfolio Category Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioCards = document.querySelectorAll('.portfolio-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      portfolioCards.forEach((card) => {
        const cats = (card.getAttribute('data-category') || '').split(' ');
        if (cat === 'all' || cats.includes(cat)) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 4. Cinema Lightbox Modal (Videos with Sound + High-Res Photos)
  const lightbox = document.getElementById('lightbox');
  const lightboxInner = document.getElementById('lightboxInner');
  const lightboxMediaWrap = document.getElementById('lightboxMediaWrap');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxWaBtn = document.getElementById('lightboxWaBtn');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox({ type, src, title, orientation, waText }) {
    lightboxMediaWrap.innerHTML = '';
    if (orientation === 'vertical') {
      lightboxInner.classList.add('vertical-video');
    } else {
      lightboxInner.classList.remove('vertical-video');
    }

    if (type === 'video') {
      const video = document.createElement('video');
      video.src = src;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      lightboxMediaWrap.appendChild(video);
    } else {
      const img = document.createElement('img');
      img.src = src;
      img.alt = title || 'Captação aérea ALTTIN';
      lightboxMediaWrap.appendChild(img);
    }

    lightboxTitle.textContent = title || 'ALTTIN Filmagens Aéreas';
    if (lightboxWaBtn) {
      lightboxWaBtn.href = buildWhatsAppUrl(
        waText || `Olá Thiago! Vi "${title}" no portfólio da ALTTIN e gostaria de solicitar um orçamento.`
      );
    }
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightboxMediaWrap.innerHTML = '';
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openLightbox({
        type: trigger.getAttribute('data-lightbox-type') || 'image',
        src: trigger.getAttribute('data-lightbox-src'),
        title: trigger.getAttribute('data-lightbox-title'),
        orientation: trigger.getAttribute('data-lightbox-orient') || 'horizontal',
        waText: trigger.getAttribute('data-lightbox-wa'),
      });
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) {
      closeLightbox();
    }
  });

  // 5. Interactive Instagram Carousels
  document.querySelectorAll('[data-carousel]').forEach((carouselEl) => {
    let slides = [];
    try {
      slides = JSON.parse(carouselEl.getAttribute('data-slides') || '[]');
    } catch (_) {
      slides = [];
    }
    if (!slides.length) return;

    slides.forEach((url) => {
      const pre = new Image();
      pre.src = url;
    });

    let idx = 0;
    const imgEl = carouselEl.querySelector('.ig-slide-img');
    const prevBtn = carouselEl.querySelector('.carousel-prev');
    const nextBtn = carouselEl.querySelector('.carousel-next');
    const dotsWrap = carouselEl.querySelector('.carousel-dots');
    const counterEl = carouselEl.querySelector('.ig-slide-counter');

    const goToSlide = (newIdx) => {
      idx = ((newIdx % slides.length) + slides.length) % slides.length;
      carouselEl.setAttribute('data-active-index', String(idx));
      if (imgEl) {
        imgEl.removeAttribute('loading');
        imgEl.src = slides[idx];
      }
      if (counterEl) {
        counterEl.textContent = `${idx + 1}/${slides.length}`;
      }
      if (dotsWrap) {
        dotsWrap.innerHTML = slides
          .map(
            (_, i) =>
              `<button type="button" class="carousel-dot ${i === idx ? 'active' : ''}" data-dot-index="${i}" aria-label="Ir para slide ${i + 1}"></button>`
          )
          .join('');
      }
    };

    if (prevBtn) {
      prevBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToSlide(idx - 1);
      };
    }
    if (nextBtn) {
      nextBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToSlide(idx + 1);
      };
    }
    if (dotsWrap) {
      dotsWrap.addEventListener('click', (e) => {
        const dot = e.target.closest('[data-dot-index]');
        if (!dot) return;
        e.preventDefault();
        e.stopPropagation();
        goToSlide(Number(dot.getAttribute('data-dot-index')));
      });
    }
    if (imgEl) {
      imgEl.style.cursor = 'pointer';
      imgEl.onclick = () => {
        openLightbox({
          type: 'image',
          src: slides[idx],
          title: `${imgEl.alt || 'Carrossel Instagram'} (${idx + 1}/${slides.length})`,
          orientation: 'vertical',
        });
      };
    }

    goToSlide(0);
  });

  // 6. Smart WhatsApp Quote Builder Form
  const chipBtns = document.querySelectorAll('.chip-btn');
  chipBtns.forEach((chip) => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('selected');
    });
  });

  const quoteForm = document.getElementById('quoteForm');
  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = (document.getElementById('clienteNome')?.value || '').trim();
      const cidade = (document.getElementById('clienteCidade')?.value || 'Ubá - MG').trim();
      const entrega = document.getElementById('clienteEntrega')?.value || 'Vídeo editado p/ Reels + Fotos';
      const detalhes = (document.getElementById('clienteDetalhes')?.value || '').trim();

      const selecionados = Array.from(document.querySelectorAll('.chip-btn.selected')).map((c) =>
        c.getAttribute('data-value')
      );
      const servicosTexto = selecionados.length ? selecionados.join(', ') : 'Filmagem e Fotografia Aérea';

      const linhas = [
        'Olá Thiago! Vim pelo site da *ALTTIN Filmagens Aéreas* e gostaria de solicitar um orçamento:',
        '',
        nome ? `*Nome/Empresa:* ${nome}` : null,
        `*Serviço(s):* ${servicosTexto}`,
        `*Local/Cidade:* ${cidade}`,
        `*Formato desejado:* ${entrega}`,
        detalhes ? `*Detalhes do projeto:* ${detalhes}` : null,
      ].filter((l) => l !== null);

      window.open(buildWhatsAppUrl(linhas.join('\n')), '_blank', 'noopener,noreferrer');
    });
  }
});
