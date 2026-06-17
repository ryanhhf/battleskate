/* =============================================
   BATTLESKATE — app.js
   ============================================= */

'use strict';

/* ---- Cursor ---- */
(function initCursor() {
  const cursor = document.getElementById('cursor');
  const trail = document.getElementById('cursorTrail');
  let mx = -100, my = -100, tx = -100, ty = -100;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.transform = `translate(${mx - 6}px, ${my - 6}px)`;
  });

  function animTrail() {
    tx += (mx - tx) * 0.15;
    ty += (my - ty) * 0.15;
    trail.style.transform = `translate(${tx - 18}px, ${ty - 18}px)`;
    requestAnimationFrame(animTrail);
  }
  animTrail();

  document.querySelectorAll('a, button, [data-id]').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('expanded');
      trail.classList.add('expanded');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('expanded');
      trail.classList.remove('expanded');
    });
  });
})();

/* ---- Particle System ---- */
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let W = canvas.width = window.innerWidth;
  let H = canvas.height = window.innerHeight;
  const particles = [];
  const count = 60;

  window.addEventListener('resize', () => {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  });

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 0.5;
      this.vy = (Math.random() - 0.5) * 0.5;
      this.size = Math.random() * 1.5 + 0.5;
      this.alpha = Math.random() * 0.5 + 0.1;
      const colors = ['255,107,0', '0,212,255', '123,0,255', '0,255,157'];
      this.color = colors[Math.floor(Math.random() * colors.length)];
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color}, ${this.alpha})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < count; i++) particles.push(new Particle());

  function draw() {
    ctx.clearRect(0, 0, W, H);
    // Draw connection lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(255,107,0,${0.06 * (1 - dist / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ---- Navbar scroll effect ---- */
(function initNavbar() {
  const nav = document.getElementById('navbar');
  const links = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);

    // Active link highlight
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
    });
    links.forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === `#${current}`);
    });
  });

  // Mobile menu
  const toggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  toggle.addEventListener('click', () => navLinks.classList.toggle('mobile-open'));
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('mobile-open'));
  });
})();

/* ---- Animated Counters ---- */
function animateCounter(el, target, duration = 1800, suffix = '') {
  let start = 0;
  const step = timestamp => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(ease * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---- Intersection Observer for scroll animations ---- */
(function initScrollAnimations() {
  // Hero stats
  const statNums = document.querySelectorAll('.stat-number[data-target]');
  const heroObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        statNums.forEach(el => animateCounter(el, parseInt(el.dataset.target)));
        heroObserver.disconnect();
      }
    });
  }, { threshold: 0.5 });
  if (statNums.length) heroObserver.observe(statNums[0].closest('.hero-stats'));

  // Speed counter
  const speedNum = document.getElementById('speedNum');
  const speedBar = document.getElementById('speedBar');
  const speedObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(speedNum, 312);
        speedBar.style.width = '87%';
        speedObserver.disconnect();
      }
    });
  }, { threshold: 0.4 });
  if (speedNum) speedObserver.observe(speedNum.closest('.speed-section'));

  // Reveal animations
  const reveals = document.querySelectorAll('.product-card, .feature-card, .team-card, .testimonial-card');
  reveals.forEach(el => el.classList.add('reveal'));
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 80);
      }
    });
  }, { threshold: 0.1 });
  reveals.forEach(el => revealObs.observe(el));
})();

