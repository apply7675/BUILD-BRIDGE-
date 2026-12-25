import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ImagePlus,
  Info,
  Maximize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PORTFOLIO_CATEGORY_LIST } from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import { PORTFOLIO_ITEMS } from '../data/siteData';
import { supabase } from '../lib/supabaseClient';
import type {
  DbPortfolioProject,
  PortfolioCategory,
  PortfolioWorkItem,
  ServiceId,
} from '../types';

const CATEGORY_TO_SERVICE: Record<PortfolioCategory, ServiceId> = {
  construction: 'construction',
  painting: 'painting',
  polish: 'polishing',
  furniture: 'furniture',
  wood_interiors: 'woodwork',
  renovation: 'renovation',
  architecture: 'architecture',
  engineering: 'engineering',
  lighting: 'lighting',
};

export const PortfolioPage: React.FC = () => {
  const { lang, t, navigate, supabaseConfigured } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | 'painting' | 'furniture' | 'renovation' | 'maintenance'
  >('all');
  const [showOwnerGuide, setShowOwnerGuide] = useState(false);
  const [liveItems, setLiveItems] = useState<PortfolioWorkItem[]>([]);

  // Lightbox State
  const [lightboxItemIndex, setLightboxItemIndex] = useState<number | null>(null);
  const [lightboxPhotoIndex, setLightboxPhotoIndex] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!supabaseConfigured || !supabase) return;
    let active = true;
    supabase
      .from('portfolio_projects')
      .select('*')
      .eq('is_published', true)
      .eq('is_archived', false)
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!active || !data) return;
        const mapped: PortfolioWorkItem[] = (data as DbPortfolioProject[]).map((row) => {
          const catMeta = PORTFOLIO_CATEGORY_LIST.find((c) => c.id === row.category);
          return {
            id: row.id,
            category: row.category,
            title: { hi: row.title_hi || row.title_en, en: row.title_en || row.title_hi },
            serviceLabel: catMeta
              ? { hi: catMeta.hi, en: catMeta.en }
              : { hi: row.category, en: row.category },
            city: { hi: row.city_hi || row.city_en, en: row.city_en || row.city_hi },
            state: { hi: row.state_hi || row.state_en, en: row.state_en || row.state_hi },
            areaSqFt: row.area_sqft ?? undefined,
            budgetRange: {
              hi: row.budget_range_hi || row.budget_range_en,
              en: row.budget_range_en || row.budget_range_hi,
            },
            timeline: {
              hi: row.timeline_hi || row.timeline_en,
              en: row.timeline_en || row.timeline_hi,
            },
            stage: row.stage,
            description: {
              hi: row.description_hi || row.description_en,
              en: row.description_en || row.description_hi,
            },
            materialsNote: {
              hi: row.materials_hi || row.materials_en,
              en: row.materials_en || row.materials_hi,
            },
            photos: (row.images || []).map((img, i) => ({
              id: `${row.id}-img-${i}`,
              url: img.url,
              caption: {
                hi: img.caption_hi || row.title_hi,
                en: img.caption_en || row.title_en,
              },
              alt: {
                hi: img.caption_hi || row.title_hi,
                en: img.caption_en || row.title_en,
              },
              stageLabel: img.stage_label || 'after',
            })),
            isTemplateEntry: false,
          };
        });
        setLiveItems(mapped);
      });
    return () => {
      active = false;
    };
  }, [supabaseConfigured]);

  const EXCLUDED_REF_IDS = useMemo(
    () =>
      new Set([
        'port-stone-corridor',
        'port-ref-turnkey-site',
        'port-ref-electrical',
        'port-ref-plumbing-bath',
        'port-ref-waterproofing',
        'port-ref-interior-living',
        'port-ref-exterior-villa',
        'port-ref-home-renovation',
        'port-ref-painting-works',
        'port-ref-texture-wall',
        'port-ref-modular-kitchen',
        'port-ref-flooring-tiles',
        'port-ref-landscaping',
      ]),
    [],
  );

  const illustrativeItems = useMemo<PortfolioWorkItem[]>(
    () =>
      PORTFOLIO_ITEMS.filter((item) => !EXCLUDED_REF_IDS.has(item.id)).map((item) => ({
        ...item,
        isIllustrativeReference: true,
      })),
    [EXCLUDED_REF_IDS],
  );

  const visibleCategories: Array<{
    id: 'painting' | 'furniture' | 'renovation' | 'maintenance';
    hi: string;
    en: string;
  }> = useMemo(
    () => [
      { id: 'painting', hi: 'पेंटिंग', en: 'Painting' },
      { id: 'furniture', hi: 'फर्नीचर', en: 'Furniture' },
      { id: 'renovation', hi: 'रेनोवेशन', en: 'Renovation' },
      { id: 'maintenance', hi: 'मेंटेनेंस', en: 'Maintenance' },
    ],
    [],
  );

  const combinedItems = useMemo(() => {
    if (liveItems.length > 0) return [...liveItems, ...illustrativeItems];
    return illustrativeItems;
  }, [liveItems, illustrativeItems]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'all') return combinedItems;
    return combinedItems.filter((item) => {
      if (selectedCategory === 'painting') return item.category === 'painting';
      if (selectedCategory === 'furniture')
        return item.category === 'furniture' || item.category === 'wood_interiors' || item.category === 'polish';
      if (selectedCategory === 'renovation')
        return item.category === 'renovation' || item.category === 'construction';
      if (selectedCategory === 'maintenance')
        return item.category === 'renovation' || item.category === 'polish' || item.category === 'wood_interiors';
      return true;
    });
  }, [selectedCategory, combinedItems]);

  const photoItems = useMemo(
    () => filteredItems.filter((it) => it.photos.length > 0),
    [filteredItems],
  );

  const activeItem =
    lightboxItemIndex !== null ? photoItems[lightboxItemIndex] || null : null;
  const activePhoto = activeItem ? activeItem.photos[lightboxPhotoIndex] || activeItem.photos[0] : null;

  const resetZoomPan = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const openLightbox = (itemId: string, photoIdx = 0) => {
    const idx = photoItems.findIndex((p) => p.id === itemId);
    if (idx === -1) return;
    setLightboxItemIndex(idx);
    setLightboxPhotoIndex(photoIdx);
    resetZoomPan();
  };

  const closeLightbox = useCallback(() => {
    setLightboxItemIndex(null);
    setLightboxPhotoIndex(0);
    resetZoomPan();
  }, [resetZoomPan]);

  const stepLightbox = useCallback(
    (dir: -1 | 1) => {
      if (lightboxItemIndex === null || photoItems.length === 0) return;
      const current = photoItems[lightboxItemIndex];
      const nextPhotoIdx = lightboxPhotoIndex + dir;
      if (nextPhotoIdx >= 0 && nextPhotoIdx < current.photos.length) {
        setLightboxPhotoIndex(nextPhotoIdx);
        resetZoomPan();
        return;
      }
      const nextItemIdx = (lightboxItemIndex + dir + photoItems.length) % photoItems.length;
      const nextItem = photoItems[nextItemIdx];
      setLightboxItemIndex(nextItemIdx);
      setLightboxPhotoIndex(dir === 1 ? 0 : Math.max(0, nextItem.photos.length - 1));
      resetZoomPan();
    },
    [lightboxItemIndex, lightboxPhotoIndex, photoItems, resetZoomPan],
  );

  const applyZoomDelta = useCallback((delta: number) => {
    setZoom((prev) => {
      const next = Math.min(4, Math.max(1, Number((prev + delta).toFixed(2))));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  }, []);

  useEffect(() => {
    if (lightboxItemIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') stepLightbox(1);
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
      else if (e.key === '+' || e.key === '=') applyZoomDelta(0.5);
      else if (e.key === '-') applyZoomDelta(-0.5);
      else if (e.key === '0') resetZoomPan();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxItemIndex, closeLightbox, stepLightbox, applyZoomDelta, resetZoomPan]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || zoom <= 1) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({
      x: Math.max(-600, Math.min(600, dragStartRef.current.panX + dx)),
      y: Math.max(-450, Math.min(450, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-20 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4E0D8] pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0B3D2E]">
              {lang === 'hi' ? 'निर्माण एवं इंटीरियर गैलरी' : 'Architecture & Interiors Gallery'}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#202522]">
              {t.portfolioPage.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#707873]">
              {lang === 'hi'
                ? 'यहाँ मालिक द्वारा सत्यापित पूरा किया गया काम और डिज़ाइन उदाहरण (Reference Only) स्पष्ट रूप से अलग-अलग दिखाए जाते हैं। किसी भी फ़ोटो को ज़ूम (4× तक) करके देखें।'
                : 'Owner-verified completed work and illustrative reference photos are clearly distinguished below. Tap any photo for full-screen 4× zoom.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowOwnerGuide((v) => !v)}
            aria-expanded={showOwnerGuide}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#D8D3C8] bg-white px-3.5 py-2 text-xs font-medium text-[#202522] hover:bg-[#EDEAE2]"
          >
            <Info className="h-3.5 w-3.5 text-[#0B3D2E]" aria-hidden="true" />
            <span>{t.portfolioPage.ownerGuideToggle}</span>
            {showOwnerGuide ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-[#C99A35]/40 bg-[#F8F7F2] px-4 py-3 text-xs leading-relaxed text-[#202522]">
          {liveItems.length > 0 ? (
            <span>
              {lang === 'hi'
                ? `इस समय ${liveItems.length} मालिक-सत्यापित प्रोजेक्ट प्रकाशित हैं। अन्य फ़ोटो "उदाहरण फ़ोटो / Reference Only" के रूप में चिह्नित हैं।`
                : `Showing ${liveItems.length} owner-verified project(s). All other images are clearly labeled as illustrative reference examples only.`}
            </span>
          ) : (
            <span>
              {lang === 'hi'
                ? 'पारदर्शिता सूचना: नीचे दिखाई गई सभी फ़ोटो केवल कार्य-शैली समझने के लिए उदाहरण फ़ोटो (Reference Only) हैं — असली पूरे किए गए प्रोजेक्ट मालिक मोड से जोड़ने पर "सत्यापित पूरा कार्य" टैग के साथ सबसे ऊपर दिखेंगे।'
                : 'Transparency notice: All photos below are illustrative reference examples to help discuss finishes and style. Verified completed jobs uploaded via Owner Mode appear first with a "Verified Completed Work" label.'}
            </span>
          )}
        </div>

        {showOwnerGuide && (
          <div className="mt-4 rounded-xl border border-[#D8D3C8] bg-[#EDEAE2] p-4 text-xs leading-relaxed text-[#202522]">
            <p className="font-semibold">{t.portfolioPage.ownerGuideTitle}</p>
            <p className="mt-1 text-[#707873]">{t.portfolioPage.ownerGuideBody}</p>
          </div>
        )}
      </div>

      {/* Category Filter Bar */}
      <div
        role="tablist"
        aria-label={t.portfolioPage.title}
        className="mt-6 flex flex-wrap gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === 'all'}
          onClick={() => {
            setSelectedCategory('all');
            closeLightbox();
          }}
          className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            selectedCategory === 'all'
              ? 'border-[#0B3D2E] bg-[#0B3D2E] text-[#F8F7F2]'
              : 'border-[#D8D3C8] bg-white text-[#202522] hover:bg-[#EDEAE2]'
          }`}
        >
          {t.portfolioPage.filterAll}
        </button>
        {visibleCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat.id}
            onClick={() => {
              setSelectedCategory(cat.id);
              closeLightbox();
            }}
            className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              selectedCategory === cat.id
                ? 'border-[#0B3D2E] bg-[#0B3D2E] text-[#F8F7F2]'
                : 'border-[#D8D3C8] bg-white text-[#202522] hover:bg-[#EDEAE2]'
            }`}
          >
            {cat[lang]}
          </button>
        ))}
      </div>

      {/* Portfolio Cards */}
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map((item) => {
          const hasPhotos = item.photos.length > 0;
          return (
            <article
              key={item.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E4E0D8] bg-white transition-shadow hover:shadow-md"
            >
              <div>
                {/* Real Work Photo Slot with Lightbox Trigger */}
                {hasPhotos ? (
                  <button
                    type="button"
                    onClick={() => openLightbox(item.id, 0)}
                    aria-label={`${lang === 'hi' ? 'फुल-स्क्रीन देखें:' : 'Open full-screen view:'} ${item.title[lang]}`}
                    className="group relative block aspect-[4/3] w-full overflow-hidden border-b border-[#E4E0D8] bg-[#FAF9F6] text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#C99A35]"
                  >
                    <img
                      src={item.photos[0].url}
                      alt={item.photos[0].alt[lang]}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-[#0B3D2E]/85 px-2.5 py-1.5 text-[11px] font-semibold text-[#F8F7F2] backdrop-blur-sm transition-colors group-hover:bg-[#C99A35] group-hover:text-[#0B3D2E]">
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {lang === 'hi' ? 'ज़ूम' : 'Zoom'}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B3D2E]/90 via-[#0B3D2E]/45 to-transparent p-3 text-xs font-medium text-[#F8F7F2]">
                      {item.photos[0].caption[lang]}
                    </div>
                  </button>
                ) : (
                  <div className="flex aspect-[4/3] flex-col items-center justify-center border-b border-[#E4E0D8] bg-[#FAF9F6] p-6 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#D8D3C8] bg-white text-[#707873]">
                      <ImagePlus className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#202522]">
                      {t.portfolioPage.placeholderLabel}
                    </p>
                    <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#707873]">
                      {t.portfolioPage.placeholderSub}
                    </p>
                  </div>
                )}

                <div className="p-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#707873]">
                    <span className="font-semibold text-[#0B3D2E]">
                      {item.serviceLabel[lang]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        item.isIllustrativeReference
                          ? 'font-medium text-[#8A5A36]'
                          : 'font-semibold text-[#0B3D2E]'
                      }
                    >
                      {item.isIllustrativeReference
                        ? lang === 'hi'
                          ? 'उदाहरण फ़ोटो (Reference)'
                          : 'Reference Example Only'
                        : lang === 'hi'
                          ? 'सत्यापित पूरा कार्य'
                          : 'Verified Completed Work'}
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-lg font-semibold leading-snug text-[#202522]">
                    {item.title[lang]}
                  </h2>

                  <p className="mt-2 text-xs leading-relaxed text-[#707873]">
                    {item.description[lang]}
                  </p>

                  <dl className="mt-4 space-y-1.5 border-t border-[#E4E0D8] pt-3 text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#707873]">{t.portfolioPage.fields.location}</dt>
                      <dd className="text-right font-medium text-[#202522]">
                        {item.city[lang]}, {item.state[lang]}
                      </dd>
                    </div>
                    {item.areaSqFt && (
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#707873]">{t.portfolioPage.fields.area}</dt>
                        <dd className="font-mono-num font-medium text-[#202522]">
                          {item.areaSqFt.toLocaleString('en-IN')} {t.common.sqFtUnit}
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#707873]">{t.portfolioPage.fields.budget}</dt>
                      <dd className="text-right font-medium text-[#202522]">
                        {item.budgetRange[lang]}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#707873]">{t.portfolioPage.fields.timeline}</dt>
                      <dd className="text-right font-medium text-[#202522]">
                        {item.timeline[lang]}
                      </dd>
                    </div>
                    <div className="pt-1 text-[#707873]">
                      <span className="font-medium text-[#202522]">
                        {t.portfolioPage.fields.materials}:
                      </span>{' '}
                      {item.materialsNote[lang]}
                    </div>
                  </dl>
                </div>
              </div>

              <div className="border-t border-[#E4E0D8] bg-[#FAF9F6] px-5 py-3.5">
                {item.isTemplateEntry && (
                  <p className="mb-2 text-[11px] text-[#707873]">
                    {t.portfolioPage.templateTag}
                  </p>
                )}
                <div className="flex gap-2">
                  {hasPhotos && (
                    <button
                      type="button"
                      onClick={() => openLightbox(item.id, 0)}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-2 text-xs font-semibold text-[#202522] hover:bg-[#EDEAE2]"
                    >
                      <ZoomIn className="h-3.5 w-3.5 text-[#0B3D2E]" aria-hidden="true" />
                      {lang === 'hi' ? 'देखें' : 'View'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      navigate('appointment', {
                        serviceId: CATEGORY_TO_SERVICE[item.category],
                        portfolioTitle: item.title[lang],
                      })
                    }
                    className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#0B3D2E] px-4 py-2 text-xs font-semibold text-[#F8F7F2] transition-colors hover:bg-[#072B20]"
                  >
                    {lang === 'hi' ? 'इस कार्य जैसा प्रोजेक्ट पूछें' : 'Discuss Similar Project'}
                    <ArrowRight className="h-3.5 w-3.5 text-[#C99A35]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-8 rounded-xl border border-[#D8D3C8] bg-[#EDEAE2] p-4 text-xs leading-relaxed text-[#707873]">
        <strong className="font-semibold text-[#202522]">
          {t.portfolioPage.localPreviewTitle}:
        </strong>{' '}
        {t.portfolioPage.localPreviewNote}
      </div>

      {/* Full-Screen High-Res Lightbox Modal */}
      {activeItem && activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title[lang]}
          className="fixed inset-0 z-50 flex flex-col bg-[#071A14]/95 text-[#F8F7F2] backdrop-blur-sm lg:flex-row"
        >
          {/* Left / Main Image Canvas */}
          <div className="relative flex flex-1 flex-col overflow-hidden">
            {/* Top Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-black/30 px-3 py-2.5 sm:px-5">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono-num rounded bg-[#C99A35]/20 px-2 py-0.5 font-semibold text-[#E8C56E]">
                  {(lightboxItemIndex ?? 0) + 1} / {photoItems.length}
                </span>
                <span className="hidden truncate font-medium text-[#F8F7F2]/90 sm:inline">
                  {activeItem.title[lang]}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => applyZoomDelta(-0.5)}
                  disabled={zoom <= 1}
                  aria-label={lang === 'hi' ? 'ज़ूम आउट' : 'Zoom out'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white hover:bg-white/20 disabled:opacity-40"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="font-mono-num min-w-[46px] text-center text-xs font-semibold">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => applyZoomDelta(0.5)}
                  disabled={zoom >= 4}
                  aria-label={lang === 'hi' ? 'ज़ूम इन' : 'Zoom in'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white hover:bg-white/20 disabled:opacity-40"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={resetZoomPan}
                  aria-label={lang === 'hi' ? 'ज़ूम रीसेट' : 'Reset zoom'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white hover:bg-white/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label={lang === 'hi' ? 'बंद करें' : 'Close lightbox'}
                  className="ml-1 inline-flex h-9 items-center gap-1 rounded-lg bg-white px-3 text-xs font-semibold text-[#0B3D2E] hover:bg-[#F8F7F2]"
                >
                  <X className="h-4 w-4" />
                  <span className="hidden sm:inline">{lang === 'hi' ? 'बंद करें' : 'Close'}</span>
                </button>
              </div>
            </div>

            {/* Interactive Zoom & Pan Viewport */}
            <div
              onWheel={(e) => {
                e.preventDefault();
                applyZoomDelta(e.deltaY < 0 ? 0.35 : -0.35);
              }}
              onDoubleClick={() => {
                if (zoom > 1) resetZoomPan();
                else setZoom(2.25);
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`relative flex flex-1 items-center justify-center overflow-hidden p-4 select-none ${
                zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
              }`}
            >
              <img
                src={activePhoto.url}
                alt={activePhoto.alt[lang]}
                draggable={false}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transition: isDragging ? 'none' : 'transform 180ms ease-out',
                }}
                className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
              />

              {/* Prev / Next Navigation Buttons */}
              {photoItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      stepLightbox(-1);
                    }}
                    aria-label={lang === 'hi' ? 'पिछली फ़ोटो' : 'Previous photo'}
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white hover:bg-[#C99A35] hover:text-[#0B3D2E]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      stepLightbox(1);
                    }}
                    aria-label={lang === 'hi' ? 'अगली फ़ोटो' : 'Next photo'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white hover:bg-[#C99A35] hover:text-[#0B3D2E]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Bottom Caption Strip */}
            <div className="border-t border-white/10 bg-black/40 px-4 py-2 text-center text-xs text-white/85">
              {activePhoto.caption[lang]} ·{' '}
              <span className="text-white/55">
                {lang === 'hi'
                  ? 'ज़ूम करने के लिए डबल-क्लिक या स्क्रॉल करें · ←/→ से बदलें'
                  : 'Double-click or scroll to zoom · Drag to pan · ←/→ to navigate'}
              </span>
            </div>
          </div>

          {/* Right High-Res Details Sidebar */}
          <aside className="max-h-[40vh] w-full overflow-y-auto border-t border-white/10 bg-[#0B3D2E] p-5 lg:max-h-none lg:w-96 lg:border-l lg:border-t-0 lg:p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded bg-[#C99A35]/20 px-2 py-0.5 font-semibold text-[#E8C56E]">
                {activeItem.serviceLabel[lang]}
              </span>
              <span className="text-white/70">
                {t.portfolioPage.stageLabels[activeItem.stage]}
              </span>
            </div>

            <h2 className="mt-3 font-display text-xl font-bold leading-snug text-white">
              {activeItem.title[lang]}
            </h2>

            <p className="mt-2 text-xs leading-relaxed text-white/80">
              {activeItem.description[lang]}
            </p>

            <dl className="mt-5 space-y-2.5 border-t border-white/15 pt-4 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-white/60">{t.portfolioPage.fields.location}</dt>
                <dd className="text-right font-medium text-white">
                  {activeItem.city[lang]}, {activeItem.state[lang]}
                </dd>
              </div>
              {activeItem.areaSqFt && (
                <div className="flex justify-between gap-3">
                  <dt className="text-white/60">{t.portfolioPage.fields.area}</dt>
                  <dd className="font-mono-num font-medium text-white">
                    {activeItem.areaSqFt.toLocaleString('en-IN')} {t.common.sqFtUnit}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-3">
                <dt className="text-white/60">{t.portfolioPage.fields.budget}</dt>
                <dd className="text-right font-medium text-white">
                  {activeItem.budgetRange[lang]}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-white/60">{t.portfolioPage.fields.timeline}</dt>
                <dd className="text-right font-medium text-white">
                  {activeItem.timeline[lang]}
                </dd>
              </div>
              <div className="border-t border-white/15 pt-2.5">
                <dt className="text-white/60">{t.portfolioPage.fields.materials}</dt>
                <dd className="mt-1 leading-relaxed text-white/90">
                  {activeItem.materialsNote[lang]}
                </dd>
              </div>
            </dl>

            {activeItem.photos.length > 1 && (
              <div className="mt-5 border-t border-white/15 pt-4">
                <p className="mb-2 text-[11px] font-semibold text-white/70">
                  {lang === 'hi' ? 'प्रोजेक्ट फ़ोटो' : 'Project Views'} ({activeItem.photos.length})
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {activeItem.photos.map((ph, idx) => (
                    <button
                      key={ph.id}
                      type="button"
                      onClick={() => {
                        setLightboxPhotoIndex(idx);
                        resetZoomPan();
                      }}
                      className={`overflow-hidden rounded-md border-2 ${
                        idx === lightboxPhotoIndex ? 'border-[#C99A35]' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={ph.url} alt={ph.alt[lang]} className="aspect-square w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  const srv = CATEGORY_TO_SERVICE[activeItem.category];
                  const title = activeItem.title[lang];
                  closeLightbox();
                  navigate('appointment', { serviceId: srv, portfolioTitle: title });
                }}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#C99A35] px-4 py-2 text-xs font-bold text-[#0B3D2E] hover:bg-[#d6a943]"
              >
                {lang === 'hi' ? 'इस कार्य जैसा प्रोजेक्ट पूछें' : 'Discuss Similar Project'}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  closeLightbox();
                  navigate('quotation-maker');
                }}
                className="inline-flex min-h-[40px] w-full items-center justify-center rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
              >
                {lang === 'hi' ? 'कोटेशन मेकर खोलें' : 'Open Quotation Maker'}
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

