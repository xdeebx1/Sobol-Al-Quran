'use client';

import * as React from 'react';
import { Link, useLocation } from 'react-router-dom';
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
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navRef = React.useRef<HTMLElement>(null);
  const dropRef = React.useRef<HTMLSpanElement>(null);
  const placed = React.useRef(false);

  const isActive = (href: string) => {
    if (
      href === '/quran' &&
      (pathname === '/quran/read' || pathname.startsWith('/quran/read/'))
    ) return false;
    return pathname === href || pathname.startsWith(href + '/');
  };

  // Water-drop indicator: glides to the active link and stretches while moving.
  React.useLayoutEffect(() => {
    const nav = navRef.current;
    const drop = dropRef.current;
    if (!nav || !drop) return;
    const place = () => {
      const active = nav.querySelector<HTMLElement>('a[aria-current="page"]');
      if (!active) {
        drop.style.opacity = '0';
        return;
      }
      if (!placed.current) {
        drop.style.transition = 'none';
      }
      drop.style.opacity = '1';
      drop.style.width = `${active.offsetWidth}px`;
      drop.style.height = `${active.offsetHeight}px`;
      drop.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;
      if (!placed.current) {
        void drop.offsetWidth;
        drop.style.transition = '';
        placed.current = true;
      } else {
        drop.classList.add('is-moving');
        window.setTimeout(() => drop.classList.remove('is-moving'), 340);
      }
    };
    place();
    const ro = new ResizeObserver(() => {
      placed.current = false;
      place();
    });
    ro.observe(nav);
    document.fonts?.ready.then(() => {
      placed.current = false;
      place();
    });
    return () => ro.disconnect();
  }, [pathname]);

  return (
    <header className={cn('bar', scrolled ? 'shadow-sacred' : '')}>
      <div className="wrap">
        <Link to="/" className="logo" aria-label="الصفحة الرئيسية">
          <Logo />
        </Link>

        <nav aria-label="التنقل الرئيسي" ref={navRef} className="lg-nav">
          <span ref={dropRef} className="lg-drop" aria-hidden="true" />
          {navLinks.map((link) => (
            <Link key={link.href} to={link.href} aria-current={isActive(link.href) ? 'page' : undefined}>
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
    </header>
  );
}
