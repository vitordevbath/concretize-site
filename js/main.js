/* ==========================================================================
   Concretize — Global JS
   Header scroll state, mobile menu, scroll reveals, broker avatar pulse,
   animated counters, floating particles, property filters, page fade
   transitions.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileNav();
  initScrollReveals();
  initBrokerAvatars();
  initHeroTimeline();
  initCounters();
  initParticles();
  initPropertyFilters();
  initPageTransitions();
});

/* Header background on scroll */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const toggle = () => {
    if (window.scrollY > 40) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };

  toggle();
  window.addEventListener('scroll', toggle, { passive: true });
}

/* Mobile hamburger menu */
function initMobileNav() {
  const hamburger = document.querySelector('.hamburger');
  const mobileNav = document.querySelector('.mobile-nav');
  if (!hamburger || !mobileNav) return;

  hamburger.addEventListener('click', () => {
    mobileNav.classList.toggle('is-open');
    hamburger.classList.toggle('is-active');
    document.body.style.overflow = mobileNav.classList.contains('is-open') ? 'hidden' : '';
  });

  mobileNav.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('is-open');
      hamburger.classList.remove('is-active');
      document.body.style.overflow = '';
    });
  });
}

/* Scroll reveal animations — GSAP ScrollTrigger with IntersectionObserver fallback */
function initScrollReveals() {
  const cardTargets = document.querySelectorAll('.reveal');
  const titleTargets = document.querySelectorAll('.section-heading h2, .page-hero h1');
  const statsTargets = document.querySelectorAll('.stats-section, .stats-grid');

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    if (cardTargets.length) {
      const groups = {};
      cardTargets.forEach((el) => {
        const parent = el.parentElement;
        const key = parent ? parent.className : 'default';
        groups[key] = groups[key] || [];
        groups[key].push(el);
      });

      Object.values(groups).forEach((group) => {
        gsap.to(group, {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: group[0],
            start: 'top 85%',
          },
        });
      });
    }

    titleTargets.forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: 'inset(0 0 100% 0)', opacity: 0 },
        {
          clipPath: 'inset(0 0 0% 0)',
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
          },
        }
      );
    });

    statsTargets.forEach((el) => {
      gsap.fromTo(
        el,
        { scale: 0.95, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.9,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
          },
        }
      );
    });

    return;
  }

  // Fallback: IntersectionObserver
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  cardTargets.forEach((el) => observer.observe(el));
}

/* Hero entrance timeline (GSAP) */
function initHeroTimeline() {
  const hero = document.querySelector('[data-hero-timeline]');
  if (!hero || !window.gsap) return;

  const headline = hero.querySelector('h1');
  const subtitle = hero.querySelector('.subtitle');
  const rest = hero.querySelectorAll('[data-hero-fade]');

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (headline) {
    tl.from(headline, { opacity: 0, y: 40, duration: 0.9 });
  }
  if (subtitle) {
    tl.from(subtitle, { opacity: 0, y: 30, duration: 0.8 }, '-=0.5');
  }
  if (rest.length) {
    tl.from(rest, { opacity: 0, y: 24, duration: 0.7, stagger: 0.12 }, '-=0.4');
  }
}

/* Broker avatar pulse + entrance stagger (Anime.js) */
function initBrokerAvatars() {
  const rings = document.querySelectorAll('.avatar-ring');
  if (!rings.length) return;

  if (window.anime) {
    anime({
      targets: '.avatar-ring',
      scale: [0.85, 1],
      opacity: [0, 1],
      delay: anime.stagger(80),
      duration: 700,
      easing: 'easeOutElastic(1, 0.7)',
    });

    anime({
      targets: '.avatar-ring',
      scale: [1, 1.05, 1],
      opacity: [1, 0.6, 1],
      duration: 2200,
      easing: 'easeInOutSine',
      loop: true,
      delay: anime.stagger(220, { start: 900 }),
    });
  }

  rings.forEach((ring) => {
    ring.addEventListener('mouseenter', () => {
      if (window.anime) {
        anime({
          targets: ring,
          scale: 1.08,
          duration: 300,
          easing: 'easeOutQuad',
        });
      }
    });
    ring.addEventListener('mouseleave', () => {
      if (window.anime) {
        anime({
          targets: ring,
          scale: 1,
          duration: 300,
          easing: 'easeOutQuad',
        });
      }
    });
  });
}

