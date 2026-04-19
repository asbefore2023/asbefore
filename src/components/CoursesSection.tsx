import { useState, useEffect } from 'react';
import { Scale, TrendingUp, Building } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    let videoId: string | null = null;
    if (u.hostname === 'youtu.be') {
      videoId = u.pathname.slice(1).split('?')[0];
    } else if (u.hostname.includes('youtube.com')) {
      videoId = u.searchParams.get('v');
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}?fs=1` : null;
  } catch {
    return null;
  }
}

const DEFAULT_VIDEOS = ['https://youtu.be/JqSKzCb5ErI?si=vcXuo5tEQgfpKUNT'];

function loadVideos(): string[] {
  try {
    const stored = localStorage.getItem('course_2_videos');
    if (stored) return JSON.parse(stored);
    const legacy = localStorage.getItem('course_2_video_url');
    return legacy ? [legacy] : DEFAULT_VIDEOS;
  } catch {
    return DEFAULT_VIDEOS;
  }
}

export default function CoursesSection() {
  const { t, language } = useLanguage();
  const [videos, setVideos] = useState<string[]>([]);
  const isRTL = language === 'he';

  useEffect(() => {
    const load = () => setVideos(loadVideos());
    load();
    window.addEventListener('course2VideoUpdated', load);
    return () => window.removeEventListener('course2VideoUpdated', load);
  }, []);

  const courses = [
    { icon: Scale, titleKey: 'courses.1.title', descKey: 'courses.1.desc' },
    { icon: TrendingUp, titleKey: 'courses.2.title', descKey: 'courses.2.desc' },
    { icon: Building, titleKey: 'courses.3.title', descKey: 'courses.3.desc' }
  ];

  return (
    <section className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">{t('courses.title')}</h2>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">{t('courses.subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {courses.map((course, index) => {
            const Icon = course.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all hover:-translate-y-2"
              >
                <div className="bg-[#001f5b] text-white p-6 rounded-full w-fit mb-6">
                  <Icon size={40} />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{t(course.titleKey)}</h3>
                <p className="text-lg text-gray-600 leading-relaxed">{t(course.descKey)}</p>
              </div>
            );
          })}
        </div>

        {videos.some(url => getYouTubeEmbedUrl(url)) && (
          <div
            className="mt-10 flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
            dir={isRTL ? 'rtl' : 'ltr'}
            style={{ scrollbarWidth: 'thin' }}
          >
            {videos.map((url, i) => {
              const embedUrl = getYouTubeEmbedUrl(url);
              if (!embedUrl) return null;
              return (
                <div
                  key={i}
                  className="shrink-0 w-full max-w-3xl mx-auto snap-center rounded-2xl overflow-hidden shadow-2xl aspect-video"
                >
                  <iframe
                    src={embedUrl}
                    title={`Course video ${i + 1}`}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
