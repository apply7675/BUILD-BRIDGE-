import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Calculator,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  FileText,
  Image as ImageIcon,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TOOLS_TRANSLATIONS } from '../i18n/toolsTranslations';
import type { ToolkitTabId } from '../types';
import { CostEstimatorTool } from './tools/CostEstimatorTool';
import { DesignBoardTool } from './tools/DesignBoardTool';
import { FloorPlan2DMakerTool } from './tools/FloorPlan2DMakerTool';
import { QuantityCalculatorsTool } from './tools/QuantityCalculatorsTool';
import { QuotationBuilderTool } from './tools/QuotationBuilderTool';
import { WorkPlannerTool } from './tools/WorkPlannerTool';

const RoomPreview3DTool = lazy(() =>
  import('./tools/RoomPreview3DTool').then((m) => ({ default: m.RoomPreview3DTool })),
);

const TOOL_ICONS: Record<Exclude<ToolkitTabId, 'hub'>, React.FC<{ className?: string }>> = {
  estimator: Calculator,
  quotation: FileText,
  calculators: ClipboardList,
  floorplan2d: Layers,
  preview3d: Box,
  designboard: ImageIcon,
  planner: CheckSquare,
};

function readToolFromHash(): ToolkitTabId {
  if (typeof window === 'undefined') return 'hub';
  const parts = window.location.hash.split('?');
  if (parts.length < 2) return 'hub';
  const params = new URLSearchParams(parts[1]);
  const t = params.get('tool') as ToolkitTabId | null;
  if (
    t &&
    ['hub', 'estimator', 'quotation', 'calculators', 'floorplan2d', 'preview3d', 'designboard', 'planner'].includes(t)
  ) {
    return t;
  }
  return 'hub';
}

