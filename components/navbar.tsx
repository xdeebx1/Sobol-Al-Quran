'use client';

import * as React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, BookOpen, BookMarked, Headphones, Radio, MessageCircle } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { lensFilter } from '@/lib/liquid-lens';

const navLinks = [
  { href: '/quran', label: 'استمع', icon: Headphones },
  { href: '/quran/read', label: 'القراءة', icon: BookOpen },
  { href: '/chat', label: 'المساعد', icon: MessageCircle },
  { href: '/radio', label: 'الإذاعة', icon: Radio },
  { href: '/hadith', label: 'الحديث', icon: BookMarked },
];

function Logo() {
  return (
    <div className="inline-flex items-center gap-2.5">
      <svg viewBox="-12 -12 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-7 w-7" aria-hidden="true">
        <rect x="-7" y="-7" width="14" height="14" />
        <rect x="-7" y="-7" width="14" height="14" transform="rotate(45)" />
      </svg>
      <span className="font-kufi text-xl font-black text-gold-gradient leading-none">سُبُل</span>
    </div>
  );
}

export function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const navigateRef = React.useRef(navigate);
  navigateRef.current = navigate;
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const rootRef = React.useRef<HTMLDivElement>(null);
  const firstRun = React.useRef(true);

  const isActive = (href: string) => {
    if (
      href === '/quran' &&
      (pathname === '/quran/read' || pathname.startsWith('/quran/read/'))
    ) return false;
    return pathname === href || pathname.startsWith(href + '/');
  };

  // Water-drop indicator: glides to the active link and stretches while moving.
  // Works for every nav with [data-drop] (desktop pill, phone chips, phone tabs).
  React.useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const navs = Array.from(root.querySelectorAll<HTMLElement>('nav[data-drop]'));
    const place = (nav: HTMLElement, animate: boolean) => {
      const drop = nav.querySelector<HTMLElement>('.lg-drop');
      const active = nav.querySelector<HTMLElement>('a[aria-current="page"]');
      if (!drop) return;
      if (!active || active.offsetWidth === 0) {
        drop.style.opacity = '0';
        return;
      }
      if (!animate) drop.style.transition = 'none';
      drop.style.opacity = '1';
      // iOS 26 style: where the bar doesn't clip, the drop is bigger than the tab and overflows the bar
      const bleed = getComputedStyle(nav).overflowX === 'visible' ? 9 : 0;
      drop.style.width = `${active.offsetWidth + bleed * 2}px`;
      drop.style.height = `${active.offsetHeight + bleed * 1.6}px`;
      drop.style.transform = `translate3d(${active.offsetLeft - bleed}px, ${active.offsetTop - bleed * 0.8}px, 0)`;
      if (!animate) {
        void drop.offsetWidth;
        drop.style.transition = '';
      } else {
        drop.classList.remove('is-moving');
        void drop.offsetWidth;
        drop.classList.add('is-moving');
      }
      const activeEl = nav.querySelector<HTMLElement>('a[aria-current="page"]');
      if (activeEl && nav.scrollWidth > nav.clientWidth) {
        nav.scrollTo({ left: activeEl.offsetLeft - nav.clientWidth / 2 + activeEl.offsetWidth / 2, behavior: animate ? 'smooth' : 'auto' });
      }
    };
    navs.forEach((nav) => place(nav, firstRun.current ? false : true));
    firstRun.current = false;
    const ro = new ResizeObserver(() => navs.forEach((nav) => place(nav, false)));
    navs.forEach((nav) => ro.observe(nav));
    document.fonts?.ready.then(() => navs.forEach((nav) => place(nav, false)));
    // Drag the drop across the tabs: it follows the finger, grows, then snaps to the nearest tab.
    const cleanups = navs.map((nav) => {
      const drop = nav.querySelector<HTMLElement>('.lg-drop');
      if (!drop) return () => undefined;
      const links = () => Array.from(nav.querySelectorAll<HTMLAnchorElement>('a'));
      let startX = 0;
      let dragging = false;
      let armed = false;
      let moved = false;
      let grab = 0;
      let liftTimer = 0;
      const lower = () => {
        window.clearTimeout(liftTimer);
        liftTimer = window.setTimeout(() => {
          nav.removeAttribute('data-lifted');
          drop.classList.remove('is-lifted');
        }, 380);
      };
      const nearest = (cx: number) => {
        let best: HTMLAnchorElement | null = null;
        let bestD = Infinity;
        links().forEach((a) => {
          const d = Math.abs(a.offsetLeft + a.offsetWidth / 2 - cx);
          if (d < bestD) { bestD = d; best = a; }
        });
        return best as HTMLAnchorElement | null;
      };
      const localX = (e: PointerEvent) => e.clientX - nav.getBoundingClientRect().left + nav.scrollLeft;
      const down = (e: PointerEvent) => {
        const a = (e.target as HTMLElement).closest('a');
        if (!a || e.button > 0) return;
        const isChips = nav.classList.contains('lg-chips');
        if (isChips && a.getAttribute('aria-current') !== 'page') return;
        armed = true; dragging = false; moved = false;
        window.clearTimeout(liftTimer);
        nav.setAttribute('data-lifted', '');
        drop.classList.add('is-lifted');
        if (document.documentElement.classList.contains('lg-refract')) {
          const bl = getComputedStyle(nav).overflowX === 'visible' ? 9 : 0;
          const f = lensFilter(a.offsetWidth + bl * 2, a.offsetHeight + bl * 1.6);
          if (f) {
            drop.style.setProperty('--lens', f.filter);
            drop.style.setProperty('--rim', f.rim);
          }
        }
        if (a.getAttribute('aria-current') !== 'page') {
          const bleed = getComputedStyle(nav).overflowX === 'visible' ? 9 : 0;
          drop.style.width = `${a.offsetWidth + bleed * 2}px`;
          drop.style.height = `${a.offsetHeight + bleed * 1.6}px`;
          drop.style.transform = `translate3d(${a.offsetLeft - bleed}px, ${a.offsetTop - bleed * 0.8}px, 0)`;
        }
        startX = e.clientX;
        const active = nav.querySelector<HTMLElement>('a[aria-current="page"]');
        grab = active ? localX(e) - (active.offsetLeft + active.offsetWidth / 2) : 0;
      };
      const move = (e: PointerEvent) => {
        if (!armed) return;
        if (!dragging && Math.abs(e.clientX - startX) > 6) {
          dragging = true;
          moved = true;
          nav.setPointerCapture(e.pointerId);
          drop.classList.add('is-dragging');
          drop.style.transition = 'transform 0.08s linear, scale 0.25s cubic-bezier(0.34,1.45,0.5,1), width 0.25s, height 0.25s';
        }
        if (!dragging) return;
        const w = drop.offsetWidth;
        const x = Math.max(0, Math.min(nav.scrollWidth - w, localX(e) - grab - w / 2));
        drop.style.transform = `translate3d(${x}px, ${drop.offsetTop}px, 0)`;
        const n = nearest(x + w / 2);
        links().forEach((a) => a.toggleAttribute('data-hover', a === n));
      };
      const up = () => {
        if (!armed) return;
        armed = false;
        lower();
        links().forEach((a) => a.removeAttribute('data-hover'));
        if (!dragging) return;
        dragging = false;
        drop.classList.remove('is-dragging');
        drop.style.transition = '';
        const w = drop.offsetWidth;
        const x = parseFloat(/translate3d\(([-\d.]+)px/.exec(drop.style.transform)?.[1] ?? '0');
        const n = nearest(x + w / 2);
        if (n) {
          const href = n.getAttribute('href');
          if (href && n.getAttribute('aria-current') !== 'page') navigateRef.current(href);
          else place(nav, true);
        }
      };
      const click = (e: MouseEvent) => {
        if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
      };
      nav.addEventListener('pointerdown', down);
      nav.addEventListener('pointermove', move);
      nav.addEventListener('pointerup', up);
      nav.addEventListener('pointercancel', up);
      nav.addEventListener('click', click, true);
      return () => {
        nav.removeEventListener('pointerdown', down);
        nav.removeEventListener('pointermove', move);
        nav.removeEventListener('pointerup', up);
        nav.removeEventListener('pointercancel', up);
        nav.removeEventListener('click', click, true);
      };
    });
    return () => {
      ro.disconnect();
      cleanups.forEach((c) => c());
    };
  }, [pathname]);

  return (
    <div ref={rootRef} className="lg-navroot">
    <header className={cn('bar', scrolled ? 'shadow-sacred' : '')}>
      <div className="wrap">
        <Link to="/" className="logo" aria-label="الصفحة الرئيسية">
          <Logo />
        </Link>

        <nav aria-label="التنقل الرئيسي" data-drop className="lg-nav">
          <span className="lg-drop" aria-hidden="true" />
          {navLinks.map((link) => (
            <Link key={link.href} to={link.href} draggable={false} aria-current={isActive(link.href) ? 'page' : undefined}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <button type="button" className="ibtn lg:hidden" aria-label="فتح القائمة">
                <Menu className="h-4 w-4" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 p-0 bg-background border-l border-border">
              <SheetTitle className="sr-only">قائمة التنقل</SheetTitle>
              <SheetDescription className="sr-only">روابط أقسام الموقع</SheetDescription>
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between p-5 border-b border-border">
                  <Logo />
                  <SheetClose asChild>
                    <button type="button" className="ibtn" aria-label="إغلاق القائمة"><X className="h-4 w-4" /></button>
                  </SheetClose>
                </div>
                <div className="flex-1 overflow-y-auto p-3 space-y-1">
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <SheetClose key={link.href} asChild>
                        <Link
                          to={link.href}
                          className={cn(
                            'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors',
                            isActive(link.href) ? 'bg-accent/10 text-primary' : 'text-foreground/70 hover:text-primary hover:bg-accent/5'
                          )}
                        >
                          <Icon className="h-4 w-4 text-gold" />
                          {link.label}
                        </Link>
                      </SheetClose>
                    );
                  })}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <nav aria-label="التنقل (جوال)" data-drop className="lg-chips">
        <span className="lg-drop" aria-hidden="true" />
        {navLinks.map((link) => {
          const Icon = link.icon;
          return (
            <Link key={link.href} to={link.href} draggable={false} aria-current={isActive(link.href) ? 'page' : undefined}>
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
    <nav aria-label="التنقل السفلي" data-drop className="lg-tabs">
      <span className="lg-drop" aria-hidden="true" />
      {navLinks.map((link) => {
        const Icon = link.icon;
        return (
          <Link key={link.href} to={link.href} draggable={false} aria-current={isActive(link.href) ? 'page' : undefined}>
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span>{link.label}</span>
          </Link>
        );
      })}
    </nav>
    </div>
  );
}
