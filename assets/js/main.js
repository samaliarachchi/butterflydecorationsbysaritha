/**
 * Butterfly Decorations By Saritha 2 — Interactive UI Script
 * Zero Node.js / Pure Vanilla JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initScrollReveal();
  initFaqAccordion();
  initServiceTabs();
  initGalleryPage();
  initContactForm();
  initDynamicYear();
});

/* ---------- Sticky Navigation & Mobile Menu ---------- */
function initNavigation() {
  const nav = document.getElementById('site-nav');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const openIcon = document.getElementById('menu-open-icon');
  const closeIcon = document.getElementById('menu-close-icon');

  if (nav) {
    const onScroll = () => {
      if (window.scrollY > 24) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.contains('hidden');
      mobileMenu.classList.toggle('hidden');
      menuBtn.setAttribute('aria-expanded', String(isHidden));
      if (openIcon && closeIcon) {
        openIcon.classList.toggle('hidden', isHidden);
        closeIcon.classList.toggle('hidden', !isHidden);
      }
    });

    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        menuBtn.setAttribute('aria-expanded', 'false');
        if (openIcon && closeIcon) {
          openIcon.classList.remove('hidden');
          closeIcon.classList.add('hidden');
        }
      });
    });
  }
}

/* ---------- Scroll Reveal Observer ---------- */
function initScrollReveal() {
  const nodes = document.querySelectorAll('.reveal');
  if (!nodes.length) return;

  if (!('IntersectionObserver' in window)) {
    nodes.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const revealAllAboveFoldOrPassed = () => {
    nodes.forEach(el => {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('is-visible');
      }
    });
  };

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });

  nodes.forEach(el => observer.observe(el));
  window.addEventListener('scroll', revealAllAboveFoldOrPassed, { passive: true });
  setTimeout(revealAllAboveFoldOrPassed, 250);
}

/* ---------- FAQ Accordion ---------- */
function initFaqAccordion() {
  document.querySelectorAll('.faq-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      if (!item) return;
      const isOpen = item.classList.contains('open');
      // Close siblings in same container
      const container = item.parentElement;
      if (container) {
        container.querySelectorAll('.faq-item.open').forEach(openItem => {
          if (openItem !== item) openItem.classList.remove('open');
        });
      }
      item.classList.toggle('open', !isOpen);
    });
  });
}

/* ---------- Service Category Tabs (services.html) ---------- */
function initServiceTabs() {
  const tabBtns = document.querySelectorAll('[data-service-tab]');
  const panels = document.querySelectorAll('[data-service-panel]');
  if (!tabBtns.length || !panels.length) return;

  const activate = (target) => {
    tabBtns.forEach(btn => {
      const active = btn.getAttribute('data-service-tab') === target;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    panels.forEach(panel => {
      const match = target === 'all' || panel.getAttribute('data-service-panel') === target;
      panel.classList.toggle('hidden', !match);
    });
  };

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => activate(btn.getAttribute('data-service-tab')));
  });

  // Check URL hash or ?category=
  const params = new URLSearchParams(window.location.search);
  const cat = params.get('category');
  if (cat) activate(cat);
}