/* ---- Cart State ---- */
const cart = {
  items: [],
  add(id, name, price, img) {
    const existing = this.items.find(i => i.id === id);
    if (existing) {
      existing.qty++;
    } else {
      this.items.push({ id, name, price: parseFloat(price), img, qty: 1 });
    }
    this.render();
    this.open();
  },
  remove(id) {
    this.items = this.items.filter(i => i.id !== id);
    this.render();
  },
  changeQty(id, delta) {
    const item = this.items.find(i => i.id === id);
    if (item) {
      item.qty += delta;
      if (item.qty <= 0) this.remove(id);
      else this.render();
    }
  },
  total() {
    return this.items.reduce((s, i) => s + i.price * i.qty, 0);
  },
  count() {
    return this.items.reduce((s, i) => s + i.qty, 0);
  },
  open() {
    document.getElementById('cartSidebar').classList.add('open');
    document.getElementById('cartOverlay').classList.add('active');
    document.body.style.overflow = 'hidden';
  },
  close() {
    document.getElementById('cartSidebar').classList.remove('open');
    document.getElementById('cartOverlay').classList.remove('active');
    document.body.style.overflow = '';
  },
  render() {
    const cartItemsEl = document.getElementById('cartItems');
    const cartEmptyEl = document.getElementById('cartEmpty');
    const cartFooterEl = document.getElementById('cartFooter');
    const cartCountEl = document.getElementById('cartCount');
    const cartTotalEl = document.getElementById('cartTotal');

    const count = this.count();
    cartCountEl.textContent = count;
    cartCountEl.classList.toggle('visible', count > 0);

    if (this.items.length === 0) {
      cartEmptyEl.style.display = '';
      cartFooterEl.style.display = 'none';
      // Clear old items
      [...cartItemsEl.children].forEach(c => {
        if (!c.id || c.id !== 'cartEmpty') c.remove();
      });
      return;
    }

    cartEmptyEl.style.display = 'none';
    cartFooterEl.style.display = '';
    cartTotalEl.textContent = `₹${this.total().toLocaleString('en-IN')}`;

    // Rebuild items
    cartItemsEl.innerHTML = '';
    this.items.forEach(item => {
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `
        <img src="${item.img}" alt="${item.name}" class="cart-item-img" />
        <div class="cart-item-details">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">₹${(item.price * item.qty).toLocaleString('en-IN')}</div>
          <div class="cart-item-controls">
            <button class="qty-btn" data-id="${item.id}" data-delta="-1">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-btn" data-id="${item.id}" data-delta="1">+</button>
            <button class="cart-item-remove" data-remove="${item.id}">✕ Remove</button>
          </div>
        </div>
      `;
      cartItemsEl.appendChild(div);
    });

    cartItemsEl.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        cart.changeQty(btn.dataset.id, parseInt(btn.dataset.delta));
      });
    });
    cartItemsEl.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', () => cart.remove(btn.dataset.remove));
    });
  }
};

/* ---- Cart Events ---- */
document.getElementById('cartBtn').addEventListener('click', () => cart.open());
document.getElementById('cartClose').addEventListener('click', () => cart.close());
document.getElementById('cartOverlay').addEventListener('click', () => cart.close());
document.getElementById('checkoutBtn').addEventListener('click', () => {
  showToast('>>', 'Redirecting to secure checkout...');
  setTimeout(() => cart.close(), 1500);
});

/* ---- Add to Cart Buttons ---- */
document.querySelectorAll('.btn-add-cart').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const { id, name, price, img } = btn.dataset;
    cart.add(id, name, price, img);
    btn.classList.add('added');
    setTimeout(() => btn.classList.remove('added'), 1200);
    showToast('+1', `${name.split(' ').slice(0, 2).join(' ')} added to cart!`);
  });
});

/* ---- Toast Notification ---- */
function showToast(icon, message) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3100);
}

/* ---- Product Filter ---- */
(function initFilter() {
  const tabs = document.querySelectorAll('.filter-tab');
  const cards = document.querySelectorAll('.product-card');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;
      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.style.display = match ? '' : 'none';
        if (match) {
          card.style.animation = 'none';
          card.offsetHeight; // reflow
          card.style.animation = '';
        }
      });
    });
  });
})();

/* ---- Product Favorites ---- */
document.querySelectorAll('.product-fav').forEach(fav => {
  fav.addEventListener('click', e => {
    e.stopPropagation();
    fav.classList.toggle('liked');
    fav.textContent = fav.classList.contains('liked') ? '♥' : '♡';
    if (fav.classList.contains('liked')) showToast('WL', 'Added to wishlist!');
  });
});

