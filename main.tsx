import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from '@/app/App';
import { AudioPlaybackProvider } from '@/components/audio-playback-provider';
import '@fontsource/amiri-quran/arabic-400.css';
import '@fontsource/tajawal/arabic-400.css';
import '@fontsource/tajawal/latin-400.css';
import '@fontsource/tajawal/arabic-500.css';
import '@fontsource/tajawal/latin-500.css';
import '@fontsource/tajawal/arabic-700.css';
import '@fontsource/tajawal/latin-700.css';
import '@fontsource/tajawal/arabic-800.css';
import '@fontsource/tajawal/latin-800.css';
import './app/globals.css';
import './app/polish.css';
import './app/liquid-glass.css';

// Real backdrop refraction (SVG filter inside backdrop-filter) only works in Chromium; Safari/Firefox get the blur + specular fallback.
const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands;
if (brands?.some((b) => b.brand === 'Chromium')) document.documentElement.classList.add('lg-refract');

// Static lens on large glass surfaces (nav pill, tab bar, play button): sized to each element, Chromium only.
if (document.documentElement.classList.contains('lg-refract')) {
  void import('./lib/liquid-lens').then(({ lensFilter }) => {
    const sel = '.lg-nav, .lg-tabs, .quran-listening__play';
    const ro = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        const el = entry.target as HTMLElement;
        const { width, height } = entry.contentRect;
        const f = width > 0 ? lensFilter(width, height, el.matches('.quran-listening__play') ? 1 : 0.45) : null;
        if (f) el.style.setProperty('--lens-static', f.filter);
      });
    });
    const seen = new WeakSet<Element>();
    const scan = () => document.querySelectorAll(sel).forEach((el) => { if (!seen.has(el)) { seen.add(el); ro.observe(el); } });
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
    scan();
  });
}

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Missing root element');

createRoot(rootElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <AudioPlaybackProvider>
        <App />
      </AudioPlaybackProvider>
    </BrowserRouter>
  </React.StrictMode>
);
