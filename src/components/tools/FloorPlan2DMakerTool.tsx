import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  FileImage,
  Grid,
  Plus,
  Printer,
  Redo2,
  RotateCw,
  Trash2,
  Undo2,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TOOLS_TRANSLATIONS } from '../../i18n/toolsTranslations';
import {
  downloadBlob,
  downloadJson,
  triggerBrowserPrint,
} from '../../utils/toolExportHelpers';

type ElementKind = 'room' | 'wall' | 'door' | 'window' | 'furniture';

interface PlanElement {
  id: string;
  kind: ElementKind;
  label: string;
  xFt: number;
  yFt: number;
  wFt: number;
  hFt: number;
  rotation: number; // 0, 90, 180, 270
  color: string;
}

const PX_PER_FT = 22;
const CANVAS_W_FT = 40;
const CANVAS_H_FT = 28;
const SNAP_FT = 0.5;

function createTemplate(id: '1bhk' | 'studio' | 'living', lang: 'hi' | 'en'): PlanElement[] {
  if (id === 'studio') {
    return [
      { id: 'r1', kind: 'room', label: lang === 'hi' ? 'स्टूडियो रूम' : 'Studio Room', xFt: 4, yFt: 4, wFt: 18, hFt: 14, rotation: 0, color: '#FAF9F6' },
      { id: 'r2', kind: 'room', label: lang === 'hi' ? 'बाथरूम' : 'Bath', xFt: 22, yFt: 4, wFt: 7, hFt: 8, rotation: 0, color: '#EEF4F1' },
      { id: 'r3', kind: 'room', label: lang === 'hi' ? 'किचन कोना' : 'Kitchenette', xFt: 22, yFt: 12, wFt: 7, hFt: 6, rotation: 0, color: '#F5EFE6' },
      { id: 'd1', kind: 'door', label: lang === 'hi' ? 'मुख्य द्वार' : 'Entry Door', xFt: 10, yFt: 18, wFt: 3.5, hFt: 0.6, rotation: 0, color: '#8A5A36' },
      { id: 'w1', kind: 'window', label: lang === 'hi' ? 'खिड़की' : 'Window', xFt: 9, yFt: 4, wFt: 5, hFt: 0.5, rotation: 0, color: '#3B82A6' },
      { id: 'f1', kind: 'furniture', label: lang === 'hi' ? 'बेड' : 'Bed', xFt: 5.5, yFt: 5.5, wFt: 6.5, hFt: 6, rotation: 0, color: '#D9CBB8' },
      { id: 'f2', kind: 'furniture', label: lang === 'hi' ? 'सोफा' : 'Sofa', xFt: 14.5, yFt: 11, wFt: 6, hFt: 3, rotation: 0, color: '#C7D3CC' },
    ];
  }
  if (id === 'living') {
    return [
      { id: 'r1', kind: 'room', label: lang === 'hi' ? 'लिविंग व डाइनिंग' : 'Living & Dining', xFt: 3, yFt: 3, wFt: 24, hFt: 16, rotation: 0, color: '#FAF9F6' },
      { id: 'r2', kind: 'room', label: lang === 'hi' ? 'बालकनी' : 'Balcony', xFt: 3, yFt: 19, wFt: 24, hFt: 5, rotation: 0, color: '#EEF4F1' },
      { id: 'd1', kind: 'door', label: lang === 'hi' ? 'प्रवेश द्वार' : 'Main Door', xFt: 6, yFt: 3, wFt: 3.5, hFt: 0.6, rotation: 0, color: '#8A5A36' },
      { id: 'w1', kind: 'window', label: lang === 'hi' ? 'स्लाइडिंग डोर' : 'Sliding Glass', xFt: 12, yFt: 19, wFt: 8, hFt: 0.6, rotation: 0, color: '#3B82A6' },
      { id: 'f1', kind: 'furniture', label: lang === 'hi' ? 'एल-सोफा' : 'Sofa Set', xFt: 5, yFt: 9, wFt: 8, hFt: 3.5, rotation: 0, color: '#C7D3CC' },
      { id: 'f2', kind: 'furniture', label: lang === 'hi' ? 'डाइनिंग टेबल' : 'Dining Table', xFt: 18, yFt: 6, wFt: 6, hFt: 4, rotation: 0, color: '#D9CBB8' },
    ];
  }
  // 1bhk default
  return [
    { id: 'r1', kind: 'room', label: lang === 'hi' ? 'लिविंग रूम' : 'Living Room', xFt: 3, yFt: 3, wFt: 16, hFt: 13, rotation: 0, color: '#FAF9F6' },
    { id: 'r2', kind: 'room', label: lang === 'hi' ? 'बेडरूम' : 'Bedroom', xFt: 19, yFt: 3, wFt: 13, hFt: 13, rotation: 0, color: '#F5EFE6' },
    { id: 'r3', kind: 'room', label: lang === 'hi' ? 'किचन' : 'Kitchen', xFt: 3, yFt: 16, wFt: 11, hFt: 9, rotation: 0, color: '#FAF9F6' },
    { id: 'r4', kind: 'room', label: lang === 'hi' ? 'बाथरूम' : 'Bathroom', xFt: 14, yFt: 16, wFt: 8, hFt: 6, rotation: 0, color: '#EEF4F1' },
    { id: 'd1', kind: 'door', label: lang === 'hi' ? 'मुख्य द्वार' : 'Main Door', xFt: 8, yFt: 3, wFt: 3.5, hFt: 0.6, rotation: 0, color: '#8A5A36' },
    { id: 'w1', kind: 'window', label: lang === 'hi' ? 'खिड़की' : 'Window', xFt: 23, yFt: 3, wFt: 5, hFt: 0.5, rotation: 0, color: '#3B82A6' },
    { id: 'f1', kind: 'furniture', label: lang === 'hi' ? 'बेड' : 'Queen Bed', xFt: 22, yFt: 6, wFt: 6.5, hFt: 6, rotation: 0, color: '#D9CBB8' },
    { id: 'f2', kind: 'furniture', label: lang === 'hi' ? 'सोफा' : 'Sofa', xFt: 5, yFt: 7, wFt: 6.5, hFt: 3, rotation: 0, color: '#C7D3CC' },
  ];
}

