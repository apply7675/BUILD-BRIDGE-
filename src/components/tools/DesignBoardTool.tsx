import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Crop,
  Download,
  ImagePlus,
  Info,
  Palette,
  Printer,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TOOLS_TRANSLATIONS } from '../../i18n/toolsTranslations';
import { downloadBlob, triggerBrowserPrint } from '../../utils/toolExportHelpers';

interface BoardCard {
  id: string;
  objectUrl: string;
  title: string;
  note: string;
  swatchHex: string;
  rotation: number; // 0, 90, 180, 270
  cropMode: 'cover' | 'contain';
}

export const DesignBoardTool: React.FC = () => {
  const { lang } = useApp();
  const tt = TOOLS_TRANSLATIONS[lang];

  const [boardTitle, setBoardTitle] = useState(
    lang === 'hi' ? 'लिविंग रूम डिज़ाइन व रंग बोर्ड' : 'Living Room Material & Color Board',
  );
  const [cards, setCards] = useState<BoardCard[]>([]);
  const [swatches, setSwatches] = useState<Array<{ id: string; label: string; hex: string }>>([
    { id: 'sw-1', label: lang === 'hi' ? 'मुख्य दीवार (चूना क्रीम)' : 'Primary Wall (Lime Cream)', hex: '#F2EDE2' },
    { id: 'sw-2', label: lang === 'hi' ? 'एक्सेंट वॉल (गहरा हरा)' : 'Accent (Structural Green)', hex: '#1F4D3A' },
    { id: 'sw-3', label: lang === 'hi' ? 'टीक पॉलिश (वुडवर्क)' : 'Teak Polish Woodwork', hex: '#8A5A36' },
  ]);
  const [newSwatchLabel, setNewSwatchLabel] = useState('');
  const [newSwatchHex, setNewSwatchHex] = useState('#C8B8A2');

  const urlsToRevoke = useRef<string[]>([]);
  useEffect(() => {
    return () => {
      for (const u of urlsToRevoke.current) {
        URL.revokeObjectURL(u);
      }
    };
  }, []);

  const handleSelectImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    const next: BoardCard[] = files.map((file, idx) => {
      const url = URL.createObjectURL(file);
      urlsToRevoke.current.push(url);
      return {
        id: `card-${Date.now()}-${idx}`,
        objectUrl: url,
        title: file.name.replace(/\.[^.]+$/, '').slice(0, 32),
        note: '',
        swatchHex: '#1F4D3A',
        rotation: 0,
        cropMode: 'cover',
      };
    });
    setCards((prev) => [...prev, ...next]);
  };

  const updateCard = (id: string, patch: Partial<BoardCard>) => {
    setCards((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const moveCard = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= cards.length) return;
    const next = [...cards];
    const [removed] = next.splice(idx, 1);
    next.splice(target, 0, removed);
    setCards(next);
  };

  const removeCard = (id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
  };

  const addSwatch = (e: React.FormEvent) => {
    e.preventDefault();
    setSwatches((prev) => [
      ...prev,
      {
        id: `sw-${Date.now()}`,
        label: newSwatchLabel.trim() || newSwatchHex.toUpperCase(),
        hex: newSwatchHex,
      },
    ]);
    setNewSwatchLabel('');
  };

  const handleDownloadBoardPng = async () => {
    const cols = 2;
    const cardW = 540;
    const cardH = 400;
    const pad = 40;
    const rows = Math.max(1, Math.ceil(cards.length / cols));
    const width = pad * 2 + cols * cardW + (cols - 1) * 28;
    const headerH = 140;
    const height = headerH + rows * (cardH + 28) + pad;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#F7F5F0';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#1C1B18';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(boardTitle, pad, 56);

    ctx.fillStyle = '#5F5D57';
    ctx.font = '14px sans-serif';
    ctx.fillText('M N CONSTRUCTION AND PAINT WORKS Design Board (Local Device Photos Only)', pad, 82);

    // Draw color swatches row
    swatches.slice(0, 6).forEach((sw, i) => {
      const sx = pad + i * 180;
      ctx.fillStyle = sw.hex;
      ctx.fillRect(sx, 96, 26, 26);
      ctx.strokeStyle = '#D8D3C8';
      ctx.strokeRect(sx, 96, 26, 26);
      ctx.fillStyle = '#1C1B18';
      ctx.font = '12px sans-serif';
      ctx.fillText(sw.label.slice(0, 18), sx + 34, 114);
    });

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = pad + col * (cardW + 28);
      const y = headerH + row * (cardH + 28);

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x, y, cardW, cardH);
      ctx.strokeStyle = '#E4E0D8';
      ctx.strokeRect(x, y, cardW, cardH);

      const img = await new Promise<HTMLImageElement | null>((resolve) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = card.objectUrl;
      });

      if (img) {
        const boxX = x + 16;
        const boxY = y + 16;
        const boxW = cardW - 32;
        const boxH = cardH - 110;

        ctx.save();
        ctx.beginPath();
        ctx.rect(boxX, boxY, boxW, boxH);
        ctx.clip();

        ctx.translate(boxX + boxW / 2, boxY + boxH / 2);
        ctx.rotate((card.rotation * Math.PI) / 180);

        const isRotated = card.rotation % 180 !== 0;
        const availW = isRotated ? boxH : boxW;
        const availH = isRotated ? boxW : boxH;
        const scale =
          card.cropMode === 'cover'
            ? Math.max(availW / img.width, availH / img.height)
            : Math.min(availW / img.width, availH / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
        ctx.restore();
      }

      ctx.fillStyle = card.swatchHex;
      ctx.fillRect(x + 16, y + cardH - 72, 16, 48);

      ctx.fillStyle = '#1C1B18';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(card.title.slice(0, 42), x + 42, y + cardH - 52);

      ctx.fillStyle = '#5F5D57';
      ctx.font = '13px sans-serif';
      ctx.fillText((card.note || '').slice(0, 60), x + 42, y + cardH - 30);
    }

    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, 'mn-construction-design-board.png');
    }, 'image/png');
  };

  return (
    <div className="space-y-6">
      {/* Local Memory Disclaimer */}
      <div className="print-hide flex items-start gap-3 rounded-xl border border-[#D8D3C8] bg-[#EDEAE2] p-4 text-xs text-[#1C1B18]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1F4D3A]" aria-hidden="true" />
        <p>
          {lang === 'hi'
            ? 'आपके द्वारा चुनी गई फ़ोटो केवल इसी ब्राउज़र सत्र की मेमोरी में रहती हैं—वे किसी सर्वर पर अपलोड या AI से तैयार नहीं की जातीं। बोर्ड सुरक्षित रखने के लिए “PNG बोर्ड डाउनलोड” करें।'
            : 'Selected photos remain purely in local browser memory—never uploaded online or AI-generated. Click “Download Board PNG” to save your final board.'}
        </p>
      </div>

      {/* Controls */}
      <div className="print-hide flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E0D8] bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[#1F4D3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16382A]">
            <ImagePlus className="h-4 w-4" />
            {lang === 'hi' ? 'डिवाइस से फ़ोटो चुनें' : 'Select Device Photos'}
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleSelectImages}
              className="hidden"
            />
          </label>

          <input
            type="text"
            value={boardTitle}
            onChange={(e) => setBoardTitle(e.target.value)}
            aria-label={lang === 'hi' ? 'बोर्ड शीर्षक' : 'Board Title'}
            className="min-h-[40px] w-64 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadBoardPng}
            disabled={cards.length === 0 && swatches.length === 0}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#1F4D3A] bg-white px-3 py-1.5 text-xs font-semibold text-[#1F4D3A] hover:bg-[#1F4D3A] hover:text-white"
          >
            <Download className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'PNG बोर्ड डाउनलोड' : 'Download Board PNG'}
          </button>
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

      {/* Swatches Strip + Board Canvas */}
      <div className="print-sheet space-y-6 rounded-2xl border border-[#E4E0D8] bg-white p-6">
        <div className="border-b border-[#E4E0D8] pb-4">
          <h3 className="font-display text-lg font-bold text-[#1C1B18]">{boardTitle}</h3>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            {swatches.map((sw) => (
              <div
                key={sw.id}
                className="flex items-center gap-2 rounded-lg border border-[#E4E0D8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs"
              >
                <span
                  className="h-5 w-5 rounded border border-[#D8D3C8]"
                  style={{ backgroundColor: sw.hex }}
                />
                <span className="font-medium text-[#1C1B18]">{sw.label}</span>
                <button
                  type="button"
                  onClick={() => setSwatches((prev) => prev.filter((s) => s.id !== sw.id))}
                  className="print-hide text-red-700 hover:opacity-75"
                  aria-label="Remove swatch"
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={addSwatch} className="print-hide mt-3 flex flex-wrap items-center gap-2">
            <Palette className="h-4 w-4 text-[#1F4D3A]" />
            <input
              type="color"
              value={newSwatchHex}
              onChange={(e) => setNewSwatchHex(e.target.value)}
              className="h-8 w-10 cursor-pointer rounded border border-[#D8D3C8]"
            />
            <input
              type="text"
              value={newSwatchLabel}
              onChange={(e) => setNewSwatchLabel(e.target.value)}
              placeholder={lang === 'hi' ? 'रंग/मटेरियल नाम जोड़ें' : 'Swatch / finish label'}
              className="min-h-[34px] rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 text-xs"
            />
            <button
              type="submit"
              className="min-h-[34px] rounded-lg border border-[#D8D3C8] bg-white px-3 text-xs font-semibold text-[#1C1B18] hover:bg-[#EDEAE2]"
            >
              + {lang === 'hi' ? 'रंग जोड़ें' : 'Add Swatch'}
            </button>
          </form>
        </div>

        {cards.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D8D3C8] bg-[#FAF9F6] p-10 text-center text-sm text-[#5F5D57]">
            {lang === 'hi'
              ? 'अपने फ़ोन या कंप्यूटर से कमरे, टाइल्स, पेंट या फर्नीचर की रेफरेंस फ़ोटो जोड़ने के लिए ऊपर “डिवाइस से फ़ोटो चुनें” पर क्लिक करें।'
              : 'Click “Select Device Photos” above to place room photos, tile samples, or furniture references onto your board.'}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {cards.map((card, idx) => (
              <div
                key={card.id}
                className="print-break-inside-avoid rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-4"
              >
                <div className="relative h-60 overflow-hidden rounded-lg border border-[#E4E0D8] bg-white">
                  <img
                    src={card.objectUrl}
                    alt={card.title}
                    style={{ transform: `rotate(${card.rotation}deg)` }}
                    className={`h-full w-full transition-transform ${
                      card.cropMode === 'cover' ? 'object-cover' : 'object-contain'
                    }`}
                  />
                </div>

                <div className="mt-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={card.swatchHex}
                      onChange={(e) => updateCard(card.id, { swatchHex: e.target.value })}
                      title="Tag swatch"
                      className="h-8 w-8 shrink-0 cursor-pointer rounded border border-[#D8D3C8]"
                    />
                    <input
                      type="text"
                      value={card.title}
                      onChange={(e) => updateCard(card.id, { title: e.target.value })}
                      className="min-h-[36px] flex-1 rounded-lg border border-[#D8D3C8] bg-white px-2.5 text-xs font-semibold"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={card.note}
                    onChange={(e) => updateCard(card.id, { note: e.target.value })}
                    placeholder={
                      lang === 'hi'
                        ? 'सामग्री, रंग कोड या माप नोट लिखें...'
                        : 'Add material, finish, or dimension notes...'
                    }
                    className="w-full rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1.5 text-xs"
                  />
                  <div className="print-hide flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => updateCard(card.id, { rotation: (card.rotation + 90) % 360 })}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded border border-[#D8D3C8] bg-white px-2 text-[11px]"
                      >
                        <RotateCw className="h-3 w-3" /> 90°
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateCard(card.id, {
                            cropMode: card.cropMode === 'cover' ? 'contain' : 'cover',
                          })
                        }
                        className="inline-flex min-h-[32px] items-center gap-1 rounded border border-[#D8D3C8] bg-white px-2 text-[11px]"
                      >
                        <Crop className="h-3 w-3" /> {card.cropMode}
                      </button>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveCard(idx, -1)}
                        className="inline-flex min-h-[32px] items-center rounded border border-[#D8D3C8] bg-white px-2 disabled:opacity-40"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === cards.length - 1}
                        onClick={() => moveCard(idx, 1)}
                        className="inline-flex min-h-[32px] items-center rounded border border-[#D8D3C8] bg-white px-2 disabled:opacity-40"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCard(card.id)}
                      className="inline-flex min-h-[32px] items-center gap-1 rounded border border-red-200 bg-white px-2 text-[11px] text-red-700"
                    >
                      <Trash2 className="h-3 w-3" /> {tt.common.delete}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