/* ---- Quick View Modal ---- */
const productData = {
  '1': {
    name: 'APEX X1 Carbon Battle Skates',
    tag: 'Carbon Series',
    price: '₹32,499',
    oldPrice: '₹45,999',
    img: 'hero_skates_1781675613749.png',
    desc: 'The APEX X1 is our flagship battle racing skate, engineered with aerospace-grade carbon fiber for unmatched rigidity and responsiveness. Every millimeter is optimized for championship performance.',
    features: ['NanoCarbon monocoque frame — 40% lighter', 'MagDrive ABEC-11 ceramic bearings', 'CNC-machined 110mm racing wheels', 'Heat-moldable Ortholite liner', 'Quick-lace buckle system', 'Officially certified for Pro Circuit racing'],
    rawPrice: 32499,
    id: '1'
  },
  '2': {
    name: 'STORM Pro Racing Helmet',
    tag: 'Pro Protection',
    price: '₹18,999',
    oldPrice: null,
    img: 'product_helmet_1781675627026.png',
    desc: 'The STORM helmet combines aerodynamic design with CE-certified multi-impact protection. Wind-tunnel tested to reduce drag at top battle racing speeds while keeping you safe.',
    features: ['CE EN 1078 & ASTM F1492 certified', 'D3O impact-absorbing liner', 'AeroVent dual airflow system', 'Mirror-tint anti-scratch visor', 'Magnetic quick-release chin strap', 'Multiple colorways available'],
    rawPrice: 18999,
    id: '2'
  },
  '3': {
    name: 'BLAZE Racing Wheel Set',
    tag: 'Accessories',
    price: '₹7,499',
    oldPrice: '₹10,799',
    img: 'product_wheels_1781675640702.png',
    desc: 'Precision-cast urethane wheels with a 84A hardness rating for maximum speed on smooth tracks. Each wheel is individually balanced for vibration-free performance at top speed.',
    features: ['84A high-rebound urethane compound', '110mm diameter racing profile', 'Includes 8 wheels + ABEC-9 bearings', 'Precision-balanced within 0.02g', 'Compatible with all 165mm+ frames', 'Available in multiple hardness options'],
    rawPrice: 7499,
    id: '3'
  },
  '4': {
    name: 'TITAN Impact Shield Set',
    tag: 'Pro Protection',
    price: '₹12,499',
    oldPrice: '₹16,599',
    img: 'product_pads_1781675652743.png',
    desc: 'Full protection set including knee, elbow, and wrist guards. The TITAN Shield Set uses military-spec D3O smart material that stays flexible until impact, then instantly hardens.',
    features: ['D3O smart gel impact protection', 'Carbon fiber hard shell cap', 'Moisture-wicking compression sleeve', 'Anti-slip inner grip lining', 'Fully adjustable strap system', 'Knee, elbow, and wrist guards included'],
    rawPrice: 12499,
    id: '4'
  },
  '5': {
    name: 'VORTEX Aero Racing Suit',
    tag: 'Apparel',
    price: '₹29,199',
    oldPrice: null,
    img: 'product_suit_1781675674317.png',
    desc: 'Wind-tunnel tested one-piece racing suit with seamless aerodynamic construction. The VORTEX reduces drag by 28% compared to standard sportswear, giving you every possible advantage.',
    features: ['Wind-tunnel tested aerodynamic design', 'Seamless UPF 50+ Lycra construction', 'Strategic padding in impact zones', 'Italian microfiber panels for breathability', 'Compression zone mapping', 'Custom team printing available'],
    rawPrice: 29199,
    id: '5'
  },
  '6': {
    name: 'CLAW Battle Racing Gloves',
    tag: 'Accessories',
    price: '₹6,599',
    oldPrice: '₹9,999',
    img: 'product_gloves_1781675688622.png',
    desc: 'Precision-fit battle racing gloves with carbon fiber knuckle protection and anti-slip grip zones. Designed to keep your hands protected during high-contact race battles without sacrificing feel.',
    features: ['Carbon fiber dorsal knuckle guard', 'Silicone grip zones on palm', 'Perforated leather for breathability', 'Velcro wrist closure system', 'Touch-screen compatible fingertips', 'CE Level 1 EN 13594 certified'],
    rawPrice: 6599,
    id: '6'
  }
};