/* Animated number counters — triggers once per element when scrolled into view */
function initCounters() {
  const targets = document.querySelectorAll('[data-count]');
  if (!targets.length) return;

  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1800;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      const formatted = decimals > 0
        ? value.toFixed(decimals)
        : Math.round(value).toLocaleString('pt-BR');
      el.textContent = formatted + suffix;

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        const finalValue = decimals > 0 ? target.toFixed(decimals) : target.toLocaleString('pt-BR');
        el.textContent = finalValue + suffix;
      }
    };

    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  targets.forEach((el) => observer.observe(el));
}

/* Floating hero particles (Anime.js) */
function initParticles() {
  const container = document.querySelector('.home-hero .particles');
  if (!container) return;

  const count = 18;

  for (let i = 0; i < count; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    const size = 2 + Math.random() * 2;
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.top = Math.random() * 100 + '%';
    particle.style.opacity = (0.15 + Math.random() * 0.15).toFixed(2);
    container.appendChild(particle);

    if (window.anime) {
      anime({
        targets: particle,
        translateX: () => anime.random(-60, 60),
        translateY: () => anime.random(-60, 60),
        duration: () => anime.random(4000, 9000),
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
        delay: anime.random(0, 2000),
      });
    }
  }
}

/* Property filters — vanilla JS, real-time filtering by tipo/bairro/preço.
   Works on any `.filters-bar[data-filter-target]` + its matching
   `#<id>.property-grid`, so the same code drives index, comprar and alugar. */
function initPropertyFilters() {
  document.querySelectorAll('.filters-bar[data-filter-target]').forEach((bar) => {
    const grid = document.getElementById(bar.dataset.filterTarget);
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll('.property-card'));
    const tipoSel = bar.querySelector('[data-filter="tipo"]');
    const bairroSel = bar.querySelector('[data-filter="bairro"]');
    const precoInput = bar.querySelector('[data-filter="preco"]');
    const precoLabel = bar.querySelector('[data-filter-preco-label]');
    const resetBtn = bar.querySelector('[data-filter-reset]');
    const emptyState = grid.parentElement.querySelector('.filter-empty-state');
    const resultsCount = document.querySelector(
      (bar.dataset.filterResults ? '#' + bar.dataset.filterResults : null)
    );

    const formatPrice = (v) => Number(v).toLocaleString('pt-BR');

    const updatePrecoLabel = () => {
      if (precoInput && precoLabel) {
        precoLabel.textContent = 'R$ ' + formatPrice(precoInput.value);
      }
    };

    const apply = () => {
      const tipo = tipoSel ? tipoSel.value : '';
      const bairro = bairroSel ? bairroSel.value : '';
      const maxPreco = precoInput ? Number(precoInput.value) : Infinity;
      let visibleCount = 0;

      cards.forEach((card) => {
        const matchesTipo = !tipo || card.dataset.tipo === tipo;
        const matchesBairro = !bairro || card.dataset.bairro === bairro;
        const matchesPreco = !precoInput || Number(card.dataset.preco) <= maxPreco;
        const visible = matchesTipo && matchesBairro && matchesPreco;
        card.classList.toggle('is-hidden', !visible);
        if (visible) visibleCount++;
      });

      if (emptyState) {
        emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
      }
      if (resultsCount) {
        resultsCount.textContent = visibleCount + (visibleCount === 1 ? ' imóvel encontrado' : ' imóveis encontrados');
      }
    };

    if (precoInput) {
      updatePrecoLabel();
      precoInput.addEventListener('input', () => {
        updatePrecoLabel();
        apply();
      });
    }
    if (tipoSel) tipoSel.addEventListener('change', apply);
    if (bairroSel) bairroSel.addEventListener('change', apply);

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (tipoSel) tipoSel.value = '';
        if (bairroSel) bairroSel.value = '';
        if (precoInput) precoInput.value = precoInput.max;
        updatePrecoLabel();
        apply();
      });
    }

    apply();
  });
}

/* Page fade transition on internal navigation */
function initPageTransitions() {
  const overlay = document.createElement('div');
  overlay.className = 'page-transition-overlay';
  document.body.appendChild(overlay);

  document.querySelectorAll('a[href$=".html"]').forEach((link) => {
    if (link.target === '_blank' || link.hasAttribute('download')) return;

    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('http')) return;

      e.preventDefault();
      overlay.classList.add('is-active');
      setTimeout(() => {
        window.location.href = href;
      }, 300);
    });
  });
}