export const FloorPlan2DMakerTool: React.FC = () => {
  const { lang } = useApp();
  const tt = TOOLS_TRANSLATIONS[lang];
  const svgRef = useRef<SVGSVGElement | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  const [history, setHistory] = useState<PlanElement[][]>(() => [createTemplate('1bhk', lang)]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const elements = history[historyIdx] || [];

  const [selectedId, setSelectedId] = useState<string | null>(elements[0]?.id || null);
  const [unit, setUnit] = useState<'ft' | 'm'>('ft');
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [statusMsg, setStatusMsg] = useState('');

  // Dragging state
  const dragRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    working: PlanElement[];
  } | null>(null);

  const [liveElements, setLiveElements] = useState<PlanElement[] | null>(null);
  const displayedElements = liveElements || elements;

  const commit = (next: PlanElement[]) => {
    const sliced = history.slice(0, historyIdx + 1);
    const updated = [...sliced, next].slice(-30);
    setHistory(updated);
    setHistoryIdx(updated.length - 1);
  };

  const undo = () => {
    if (historyIdx > 0) setHistoryIdx(historyIdx - 1);
  };
  const redo = () => {
    if (historyIdx < history.length - 1) setHistoryIdx(historyIdx + 1);
  };

  const selectedEl = useMemo(
    () => displayedElements.find((e) => e.id === selectedId) || null,
    [displayedElements, selectedId],
  );

  const totalRoomAreaSqFt = useMemo(
    () =>
      displayedElements
        .filter((el) => el.kind === 'room')
        .reduce((acc, el) => acc + el.wFt * el.hFt, 0),
    [displayedElements],
  );

  const fmtDim = (ft: number) =>
    unit === 'ft' ? `${ft.toFixed(1)} ft` : `${(ft * 0.3048).toFixed(2)} m`;

  const fmtArea = (sqFt: number) =>
    unit === 'ft' ? `${Math.round(sqFt)} sq ft` : `${(sqFt * 0.092903).toFixed(1)} sq m`;

  const addElement = (kind: ElementKind) => {
    const defaults: Record<ElementKind, Omit<PlanElement, 'id'>> = {
      room: {
        kind: 'room',
        label: lang === 'hi' ? 'नया कमरा' : 'New Room',
        xFt: 8,
        yFt: 8,
        wFt: 12,
        hFt: 10,
        rotation: 0,
        color: '#FAF9F6',
      },
      wall: {
        kind: 'wall',
        label: lang === 'hi' ? 'दीवार' : 'Wall',
        xFt: 10,
        yFt: 12,
        wFt: 10,
        hFt: 0.75,
        rotation: 0,
        color: '#1C1B18',
      },
      door: {
        kind: 'door',
        label: lang === 'hi' ? 'दरवाज़ा' : 'Door',
        xFt: 12,
        yFt: 12,
        wFt: 3.5,
        hFt: 0.6,
        rotation: 0,
        color: '#8A5A36',
      },
      window: {
        kind: 'window',
        label: lang === 'hi' ? 'खिड़की' : 'Window',
        xFt: 14,
        yFt: 8,
        wFt: 4.5,
        hFt: 0.5,
        rotation: 0,
        color: '#3B82A6',
      },
      furniture: {
        kind: 'furniture',
        label: lang === 'hi' ? 'टेबल / ब्लॉक' : 'Furniture Block',
        xFt: 12,
        yFt: 12,
        wFt: 5,
        hFt: 3,
        rotation: 0,
        color: '#D9CBB8',
      },
    };
    const item: PlanElement = { id: `${kind}-${Date.now()}`, ...defaults[kind] };
    commit([...elements, item]);
    setSelectedId(item.id);
  };

  const updateSelected = (patch: Partial<PlanElement>) => {
    if (!selectedEl) return;
    commit(elements.map((el) => (el.id === selectedEl.id ? { ...el, ...patch } : el)));
  };

  const rotateSelected = () => {
    if (!selectedEl) return;
    const nextRot = (selectedEl.rotation + 90) % 360;
    commit(
      elements.map((el) =>
        el.id === selectedEl.id
          ? { ...el, rotation: nextRot, wFt: el.hFt, hFt: el.wFt }
          : el,
      ),
    );
  };

  const deleteSelected = () => {
    if (!selectedEl) return;
    const next = elements.filter((el) => el.id !== selectedEl.id);
    commit(next);
    setSelectedId(next[0]?.id || null);
  };

  const handlePointerDown = (e: React.PointerEvent, el: PlanElement) => {
    e.stopPropagation();
    setSelectedId(el.id);
    (e.target as Element).setPointerCapture?.(e.pointerId);
    dragRef.current = {
      id: el.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: el.xFt,
      origY: el.yFt,
      working: elements,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = (CANVAS_W_FT * PX_PER_FT) / rect.width;
    const scaleY = (CANVAS_H_FT * PX_PER_FT) / rect.height;
    const dxFt = ((e.clientX - drag.startClientX) * scaleX) / PX_PER_FT;
    const dyFt = ((e.clientY - drag.startClientY) * scaleY) / PX_PER_FT;

    let nx = Math.max(0.5, Math.min(CANVAS_W_FT - 2, drag.origX + dxFt));
    let ny = Math.max(0.5, Math.min(CANVAS_H_FT - 2, drag.origY + dyFt));
    if (snapEnabled) {
      nx = Math.round(nx / SNAP_FT) * SNAP_FT;
      ny = Math.round(ny / SNAP_FT) * SNAP_FT;
    }
    const updated = drag.working.map((item) =>
      item.id === drag.id ? { ...item, xFt: nx, yFt: ny } : item,
    );
    setLiveElements(updated);
  };

  const handlePointerUp = () => {
    if (dragRef.current && liveElements) {
      commit(liveElements);
    }
    dragRef.current = null;
    setLiveElements(null);
  };

  const exportSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    downloadBlob(blob, 'mn-construction-concept-floorplan.svg');
  };

  const exportPng = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = CANVAS_W_FT * PX_PER_FT * 2;
      canvas.height = CANVAS_H_FT * PX_PER_FT * 2;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((pngBlob) => {
          if (pngBlob) downloadBlob(pngBlob, 'mn-construction-concept-floorplan.png');
        }, 'image/png');
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as PlanElement[];
      if (!Array.isArray(parsed)) {
        setStatusMsg(tt.common.invalidImport);
        return;
      }
      commit(parsed);
      setSelectedId(parsed[0]?.id || null);
      setStatusMsg(lang === 'hi' ? 'प्लान लोड हो गया।' : 'Plan loaded.');
    } catch {
      setStatusMsg(tt.common.invalidImport);
    }
  };

  const conceptWatermark =
    lang === 'hi'
      ? 'केवल कॉन्सेप्ट प्लान—निर्माण ड्राइंग नहीं · Concept plan—not a construction drawing'
      : 'Concept plan—not a construction drawing';

  return (
    <div className="space-y-5">
      {/* Warning */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p>
          <strong>{conceptWatermark}</strong> —{' '}
          {lang === 'hi'
            ? 'यह टूल केवल कमरों के आकार और स्थान की कल्पना करने के लिए है। कॉलम, बीम, सेटबैक और नगर निगम स्वीकृति के लिए योग्य आर्किटेक्ट/इंजीनियर से संपर्क करें।'
            : 'Use this tool for conceptual space planning only. Always obtain stamped architectural and structural drawings before construction.'}
        </p>
      </div>

      {/* Top Toolbar */}
      <div className="print-hide flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E0D8] bg-white p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => addElement('room')}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#1F4D3A] px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'कमरा' : 'Room'}
          </button>
          <button
            type="button"
            onClick={() => addElement('wall')}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-[#1C1B18]"
          >
            + {lang === 'hi' ? 'दीवार' : 'Wall'}
          </button>
          <button
            type="button"
            onClick={() => addElement('door')}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-[#1C1B18]"
          >
            + {lang === 'hi' ? 'दरवाज़ा' : 'Door'}
          </button>
          <button
            type="button"
            onClick={() => addElement('window')}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-[#1C1B18]"
          >
            + {lang === 'hi' ? 'खिड़की' : 'Window'}
          </button>
          <button
            type="button"
            onClick={() => addElement('furniture')}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-[#1C1B18]"
          >
            + {lang === 'hi' ? 'फर्नीचर' : 'Furniture'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <select
            aria-label="Template"
            onChange={(e) => {
              const v = e.target.value as '1bhk' | 'studio' | 'living';
              if (v) {
                const tpl = createTemplate(v, lang);
                commit(tpl);
                setSelectedId(tpl[0]?.id || null);
              }
            }}
            defaultValue="1bhk"
            className="min-h-[36px] rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 text-xs font-medium"
          >
            <option value="1bhk">{lang === 'hi' ? 'टेम्पलेट: 1 BHK कॉन्सेप्ट' : 'Template: 1 BHK Concept'}</option>
            <option value="living">{lang === 'hi' ? 'टेम्पलेट: लिविंग व डाइनिंग' : 'Template: Living & Dining'}</option>
            <option value="studio">{lang === 'hi' ? 'टेम्पलेट: स्टूडियो रूम' : 'Template: Studio Room'}</option>
          </select>

          <button
            type="button"
            onClick={undo}
            disabled={historyIdx === 0}
            title={tt.common.undo}
            className="inline-flex min-h-[36px] items-center rounded-lg border border-[#D8D3C8] bg-white px-2.5 text-xs disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={historyIdx >= history.length - 1}
            title={tt.common.redo}
            className="inline-flex min-h-[36px] items-center rounded-lg border border-[#D8D3C8] bg-white px-2.5 text-xs disabled:opacity-40"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setSnapEnabled((s) => !s)}
            className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 text-xs font-medium ${
              snapEnabled
                ? 'border-[#1F4D3A] bg-[#1F4D3A]/10 text-[#1F4D3A]'
                : 'border-[#D8D3C8] bg-white text-[#5F5D57]'
            }`}
          >
            <Grid className="h-3.5 w-3.5" />
            Snap
          </button>
          <button
            type="button"
            onClick={() => setUnit((u) => (u === 'ft' ? 'm' : 'ft'))}
            className="inline-flex min-h-[36px] items-center rounded-lg border border-[#D8D3C8] bg-white px-2.5 text-xs font-semibold"
          >
            {unit === 'ft' ? 'ft' : 'm'}
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
            aria-label="Zoom out"
            className="inline-flex min-h-[36px] items-center rounded-lg border border-[#D8D3C8] bg-white px-2"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            aria-label="Zoom in"
            className="inline-flex min-h-[36px] items-center rounded-lg border border-[#D8D3C8] bg-white px-2"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => commit([])}
            className="inline-flex min-h-[36px] items-center rounded-lg border border-red-200 bg-white px-2.5 text-xs text-red-700"
          >
            {tt.common.clear}
          </button>
        </div>
      </div>

      {statusMsg && (
        <p className="rounded-lg bg-[#1F4D3A]/10 px-3 py-2 text-xs font-semibold text-[#1F4D3A]">
          {statusMsg}
        </p>
      )}

      {/* Main Canvas + Inspector */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* SVG Floor Plan Canvas */}
        <div className="print-sheet rounded-2xl border border-[#E4E0D8] bg-white p-4 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#1C1B18]">{conceptWatermark}</span>
            <span className="font-mono-num text-[#1F4D3A] font-semibold">
              {lang === 'hi' ? 'कमरे का कुल अनुमानित क्षेत्र:' : 'Approx. Room Sum:'}{' '}
              {fmtArea(totalRoomAreaSqFt)}
            </span>
          </div>

          <div className="overflow-auto rounded-xl border border-[#D8D3C8] bg-[#FAF9F6]">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${CANVAS_W_FT * PX_PER_FT} ${CANVAS_H_FT * PX_PER_FT}`}
              style={{ width: `${Math.round(zoom * 100)}%`, minWidth: '580px' }}
              className="block touch-none select-none bg-white"
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            >
              <defs>
                <pattern
                  id="fp-grid"
                  width={PX_PER_FT}
                  height={PX_PER_FT}
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d={`M ${PX_PER_FT} 0 L 0 0 0 ${PX_PER_FT}`}
                    fill="none"
                    stroke="#EFECE6"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect
                width={CANVAS_W_FT * PX_PER_FT}
                height={CANVAS_H_FT * PX_PER_FT}
                fill="url(#fp-grid)"
              />

              {/* Rooms first, then walls/doors/windows/furniture */}
              {[...displayedElements]
                .sort((a, b) => (a.kind === 'room' ? -1 : b.kind === 'room' ? 1 : 0))
                .map((el) => {
                  const x = el.xFt * PX_PER_FT;
                  const y = el.yFt * PX_PER_FT;
                  const w = el.wFt * PX_PER_FT;
                  const h = el.hFt * PX_PER_FT;
                  const isSel = el.id === selectedId;
                  return (
                    <g
                      key={el.id}
                      onPointerDown={(e) => handlePointerDown(e, el)}
                      style={{ cursor: 'move' }}
                    >
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        fill={el.color}
                        fillOpacity={el.kind === 'room' ? 0.85 : 0.92}
                        stroke={isSel ? '#1F4D3A' : el.kind === 'room' ? '#1C1B18' : '#3E3C36'}
                        strokeWidth={isSel ? 3 : el.kind === 'room' ? 2.2 : 1.2}
                        rx={el.kind === 'furniture' ? 4 : 0}
                      />
                      {el.kind === 'room' && (
                        <>
                          <text
                            x={x + w / 2}
                            y={y + h / 2 - 5}
                            textAnchor="middle"
                            fontSize="12"
                            fontWeight="700"
                            fill="#1C1B18"
                          >
                            {el.label}
                          </text>
                          <text
                            x={x + w / 2}
                            y={y + h / 2 + 12}
                            textAnchor="middle"
                            fontSize="10"
                            fill="#5F5D57"
                          >
                            {fmtDim(el.wFt)} × {fmtDim(el.hFt)} ({fmtArea(el.wFt * el.hFt)})
                          </text>
                        </>
                      )}
                      {el.kind !== 'room' && (
                        <text
                          x={x + w / 2}
                          y={y + h / 2 + 4}
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight="600"
                          fill={el.kind === 'wall' ? '#FFFFFF' : '#1C1B18'}
                        >
                          {el.label}
                        </text>
                      )}
                    </g>
                  );
                })}

              {/* Embedded Watermark inside SVG so PNG/SVG exports always retain it */}
              <text
                x={14}
                y={CANVAS_H_FT * PX_PER_FT - 10}
                fontSize="11"
                fontWeight="700"
                fill="#8A5A36"
              >
                {conceptWatermark}
              </text>
            </svg>
          </div>

          <div className="print-hide mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={exportPng}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1F4D3A] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <FileImage className="h-3.5 w-3.5" />
                {lang === 'hi' ? 'PNG डाउनलोड' : 'Export PNG'}
              </button>
              <button
                type="button"
                onClick={exportSvg}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1B18]"
              >
                <Download className="h-3.5 w-3.5" />
                {lang === 'hi' ? 'SVG डाउनलोड' : 'Export SVG'}
              </button>
              <button
                type="button"
                onClick={() => downloadJson(elements, 'mn-construction-floorplan.json')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1B18]"
              >
                JSON
              </button>
              <button
                type="button"
                onClick={() => jsonInputRef.current?.click()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1B18]"
              >
                <Upload className="h-3.5 w-3.5" />
                {tt.common.importJson}
              </button>
              <input
                ref={jsonInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="hidden"
              />
            </div>

            <button
              type="button"
              onClick={triggerBrowserPrint}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1C1B18] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Printer className="h-3.5 w-3.5" />
              {tt.common.printPdf}
            </button>
          </div>
        </div>

        {/* Right Element Inspector */}
        <div className="print-hide rounded-2xl border border-[#E4E0D8] bg-white p-5 lg:col-span-4">
          <h3 className="font-display text-base font-bold text-[#1C1B18]">
            {lang === 'hi' ? 'चयनित तत्व संपादन' : 'Selected Element Inspector'}
          </h3>
          {!selectedEl ? (
            <p className="mt-3 text-xs text-[#5F5D57]">
              {lang === 'hi'
                ? 'आकार या नाम बदलने के लिए कैनवास पर किसी कमरे, दीवार, दरवाज़े या फर्नीचर पर क्लिक करें।'
                : 'Click any room, wall, door, window, or furniture block on the canvas to edit or drag it.'}
            </p>
          ) : (
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'नाम / लेबल' : 'Label'}
                </label>
                <input
                  type="text"
                  value={selectedEl.label}
                  onChange={(e) => updateSelected({ label: e.target.value })}
                  className="mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-medium text-[#5F5D57]">
                    {lang === 'hi' ? 'चौड़ाई (ft)' : 'Width (ft)'}
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={selectedEl.wFt}
                    onChange={(e) =>
                      updateSelected({ wFt: Math.max(0.5, Number(e.target.value) || 0.5) })
                    }
                    className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1"
                  />
                </div>
                <div>
                  <label className="font-medium text-[#5F5D57]">
                    {lang === 'hi' ? 'लंबाई / गहराई (ft)' : 'Length / Depth (ft)'}
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={selectedEl.hFt}
                    onChange={(e) =>
                      updateSelected({ hFt: Math.max(0.5, Number(e.target.value) || 0.5) })
                    }
                    className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1"
                  />
                </div>
              </div>

              <div className="rounded-lg bg-[#FAF9F6] p-3">
                <p className="text-[#5F5D57]">
                  {lang === 'hi' ? 'आयाम व क्षेत्रफल:' : 'Dimensions & Area:'}
                </p>
                <p className="font-mono-num mt-0.5 font-semibold text-[#1C1B18]">
                  {fmtDim(selectedEl.wFt)} × {fmtDim(selectedEl.hFt)} ={' '}
                  {fmtArea(selectedEl.wFt * selectedEl.hFt)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={rotateSelected}
                  className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 font-medium text-[#1C1B18] hover:bg-[#EDEAE2]"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  {lang === 'hi' ? '90° घुमाएँ' : 'Rotate 90°'}
                </button>
                <button
                  type="button"
                  onClick={deleteSelected}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 font-medium text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {tt.common.delete}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
