import React, { useMemo, useRef, useState } from 'react';
import {
  Beaker,
  BookmarkPlus,
  Check,
  Copy,
  Download,
  Droplets,
  Home,
  Image as ImageIcon,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SavedColorPalette } from '../types';
import { downloadBlob, formatINR, triggerBrowserPrint } from '../utils/toolExportHelpers';

interface PresetSpec {
  wallHex: string;
  accentHex: string;
  trimHex: string;
  floorTone: 'kota' | 'terrazzo' | 'teak';
}

interface MixInputColor {
  id: string;
  label: string;
  hex: string;
  parts: number;
}

interface PigmentItem {
  id: string;
  name: string;
  code: string;
  hex: string;
  costPerMl: number; // configurable sample INR cost per ml
  system: 'water' | 'solvent';
  maxPct: number;
}

interface SavedRecipe {
  id: string;
  name: string;
  hex: string;
  system: 'water' | 'solvent';
  batchMl: number;
  partsSummary: string;
  createdAt: string;
}

const PRESET_SPECS: PresetSpec[] = [
  { wallHex: '#F2ECE1', accentHex: '#B65A3A', trimHex: '#FCFAF6', floorTone: 'terrazzo' },
  { wallHex: '#EDEAE2', accentHex: '#2E5947', trimHex: '#F9F8F5', floorTone: 'kota' },
  { wallHex: '#EAE0D0', accentHex: '#28456C', trimHex: '#F7F3EC', floorTone: 'teak' },
  { wallHex: '#F5F2EB', accentHex: '#6E5038', trimHex: '#FFFFFF', floorTone: 'teak' },
];

const DEFAULT_PIGMENTS: PigmentItem[] = [
  { id: 'pg-tw', name: 'Titanium White (Base)', code: 'TW-01', hex: '#F6F5F0', costPerMl: 0.35, system: 'water', maxPct: 100 },
  { id: 'pg-yo', name: 'Yellow Ochre', code: 'YO-02', hex: '#C89B3C', costPerMl: 1.4, system: 'water', maxPct: 8 },
  { id: 'pg-ro', name: 'Red Oxide / Terracotta', code: 'RO-03', hex: '#9E3F2C', costPerMl: 1.5, system: 'water', maxPct: 8 },
  { id: 'pg-pb', name: 'Phthalo Blue', code: 'PB-04', hex: '#1E4C8A', costPerMl: 1.85, system: 'water', maxPct: 5 },
  { id: 'pg-pg', name: 'Phthalo Green', code: 'PG-05', hex: '#1B5E42', costPerMl: 1.85, system: 'water', maxPct: 5 },
  { id: 'pg-cb', name: 'Carbon Black', code: 'CB-06', hex: '#232426', costPerMl: 1.3, system: 'water', maxPct: 4 },
  { id: 'pg-ru', name: 'Raw Umber', code: 'RU-07', hex: '#6B4F3A', costPerMl: 1.45, system: 'water', maxPct: 6 },
  { id: 'pg-sy', name: 'Fast Yellow', code: 'FY-08', hex: '#E3B82C', costPerMl: 1.9, system: 'solvent', maxPct: 6 },
  { id: 'pg-sr', name: 'Signal Red', code: 'SR-09', hex: '#B92B27', costPerMl: 2.1, system: 'solvent', maxPct: 6 },
];

const PALETTE_STORAGE_KEY = 'buildbridge_color_palettes_v1';
const RECIPE_STORAGE_KEY = 'buildbridge_color_recipes_v2';
const PIGMENT_STORAGE_KEY = 'buildbridge_pigment_inventory_v2';

type ColorLabTab = 'room' | 'mixer' | 'matcher' | 'cost';

// ---- Color math helpers (sRGB <-> Linear RGB <-> CIE XYZ <-> CIE L*a*b*) ----
function normalizeHex(val: string): string {
  const clean = val.trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(clean)) return clean.toUpperCase();
  if (/^[0-9A-Fa-f]{6}$/.test(clean)) return `#${clean.toUpperCase()}`;
  return clean;
}