/* ---------- Full Portfolio Gallery & Lightbox (gallery.html) ---------- */
function initGalleryPage() {
  const grid = document.getElementById('gallery-grid');
  const filterBar = document.getElementById('gallery-filters');
  const searchInput = document.getElementById('gallery-search');
  const resultCount = document.getElementById('gallery-count');
  const emptyState = document.getElementById('gallery-empty');

  if (!grid || !window.PORTFOLIO_ITEMS) return;

  const items = window.PORTFOLIO_ITEMS;
  const categories = window.PORTFOLIO_CATEGORIES || [];

  let activeCategory = 'all';
  let searchQuery = '';
  let filteredItems = [...items];
  let currentIndex = 0;

  // Read initial category from URL query string
  const params = new URLSearchParams(window.location.search);
  const urlCat = params.get('filter');
  if (urlCat && categories.some(c => c.id === urlCat)) {
    activeCategory = urlCat;
  }

  // Render filter buttons with accurate counts
  if (filterBar) {
    filterBar.innerHTML = categories.map(cat => {
      const count = cat.id === 'all'
        ? items.length
        : items.filter(i => i.category === cat.id).length;
      const isActive = cat.id === activeCategory;
      return `
        <button type="button"
          data-filter="${cat.id}"
          class="filter-chip ${isActive ? 'active' : ''} inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap">
          <span>${cat.label}</span>
          <span class="chip-count text-[11px] font-semibold px-2 py-0.5 rounded-full">${count}</span>
        </button>
      `;
    }).join('');

    filterBar.querySelectorAll('[data-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-filter');
        filterBar.querySelectorAll('[data-filter]').forEach(b => {
          b.classList.toggle('active', b === btn);
        });
        renderGallery();
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderGallery();
    });
  }

  function renderGallery() {
    filteredItems = items.filter(item => {
      const catMatch = activeCategory === 'all' || item.category === activeCategory;
      const queryMatch = !searchQuery ||
        item.title.toLowerCase().includes(searchQuery) ||
        item.event.toLowerCase().includes(searchQuery) ||
        item.description.toLowerCase().includes(searchQuery) ||
        item.location.toLowerCase().includes(searchQuery);
      return catMatch && queryMatch;
    });

    if (resultCount) {
      resultCount.textContent = `Showing ${filteredItems.length} of ${items.length} real celebration photos`;
    }

    if (emptyState) {
      emptyState.classList.toggle('hidden', filteredItems.length > 0);
    }

    grid.innerHTML = filteredItems.map((item, idx) => `
      <figure class="masonry-item group cursor-pointer" data-idx="${idx}">
        <div class="relative overflow-hidden rounded-2xl bg-white border border-[#1B1726]/10 shadow-sm hover:shadow-xl transition-all duration-300">
          <img
            src="${item.src}"
            alt="${escapeHtml(item.title)} — Butterfly Decorations By Saritha 2 Rome"
            loading="lazy"
            class="w-full h-auto object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-[#1B1726]/85 via-[#1B1726]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5 text-white">
            <span class="text-[11px] uppercase tracking-[0.18em] text-[#E8C589] font-semibold mb-1">${escapeHtml(item.event)}</span>
            <h3 class="font-display text-xl leading-snug font-semibold">${escapeHtml(item.title)}</h3>
            <p class="text-xs text-white/80 mt-1 flex items-center gap-1.5">
              <span>${escapeHtml(item.location)}</span>
              <span>•</span>
              <span>Click to enlarge</span>
            </p>
          </div>
          <div class="p-3.5 sm:hidden bg-white">
            <span class="text-[10px] uppercase tracking-[0.16em] text-[#C98A2C] font-semibold">${escapeHtml(item.event)}</span>
            <h3 class="font-display text-lg text-[#1B1726] leading-snug">${escapeHtml(item.title)}</h3>
          </div>
        </div>
      </figure>
    `).join('');

    grid.querySelectorAll('[data-idx]').forEach(fig => {
      fig.addEventListener('click', () => {
        openLightbox(parseInt(fig.getAttribute('data-idx'), 10));
      });
    });
  }

  // Lightbox controls
  const lightbox = document.getElementById('lightbox-modal');
  const lbImg = document.getElementById('lb-image');
  const lbEvent = document.getElementById('lb-event');
  const lbTitle = document.getElementById('lb-title');
  const lbDesc = document.getElementById('lb-description');
  const lbMeta = document.getElementById('lb-meta');
  const lbCounter = document.getElementById('lb-counter');
  const lbInquire = document.getElementById('lb-inquire');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');

  function openLightbox(idx) {
    if (!lightbox || !filteredItems[idx]) return;
    currentIndex = idx;
    updateLightbox();
    lightbox.classList.remove('hidden');
    lightbox.classList.add('flex');
    document.body.classList.add('lightbox-open');
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.add('hidden');
    lightbox.classList.remove('flex');
    document.body.classList.remove('lightbox-open');
  }

  function stepLightbox(delta) {
    if (!filteredItems.length) return;
    currentIndex = (currentIndex + delta + filteredItems.length) % filteredItems.length;
    updateLightbox();
  }

  function updateLightbox() {
    const item = filteredItems[currentIndex];
    if (!item) return;
    if (lbImg) {
      lbImg.src = item.src;
      lbImg.alt = item.title;
    }
    if (lbEvent) lbEvent.textContent = item.event;
    if (lbTitle) lbTitle.textContent = item.title;
    if (lbDesc) lbDesc.textContent = item.description;
    if (lbMeta) lbMeta.textContent = `${item.location}  •  ${item.date}  •  Photo: ${item.credit}`;
    if (lbCounter) lbCounter.textContent = `${currentIndex + 1} / ${filteredItems.length}`;
    if (lbInquire) {
      const ref = encodeURIComponent(`${item.title} (${item.event})`);
      lbInquire.href = `contact.html?ref=${ref}`;
    }
  }

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => stepLightbox(-1));
  if (lbNext) lbNext.addEventListener('click', () => stepLightbox(1));

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.id === 'lb-inner-backdrop') {
        closeLightbox();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });

  // Reset search button if present
  const resetBtn = document.getElementById('gallery-reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      activeCategory = 'all';
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      if (filterBar) {
        filterBar.querySelectorAll('[data-filter]').forEach(b => {
          b.classList.toggle('active', b.getAttribute('data-filter') === 'all');
        });
      }
      renderGallery();
    });
  }

  renderGallery();
}

