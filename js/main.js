const WHATSAPP_NUMBER = '5532998008760';

function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function isDataSaverOrSlowNetwork() {
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!conn) return false;
  if (conn.saveData) return true;
  if (conn.effectiveType && ['slow-2g', '2g'].includes(conn.effectiveType)) return true;
  return false;
}

function shouldPreferMobileStream() {
  if (isDataSaverOrSlowNetwork()) return true;
  if (window.innerWidth <= 768) return true;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (conn && conn.effectiveType && ['slow-2g', '2g', '3g'].includes(conn.effectiveType)) {
    return true;
  }
  return false;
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

  // 1b. Smart 4G Hero Background Video (Viewport Pause)
  const heroVideo = document.getElementById('heroVideo');
  if (heroVideo && heroVideo.getAttribute('src')) {
    const tryPlayHero = () => {
      const p = heroVideo.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };

    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              tryPlayHero();
            } else {
              heroVideo.pause();
            }
          });
        },
        { threshold: 0.08 }
      );
      heroObserver.observe(heroVideo);
    }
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

  // 2b. Smooth scroll for internal section anchors without adding #hash to the URL
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    if (anchor.hasAttribute('data-wa-msg') || anchor.id === 'lightboxWaBtn') return;
    anchor.addEventListener('click', (e) => {
      const targetId = (anchor.getAttribute('href') || '').slice(1);
      if (!targetId) return;
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      e.preventDefault();
      if (navLinks) navLinks.classList.remove('open');

      if (targetId === 'inicio') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    });
  });

  if (window.location.hash) {
    const initialTarget = document.getElementById(window.location.hash.slice(1));
    if (initialTarget) {
      setTimeout(() => {
        initialTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }, 60);
    }
  }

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

  // 4. Cinema Lightbox Modal (Adaptive 4G Videos + High-Res Photos)
  const lightbox = document.getElementById('lightbox');
  const lightboxInner = document.getElementById('lightboxInner');
  const lightboxMediaWrap = document.getElementById('lightboxMediaWrap');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxWaBtn = document.getElementById('lightboxWaBtn');
  const lightboxWaLabel = document.getElementById('lightboxWaLabel');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox({ type, src, mobileSrc, poster, title, orientation, waText }) {
    lightboxMediaWrap.innerHTML = '';
    if (orientation === 'vertical') {
      lightboxInner.classList.add('vertical-video');
    } else {
      lightboxInner.classList.remove('vertical-video');
    }

    if (type === 'video') {
      const loader = document.createElement('span');
      loader.className = 'lightbox-loader';
      loader.textContent = 'Carregando vídeo...';
      lightboxMediaWrap.appendChild(loader);

      const video = document.createElement('video');
      const finalSrc = mobileSrc && shouldPreferMobileStream() ? mobileSrc : src;
      video.src = finalSrc;
      video.preload = 'auto';
      if (poster) video.poster = poster;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.addEventListener(
        'canplay',
        () => {
          loader.remove();
        },
        { once: true }
      );
      lightboxMediaWrap.appendChild(video);
    } else {
      const img = document.createElement('img');
      img.src = src;
      img.alt = title || 'Captação aérea ALTTIN';
      lightboxMediaWrap.appendChild(img);
    }

    lightboxTitle.textContent = title || 'ALTTIN Filmagens Aéreas';
    if (lightboxWaLabel) {
      lightboxWaLabel.textContent = type === 'video' ? 'Quero um vídeo assim' : 'Quero fotos assim';
    }
    if (lightboxWaBtn) {
      const defaultMsg =
        type === 'video'
          ? `Olá Thiago! Assisti ao vídeo "${title}" no portfólio da ALTTIN e gostaria de solicitar um orçamento nesse estilo.`
          : `Olá Thiago! Vi a captação "${title}" no portfólio da ALTTIN e gostaria de solicitar um orçamento.`;
      lightboxWaBtn.href = buildWhatsAppUrl(waText || defaultMsg);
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
      const thumbImg = trigger.querySelector('img');
      openLightbox({
        type: trigger.getAttribute('data-lightbox-type') || 'image',
        src: trigger.getAttribute('data-lightbox-src'),
        mobileSrc: trigger.getAttribute('data-lightbox-src-mobile') || '',
        poster: trigger.getAttribute('data-lightbox-poster') || (thumbImg ? thumbImg.getAttribute('src') : ''),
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

  // 5. Interactive Instagram Carousels (Lazy neighbor preloading to save 4G data)
  document.querySelectorAll('[data-carousel]').forEach((carouselEl) => {
    let slides = [];
    try {
      slides = JSON.parse(carouselEl.getAttribute('data-slides') || '[]');
    } catch (_) {
      slides = [];
    }
    if (!slides.length) return;

    const preloaded = new Set([0]);
    const preloadSlide = (i) => {
      const norm = ((i % slides.length) + slides.length) % slides.length;
      if (!preloaded.has(norm)) {
        preloaded.add(norm);
        const pre = new Image();
        pre.src = slides[norm];
      }
    };

    let idx = 0;
    const imgEl = carouselEl.querySelector('.ig-slide-img');
    const prevBtn = carouselEl.querySelector('.carousel-prev');
    const nextBtn = carouselEl.querySelector('.carousel-next');
    const dotsWrap = carouselEl.querySelector('.carousel-dots');
    const counterEl = carouselEl.querySelector('.ig-slide-counter');

    const goToSlide = (newIdx, userTriggered = false) => {
      idx = ((newIdx % slides.length) + slides.length) % slides.length;
      carouselEl.setAttribute('data-active-index', String(idx));
      if (imgEl) {
        if (userTriggered) imgEl.removeAttribute('loading');
        imgEl.src = slides[idx];
      }
      if (userTriggered && !isDataSaverOrSlowNetwork()) {
        preloadSlide(idx + 1);
        preloadSlide(idx - 1);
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
        goToSlide(idx - 1, true);
      };
    }
    if (nextBtn) {
      nextBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToSlide(idx + 1, true);
      };
    }
    if (dotsWrap) {
      dotsWrap.addEventListener('click', (e) => {
        const dot = e.target.closest('[data-dot-index]');
        if (!dot) return;
        e.preventDefault();
        e.stopPropagation();
        goToSlide(Number(dot.getAttribute('data-dot-index')), true);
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

    goToSlide(0, false);
  });

  // 6. FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-trigger');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach((other) => {
        other.classList.remove('open');
        const otherBtn = other.querySelector('.faq-trigger');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // 6b. Interactive Before/After Terrain Demarcation Slider (Pointer + Touch + Keyboard)
  const terrainCompare = document.getElementById('terrainCompare');
  if (terrainCompare) {
    let currentSplit = 36;
    let isDragging = false;

    const updateSplit = (pct) => {
      const clamped = Math.max(2, Math.min(98, pct));
      currentSplit = clamped;
      terrainCompare.style.setProperty('--split', `${clamped.toFixed(2)}%`);
      terrainCompare.setAttribute('aria-valuenow', String(Math.round(clamped)));
      const beforeBadge = terrainCompare.querySelector('.compare-badge-before');
      if (beforeBadge) {
        beforeBadge.style.opacity = clamped < 22 ? '0' : '1';
      }
    };

    const setFromClientX = (clientX) => {
      const rect = terrainCompare.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      updateSplit(pct);
    };

    terrainCompare.addEventListener('dragstart', (e) => e.preventDefault());

    // Pointer events (Mouse, Pen, Touch in modern browsers)
    terrainCompare.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      if (e.pointerType === 'mouse') e.preventDefault();
      isDragging = true;
      terrainCompare.classList.add('is-dragging');
      if (terrainCompare.setPointerCapture) {
        try {
          terrainCompare.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
      setFromClientX(e.clientX);
    });

    terrainCompare.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      setFromClientX(e.clientX);
    });

    const stopDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      terrainCompare.classList.remove('is-dragging');
      if (e && e.pointerId !== undefined && terrainCompare.releasePointerCapture) {
        try {
          terrainCompare.releasePointerCapture(e.pointerId);
        } catch (_) {}
      }
    };

    terrainCompare.addEventListener('pointerup', stopDrag);
    terrainCompare.addEventListener('pointercancel', stopDrag);

    // Fallback Touch events for older mobile WebViews (e.g. Instagram in-app browser)
    if (!('PointerEvent' in window)) {
      terrainCompare.addEventListener(
        'touchstart',
        (e) => {
          if (!e.touches.length) return;
          isDragging = true;
          terrainCompare.classList.add('is-dragging');
          setFromClientX(e.touches[0].clientX);
        },
        { passive: true }
      );
      terrainCompare.addEventListener(
        'touchmove',
        (e) => {
          if (!isDragging || !e.touches.length) return;
          setFromClientX(e.touches[0].clientX);
        },
        { passive: true }
      );
      terrainCompare.addEventListener('touchend', () => {
        isDragging = false;
        terrainCompare.classList.remove('is-dragging');
      });
    }

    // Keyboard Left/Right support
    terrainCompare.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        updateSplit(currentSplit - 5);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        updateSplit(currentSplit + 5);
      }
    });

    updateSplit(36);

    // Subtle one-time reveal hint when scrolled into view
    if ('IntersectionObserver' in window) {
      let hinted = false;
      const cmpObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !hinted) {
              hinted = true;
              cmpObserver.disconnect();
              let start = null;
              const duration = 900;
              const animateHint = (ts) => {
                if (!start || isDragging) {
                  if (isDragging) return;
                  start = ts;
                }
                const p = Math.min(1, (ts - start) / duration);
                const wave = Math.sin(p * Math.PI) * 14;
                updateSplit(36 + wave);
                if (p < 1 && !isDragging) requestAnimationFrame(animateHint);
              };
              requestAnimationFrame(animateHint);
            }
          });
        },
        { threshold: 0.45 }
      );
      cmpObserver.observe(terrainCompare);
    }
  }

  // 7. Smart WhatsApp Quote Builder Form + Clickable Service Cards
  const chipBtns = document.querySelectorAll('.chip-btn');
  chipBtns.forEach((chip) => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('selected');
    });
  });

  const quoteForm = document.getElementById('quoteForm');
  const entregaSelect = document.getElementById('clienteEntrega');

  document.querySelectorAll('[data-select-service]').forEach((card) => {
    card.addEventListener('click', () => {
      const wanted = (card.getAttribute('data-select-service') || '').split('|').filter(Boolean);
      const wantedFormat = card.getAttribute('data-select-format') || '';

      if (wanted.length) {
        chipBtns.forEach((chip) => {
          const val = chip.getAttribute('data-value');
          if (wanted.includes(val)) {
            chip.classList.add('selected');
          } else {
            chip.classList.remove('selected');
          }
        });
      }

      if (wantedFormat && entregaSelect) {
        Array.from(entregaSelect.options).forEach((opt) => {
          if (opt.value === wantedFormat) {
            entregaSelect.value = wantedFormat;
          }
        });
      }

      if (quoteForm) {
        quoteForm.classList.add('highlight-flash');
        setTimeout(() => quoteForm.classList.remove('highlight-flash'), 1200);
      }
    });
  });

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
