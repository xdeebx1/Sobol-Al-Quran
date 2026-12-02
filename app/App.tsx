import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { PageLayout, PageHeader } from '@/components/page-layout';
import { FileQuestion } from 'lucide-react';

const ChatPage = lazy(() => import('@/app/chat/page'));
const DeveloperPage = lazy(() => import('@/app/developer/page'));
const HadithPage = lazy(() => import('@/app/hadith/page'));
const HomePage = lazy(() => import('@/app/page'));
const PrivacyPage = lazy(() => import('@/app/privacy/page'));
const QuranListeningHomePage = lazy(() => import('@/app/quran/page'));
const QuranPage = lazy(() => import('@/app/quran/read/page'));
const QuranPlaylistsPage = lazy(() => import('@/app/quran/playlists/page'));
const RecitersPage = lazy(() => import('@/app/quran/reciters/page'));
const ReciterPage = lazy(() => import('@/app/quran/reciters/[reciterId]/page'));
const RadioPage = lazy(() => import('@/app/radio/page'));
const StoriesPage = lazy(() => import('@/app/stories/page'));
const TasbihPage = lazy(() => import('@/app/tasbih/page'));
const TermsPage = lazy(() => import('@/app/terms/page'));

const BRAND = 'سُبُل';
const routeTitles: Record<string, string> = {
  '/': 'موقع إسلامي شامل',
  '/quran': 'استمع إلى القرآن الكريم',
  '/quran/read': 'قراءة المصحف',
  '/quran/playlists': 'قوائم التشغيل',
  '/quran/reciters': 'القرّاء',
  '/radio': 'إذاعة القرآن الكريم',
  '/stories': 'قصص وعِبر',
  '/hadith': 'الحديث الشريف',
  '/chat': 'المساعد الإسلامي',
  '/developer': 'عن المطوّر',
  '/tasbih': 'السبحة الإلكترونية',
  '/privacy': 'سياسة الخصوصية',
  '/terms': 'الشروط والأحكام',
};

function useRouteTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    const page = routeTitles[clean] ?? (clean.startsWith('/quran/reciters/') ? 'القرّاء' : 'الصفحة غير موجودة');
    document.title = `${page} | ${BRAND}`;
  }, [pathname]);
}

function NotFoundPage() {
  return (
    <PageLayout>
      <PageHeader title="الصفحة غير موجودة" icon={<FileQuestion className="h-8 w-8 text-accent" />} />
      <p className="px-4 py-12 text-center text-muted-foreground">
        تعذر العثور على الصفحة المطلوبة.
      </p>
    </PageLayout>
  );
}

export function App() {
  useRouteTitle();
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  return (
    <Suspense
      fallback={
        <div className="route-loading" role="status" aria-live="polite">
          <span className="route-loading__dot" aria-hidden="true" />
          <span className="sr-only">جاري تحميل الصفحة...</span>
        </div>
      }
    >
      <div key={pathname} className="route-fade">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/quran" element={<QuranListeningHomePage />} />
        <Route path="/quran/read" element={<QuranPage />} />
        <Route path="/quran/playlists" element={<QuranPlaylistsPage />} />
        <Route path="/quran/reciters" element={<RecitersPage />} />
        <Route path="/quran/reciters/:reciterId" element={<ReciterPage />} />
        <Route path="/radio" element={<RadioPage />} />
        <Route path="/stories" element={<StoriesPage />} />
        <Route path="/hadith" element={<HadithPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/developer" element={<DeveloperPage />} />
        <Route path="/tasbih" element={<TasbihPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </div>
    </Suspense>
  );
}