/* ---------- Contact & Booking Inquiry Form (contact.html) ---------- */
function initContactForm() {
  const form = document.getElementById('inquiry-form');
  if (!form) return;

  // Auto-fill from URL params (?service=... & ?ref=...)
  const params = new URLSearchParams(window.location.search);
  const serviceParam = params.get('service');
  const refParam = params.get('ref');
  const eventSelect = document.getElementById('event-type');
  const messageField = document.getElementById('event-notes');
  const refBadge = document.getElementById('ref-look-badge');
  const refText = document.getElementById('ref-look-text');

  if (serviceParam && eventSelect) {
    const match = Array.from(eventSelect.options).find(opt =>
      opt.value.toLowerCase().includes(serviceParam.toLowerCase()) ||
      opt.textContent.toLowerCase().includes(serviceParam.toLowerCase())
    );
    if (match) eventSelect.value = match.value;
  }

  if (refParam && refBadge && refText) {
    refBadge.classList.remove('hidden');
    refText.textContent = refParam;
    if (messageField && !messageField.value) {
      messageField.value = `Hi Saritha! I loved your "${refParam}" decoration setup and would love something in a similar style for my upcoming event.`;
    }
  }

  const clearRefBtn = document.getElementById('clear-ref-look');
  if (clearRefBtn && refBadge) {
    clearRefBtn.addEventListener('click', () => {
      refBadge.classList.add('hidden');
    });
  }

  // Modal elements
  const modal = document.getElementById('inquiry-modal');
  const modalSummary = document.getElementById('modal-summary-text');
  const waBtn = document.getElementById('modal-wa-btn');
  const copyBtn = document.getElementById('modal-copy-btn');
  const closeBtn = document.getElementById('modal-close-btn');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('full-name')?.value.trim();
    const phone = document.getElementById('phone')?.value.trim();
    const email = document.getElementById('email')?.value.trim();
    const eventType = eventSelect?.value || 'Custom Event';
    const eventDate = document.getElementById('event-date')?.value || 'To be confirmed';
    const guests = document.getElementById('guest-count')?.value.trim() || 'Not specified';
    const venue = document.getElementById('venue')?.value.trim() || 'Rome, Italy';
    const palette = document.getElementById('color-palette')?.value.trim() || 'Open to recommendations';
    const notes = messageField?.value.trim() || '—';

    if (!name || !phone) {
      alert('Please enter your name and phone / WhatsApp number so Saritha can reply to you.');
      return;
    }

    const summaryLines = [
      `Hello Butterfly Decorations By Saritha 2!`,
      ``,
      `Name: ${name}`,
      `Phone / WhatsApp: ${phone}`,
      email ? `Email: ${email}` : null,
      `Event Type: ${eventType}`,
      `Preferred Date: ${eventDate}`,
      `Estimated Guests: ${guests}`,
      `Venue / Area in Rome: ${venue}`,
      `Preferred Colors / Theme: ${palette}`,
      `Details: ${notes}`
    ].filter(Boolean).join('\n');

    if (modalSummary) modalSummary.textContent = summaryLines;
    if (waBtn) {
      waBtn.href = `https://wa.me/393394600438?text=${encodeURIComponent(summaryLines)}`;
    }
    if (copyBtn) {
      copyBtn.onclick = () => {
        navigator.clipboard?.writeText(summaryLines).then(() => {
          copyBtn.textContent = 'Copied to Clipboard!';
          setTimeout(() => { copyBtn.textContent = 'Copy Message'; }, 2200);
        });
      };
    }

    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }
  });

  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }
    });
  }
}

/* ---------- Footer Copyright Year ---------- */
function initDynamicYear() {
  const year = new Date().getFullYear();
  document.querySelectorAll('[data-current-year]').forEach(el => {
    el.textContent = year;
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