function isValidHex(val: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(val);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = isValidHex(hex) ? hex.replace('#', '') : 'EDEAE2';
  const n = parseInt(clean, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex(r: number, g: number, b: number): string {
  const cl = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [cl(r), cl(g), cl(b)].map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function toLinear(c: number): number {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function fromLinear(v: number): number {
  const c = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(Math.max(0, v), 1 / 2.4) - 0.055;
  return Math.max(0, Math.min(255, Math.round(c * 255)));
}

function rgbToLab(r: number, g: number, b: number): { L: number; a: number; b: number } {
  const rl = toLinear(r);
  const gl = toLinear(g);
  const bl = toLinear(b);
  const x = (rl * 0.4124 + gl * 0.3576 + bl * 0.1805) / 0.95047;
  const y = rl * 0.2126 + gl * 0.7152 + bl * 0.0722;
  const z = (rl * 0.0193 + gl * 0.1192 + bl * 0.9505) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);
  return { L: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}

function labToRgb(L: number, a: number, bVal: number): { r: number; g: number; b: number } {
  const fy = (L + 16) / 116;
  const fx = a / 500 + fy;
  const fz = fy - bVal / 200;
  const inv = (t: number) => {
    const t3 = t * t * t;
    return t3 > 0.008856 ? t3 : (t - 16 / 116) / 7.787;
  };
  const x = 0.95047 * inv(fx);
  const y = inv(fy);
  const z = 1.08883 * inv(fz);
  const rl = x * 3.2406 - y * 1.5372 - z * 0.4986;
  const gl = -x * 0.9689 + y * 1.8758 + z * 0.0415;
  const bl = x * 0.0557 - y * 0.204 + z * 1.057;
  return { r: fromLinear(rl), g: fromLinear(gl), b: fromLinear(bl) };
}

function deltaE76(hexA: string, hexB: string): number {
  const a = rgbToLab(...Object.values(hexToRgb(hexA)) as [number, number, number]);
  const b = rgbToLab(...Object.values(hexToRgb(hexB)) as [number, number, number]);
  return Math.sqrt((a.L - b.L) ** 2 + (a.a - b.a) ** 2 + (a.b - b.b) ** 2);
}

function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  return (Math.max(lumA, lumB) + 0.05) / (Math.min(lumA, lumB) + 0.05);
}

function readableTextOn(bgHex: string): string {
  return relativeLuminance(bgHex) > 0.42 ? '#1C1B18' : '#F7F5F0';
}

export const ColorMixerPage: React.FC = () => {
  const { lang, t, siteSettings } = useApp();
  const isHi = lang === 'hi';

  const [tab, setTab] = useState<ColorLabTab>('room');

  // Room visualizer state (preserved from original)
  const [wallHex, setWallHex] = useState('#EDEAE2');
  const [wallInput, setWallInput] = useState('#EDEAE2');
  const [accentHex, setAccentHex] = useState('#2E5947');
  const [accentInput, setAccentInput] = useState('#2E5947');
  const [trimHex, setTrimHex] = useState('#F9F8F5');
  const [floorTone, setFloorTone] = useState<'kota' | 'terrazzo' | 'teak'>('kota');
  const [paletteName, setPaletteName] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const [savedPalettes, setSavedPalettes] = useState<SavedColorPalette[]>(() => {
    try {
      const raw = localStorage.getItem(PALETTE_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedColorPalette[]) : [];
    } catch {
      return [];
    }
  });

  // Multi-Color Mixing Lab state
  const [mixInputs, setMixInputs] = useState<MixInputColor[]>([
    { id: 'c1', label: 'Base White', hex: '#F4F1EA', parts: 8 },
    { id: 'c2', label: 'Forest Green', hex: '#1E523F', parts: 2 },
    { id: 'c3', label: 'Yellow Ochre', hex: '#C89B3C', parts: 1 },
  ]);
  const [mixMode, setMixMode] = useState<'lab' | 'srgb'>('lab');
  const [recipeName, setRecipeName] = useState('');
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>(() => {
    try {
      const raw = localStorage.getItem(RECIPE_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedRecipe[]) : [];
    } catch {
      return [];
    }
  });

  // Target Shade Matcher state
  const [targetHex, setTargetHex] = useState('#3D6B59');
  const [targetInput, setTargetInput] = useState('#3D6B59');
  const imageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [hasLoadedImage, setHasLoadedImage] = useState(false);

  // Pigment Inventory & Batch Cost Calculator state
  const [pigments, setPigments] = useState<PigmentItem[]>(() => {
    try {
      const raw = localStorage.getItem(PIGMENT_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as PigmentItem[]) : DEFAULT_PIGMENTS;
    } catch {
      return DEFAULT_PIGMENTS;
    }
  });
  const [paintSystem, setPaintSystem] = useState<'water' | 'solvent'>('water');
  const [batchMl, setBatchMl] = useState<number>(4000);
  const [baseRatePerL, setBaseRatePerL] = useState<number>(360);
  const [wastagePct, setWastagePct] = useState<number>(5);
  const [packagingCost, setPackagingCost] = useState<number>(120);
  const [labourCost, setLabourCost] = useState<number>(150);
  const [tintPct, setTintPct] = useState<number>(3);

  const persistPigments = (next: PigmentItem[]) => {
    setPigments(next);
    try {
      localStorage.setItem(PIGMENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  // Compute mixed result (sRGB weighted avg & CIE L*a*b* weighted avg)
  const totalParts = useMemo(
    () => mixInputs.reduce((sum, c) => sum + Math.max(0, Number(c.parts) || 0), 0),
    [mixInputs],
  );

  const mixedResult = useMemo(() => {
    if (totalParts <= 0) {
      return { srgbHex: '#EDEAE2', labHex: '#EDEAE2', activeHex: '#EDEAE2' };
    }
    let sr = 0, sg = 0, sb = 0;
    let ll = 0, la = 0, lb = 0;
    for (const c of mixInputs) {
      const w = Math.max(0, Number(c.parts) || 0) / totalParts;
      const rgb = hexToRgb(c.hex);
      sr += rgb.r * w;
      sg += rgb.g * w;
      sb += rgb.b * w;
      const lab = rgbToLab(rgb.r, rgb.g, rgb.b);
      ll += lab.L * w;
      la += lab.a * w;
      lb += lab.b * w;
    }
    const srgbHex = rgbToHex(sr, sg, sb);
    const labRgb = labToRgb(ll, la, lb);
    const labHex = rgbToHex(labRgb.r, labRgb.g, labRgb.b);
    return {
      srgbHex,
      labHex,
      activeHex: mixMode === 'lab' ? labHex : srgbHex,
    };
  }, [mixInputs, totalParts, mixMode]);

  const activeRgb = hexToRgb(mixedResult.activeHex);
  const activeHsl = rgbToHsl(activeRgb.r, activeRgb.g, activeRgb.b);

  // Closest pigment matches via CIE76 ΔE
  const pigmentMatches = useMemo(() => {
    return pigments
      .filter((p) => p.system === paintSystem || paintSystem === 'water' || p.code === 'TW-01')
      .map((p) => ({
        pigment: p,
        de: deltaE76(targetHex, p.hex),
      }))
      .sort((a, b) => a.de - b.de)
      .slice(0, 5);
  }, [pigments, targetHex, paintSystem]);

  // Batch cost calculation (INR)
  const batchCost = useMemo(() => {
    const liters = Math.max(0.05, batchMl / 1000);
    const tintMl = (batchMl * Math.max(0, Math.min(20, tintPct))) / 100;
    const baseMl = Math.max(0, batchMl - tintMl);
    const baseCost = (baseMl / 1000) * Math.max(0, baseRatePerL);
    const activePigments = pigments.filter((p) => p.system === paintSystem && p.code !== 'TW-01');
    const avgPigmentRate =
      activePigments.length > 0
        ? activePigments.reduce((s, p) => s + p.costPerMl, 0) / activePigments.length
        : 1.5;
    const pigmentCost = tintMl * avgPigmentRate;
    const subtotal = baseCost + pigmentCost;
    const wastageCost = subtotal * (Math.max(0, wastagePct) / 100);
    const total = subtotal + wastageCost + Math.max(0, packagingCost) + Math.max(0, labourCost);
    return {
      liters,
      tintMl,
      baseMl,
      baseCost,
      pigmentCost,
      wastageCost,
      total,
      perLiter: total / liters,
    };
  }, [batchMl, tintPct, baseRatePerL, pigments, paintSystem, wastagePct, packagingCost, labourCost]);

  const applyPreset = (p: PresetSpec) => {
    setWallHex(p.wallHex);
    setWallInput(p.wallHex);
    setAccentHex(p.accentHex);
    setAccentInput(p.accentHex);
    setTrimHex(p.trimHex);
    setFloorTone(p.floorTone);
  };

  const copyValue = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // ignore
    }
  };

  const downloadSwatchPng = (hex: string, label: string) => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, 640, 290);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 290, 640, 110);
    ctx.fillStyle = '#0B3D2E';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`${label}  ·  ${hex}`, 28, 338);
    const rgb = hexToRgb(hex);
    ctx.fillStyle = '#5F5D57';
    ctx.font = '18px sans-serif';
    ctx.fillText(`RGB(${rgb.r}, ${rgb.g}, ${rgb.b}) — Digital estimate only`, 28, 372);
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, `buildbridge-swatch-${hex.replace('#', '')}.png`);
    }, 'image/png');
  };

  const handleSaveLocally = (e: React.FormEvent) => {
    e.preventDefault();
    const nextItem: SavedColorPalette = {
      id: `pal-${Date.now()}`,
      name: paletteName.trim() || `${wallHex} / ${accentHex}`,
      wallHex,
      accentHex,
      trimHex,
      floorTone,
      createdAt: new Date().toISOString(),
    };
    const nextList = [nextItem, ...savedPalettes];
    setSavedPalettes(nextList);
    try {
      localStorage.setItem(PALETTE_STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // ignore
    }
    setPaletteName('');
    setSavedMessage(t.colorMixer.savedNote);
  };

  const handleSaveRecipe = () => {
    const rec: SavedRecipe = {
      id: `rec-${Date.now()}`,
      name: recipeName.trim() || `Mix ${mixedResult.activeHex}`,
      hex: mixedResult.activeHex,
      system: paintSystem,
      batchMl,
      partsSummary: mixInputs.map((c) => `${c.label}: ${c.parts}`).join(', '),
      createdAt: new Date().toISOString(),
    };
    const next = [rec, ...savedRecipes];
    setSavedRecipes(next);
    try {
      localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setRecipeName('');
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = imageCanvasRef.current;
        if (!canvas) return;
        const maxW = 520;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setHasLoadedImage(true);
      };
      if (typeof reader.result === 'string') img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleCanvasPick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = imageCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
    const data = ctx.getImageData(x, y, 1, 1).data;
    const picked = rgbToHex(data[0], data[1], data[2]);
    setTargetHex(picked);
    setTargetInput(picked);
  };

  const wallRgb = useMemo(() => hexToRgb(wallHex), [wallHex]);
  const accentRgb = useMemo(() => hexToRgb(accentHex), [accentHex]);
  const wallAccentContrast = useMemo(() => contrastRatio(wallHex, accentHex), [wallHex, accentHex]);
  const floorColor =
    floorTone === 'kota' ? '#8E938B' : floorTone === 'terrazzo' ? '#D6CFC2' : '#9B7554';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-20 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="print-hide flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E0D8] pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0B3D2E]">
            {isHi ? 'प्रोफेशनल रंग व पेंट लैब · बिना API' : 'Professional Color & Paint Lab · Zero API'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#202522]">
            {t.colorMixer.title}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#707873]">{t.colorMixer.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={triggerBrowserPrint}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0B3D2E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#072B20]"
        >
          <Printer className="h-3.5 w-3.5 text-[#C99A35]" />
          {isHi ? 'रिपोर्ट प्रिंट करें' : 'Print Report'}
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="print-hide mt-5 flex flex-wrap gap-2">
        {(
          [
            { id: 'room', label: isHi ? 'रूम विज़ुअलाइज़र' : 'Room Visualizer', icon: Home },
            { id: 'mixer', label: isHi ? 'मल्टी-कलर मिक्सिंग लैब' : 'Color Mixing Lab', icon: Beaker },
            { id: 'matcher', label: isHi ? 'टारगेट शेड मैचर' : 'Target Shade Match', icon: ImageIcon },
            { id: 'cost', label: isHi ? 'पिगमेंट व बैच लागत (₹)' : 'Pigment & Batch Cost', icon: Droplets },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                tab === item.id
                  ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white'
                  : 'border-[#D8D3C8] bg-white text-[#202522] hover:bg-[#EDEAE2]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Honest Physical Chemistry Disclaimer */}
      <div
        role="note"
        className="mt-4 rounded-xl border border-[#C99A35]/40 bg-[#FFFDF6] px-4 py-3 text-xs leading-relaxed text-[#5F5D57]"
      >
        <strong className="font-semibold text-[#0B3D2E]">
          {isHi ? 'महत्वपूर्ण डिजिटल अनुमान सूचना:' : 'Honest Digital Estimation Note:'}
        </strong>{' '}
        {isHi
          ? 'sRGB और CIE L*a*b* परिणाम केवल डिजिटल अनुमान हैं। वास्तविक पेंट मिश्रण बेस केमिस्ट्री, पिगमेंट स्ट्रेंथ और लाइटिंग पर निर्भर करता है — दीवार पर लगाने से पहले हमेशा भौतिक सैंपल की जाँच करें।'
          : 'Digital sRGB and CIE L*a*b* results are visual approximations only — not verified physical paint manufacturer formulas. Always test a physical sample before full-wall application.'}
      </div>

      {/* TAB 1: ROOM VISUALIZER (preserved) */}
      {tab === 'room' && (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-[#E4E0D8] bg-white p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                <span className="text-xs font-medium text-[#5F5D57]">
                  {t.colorMixer.previewTitle}
                </span>
                <span className="font-mono-num text-xs text-[#5F5D57]">
                  {t.colorMixer.contrastLabel} {wallAccentContrast.toFixed(2)}:1 (
                  {wallAccentContrast >= 4.5
                    ? t.colorMixer.contrastGood
                    : wallAccentContrast >= 3
                      ? t.colorMixer.contrastLarge
                      : t.colorMixer.contrastSubtle}
                  )
                </span>
              </div>
              <div className="overflow-hidden rounded-xl border border-[#E4E0D8]">
                <svg
                  viewBox="0 0 800 480"
                  className="block h-auto w-full"
                  role="img"
                  aria-label={`${t.colorMixer.previewTitle}: ${wallHex} / ${accentHex}`}
                >
                  <rect x="0" y="0" width="800" height="44" fill={trimHex} />
                  <rect x="0" y="44" width="540" height="316" fill={wallHex} />
                  <rect x="540" y="44" width="260" height="316" fill={accentHex} />
                  <line x1="540" y1="44" x2="540" y2="360" stroke="rgba(0,0,0,0.12)" strokeWidth="2" />
                  <rect x="74" y="88" width="150" height="190" fill={trimHex} rx="2" />
                  <rect x="84" y="98" width="60" height="170" fill="#DCE4E7" />
                  <rect x="154" y="98" width="60" height="170" fill="#DCE4E7" />
                  <rect x="615" y="102" width="110" height="140" fill={trimHex} rx="2" />
                  <rect x="627" y="114" width="86" height="116" fill={wallHex} />
                  <circle cx="670" cy="172" r="24" fill={accentHex} opacity="0.6" />
                  <rect x="0" y="348" width="800" height="12" fill={trimHex} />
                  <rect x="0" y="360" width="800" height="120" fill={floorColor} />
                  <line x1="0" y1="360" x2="800" y2="360" stroke="rgba(0,0,0,0.15)" strokeWidth="1.5" />
                  {floorTone === 'kota' && (
                    <g stroke="rgba(0,0,0,0.08)" strokeWidth="1">
                      <line x1="0" y1="400" x2="800" y2="400" />
                      <line x1="0" y1="440" x2="800" y2="440" />
                      <line x1="200" y1="360" x2="140" y2="480" />
                      <line x1="400" y1="360" x2="400" y2="480" />
                      <line x1="600" y1="360" x2="660" y2="480" />
                    </g>
                  )}
                  <g transform="translate(230, 255)">
                    <rect x="18" y="96" width="10" height="22" fill="#4B3B2B" rx="2" />
                    <rect x="252" y="96" width="10" height="22" fill="#4B3B2B" rx="2" />
                    <rect x="0" y="36" width="280" height="62" fill="#E5DFD3" stroke="rgba(0,0,0,0.12)" rx="8" />
                    <rect x="16" y="6" width="248" height="46" fill="#D7CFC0" stroke="rgba(0,0,0,0.1)" rx="6" />
                    <rect x="28" y="24" width="44" height="32" fill={accentHex} rx="4" />
                    <rect x="208" y="24" width="44" height="32" fill={accentHex} rx="4" opacity="0.85" />
                  </g>
                  <g transform="translate(555, 290)">
                    <rect x="12" y="22" width="56" height="6" fill="#5D4937" rx="2" />
                    <line x1="22" y1="28" x2="18" y2="82" stroke="#5D4937" strokeWidth="4" />
                    <line x1="58" y1="28" x2="62" y2="82" stroke="#5D4937" strokeWidth="4" />
                    <rect x="28" y="-2" width="24" height="24" fill="#B66A4A" rx="3" />
                    <path d="M40 -2 C30 -24, 18 -26, 22 -36 C32 -30, 38 -18, 40 -2 Z" fill="#3E6B48" />
                    <path d="M40 -2 C50 -24, 62 -26, 58 -36 C48 -30, 42 -18, 40 -2 Z" fill="#315739" />
                  </g>
                </svg>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E4E0D8] p-3.5" style={{ backgroundColor: wallHex, color: readableTextOn(wallHex) }}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{t.colorMixer.wallSwatchTitle}</span>
                    <span className="font-mono-num text-xs">{wallHex}</span>
                  </div>
                  <p className="mt-1 font-mono-num text-[11px] opacity-85">RGB({wallRgb.r}, {wallRgb.g}, {wallRgb.b})</p>
                </div>
                <div className="rounded-xl border border-[#E4E0D8] p-3.5" style={{ backgroundColor: accentHex, color: readableTextOn(accentHex) }}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{t.colorMixer.accentSwatchTitle}</span>
                    <span className="font-mono-num text-xs">{accentHex}</span>
                  </div>
                  <p className="mt-1 font-mono-num text-[11px] opacity-85">RGB({accentRgb.r}, {accentRgb.g}, {accentRgb.b})</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-[#1C1B18]">{t.colorMixer.controlsTitle}</h2>
                <button
                  type="button"
                  onClick={() => applyPreset(PRESET_SPECS[1])}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] px-3 py-1.5 text-xs font-medium text-[#1C1B18] hover:bg-[#EDEAE2]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t.colorMixer.resetBtn}
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5F5D57]">{t.colorMixer.wallLabel}</label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input type="color" value={wallHex} onChange={(e) => { const v = e.target.value.toUpperCase(); setWallHex(v); setWallInput(v); }} className="h-10 w-12 cursor-pointer rounded-lg border border-[#D8D3C8] bg-white p-1" />
                  <input type="text" value={wallInput} onChange={(e) => { setWallInput(e.target.value); const n = normalizeHex(e.target.value); if (isValidHex(n)) setWallHex(n); }} className="h-10 flex-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 font-mono-num text-sm" />
                  <button type="button" onClick={() => copyValue('wall-hex', wallHex)} className="inline-flex h-10 items-center gap-1 rounded-lg border border-[#D8D3C8] px-2.5 text-xs font-medium">
                    {copiedField === 'wall-hex' ? <Check className="h-3.5 w-3.5 text-[#0B3D2E]" /> : <Copy className="h-3.5 w-3.5" />} HEX
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5F5D57]">{t.colorMixer.accentLabel}</label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input type="color" value={accentHex} onChange={(e) => { const v = e.target.value.toUpperCase(); setAccentHex(v); setAccentInput(v); }} className="h-10 w-12 cursor-pointer rounded-lg border border-[#D8D3C8] bg-white p-1" />
                  <input type="text" value={accentInput} onChange={(e) => { setAccentInput(e.target.value); const n = normalizeHex(e.target.value); if (isValidHex(n)) setAccentHex(n); }} className="h-10 flex-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 font-mono-num text-sm" />
                  <button type="button" onClick={() => copyValue('accent-hex', accentHex)} className="inline-flex h-10 items-center gap-1 rounded-lg border border-[#D8D3C8] px-2.5 text-xs font-medium">
                    {copiedField === 'accent-hex' ? <Check className="h-3.5 w-3.5 text-[#0B3D2E]" /> : <Copy className="h-3.5 w-3.5" />} HEX
                  </button>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#5F5D57]">{t.colorMixer.floorLabel}</span>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {(['kota', 'terrazzo', 'teak'] as const).map((floorId) => (
                    <button key={floorId} type="button" onClick={() => setFloorTone(floorId)} className={`min-h-[38px] rounded-lg border px-2.5 py-2 text-xs font-medium ${floorTone === floorId ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white' : 'border-[#D8D3C8] bg-[#FAF9F6]'}`}>
                      {t.colorMixer.floors[floorId]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#E4E0D8] pt-4">
                <h3 className="text-xs font-semibold text-[#5F5D57]">{t.colorMixer.presetsTitle}</h3>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {(siteSettings?.color_presets && siteSettings.color_presets.length > 0
                    ? siteSettings.color_presets.map((p) => ({
                        ...p,
                        name: lang === 'hi' ? p.nameHi : p.nameEn,
                        subtitle: lang === 'hi' ? p.subtitleHi : p.subtitleEn,
                      }))
                    : PRESET_SPECS.map((preset, idx) => ({
                        ...preset,
                        name: t.colorMixer.presets[idx]?.name || `Preset ${idx + 1}`,
                        subtitle: t.colorMixer.presets[idx]?.subtitle || '',
                      }))
                  ).map((preset, idx) => (
                    <button key={idx} type="button" onClick={() => applyPreset(preset)} className="flex items-center gap-2.5 rounded-lg border border-[#E4E0D8] bg-[#FAF9F6] p-2 text-left hover:border-[#0B3D2E]">
                      <div className="flex shrink-0 overflow-hidden rounded border border-[#D8D3C8]">
                        <span className="h-6 w-4" style={{ backgroundColor: preset.wallHex }} />
                        <span className="h-6 w-4" style={{ backgroundColor: preset.accentHex }} />
                      </div>
                      <span className="truncate text-xs font-semibold text-[#202522]">{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveLocally} className="rounded-2xl border border-[#E4E0D8] bg-white p-5">
              <h2 className="font-display text-sm font-bold text-[#202522]">{t.colorMixer.saveTitle}</h2>
              <div className="mt-2.5 flex gap-2">
                <input type="text" value={paletteName} onChange={(e) => setPaletteName(e.target.value)} placeholder={t.colorMixer.savePlaceholder} className="h-9 flex-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-xs" />
                <button type="submit" className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#0B3D2E] px-3 text-xs font-semibold text-white">
                  <BookmarkPlus className="h-3.5 w-3.5" /> {t.colorMixer.saveBtn}
                </button>
              </div>
              {savedMessage && <p className="mt-2 text-xs text-[#0B3D2E]">{savedMessage}</p>}
              {savedPalettes.length > 0 && (
                <div className="mt-3 space-y-1.5 border-t border-[#E4E0D8] pt-3">
                  {savedPalettes.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-2 rounded-lg bg-[#FAF9F6] px-2.5 py-1.5">
                      <button type="button" onClick={() => applyPreset(item)} className="flex items-center gap-2 text-xs font-medium">
                        <span className="h-4 w-4 rounded border" style={{ backgroundColor: item.wallHex }} />
                        <span className="h-4 w-4 rounded border" style={{ backgroundColor: item.accentHex }} />
                        {item.name}
                      </button>
                      <button type="button" onClick={() => { const next = savedPalettes.filter((p) => p.id !== item.id); setSavedPalettes(next); localStorage.setItem(PALETTE_STORAGE_KEY, JSON.stringify(next)); }} className="text-red-700"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  ))}
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: MULTI-COLOR MIXING LAB */}
      {tab === 'mixer' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[#0B3D2E]">
                  {isHi ? '2 / 3 / 4+ रंग मिश्रण अनुपात' : '2 / 3 / 4+ Color Mixing Ratio'}
                </h2>
                <div className="inline-flex rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-0.5 text-xs font-semibold">
                  <button type="button" onClick={() => setMixMode('lab')} className={`rounded-md px-3 py-1 ${mixMode === 'lab' ? 'bg-[#0B3D2E] text-white' : 'text-[#5F5D57]'}`}>
                    CIE L*a*b*
                  </button>
                  <button type="button" onClick={() => setMixMode('srgb')} className={`rounded-md px-3 py-1 ${mixMode === 'srgb' ? 'bg-[#0B3D2E] text-white' : 'text-[#5F5D57]'}`}>
                    sRGB
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {mixInputs.map((c) => {
                  const pct = totalParts > 0 ? (Math.max(0, c.parts) / totalParts) * 100 : 0;
                  return (
                    <div key={c.id} className="grid items-center gap-3 rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-3 sm:grid-cols-12">
                      <input type="color" value={c.hex} onChange={(e) => setMixInputs((prev) => prev.map((x) => (x.id === c.id ? { ...x, hex: e.target.value.toUpperCase() } : x)))} className="h-10 w-12 cursor-pointer rounded border border-[#D8D3C8] sm:col-span-1" />
                      <input type="text" value={c.label} onChange={(e) => setMixInputs((prev) => prev.map((x) => (x.id === c.id ? { ...x, label: e.target.value } : x)))} className="rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1.5 text-xs font-semibold sm:col-span-4" />
                      <input type="text" value={c.hex} onChange={(e) => { const n = normalizeHex(e.target.value); setMixInputs((prev) => prev.map((x) => (x.id === c.id ? { ...x, hex: isValidHex(n) ? n : x.hex } : x))); }} className="rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1.5 font-mono-num text-xs sm:col-span-2" />
                      <div className="flex items-center gap-2 sm:col-span-4">
                        <input type="number" min="0" step="0.5" value={c.parts} onChange={(e) => setMixInputs((prev) => prev.map((x) => (x.id === c.id ? { ...x, parts: Number(e.target.value) || 0 } : x)))} className="w-20 rounded-lg border border-[#D8D3C8] bg-white px-2 py-1.5 font-mono-num text-xs" />
                        <span className="font-mono-num text-xs font-semibold text-[#0B3D2E]">{pct.toFixed(1)}%</span>
                      </div>
                      <button type="button" disabled={mixInputs.length <= 2} onClick={() => setMixInputs((prev) => prev.filter((x) => x.id !== c.id))} className="justify-self-end text-red-700 disabled:opacity-30 sm:col-span-1">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <button type="button" onClick={() => setMixInputs((prev) => [...prev, { id: `c-${Date.now()}`, label: `Color ${prev.length + 1}`, hex: '#9E3F2C', parts: 1 }])} className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-dashed border-[#0B3D2E] px-3 py-1.5 text-xs font-semibold text-[#0B3D2E]">
                <Plus className="h-3.5 w-3.5" /> {isHi ? 'और रंग जोड़ें' : 'Add Another Color'}
              </button>
            </div>

            {savedRecipes.length > 0 && (
              <div className="rounded-2xl border border-[#E4E0D8] bg-white p-5 space-y-2.5">
                <h3 className="font-display text-sm font-bold text-[#0B3D2E]">{isHi ? 'सहेजी गई रेसिपी' : 'Saved Mix Recipes'}</h3>
                {savedRecipes.map((rec) => (
                  <div key={rec.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#EDEAE2] bg-[#FAF9F6] p-3">
                    <div className="flex items-center gap-3">
                      <span className="h-9 w-9 rounded-lg border border-black/10" style={{ backgroundColor: rec.hex }} />
                      <div>
                        <p className="text-xs font-bold text-[#202522]">{rec.name} <span className="font-mono-num text-[#0B3D2E]">{rec.hex}</span></p>
                        <p className="text-[11px] text-[#707873]">{rec.partsSummary}</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => { const next = savedRecipes.filter((r) => r.id !== rec.id); setSavedRecipes(next); localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(next)); }} className="text-red-700"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="overflow-hidden rounded-2xl border border-[#E4E0D8] bg-white">
              <div className="h-48 p-6 flex flex-col justify-between" style={{ backgroundColor: mixedResult.activeHex, color: readableTextOn(mixedResult.activeHex) }}>
                <span className="text-xs font-bold uppercase tracking-widest opacity-80">
                  {mixMode === 'lab' ? 'CIE L*a*b* Blend' : 'sRGB Blend'} (Digital Estimate)
                </span>
                <div>
                  <p className="font-mono-num text-3xl font-extrabold">{mixedResult.activeHex}</p>
                  <p className="mt-1 font-mono-num text-xs opacity-90">
                    RGB({activeRgb.r}, {activeRgb.g}, {activeRgb.b}) · HSL({activeHsl.h}°, {activeHsl.s}%, {activeHsl.l}%)
                  </p>
                </div>
              </div>
              <div className="p-5 space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-2 rounded-lg border border-[#E4E0D8] p-2">
                    <span className="h-6 w-6 rounded border" style={{ backgroundColor: mixedResult.labHex }} />
                    <div><p className="text-[10px] text-[#707873]">L*a*b*</p><p className="font-mono-num font-bold">{mixedResult.labHex}</p></div>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-[#E4E0D8] p-2">
                    <span className="h-6 w-6 rounded border" style={{ backgroundColor: mixedResult.srgbHex }} />
                    <div><p className="text-[10px] text-[#707873]">sRGB</p><p className="font-mono-num font-bold">{mixedResult.srgbHex}</p></div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => copyValue('mix-hex', mixedResult.activeHex)} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#D8D3C8] px-3 text-xs font-semibold">
                    {copiedField === 'mix-hex' ? <Check className="h-3.5 w-3.5 text-[#0B3D2E]" /> : <Copy className="h-3.5 w-3.5" />} HEX
                  </button>
                  <button type="button" onClick={() => downloadSwatchPng(mixedResult.activeHex, 'BuildBridge Mix')} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#D8D3C8] px-3 text-xs font-semibold">
                    <Download className="h-3.5 w-3.5" /> PNG Swatch
                  </button>
                  <button type="button" onClick={() => { setWallHex(mixedResult.activeHex); setWallInput(mixedResult.activeHex); setTab('room'); }} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#0B3D2E] px-3 text-xs font-semibold text-white">
                    {isHi ? 'दीवार पर देखें' : 'Preview on Wall'}
                  </button>
                </div>
                <div className="flex gap-2 border-t border-[#E4E0D8] pt-3">
                  <input type="text" value={recipeName} onChange={(e) => setRecipeName(e.target.value)} placeholder={isHi ? 'रेसिपी नाम...' : 'Recipe name...'} className="h-9 flex-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-xs" />
                  <button type="button" onClick={handleSaveRecipe} className="rounded-lg bg-[#0B3D2E] px-3 text-xs font-semibold text-white">{isHi ? 'सेव करें' : 'Save Mix'}</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TARGET SHADE MATCHER (with Photo Canvas Picker + CIE76 ΔE) */}
      {tab === 'matcher' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#0B3D2E]">
                {isHi ? 'फ़ोटो या HEX से शेड चुनें' : 'Pick Target Shade from Photo or HEX'}
              </h2>
              <div className="flex items-center gap-2">
                <input type="color" value={targetHex} onChange={(e) => { const v = e.target.value.toUpperCase(); setTargetHex(v); setTargetInput(v); }} className="h-11 w-14 cursor-pointer rounded-lg border border-[#D8D3C8]" />
                <input type="text" value={targetInput} onChange={(e) => { setTargetInput(e.target.value); const n = normalizeHex(e.target.value); if (isValidHex(n)) setTargetHex(n); }} className="h-11 flex-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 font-mono-num text-sm" />
                <button type="button" onClick={() => imageInputRef.current?.click()} className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-[#0B3D2E] px-4 text-xs font-semibold text-white">
                  <Upload className="h-4 w-4" /> {isHi ? 'फ़ोटो अपलोड' : 'Upload Photo'}
                </button>
                <input ref={imageInputRef} type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />
              </div>

              <div className="overflow-hidden rounded-xl border border-dashed border-[#C8D3CD] bg-[#FAF9F6] p-3 text-center">
                <canvas
                  ref={imageCanvasRef}
                  onClick={handleCanvasPick}
                  className={`mx-auto max-w-full cursor-crosshair rounded-lg ${hasLoadedImage ? 'block' : 'hidden'}`}
                />
                {!hasLoadedImage && (
                  <p className="py-10 text-xs text-[#707873]">
                    {isHi
                      ? 'किसी दीवार, कपड़े या पेंट सैंपल की फ़ोटो अपलोड करें और किसी भी बिंदु पर क्लिक करके उसका रंग निकालें।'
                      : 'Upload a wall, fabric, or paint chip photo, then click anywhere on the image to sample its pixel color.'}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#0B3D2E]">
                  {isHi ? 'निकटतम पिगमेंट मिलान (CIE76 ΔE)' : 'Closest Pigment Matches (CIE76 ΔE)'}
                </h2>
                <span className="h-8 w-8 rounded-lg border border-black/10" style={{ backgroundColor: targetHex }} />
              </div>
              <div className="space-y-2.5">
                {pigmentMatches.map(({ pigment, de }) => (
                  <div key={pigment.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-3">
                    <div className="flex items-center gap-3">
                      <span className="h-10 w-10 rounded-lg border border-black/10" style={{ backgroundColor: pigment.hex }} />
                      <div>
                        <p className="text-xs font-bold text-[#202522]">{pigment.name} <span className="font-mono-num text-[#707873]">({pigment.code})</span></p>
                        <p className="font-mono-num text-[11px] text-[#707873]">{pigment.hex} · {pigment.system}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono-num text-sm font-bold text-[#0B3D2E]">ΔE {de.toFixed(1)}</p>
                      <p className="text-[10px] text-[#707873]">{de < 8 ? 'Close' : de < 20 ? 'Moderate' : 'Distant'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PIGMENT INVENTORY & BATCH COST CALCULATOR */}
      {tab === 'cost' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[#0B3D2E]">
                  {isHi ? 'बैच आकार व पेंट सिस्टम' : 'Batch Size & Paint System'}
                </h2>
                <div className="inline-flex rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-0.5 text-xs font-semibold">
                  <button type="button" onClick={() => setPaintSystem('water')} className={`rounded-md px-3 py-1 ${paintSystem === 'water' ? 'bg-[#0B3D2E] text-white' : 'text-[#5F5D57]'}`}>
                    {isHi ? 'वाटर-बेस्ड' : 'Water-Based'}
                  </button>
                  <button type="button" onClick={() => setPaintSystem('solvent')} className={`rounded-md px-3 py-1 ${paintSystem === 'solvent' ? 'bg-[#0B3D2E] text-white' : 'text-[#5F5D57]'}`}>
                    {isHi ? 'सॉल्वेंट-बेस्ड' : 'Solvent-Based'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {[100, 250, 500, 1000, 4000, 10000, 20000].map((ml) => (
                  <button key={ml} type="button" onClick={() => setBatchMl(ml)} className={`min-h-[36px] rounded-lg border px-3 py-1 font-mono-num text-xs font-semibold ${batchMl === ml ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white' : 'border-[#D8D3C8] bg-[#FAF9F6]'}`}>
                    {ml >= 1000 ? `${ml / 1000} L` : `${ml} ml`}
                  </button>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="text-[11px] font-medium text-[#5F5D57]">
                  Custom Volume (ml)
                  <input type="number" min="50" value={batchMl} onChange={(e) => setBatchMl(Number(e.target.value) || 50)} className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-2 font-mono-num text-xs" />
                </label>
                <label className="text-[11px] font-medium text-[#5F5D57]">
                  Base Paint (₹ / Litre)
                  <input type="number" min="0" value={baseRatePerL} onChange={(e) => setBaseRatePerL(Number(e.target.value) || 0)} className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-2 font-mono-num text-xs" />
                </label>
                <label className="text-[11px] font-medium text-[#5F5D57]">
                  Pigment Tint %
                  <input type="number" min="0" max="20" step="0.5" value={tintPct} onChange={(e) => setTintPct(Number(e.target.value) || 0)} className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-2 font-mono-num text-xs" />
                </label>
                <label className="text-[11px] font-medium text-[#5F5D57]">
                  Wastage %
                  <input type="number" min="0" max="30" value={wastagePct} onChange={(e) => setWastagePct(Number(e.target.value) || 0)} className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-2 font-mono-num text-xs" />
                </label>
                <label className="text-[11px] font-medium text-[#5F5D57]">
                  Packaging (₹)
                  <input type="number" min="0" value={packagingCost} onChange={(e) => setPackagingCost(Number(e.target.value) || 0)} className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-2 font-mono-num text-xs" />
                </label>
                <label className="text-[11px] font-medium text-[#5F5D57]">
                  Mixing Labour (₹)
                  <input type="number" min="0" value={labourCost} onChange={(e) => setLabourCost(Number(e.target.value) || 0)} className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-2 font-mono-num text-xs" />
                </label>
              </div>

              {/* Editable Pigment Table */}
              <div className="overflow-x-auto border-t border-[#E4E0D8] pt-4">
                <p className="mb-2 text-xs font-semibold text-[#5F5D57]">
                  {isHi ? 'अपनी पिगमेंट दरें (₹/ml) संपादित करें (उदाहरण दरें — बाजार भाव नहीं):' : 'Editable Pigment Rates (₹/ml — illustrative defaults, enter your own):'}
                </p>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#E4E0D8] text-left text-[#707873]">
                      <th className="py-1.5 pr-2">Pigment</th>
                      <th className="py-1.5 px-2">System</th>
                      <th className="py-1.5 pl-2 text-right">₹ / ml</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pigments.map((pg) => (
                      <tr key={pg.id} className="border-b border-[#EDEAE2]">
                        <td className="py-1.5 pr-2 flex items-center gap-2 font-medium">
                          <span className="h-4 w-4 rounded border" style={{ backgroundColor: pg.hex }} />
                          {pg.name}
                        </td>
                        <td className="py-1.5 px-2 text-[#707873]">{pg.system}</td>
                        <td className="py-1.5 pl-2 text-right">
                          <input
                            type="number"
                            min="0"
                            step="0.05"
                            value={pg.costPerMl}
                            onChange={(e) =>
                              persistPigments(
                                pigments.map((x) =>
                                  x.id === pg.id ? { ...x, costPerMl: Number(e.target.value) || 0 } : x,
                                ),
                              )
                            }
                            className="w-20 rounded border border-[#D8D3C8] px-2 py-0.5 text-right font-mono-num"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="print-sheet rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#0B3D2E]">
                {isHi ? 'अनुमानित बैच लागत (INR)' : 'Estimated Batch Cost (INR)'}
              </h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-[#707873]">Base Volume</span><span className="font-mono-num">{batchCost.baseMl.toFixed(0)} ml</span></div>
                <div className="flex justify-between"><span className="text-[#707873]">Tint Volume ({tintPct}%)</span><span className="font-mono-num">{batchCost.tintMl.toFixed(0)} ml</span></div>
                <div className="flex justify-between border-t border-[#EDEAE2] pt-2"><span className="text-[#707873]">Base Paint Cost</span><span className="font-mono-num">{formatINR(batchCost.baseCost)}</span></div>
                <div className="flex justify-between"><span className="text-[#707873]">Pigment / Colorant</span><span className="font-mono-num">{formatINR(batchCost.pigmentCost)}</span></div>
                <div className="flex justify-between"><span className="text-[#707873]">Wastage ({wastagePct}%)</span><span className="font-mono-num">{formatINR(batchCost.wastageCost)}</span></div>
                <div className="flex justify-between"><span className="text-[#707873]">Packaging</span><span className="font-mono-num">{formatINR(packagingCost)}</span></div>
                <div className="flex justify-between"><span className="text-[#707873]">Mixing Labour</span><span className="font-mono-num">{formatINR(labourCost)}</span></div>
                <div className="flex justify-between border-t-2 border-[#0B3D2E] pt-3 text-lg font-extrabold text-[#0B3D2E]">
                  <span>Total Batch</span>
                  <span className="font-mono-num">{formatINR(batchCost.total)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#5F5D57]">
                  <span>Effective Cost / Litre</span>
                  <span className="font-mono-num font-bold text-[#0B3D2E]">{formatINR(batchCost.perLiter)} / L</span>
                </div>
              </div>
              <p className="rounded-lg bg-[#FAF9F6] p-3 text-[11px] text-[#707873]">
                {isHi
                  ? 'यह केवल उपयोगकर्ता की दर्ज दरों पर आधारित अनुमान है — आधिकारिक बाज़ार कोटेशन नहीं।'
                  : 'Calculated strictly from your entered unit rates — not an official market quote.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
