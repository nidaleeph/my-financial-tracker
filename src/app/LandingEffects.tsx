'use client';

import { useEffect } from 'react';

export function LandingEffects() {
  useEffect(() => {
    document.documentElement.classList.add('landing-ready');

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = () => window.innerWidth > 1024;

    const header = document.getElementById('site-header');
    const phone = document.getElementById('phone-mock');
    const spot = document.getElementById('spotlight');

    // Sticky header
    const onScroll = () => {
      if (header) header.classList.toggle('scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Spotlight + phone parallax (skip entirely on reduced motion or mobile)
    let rafId = 0;
    let spotX = window.innerWidth / 2;
    let spotY = window.innerHeight / 2;
    let targetX = spotX;
    let targetY = spotY;
    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (phone && isDesktop()) {
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        const dx = (e.clientX - cx) / cx;
        const dy = (e.clientY - cy) / cy;
        const rotY = -8 + dx * -4;
        const rotX = 4 + dy * -2;
        phone.style.transform = `perspective(2000px) rotateY(${rotY}deg) rotateX(${rotX}deg)`;
      } else if (phone) {
        phone.style.transform = '';
      }
    };
    const tick = () => {
      spotX += (targetX - spotX) * 0.08;
      spotY += (targetY - spotY) * 0.08;
      if (spot) {
        spot.style.left = spotX + 'px';
        spot.style.top = spotY + 'px';
      }
      rafId = requestAnimationFrame(tick);
    };
    if (!reduceMotion) {
      window.addEventListener('mousemove', onMouseMove);
      rafId = requestAnimationFrame(tick);
    }

    // Resize listener clears inline transform when crossing breakpoint
    const onResize = () => {
      if (phone && !isDesktop()) phone.style.transform = '';
    };
    window.addEventListener('resize', onResize);

    // Number counters
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
    function animateCount(el: HTMLElement) {
      if (el.dataset.counted === 'true') return;
      el.dataset.counted = 'true';
      const to = parseFloat(el.dataset.countTo || '0');
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      if (reduceMotion) {
        const formatted = to >= 10000 ? to.toLocaleString('en-US') : to.toString();
        el.textContent = prefix + formatted + suffix;
        return;
      }
      const duration = 1400;
      const start = performance.now();
      function step(now: number) {
        const t = Math.min(1, (now - start) / duration);
        const v = to * easeOutCubic(t);
        const formatted =
          to >= 10000 ? Math.round(v).toLocaleString('en-US') : Math.round(v).toString();
        el.textContent = prefix + formatted + suffix;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    // Reveal on scroll + trigger counters within
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            el.classList.add('in');
            el.querySelectorAll<HTMLElement>('[data-count-to]').forEach(animateCount);
            if (el.dataset.countTo) animateCount(el);
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -80px 0px' },
    );
    document.querySelectorAll('[data-reveal], [data-reveal-stagger]').forEach((el) => io.observe(el));

    // Kick off hero counters since they're already in viewport
    const heroTimer = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>('.hero [data-count-to]').forEach(animateCount);
    }, 200);

    // Live wedding countdown
    const updateWedding = () => {
      const target = new Date('2027-02-25T00:00:00').getTime();
      const now = Date.now();
      const diff = target - now;
      if (diff <= 0) return;
      const days = Math.floor(diff / 86400000);
      const weeks = Math.floor(days / 7);
      const months = Math.floor(days / 30.44);
      const hours = Math.floor(diff / 3600000);
      const set = (id: string, val: number) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val.toLocaleString('en-US');
      };
      set('wd-months', months);
      set('wd-weeks', weeks);
      set('wd-days', days);
      set('wd-hours', hours);
      set('phoneDays', days);
    };
    updateWedding();
    const weddingTimer = window.setInterval(updateWedding, 60000);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(rafId);
      clearTimeout(heroTimer);
      window.clearInterval(weddingTimer);
      io.disconnect();
    };
  }, []);

  return null;
}
