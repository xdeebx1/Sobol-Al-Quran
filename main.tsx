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
