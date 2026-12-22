import React, { useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, Type, Upload, X } from 'lucide-react';
import type { SignatureBlock, SignatureMode } from '../../types/quotation';

interface SignaturePadModalProps {
  open: boolean;
  title: string;
  lang: 'hi' | 'en';
  value: SignatureBlock;
  onClose: () => void;
  onSave: (next: SignatureBlock) => void;
}

export const SignaturePadModal: React.FC<SignaturePadModalProps> = ({
  open,
  title,
  lang,
  value,
  onClose,
  onSave,
}) => {
  const [mode, setMode] = useState<SignatureMode>(value.mode);
  const [typedName, setTypedName] = useState(value.typedName);
  const [designation, setDesignation] = useState(value.designation);
  const [date, setDate] = useState(value.date);
  const [imageDataUrl, setImageDataUrl] = useState(value.imageDataUrl);
  const [hasDrawing, setHasDrawing] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const uploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setMode(value.mode);
    setTypedName(value.typedName);
    setDesignation(value.designation);
    setDate(value.date);
    setImageDataUrl(value.imageDataUrl);
    setHasDrawing(Boolean(value.imageDataUrl && value.mode === 'drawn'));
  }, [open, value]);

  useEffect(() => {
    if (!open || mode !== 'drawn') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0B3D2E';
    ctx.lineWidth = 2.6;
    if (imageDataUrl && value.mode === 'drawn') {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = imageDataUrl;
    }
  }, [open, mode]);

  if (!open) return null;

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPoint(e);
    isDrawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasDrawing(true);
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawing(false);
    setImageDataUrl('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageDataUrl(reader.result);
        setMode('uploaded');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApply = () => {
    let finalImage = imageDataUrl;
    if (mode === 'drawn') {
      const canvas = canvasRef.current;
      finalImage = hasDrawing && canvas ? canvas.toDataURL('image/png') : '';
    } else if (mode === 'blank' || mode === 'typed') {
      finalImage = '';
    }
    onSave({
      mode,
      typedName: typedName.trim(),
      designation: designation.trim(),
      date,
      imageDataUrl: finalImage,
    });
    onClose();
  };

  return (
    <div
      className="print-hide fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#E4E0D8] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E4E0D8] px-5 py-4">
          <h3 className="font-display text-base font-bold text-[#0B3D2E]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'hi' ? 'बंद करें' : 'Close'}
            className="rounded-lg p-1.5 text-[#5F5D57] hover:bg-[#EDEAE2]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {/* Mode tabs */}
          <div className="grid grid-cols-4 gap-2">
            {(
              [
                { id: 'blank', label: lang === 'hi' ? 'खाली' : 'Blank', icon: Eraser },
                { id: 'typed', label: lang === 'hi' ? 'टाइप' : 'Typed', icon: Type },
                { id: 'drawn', label: lang === 'hi' ? 'ड्रा करें' : 'Draw', icon: PenTool },
                { id: 'uploaded', label: lang === 'hi' ? 'अपलोड' : 'Upload', icon: Upload },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={`flex min-h-[40px] flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2 text-[11px] font-semibold transition-colors ${
                    mode === opt.id
                      ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white'
                      : 'border-[#D8D3C8] bg-[#FAF9F6] text-[#202522] hover:bg-[#EDEAE2]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {mode === 'blank' && (
            <div className="rounded-xl border border-dashed border-[#D8D3C8] bg-[#FAF9F6] p-4 text-center text-xs text-[#5F5D57]">
              {lang === 'hi'
                ? 'प्रिंट के बाद हाथ से हस्ताक्षर करने के लिए खाली जगह छोड़ी जाएगी।'
                : 'Leaves a clean blank line for manual pen signature after printing.'}
            </div>
          )}

          {mode === 'typed' && (
            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#5F5D57]">
                {lang === 'hi' ? 'हस्ताक्षर के रूप में नाम टाइप करें' : 'Type name as signature'}
              </label>
              <input
                type="text"
                value={typedName}
                onChange={(e) => setTypedName(e.target.value)}
                placeholder={lang === 'hi' ? 'उदा. अपना नाम' : 'e.g. Your Name'}
                className="w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#202522]"
              />
              {typedName.trim() && (
                <div className="rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-4 text-center font-serif text-2xl italic text-[#0B3D2E]">
                  {typedName}
                </div>
              )}
            </div>
          )}

          {mode === 'drawn' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'माउस या उंगली से हस्ताक्षर बनाएं' : 'Draw with mouse or finger'}
                </span>
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="text-xs font-semibold text-red-700 hover:underline"
                >
                  {lang === 'hi' ? 'साफ़ करें' : 'Clear'}
                </button>
              </div>
              <canvas
                ref={canvasRef}
                width={440}
                height={150}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="w-full touch-none rounded-xl border-2 border-dashed border-[#C8D3CD] bg-[#FAF9F6]"
              />
            </div>
          )}

          {mode === 'uploaded' && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => uploadRef.current?.click()}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#0B3D2E] bg-[#0B3D2E]/5 px-4 py-2 text-xs font-semibold text-[#0B3D2E] hover:bg-[#0B3D2E]/10"
              >
                <Upload className="h-4 w-4" />
                {lang === 'hi' ? 'हस्ताक्षर इमेज चुनें (PNG/JPG, अधिकतम 2MB)' : 'Upload Signature Image (PNG/JPG, max 2MB)'}
              </button>
              <input
                ref={uploadRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileUpload}
                className="hidden"
              />
              {imageDataUrl && (
                <div className="flex items-center justify-between rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-3">
                  <img src={imageDataUrl} alt="Uploaded signature" className="max-h-16 object-contain" />
                  <button
                    type="button"
                    onClick={() => setImageDataUrl('')}
                    className="text-xs font-semibold text-red-700 hover:underline"
                  >
                    {lang === 'hi' ? 'हटाएँ' : 'Remove'}
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="grid gap-3 border-t border-[#E4E0D8] pt-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-medium text-[#5F5D57]">
                {lang === 'hi' ? 'पद / लेबल' : 'Label / Designation'}
              </label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs text-[#202522]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#5F5D57]">
                {lang === 'hi' ? 'दिनांक (वैकल्पिक)' : 'Date (optional)'}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-mono-num text-[#202522]"
              />
            </div>
          </div>

          <p className="text-[11px] text-[#707873]">
            {lang === 'hi'
              ? 'सुरक्षा नोट: यह ऐप कभी भी अपने आप नकली या पूर्व-सहेजे हस्ताक्षर नहीं लगाता।'
              : 'Trust note: This app never auto-generates fake signatures — only your own input is applied.'}
          </p>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#E4E0D8] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] rounded-lg border border-[#D8D3C8] bg-white px-4 py-1.5 text-xs font-semibold text-[#202522] hover:bg-[#EDEAE2]"
          >
            {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="min-h-[38px] rounded-lg bg-[#0B3D2E] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#072B20]"
          >
            {lang === 'hi' ? 'हस्ताक्षर लागू करें' : 'Apply Signature'}
          </button>
        </div>
      </div>
    </div>
  );
};