export const ToolsHubPage: React.FC = () => {
  const { lang } = useApp();
  const tt = TOOLS_TRANSLATIONS[lang];

  const [activeTool, setActiveTool] = useState<ToolkitTabId>(readToolFromHash);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setActiveTool(readToolFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const selectTool = (next: ToolkitTabId) => {
    setActiveTool(next);
    setGuideOpen(false);
    const targetHash = next === 'hub' ? '#/tools' : `#/tools?tool=${next}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const activeMeta =
    activeTool === 'hub' ? null : tt.tools.find((item) => item.id === activeTool) || null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Hub Overview Mode */}
      {activeTool === 'hub' && (
        <div className="space-y-8">
          <div className="border-b border-[#E4E0D8] pb-6">
            <p className="text-xs font-semibold text-[#1F4D3A]">{tt.hubKicker}</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#1C1B18] sm:text-4xl">
              {tt.hubTitle}
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#5F5D57]">
              {tt.hubSubtitle}
            </p>
          </div>

          {/* Local Storage & Privacy Notice */}
          <div className="flex items-start gap-3 rounded-xl border border-[#D8D3C8] bg-[#EDEAE2] p-4 text-xs leading-relaxed text-[#1C1B18]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5A36]" aria-hidden="true" />
            <div>
              <p className="font-semibold">{tt.privacyNoticeTitle}</p>
              <p className="mt-1 text-[#5F5D57]">{tt.privacyNoticeBody}</p>
            </div>
          </div>

          {/* 7 Tool Cards Grid */}
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {tt.tools.map((tool) => {
              const Icon = TOOL_ICONS[tool.id];
              return (
                <article
                  key={tool.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E4E0D8] bg-white p-6 transition-colors hover:border-[#1F4D3A]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num text-xs font-semibold text-[#8A5A36]">
                        {tool.number}
                      </span>
                      <Icon className="h-5 w-5 text-[#1F4D3A]" aria-hidden="true" />
                    </div>
                    <h2 className="mt-3 font-display text-lg font-bold text-[#1C1B18]">
                      {tool.title}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#5F5D57]">
                      {tool.shortDesc}
                    </p>
                    <p className="mt-3 text-[11px] font-medium text-[#1F4D3A]">
                      {tool.audience}
                    </p>

                    <div className="mt-4 border-t border-[#EDEAE2] pt-3">
                      <p className="text-[11px] font-semibold text-[#1C1B18]">
                        {tt.howToTitle}:
                      </p>
                      <ul className="mt-1 space-y-1 text-[11px] text-[#5F5D57]">
                        {tool.howToSteps.slice(0, 2).map((step) => (
                          <li key={step}>• {step}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-5 pt-2">
                    <button
                      type="button"
                      onClick={() => selectTool(tool.id)}
                      className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#1F4D3A] px-4 py-2 text-xs font-semibold text-[#F7F5F0] transition-colors hover:bg-[#16382A]"
                    >
                      {tt.common.openTool}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Tool Mode */}
      {activeTool !== 'hub' && activeMeta && (
        <div className="space-y-5">
          {/* Quick Switcher Strip (hidden in print) */}
          <div className="print-hide space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => selectTool('hub')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-semibold text-[#1C1B18] hover:bg-[#EDEAE2]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {tt.backToHub}
              </button>

              <span className="text-[11px] font-medium text-[#5F5D57]">
                {tt.common.localOnlyNote}
              </span>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {tt.tools.map((tItem) => {
                const active = tItem.id === activeTool;
                return (
                  <button
                    key={tItem.id}
                    type="button"
                    onClick={() => selectTool(tItem.id)}
                    className={`whitespace-nowrap shrink-0 min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#1F4D3A] bg-[#1F4D3A] text-white'
                        : 'border-[#D8D3C8] bg-white text-[#5F5D57] hover:bg-[#EDEAE2] hover:text-[#1C1B18]'
                    }`}
                  >
                    {tItem.number} · {tItem.title}
                  </button>
                );
              })}
            </div>

            {/* Active Tool Header + Collapsible Instructions/Assumptions */}
            <div className="rounded-2xl border border-[#E4E0D8] bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#1C1B18]">
                    {activeMeta.title}
                  </h1>
                  <p className="mt-1 text-xs text-[#5F5D57]">{activeMeta.shortDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideOpen((v) => !v)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#1C1B18]"
                >
                  {tt.howToTitle} & {tt.assumptionsTitle}
                  {guideOpen ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              {guideOpen && (
                <div className="mt-4 grid gap-4 border-t border-[#E4E0D8] pt-4 text-xs md:grid-cols-2">
                  <div>
                    <h2 className="font-semibold text-[#1C1B18]">{tt.howToTitle}</h2>
                    <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-[#5F5D57]">
                      {activeMeta.howToSteps.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                  </div>
                  <div>
                    <h2 className="font-semibold text-[#1C1B18]">{tt.assumptionsTitle}</h2>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#5F5D57]">
                      {activeMeta.assumptions.map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>

          {activeTool === 'estimator' && <CostEstimatorTool />}
          {activeTool === 'quotation' && (
            <div className="space-y-4">
              <div className="print-hide flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C99A35]/50 bg-[#FFFDF6] px-4 py-3 text-xs">
                <p className="font-medium text-[#202522]">
                  {lang === 'hi'
                    ? '20 टेम्पलेट, 6 डेमो सैंपल, वॉइस टाइपिंग, मल्टी-पेज A4 PDF और दोहरे हस्ताक्षर के लिए नया स्टूडियो खोलें।'
                    : 'Try the full Quotation Maker Studio with 20 templates, 6 DEMO samples, voice entry, multi-page A4 PDF & dual signatures.'}
                </p>
                <a
                  href="#/quotation-maker"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#0B3D2E] px-3.5 py-1.5 font-semibold text-white hover:bg-[#072B20]"
                >
                  {lang === 'hi' ? 'कोटेशन मेकर स्टूडियो खोलें' : 'Open Quotation Studio'}
                  <ArrowRight className="h-3.5 w-3.5 text-[#C99A35]" />
                </a>
              </div>
              <QuotationBuilderTool />
            </div>
          )}
          {activeTool === 'calculators' && <QuantityCalculatorsTool />}
          {activeTool === 'floorplan2d' && <FloorPlan2DMakerTool />}
          {activeTool === 'preview3d' && (
            <Suspense
              fallback={
                <div className="rounded-2xl border border-[#E4E0D8] bg-white p-10 text-center text-sm text-[#5F5D57]">
                  {lang === 'hi' ? '3D प्रिव्यू लोड हो रहा है…' : 'Loading 3D Preview…'}
                </div>
              }
            >
              <RoomPreview3DTool />
            </Suspense>
          )}
          {activeTool === 'designboard' && <DesignBoardTool />}
          {activeTool === 'planner' && <WorkPlannerTool />}
        </div>
      )}
    </div>
  );
};