function openModal(id) {
  const data = productData[id];
  if (!data) return;
  const content = document.getElementById('modalContent');
  content.innerHTML = `
    <div class="modal-inner">
      <div class="modal-img-wrap">
        <img src="${data.img}" alt="${data.name}" />
      </div>
      <div class="modal-details">
        <div class="modal-tag">${data.tag}</div>
        <h2 class="modal-name">${data.name}</h2>
        <div class="modal-price">
          ${data.oldPrice ? `<span style="font-size:1rem;color:var(--color-text-muted);text-decoration:line-through;margin-right:0.5rem">${data.oldPrice}</span>` : ''}
          ${data.price}
        </div>
        <p class="modal-desc">${data.desc}</p>
        <div class="modal-features">
          ${data.features.map(f => `<div class="modal-feature">${f}</div>`).join('')}
        </div>
        <button class="modal-add-btn" data-id="${data.id}" data-name="${data.name}" data-price="${data.rawPrice}" data-img="${data.img}">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
          ADD TO CART
        </button>
      </div>
    </div>
  `;
  // Bind modal add to cart
  content.querySelector('.modal-add-btn').addEventListener('click', function() {
    cart.add(this.dataset.id, this.dataset.name, this.dataset.price, this.dataset.img);
    showToast('+1', `${this.dataset.name.split(' ').slice(0,2).join(' ')} added!`);
    closeModal();
  });
  document.getElementById('modalOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  document.getElementById('modalOverlay').classList.remove('active');
  document.body.style.overflow = '';
}
document.querySelectorAll('.btn-quick-view').forEach(btn => {
  btn.addEventListener('click', () => openModal(btn.dataset.id));
});
document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modalOverlay').addEventListener('click', e => {
  if (e.target === document.getElementById('modalOverlay')) closeModal();
});

/* ---- Testimonial Slider ---- */
(function initSlider() {
  const track = document.getElementById('testimonialTrack');
  const dotsContainer = document.getElementById('sliderDots');
  const slides = track.querySelectorAll('.testimonial-card');
  let current = 0;
  let autoTimer;

  // Create dots
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  });

  function goTo(idx) {
    current = (idx + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    dotsContainer.querySelectorAll('.slider-dot').forEach((d, i) =>
      d.classList.toggle('active', i === current));
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), 4500);
  }

  document.getElementById('sliderPrev').addEventListener('click', () => goTo(current - 1));
  document.getElementById('sliderNext').addEventListener('click', () => goTo(current + 1));

  // Auto-play
  autoTimer = setInterval(() => goTo(current + 1), 4500);

  // Touch support
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) goTo(dx > 0 ? current - 1 : current + 1);
  });
})();

/* ---- Newsletter Form ---- */
document.getElementById('newsletterForm').addEventListener('submit', e => {
  e.preventDefault();
  const email = document.getElementById('newsletterEmail').value;
  if (email) {
    showToast('OK', `${email.split('@')[0]}, you are in! Check your email.`);
    document.getElementById('newsletterEmail').value = '';
  }
});

/* ---- Parallax on hero image ---- */
window.addEventListener('mousemove', e => {
  const heroImg = document.getElementById('heroImg');
  if (!heroImg) return;
  const x = (e.clientX / window.innerWidth - 0.5) * 12;
  const y = (e.clientY / window.innerHeight - 0.5) * 8;
  heroImg.style.transform = `translateY(var(--float-offset, 0px)) rotateY(${x}deg) rotateX(${-y}deg)`;
});

/* ---- Smooth anchor scroll offset for fixed navbar ---- */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80;
      window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
    }
  });
});

/* ---- Init cart render ---- */
cart.render();

console.log('%c BATTLESKATE -- Elite Racing Equipment', 'font-family:monospace;font-size:14px;font-weight:bold;color:#ff6b00');
console.log('%cBuilt for those who race at the edge of possible.', 'color:#a0a0b8;font-family:monospace');
