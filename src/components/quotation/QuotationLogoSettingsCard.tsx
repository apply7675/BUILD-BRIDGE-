import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Save, Trash2, Upload } from 'lucide-react';
import type { LogoMode, LogoPosition, QuotationDocument } from '../../types/quotation';
import {
  clearSavedDefaultLogoSafe,
  loadSavedDefaultLogo,
  saveDefaultLogo,
  validateUploadedImageFile,
} from './logoStorageCompat';

interface QuotationLogoSettingsCardProps {
  doc: QuotationDocument;
  isHi: boolean;
  onUpdate: (updater: (prev: QuotationDocument) => QuotationDocument) => void;
  onNotify: (msg: string) => void;
}

export const QuotationLogoSettingsCard: React.FC<QuotationLogoSettingsCardProps> = ({
  doc,
  isHi,
  onUpdate,
  onNotify,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [hasSavedDefault, setHasSavedDefault] = useState(() => Boolean(loadSavedDefaultLogo()));

  const effectiveMode: LogoMode = doc.logoMode
    ? doc.logoMode
    : doc.logoDataUrl
      ? 'custom'
      : 'buildbridge';
  const effectivePos: LogoPosition = doc.logoPosition || 'left';
  const logoSize = Math.min(96, Math.max(36, Number(doc.logoSizePx) || 52));

  const processFile = (file: File) => {
    setError('');
    const check = validateUploadedImageFile(file);
    if (!check.valid) {
      setError(check.error || 'Unsupported file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const resultUrl = reader.result;
        // Never overwrite saved default logo automatically — applies to THIS quotation only!
        onUpdate((prev) => ({
          ...prev,
          logoDataUrl: resultUrl,
          logoMode: 'custom',
        }));
        onNotify(
          isHi
            ? 'लोगो केवल इस कोटेशन पर लागू हुआ। स्थायी डिफ़ॉल्ट बनाने के लिए "Save as Default" दबाएँ।'
            : 'Logo applied to this quotation only. Click "Save as Default" to reuse it automatically.',
        );
      }
    };
    reader.onerror = () => {
      setError(isHi ? 'फ़ाइल पढ़ने में त्रुटि।' : 'Could not read image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleSaveAsDefault = () => {
    if (!doc.logoDataUrl) return;
    saveDefaultLogo(doc.logoDataUrl);
    setHasSavedDefault(true);
    onNotify(isHi ? 'कस्टम लोगो डिफ़ॉल्ट के रूप में सहेजा गया।' : 'Saved as your default logo for future quotations.');
  };

  const handleUseSavedDefault = () => {
    const saved = loadSavedDefaultLogo();
    if (!saved) return;
    onUpdate((prev) => ({ ...prev, logoDataUrl: saved, logoMode: 'custom' }));
    onNotify(isHi ? 'सहेजा गया डिफ़ॉल्ट लोगो लोड हुआ।' : 'Loaded saved default logo.');
  };

  const handleClearSavedDefault = () => {
    clearSavedDefaultLogoSafe();
    setHasSavedDefault(false);
    onNotify(isHi ? 'सहेजा गया डिफ़ॉल्ट लोगो हटाया गया।' : 'Cleared saved default logo.');
  };

  return (
    <div className="space-y-3 border-t border-[#E4E0D8] pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#0B3D2E]">
            {isHi ? 'कंपनी लोगो – वैकल्पिक' : 'Company Logo – Optional'}
          </h3>
          <p className="text-[10.5px] text-[#707873]">
            {isHi
              ? 'PNG, JPG, JPEG, WebP (अधिकतम 2MB) · पारदर्शी बैकग्राउंड समर्थित'
              : 'PNG, JPG, JPEG, WebP (max 2 MB) · transparent background supported'}
          </p>
        </div>
        {hasSavedDefault && (
          <div className="flex items-center gap-2 text-[10.5px]">
            <button
              type="button"
              onClick={handleUseSavedDefault}
              className="font-semibold text-[#0B3D2E] hover:underline"
            >
              {isHi ? 'डिफ़ॉल्ट लोड करें' : 'Load Saved Default'}
            </button>
            <button
              type="button"
              onClick={handleClearSavedDefault}
              className="text-red-700 hover:underline"
            >
              {isHi ? 'डिफ़ॉल्ट हटाएँ' : 'Clear Default'}
            </button>
          </div>
        )}
      </div>

      {/* Mode Selector */}
      <div className="grid grid-cols-3 gap-1.5 text-[11px] font-semibold">
        {(
          [
            { id: 'buildbridge', label: isHi ? 'M N CONSTRUCTION AND PAINT WORKS लोगो' : 'M N CONSTRUCTION AND PAINT WORKS Default' },
            { id: 'custom', label: isHi ? 'कस्टम लोगो' : 'Custom Logo' },
            { id: 'none', label: isHi ? 'बिना लोगो' : 'No Logo' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onUpdate((prev) => ({ ...prev, logoMode: m.id }))}
            className={`min-h-[34px] rounded-lg border px-2 py-1 transition-colors ${
              effectiveMode === m.id
                ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white'
                : 'border-[#D8D3C8] bg-[#FAF9F6] text-[#202522] hover:bg-[#EDEAE2]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Drag & Drop Upload Box */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed p-3 transition-colors ${
          dragging ? 'border-[#0B3D2E] bg-[#0B3D2E]/5' : 'border-[#D8D3C8] bg-[#FAF9F6]'
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          {effectiveMode === 'custom' && doc.logoDataUrl ? (
            <img
              src={doc.logoDataUrl}
              alt="Logo preview"
              className="h-12 w-auto max-w-[110px] rounded border border-[#E4E0D8] bg-white object-contain p-0.5"
            />
          ) : effectiveMode === 'buildbridge' ? (
            <img
              src="/brand/logo.svg"
              alt="M N CONSTRUCTION AND PAINT WORKS logo"
              className="h-9 w-auto max-w-[130px] object-contain"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded border border-[#E4E0D8] bg-white text-[#707873]">
              <ImageIcon className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0 text-[11px] text-[#5F5D57]">
            <p className="font-semibold text-[#202522]">
              {doc.logoDataUrl
                ? isHi ? 'कस्टम लोगो अपलोड है' : 'Custom logo ready'
                : isHi ? 'यहाँ लोगो ड्रैग करें या चुनें' : 'Drag & drop logo or browse'}
            </p>
            <p className="text-[10px]">
              {isHi
                ? 'इस कोटेशन पर ही लागू होता है (जब तक Default सेव न करें)'
                : 'Applies to this quote only unless saved as default'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#0B3D2E] bg-white px-3 py-1 text-[11px] font-semibold text-[#0B3D2E] hover:bg-[#EDEAE2]"
          >
            <Upload className="h-3 w-3" />
            {doc.logoDataUrl ? (isHi ? 'बदलें' : 'Replace') : (isHi ? 'लोगो अपलोड' : 'Upload Logo')}
          </button>
          {doc.logoDataUrl && (
            <>
              <button
                type="button"
                onClick={handleSaveAsDefault}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#0B3D2E] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#072B20]"
                title="Save as default logo for future quotations"
              >
                <Save className="h-3 w-3" />
                {isHi ? 'डिफ़ॉल्ट सेव' : 'Save Default'}
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdate((prev) => ({
                    ...prev,
                    logoDataUrl: '',
                    logoMode: prev.logoMode === 'custom' ? 'buildbridge' : prev.logoMode,
                    showBothLogos: false,
                  }))
                }
                className="inline-flex min-h-[34px] items-center rounded-lg border border-red-200 bg-white px-2 py-1 text-[11px] text-red-700 hover:bg-red-50"
                title="Remove logo"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {error && <p className="text-[11px] font-semibold text-red-700">{error}</p>}

      {effectiveMode !== 'none' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <span className="block text-[10.5px] font-semibold text-[#5F5D57]">
              {isHi ? 'लोगो स्थान (Placement)' : 'Logo Placement'}
            </span>
            <div className="mt-1 grid grid-cols-3 gap-1 text-[10.5px] font-semibold">
              {(
                [
                  { id: 'left', label: isHi ? 'बाएँ' : 'Left' },
                  { id: 'center', label: isHi ? 'मध्य' : 'Centre' },
                  { id: 'right', label: isHi ? 'दाएँ' : 'Right' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onUpdate((prev) => ({ ...prev, logoPosition: p.id }))}
                  className={`rounded border px-2 py-1 ${
                    effectivePos === p.id
                      ? 'border-[#0B3D2E] bg-[#0B3D2E]/10 text-[#0B3D2E]'
                      : 'border-[#D8D3C8] bg-white text-[#5F5D57]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block text-[10.5px] font-semibold text-[#5F5D57]">
            {isHi ? `लोगो आकार: ${logoSize}px` : `Logo Size: ${logoSize}px`}
            <input
              type="range"
              min={36}
              max={96}
              step={2}
              value={logoSize}
              onChange={(e) =>
                onUpdate((prev) => ({ ...prev, logoSizePx: Number(e.target.value) }))
              }
              className="mt-2 w-full accent-[#0B3D2E]"
            />
          </label>
        </div>
      )}

      {effectiveMode === 'custom' && doc.logoDataUrl && (
        <label className="inline-flex items-center gap-2 text-[11px] text-[#5F5D57]">
          <input
            type="checkbox"
            checked={Boolean(doc.showBothLogos)}
            onChange={(e) =>
              onUpdate((prev) => ({ ...prev, showBothLogos: e.target.checked }))
            }
          />
          {isHi
            ? 'कस्टम लोगो के साथ M N CONSTRUCTION AND PAINT WORKS लोगो भी दिखाएँ'
            : 'Also show M N CONSTRUCTION AND PAINT WORKS logo alongside my custom logo'}
        </label>
      )}
    </div>
  );
};
