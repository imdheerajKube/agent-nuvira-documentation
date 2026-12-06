/* =====================================================
   Agent-Nuvira — Website Interactions
   Scroll animations, navbar, copy buttons, particles
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // --- Sticky Navbar ---
  const navbar = document.getElementById('navbar');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    if (currentScroll > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    lastScroll = currentScroll;
  });

  // --- Mobile Nav Toggle ---
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('active');
  });

  // Close nav on link click
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navLinks.classList.remove('active');
    });
  });

  // --- Smooth Scroll for Anchor Links ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const navHeight = navbar.offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }
    });
  });

  // --- Copy to Clipboard ---
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy');
      if (!text) return;

      try {
        await navigator.clipboard.writeText(text);
        btn.classList.add('copied');
        const originalHTML = btn.innerHTML;
        btn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        `;
        setTimeout(() => {
          btn.classList.remove('copied');
          btn.innerHTML = originalHTML;
        }, 2000);
      } catch (err) {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
    });
  });

  // --- Scroll Animation with Intersection Observer ---
  const animateElements = () => {
    const elements = document.querySelectorAll(
      '.feature-card, .provider-card, .extension-card, .quickstart-step, .pipeline-agent, .metric, .git-pr-card'
    );

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = entry.target.getAttribute('data-delay') || '0';
          entry.target.style.transitionDelay = `${delay}ms`;
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    elements.forEach(el => {
      el.classList.add('fade-in');
      observer.observe(el);
    });
  };

  animateElements();

  // --- Particle Effect for Hero Background ---
  const createParticles = () => {
    const container = document.getElementById('particles');
    if (!container) return;

    const particleCount = 40;

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      const size = Math.random() * 3 + 1;
      const x = Math.random() * 100;
      const y = Math.random() * 100;
      const duration = Math.random() * 20 + 10;
      const delay = Math.random() * 10;

      particle.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        background: rgba(99, 102, 241, ${Math.random() * 0.3 + 0.1});
        border-radius: 50%;
        left: ${x}%;
        top: ${y}%;
        pointer-events: none;
        animation: float-particle ${duration}s ease-in-out ${delay}s infinite;
      `;

      container.appendChild(particle);
    }
  };

  createParticles();

  // --- Terminal Animation ---
  const animateTerminal = () => {
    // Scoped to the static proof terminal: the hero widget is interactive, so
    // its output must be readable the moment a tab is switched, not fade in
    // seconds later (and its hidden panels would start invisible).
    const logs = document.querySelectorAll('#governance .terminal-output .log');
    if (!logs.length) return;

    logs.forEach((log, index) => {
      log.style.opacity = '0';
      log.style.display = 'block';
      setTimeout(() => {
        log.style.transition = 'opacity 0.5s ease';
        log.style.opacity = '1';
      }, 800 + index * 600);
    });
  };

  // Start terminal animation after a short delay
  setTimeout(animateTerminal, 1500);

  // --- Tabs, shared by the hero gate widget and the dashboard showcase ---
  // Click plus Left/Right arrows, because a tablist that only answers the mouse
  // is a tablist a keyboard user cannot operate.
  const wireTablist = (tabs, activate) => {
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const step = event.key === 'ArrowRight' ? 1 : tabs.length - 1;
        const next = tabs[(index + step) % tabs.length];
        next.focus();
        next.click();
      });
    });
  };

  // --- Interactive hero gate widget ---
  const gateTabs = Array.from(document.querySelectorAll('[data-gate-tab]'));
  if (gateTabs.length) {
    wireTablist(gateTabs, (tab) => {
      gateTabs.forEach((other) => {
        const active = other === tab;
        other.setAttribute('aria-selected', String(active));
        other.classList.toggle('is-active', active);
        const panel = document.getElementById(other.getAttribute('aria-controls'));
        if (panel) panel.hidden = !active;
      });
    });
  }

  // Zone 2 scope: show what a grant changes, and say plainly that it is a
  // simulation of a real, expiring store entry.
  const grantToggle = document.querySelector('[data-grant-sim]');
  const grantResult = document.querySelector('[data-grant-result]');
  if (grantToggle && grantResult) {
    grantToggle.addEventListener('click', () => {
      const on = grantToggle.getAttribute('aria-pressed') !== 'true';
      grantToggle.setAttribute('aria-pressed', String(on));
      grantToggle.textContent = on ? 'Revoke the simulated grant' : 'Simulate a 15-minute grant';
      grantResult.hidden = !on;
    });
  }

  // Tamper test: swap the sealed and edited copies of the same receipt, so the
  // verdict flips from valid to BROKEN without the page inventing a status.
  const tamperToggle = document.querySelector('[data-tamper-toggle]');
  const tamperVerdict = document.querySelector('[data-tamper-verdict]');
  const tamperStates = Array.from(document.querySelectorAll('[data-tamper-state]'));
  if (tamperToggle && tamperVerdict && tamperStates.length === 2) {
    tamperToggle.addEventListener('click', () => {
      const broken = tamperToggle.getAttribute('aria-pressed') !== 'true';
      tamperToggle.setAttribute('aria-pressed', String(broken));
      tamperToggle.textContent = broken ? 'Restore the sealed byte (0 \u2192 1)' : 'Flip one byte (1 \u2192 0)';
      tamperStates.forEach((el) => {
        el.hidden = (el.getAttribute('data-tamper-state') === 'valid') === broken;
      });
      tamperVerdict.classList.toggle('is-broken', broken);
      tamperVerdict.classList.toggle('is-valid', !broken);
      tamperVerdict.textContent = broken
        ? '\u26d4 digest BROKEN \u2014 one governance field changed, exit 1'
        : '\u2705 digest valid \u00b7 signature valid \u00b7 exit 0';
    });
  }

  // --- Browser-framed dashboard showcase ---
  const shotTabs = Array.from(document.querySelectorAll('[data-shot-tab]'));
  const browserPath = document.querySelector('[data-browser-path]');
  if (shotTabs.length) {
    wireTablist(shotTabs, (tab) => {
      shotTabs.forEach((other) => {
        const active = other === tab;
        other.setAttribute('aria-selected', String(active));
        other.classList.toggle('is-active', active);
        const panel = document.getElementById(other.getAttribute('aria-controls'));
        if (panel) panel.hidden = !active;
      });
      if (browserPath) browserPath.textContent = tab.getAttribute('data-path') || '';
    });
  }

  // --- Bento cards: pointer-tracked border glow ---
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion) {
    document.querySelectorAll('.bento-card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      });
    });
  }
});

// --- Add CSS for fade-in animation dynamically ---
const style = document.createElement('style');
style.textContent = `
  .fade-in {
    opacity: 0;
    transform: translateY(24px);
    transition: opacity 0.6s ease, transform 0.6s ease;
  }

  .fade-in.visible {
    opacity: 1;
    transform: translateY(0);
  }

  @keyframes float-particle {
    0%, 100% { transform: translateY(0) translateX(0); }
    25% { transform: translateY(-20px) translateX(10px); }
    50% { transform: translateY(-10px) translateX(-10px); }
    75% { transform: translateY(-30px) translateX(5px); }
  }
`;
document.head.appendChild(style);
