import React from 'react';
import {
  BrickWall,
  Brush,
  Grid2x2,
  Hammer,
  LampCeiling,
  PaintRoller,
  Sofa,
  Wrench,
} from 'lucide-react';
import {
  getSubCategoryById,
  type QualityTier,
  type WorkGroupId,
} from '../../data/costEstimatorCatalog';
import type { ProjectWorkEntry, SimpleWorkAnswers } from '../../utils/costEstimatorEngine';

export const GROUP_ICONS: Record<WorkGroupId, React.ElementType> = {
  construction: BrickWall,
  renovation: Hammer,
  painting: PaintRoller,
  polishing: Brush,
  flooring: Grid2x2,
  plumbing: Wrench,
  electrical: LampCeiling,
  interiors: Sofa,
};

interface SimpleWorkQuestionsCardProps {
  work: ProjectWorkEntry;
  index: number;
  canRemove: boolean;
  isHi: boolean;
  onChangeWork: (workId: string, next: ProjectWorkEntry) => void;
  onRemoveWork: (workId: string) => void;
}

export const SimpleWorkQuestionsCard: React.FC<SimpleWorkQuestionsCardProps> = ({
  work,
  index,
  canRemove,
  isHi,
  onChangeWork,
  onRemoveWork,
}) => {
  const sub = getSubCategoryById(work.subCategoryId);
  const ans = work.answers;
  const Icon = GROUP_ICONS[sub.groupId];

  const patchAns = (patch: Partial<SimpleWorkAnswers>) => {
    const nextAns = { ...ans, ...patch };
    let nextQty = work.quantity;
    if (nextAns.useDimensions) {
      const l = Math.max(0, Number(nextAns.lengthFt) || 0);
      const w = Math.max(0, Number(nextAns.widthFt) || 0);
      if (l > 0 && w > 0) nextQty = Math.round(l * w);
    }
    onChangeWork(work.id, { ...work, quantity: nextQty, answers: nextAns });
  };

  const patchQty = (rawVal: string) => {
    const q = Math.max(0, Number(rawVal) || 0);
    onChangeWork(work.id, {
      ...work,
      quantity: q,
      answers: { ...ans, useDimensions: false },
    });
  };

  const isSqFt = sub.defaultUnit === 'sq ft';

  return (
    <div className="rounded-2xl border border-[#E4E0D8] bg-white p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDEAE2] pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ECF4F1] text-[#0B3D2E]">
            <Icon className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-sm font-bold text-[#0B3D2E]">
              {index + 1}. {isHi ? sub.hi : sub.en}
            </p>
            <p className="text-[11px] text-[#707873]">
              {isHi ? sub.tipHi : sub.tipEn}
            </p>
          </div>
        </div>
        {canRemove && (
          <button
            type="button"
            onClick={() => onRemoveWork(work.id)}
            className="min-h-[34px] rounded-lg border border-red-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
          >
            {isHi ? 'काम हटाएँ' : 'Remove Work'}
          </button>
        )}
      </div>

      {/* Main Quantity / Dimensions */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-[#202522]">
            {sub.defaultUnit === 'bathroom'
              ? isHi ? 'बाथरूम की संख्या' : 'Number of Bathrooms'
              : sub.defaultUnit === 'point'
                ? isHi ? 'इलेक्ट्रिकल पॉइंट्स की संख्या' : 'Approx. Electrical Points'
                : sub.defaultUnit === 'rft'
                  ? isHi ? 'लंबाई (Running Feet)' : 'Length (Running Feet)'
                  : sub.defaultUnit === 'unit'
                    ? isHi ? 'मात्रा / संख्या (Units)' : 'Quantity / Units'
                    : isHi ? 'क्षेत्रफल (sq ft)' : 'Total Area (sq ft)'}
          </label>
          <input
            type="number"
            min={0}
            value={work.quantity}
            onChange={(e) => patchQty(e.target.value)}
            placeholder={String(sub.defaultAreaOrQty)}
            className="font-mono-num mt-1 min-h-[44px] w-full rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-base font-bold text-[#0B3D2E]"
          />
        </div>

        {/* Rooms helper where helpful */}
        {(sub.profile === 'painting' || sub.profile === 'electrical' || sub.profile === 'interiors' || sub.profile === 'renovation') && (
          <div>
            <label className="block text-xs font-semibold text-[#202522]">
              {isHi ? 'कमरों की संख्या (वैकल्पिक)' : 'Number of Rooms (optional)'}
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={ans.rooms ?? 1}
              onChange={(e) => {
                const rooms = Math.max(1, Math.min(50, Math.round(Number(e.target.value) || 1)));
                if (sub.profile === 'painting' && !ans.useDimensions) {
                  patchAns({ rooms });
                  onChangeWork(work.id, {
                    ...work,
                    quantity: rooms * 550,
                    answers: { ...ans, rooms },
                  });
                } else {
                  patchAns({ rooms });
                }
              }}
              className="font-mono-num mt-1 min-h-[44px] w-full rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#202522]"
            />
            {sub.profile === 'painting' && (
              <p className="mt-1 text-[10px] text-[#707873]">
                {isHi ? 'अंदाज़न ~550 sq ft दीवार प्रति कमरा अपने आप भरता है' : 'Auto-fills ~550 sq ft wall area per room'}
              </p>
            )}
          </div>
        )}

        {/* Floors for Construction */}
        {sub.profile === 'construction' && (
          <div>
            <label className="block text-xs font-semibold text-[#202522]">
              {isHi ? 'मंज़िलों की संख्या (Floors)' : 'Number of Floors'}
            </label>
            <input
              type="number"
              min={1}
              max={10}
              value={ans.floors ?? 1}
              onChange={(e) =>
                patchAns({ floors: Math.max(1, Math.min(10, Math.round(Number(e.target.value) || 1))) })
              }
              className="font-mono-num mt-1 min-h-[44px] w-full rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#202522]"
            />
          </div>
        )}
      </div>

      {/* Optional Length × Width helper for sq ft works */}
      {isSqFt && (
        <div className="rounded-xl border border-[#EDEAE2] bg-[#FAF9F6] p-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#202522]">
            <input
              type="checkbox"
              checked={Boolean(ans.useDimensions)}
              onChange={(e) => patchAns({ useDimensions: e.target.checked })}
              className="h-4 w-4 accent-[#0B3D2E]"
            />
            {isHi
              ? 'लंबाई × चौड़ाई (फीट में) से क्षेत्रफल निकालें'
              : 'Calculate area from Length × Width (in feet)'}
          </label>
          {ans.useDimensions && (
            <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:max-w-xs">
              <label className="text-[11px] font-medium text-[#5F5D57]">
                {isHi ? 'लंबाई (ft)' : 'Length (ft)'}
                <input
                  type="number"
                  min={1}
                  value={ans.lengthFt ?? 15}
                  onChange={(e) => patchAns({ lengthFt: Math.max(1, Number(e.target.value) || 0) })}
                  className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1 text-sm"
                />
              </label>
              <label className="text-[11px] font-medium text-[#5F5D57]">
                {isHi ? 'चौड़ाई (ft)' : 'Width (ft)'}
                <input
                  type="number"
                  min={1}
                  value={ans.widthFt ?? 12}
                  onChange={(e) => patchAns({ widthFt: Math.max(1, Number(e.target.value) || 0) })}
                  className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1 text-sm"
                />
              </label>
            </div>
          )}
        </div>
      )}

      {/* Smart Category-Specific Questions */}
      <div className="flex flex-wrap gap-2">
        {sub.profile === 'painting' && (
          <>
            <ToggleChip
              active={Boolean(ans.includeCeiling)}
              label={isHi ? 'छत (Ceiling) शामिल (+20%)' : 'Include Ceiling (+20%)'}
              onClick={() => patchAns({ includeCeiling: !ans.includeCeiling })}
            />
            <ToggleChip
              active={Boolean(ans.isRepaint)}
              label={isHi ? 'री-पेंटिंग (पुराना पेंट)' : 'Repainting existing wall'}
              onClick={() => patchAns({ isRepaint: !ans.isRepaint })}
            />
            {sub.id !== 'paint-putty' && (
              <ToggleChip
                active={Boolean(ans.puttyRequired)}
                label={isHi ? 'वॉल पुट्टी भी जोड़ें' : 'Add Wall Putty (2 coats)'}
                onClick={() => patchAns({ puttyRequired: !ans.puttyRequired })}
              />
            )}
          </>
        )}

        {sub.profile === 'flooring' && (
          <>
            {sub.id !== 'floor-tile-replace' && (
              <ToggleChip
                active={Boolean(ans.removalRequired)}
                label={isHi ? 'पुरानी टाइल तोड़ना/हटाना' : 'Remove old flooring'}
                onClick={() => patchAns({ removalRequired: !ans.removalRequired })}
              />
            )}
            <select
              value={ans.tileSizeType || 'standard'}
              onChange={(e) =>
                patchAns({ tileSizeType: e.target.value as 'standard' | 'large' | 'premium_stone' })
              }
              className="min-h-[36px] rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-xs font-semibold text-[#202522]"
            >
              <option value="standard">{isHi ? 'सामान्य टाइल (Standard)' : 'Standard Tile Size'}</option>
              <option value="large">{isHi ? 'बड़ी 2×4 / 4×4 टाइल' : 'Large Format Tile'}</option>
              <option value="premium_stone">{isHi ? 'प्रीमियम स्टोन / इटैलियन लुक' : 'Premium Stone Finish'}</option>
            </select>
          </>
        )}

        {sub.profile === 'construction' && (
          <ToggleChip
            active={ans.includeFoundation !== false}
            label={isHi ? 'नींव व स्ट्रक्चर शामिल' : 'Foundation & Structure included'}
            onClick={() => patchAns({ includeFoundation: ans.includeFoundation === false })}
          />
        )}

        {sub.profile === 'plumbing' && (
          <>
            {sub.id !== 'plumb-kitchen' && (
              <ToggleChip
                active={Boolean(ans.kitchenPlumbing)}
                label={isHi ? 'किचन प्लंबिंग भी जोड़ें' : 'Include Kitchen Plumbing'}
                onClick={() => patchAns({ kitchenPlumbing: !ans.kitchenPlumbing })}
              />
            )}
            <ToggleChip
              active={Boolean(ans.isReplacement)}
              label={isHi ? 'पुरानी लाइन बदलना' : 'Replacement (old line)'}
              onClick={() => patchAns({ isReplacement: !ans.isReplacement })}
            />
          </>
        )}

        {sub.profile === 'electrical' && (
          <>
            <select
              value={ans.wiringType || 'concealed'}
              onChange={(e) =>
                patchAns({ wiringType: e.target.value as 'concealed' | 'surface' })
              }
              className="min-h-[36px] rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-xs font-semibold text-[#202522]"
            >
              <option value="concealed">{isHi ? 'अंडरग्राउंड / कंसील्ड वायरिंग' : 'Concealed Wiring'}</option>
              <option value="surface">{isHi ? 'ओपन / केसिंग-कैपिंग वायरिंग' : 'Surface Casing Wiring'}</option>
            </select>
            {sub.id === 'elec-wiring' && (
              <div className="flex items-center gap-2 text-xs">
                <label className="inline-flex items-center gap-1">
                  <span>{isHi ? 'पंखे:' : 'Fans:'}</span>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={ans.fansCount ?? 4}
                    onChange={(e) => patchAns({ fansCount: Math.max(0, Number(e.target.value) || 0) })}
                    className="font-mono-num w-14 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2 py-1 text-center font-bold"
                  />
                </label>
                <label className="inline-flex items-center gap-1">
                  <span>{isHi ? 'लाइट्स:' : 'Lights:'}</span>
                  <input
                    type="number"
                    min={0}
                    max={200}
                    value={ans.lightsCount ?? 10}
                    onChange={(e) => patchAns({ lightsCount: Math.max(0, Number(e.target.value) || 0) })}
                    className="font-mono-num w-14 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2 py-1 text-center font-bold"
                  />
                </label>
              </div>
            )}
          </>
        )}
      </div>

      {/* Quality Selector + Material/Labour Include */}
      <div className="grid gap-3 border-t border-[#EDEAE2] pt-3 sm:grid-cols-2">
        <div>
          <span className="block text-xs font-semibold text-[#202522]">
            {isHi ? 'गुणवत्ता चुनें (Quality)' : 'Choose Quality'}
          </span>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'economy', hi: 'किफ़ायती', en: 'Economy' },
                { id: 'standard', hi: 'स्टैंडर्ड', en: 'Standard' },
                { id: 'premium', hi: 'प्रीमियम', en: 'Premium' },
              ] as const
            ).map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => onChangeWork(work.id, { ...work, quality: q.id as QualityTier })}
                className={`min-h-[38px] rounded-xl border px-2 py-1 text-xs font-bold transition-colors ${
                  work.quality === q.id
                    ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white'
                    : 'border-[#D8D3C8] bg-[#FAF9F6] text-[#202522] hover:bg-[#EDEAE2]'
                }`}
              >
                {isHi ? q.hi : q.en}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#202522]">
            {isHi ? 'क्या शामिल करें?' : 'Include in Estimate?'}
          </span>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => patchAns({ materialIncluded: !ans.materialIncluded })}
              className={`min-h-[38px] rounded-xl border px-2 py-1 text-xs font-bold transition-colors ${
                ans.materialIncluded
                  ? 'border-[#0B3D2E] bg-[#ECF4F1] text-[#0B3D2E]'
                  : 'border-[#D8D3C8] bg-white text-[#707873]'
              }`}
            >
              {ans.materialIncluded ? '✓ ' : ''}{isHi ? 'सामग्री (Material)' : 'Material'}
            </button>
            <button
              type="button"
              onClick={() => patchAns({ laborIncluded: !ans.laborIncluded })}
              className={`min-h-[38px] rounded-xl border px-2 py-1 text-xs font-bold transition-colors ${
                ans.laborIncluded
                  ? 'border-[#0B3D2E] bg-[#ECF4F1] text-[#0B3D2E]'
                  : 'border-[#D8D3C8] bg-white text-[#707873]'
              }`}
            >
              {ans.laborIncluded ? '✓ ' : ''}{isHi ? 'मज़दूरी (Labour)' : 'Labour'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ToggleChip: React.FC<{ active: boolean; label: string; onClick: () => void }> = ({
  active,
  label,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`min-h-[36px] rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
      active
        ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white'
        : 'border-[#D8D3C8] bg-[#FAF9F6] text-[#202522] hover:bg-[#EDEAE2]'
    }`}
  >
    {active ? '✓ ' : '+ '}{label}
  </button>
);
