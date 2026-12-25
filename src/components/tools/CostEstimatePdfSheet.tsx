import React from 'react';
import {
  ESTIMATOR_DISCLAIMER_EN,
  ESTIMATOR_DISCLAIMER_HI,
  getSubCategoryById,
  getWorkGroupMeta,
} from '../../data/costEstimatorCatalog';
import {
  type CostCategory,
  type EstimateTotals,
  type ProjectEstimate,
} from '../../utils/costEstimatorEngine';
import { formatINR } from '../../utils/toolExportHelpers';

interface CostEstimatePdfSheetProps {
  estimate: ProjectEstimate;
  totals: EstimateTotals;
  lang: 'hi' | 'en';
}

const CAT_LABELS: Record<CostCategory, { hi: string; en: string }> = {
  material: { hi: 'सामग्री', en: 'Material' },
  labor: { hi: 'लेबर', en: 'Labour' },
  equipment: { hi: 'उपकरण', en: 'Equipment' },
  transport: { hi: 'ढुलाई', en: 'Transport' },
  other: { hi: 'अन्य', en: 'Other' },
};

export const CostEstimatePdfSheet: React.FC<CostEstimatePdfSheetProps> = ({
  estimate,
  totals,
  lang,
}) => {
  const isHi = lang === 'hi';
  const dateStr = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div
      style={{
        width: '794px',
        backgroundColor: '#FFFFFF',
        color: '#1C1B18',
        fontFamily: isHi
          ? '"Noto Sans Devanagari", "DM Sans", -apple-system, sans-serif'
          : '"DM Sans", "Noto Sans Devanagari", -apple-system, sans-serif',
        padding: '32px',
        boxSizing: 'border-box',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '3px solid #0B3D2E',
          paddingBottom: '14px',
          marginBottom: '18px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img
            src="/brand/logo.svg"
            alt="M N CONSTRUCTION AND PAINT WORKS"
            style={{ height: '40px', width: '225px', objectFit: 'contain' }}
          />
          <div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#0B3D2E' }}>
              {isHi ? 'प्रारंभिक निर्माण खर्च अनुमान' : 'Preliminary Project Cost Estimate'}
            </div>
            <div style={{ fontSize: '11px', color: '#5F5D57' }}>
              {isHi ? 'M N CONSTRUCTION AND PAINT WORKS • केवल शुरुआती योजना अनुमान (बाज़ार कोटेशन नहीं)' : 'M N CONSTRUCTION AND PAINT WORKS • Illustrative planning estimate (Not a final quote)'}
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'right', fontSize: '11px', color: '#5F5D57' }}>
          <div><strong>{isHi ? 'दिनांक:' : 'Date:'}</strong> {dateStr}</div>
          <div><strong>{isHi ? 'मुद्रा:' : 'Currency:'}</strong> ₹ INR</div>
        </div>
      </div>

      {/* Project Meta */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          backgroundColor: '#F8F7F2',
          border: '1px solid #E4E0D8',
          borderRadius: '8px',
          padding: '12px 14px',
          fontSize: '12px',
          marginBottom: '16px',
        }}
      >
        <div>
          <div style={{ color: '#707873', fontSize: '10px', textTransform: 'uppercase' }}>
            {isHi ? 'प्रोजेक्ट / अनुमान नाम' : 'Project / Estimate'}
          </div>
          <div style={{ fontWeight: 700, color: '#0B3D2E', marginTop: '2px' }}>
            {estimate.title || 'Project Estimate'}
          </div>
        </div>
        <div>
          <div style={{ color: '#707873', fontSize: '10px', textTransform: 'uppercase' }}>
            {isHi ? 'ग्राहक / नाम' : 'Customer Name'}
          </div>
          <div style={{ fontWeight: 600, marginTop: '2px' }}>
            {estimate.customerName || '—'}
          </div>
        </div>
        <div>
          <div style={{ color: '#707873', fontSize: '10px', textTransform: 'uppercase' }}>
            {isHi ? 'शहर / साइट स्थान' : 'Site Location'}
          </div>
          <div style={{ fontWeight: 600, marginTop: '2px' }}>
            {estimate.location || '—'}
          </div>
        </div>
        <div>
          <div style={{ color: '#707873', fontSize: '10px', textTransform: 'uppercase' }}>
            {isHi ? 'अनुमानित क्षेत्रफल' : 'Approx. Area'}
          </div>
          <div style={{ fontWeight: 600, marginTop: '2px' }}>
            {totals.totalSqFtApprox > 0 ? `${totals.totalSqFtApprox.toLocaleString('en-IN')} sq ft` : `${estimate.works.length} ${isHi ? 'कार्य' : 'work(s)'}`}
          </div>
        </div>
      </div>

      {/* Selected Work Categories Summary */}
      <div style={{ marginBottom: '14px' }}>
        <div style={{ fontSize: '12px', fontWeight: 700, color: '#0B3D2E', marginBottom: '6px' }}>
          {isHi ? 'चुने गए कार्य व गुणवत्ता' : 'Selected Work Categories'}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {estimate.works.map((w) => {
            const sub = getSubCategoryById(w.subCategoryId);
            return (
              <span
                key={w.id}
                style={{
                  fontSize: '10.5px',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  backgroundColor: '#ECF4F1',
                  border: '1px solid #C5DDD4',
                  color: '#0B3D2E',
                  fontWeight: 600,
                }}
              >
                {isHi ? sub.hi : sub.en} · {w.quantity} {sub.defaultUnit} ({w.quality})
              </span>
            );
          })}
        </div>
      </div>

      {/* Itemized Table */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '11px',
          marginBottom: '16px',
        }}
      >
        <thead>
          <tr style={{ backgroundColor: '#0B3D2E', color: '#FFFFFF' }}>
            <th style={{ padding: '7px 8px', textAlign: 'left' }}>#</th>
            <th style={{ padding: '7px 8px', textAlign: 'left' }}>{isHi ? 'विवरण' : 'Item Description'}</th>
            <th style={{ padding: '7px 8px', textAlign: 'left' }}>{isHi ? 'मद' : 'Category'}</th>
            <th style={{ padding: '7px 8px', textAlign: 'right' }}>{isHi ? 'मात्रा' : 'Qty'}</th>
            <th style={{ padding: '7px 8px', textAlign: 'right' }}>{isHi ? 'दर (₹)' : 'Rate (₹)'}</th>
            <th style={{ padding: '7px 8px', textAlign: 'right' }}>{isHi ? 'राशि (₹)' : 'Amount (₹)'}</th>
          </tr>
        </thead>
        <tbody>
          {estimate.items.map((it, idx) => {
            const lineAmt = Math.round((Number(it.quantity) || 0) * (Number(it.unitRate) || 0));
            return (
              <tr
                key={it.id}
                style={{
                  borderBottom: '1px solid #E4E0D8',
                  backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF9F6',
                }}
              >
                <td style={{ padding: '6px 8px', color: '#707873' }}>{idx + 1}</td>
                <td style={{ padding: '6px 8px', fontWeight: 500 }}>{it.name}</td>
                <td style={{ padding: '6px 8px', color: '#5F5D57' }}>{CAT_LABELS[it.category][lang]}</td>
                <td style={{ padding: '6px 8px', textAlign: 'right' }}>
                  {it.quantity} {it.unit}
                </td>
                <td style={{ padding: '6px 8px', textAlign: 'right' }}>{formatINR(it.unitRate)}</td>
                <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 600 }}>
                  {formatINR(lineAmt)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Category Totals & Grand Total */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div
          style={{
            border: '1px solid #E4E0D8',
            borderRadius: '8px',
            padding: '12px',
            fontSize: '11px',
          }}
        >
          <div style={{ fontWeight: 700, color: '#0B3D2E', marginBottom: '6px' }}>
            {isHi ? 'श्रेणी अनुसार योग' : 'Category-Wise Totals'}
          </div>
          {totals.byWorkGroup.map((wg) => {
            const meta = getWorkGroupMeta(wg.groupId);
            return (
              <div
                key={wg.groupId}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '3px 0',
                  borderBottom: '1px dashed #EDEAE2',
                }}
              >
                <span>{isHi ? meta.hi : meta.en}</span>
                <strong>{formatINR(wg.total)}</strong>
              </div>
            );
          })}
          <div style={{ marginTop: '8px', fontSize: '10.5px', color: '#5F5D57' }}>
            {isHi ? 'मटेरियल:' : 'Material:'} <strong>{formatINR(totals.byCategory.material)}</strong> ·{' '}
            {isHi ? 'लेबर:' : 'Labour:'} <strong>{formatINR(totals.byCategory.labor)}</strong>
          </div>
        </div>

        <div
          style={{
            border: '2px solid #0B3D2E',
            borderRadius: '8px',
            padding: '12px',
            fontSize: '11.5px',
            backgroundColor: '#FAF9F6',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}>
            <span>{isHi ? 'प्रत्यक्ष उप-योग' : 'Direct Subtotal'}</span>
            <strong>{formatINR(totals.directSubtotal)}</strong>
          </div>
          {totals.discountAmount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', color: '#0F6B46' }}>
              <span>{isHi ? `छूट (${estimate.discountPct}%)` : `Discount (${estimate.discountPct}%)`}</span>
              <strong>-{formatINR(totals.discountAmount)}</strong>
            </div>
          )}
          {totals.contingencyAmount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}>
              <span>{isHi ? `आकस्मिक खर्च (${estimate.contingencyPct}%)` : `Contingency (${estimate.contingencyPct}%)`}</span>
              <strong>{formatINR(totals.contingencyAmount)}</strong>
            </div>
          )}
          {totals.taxAmount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}>
              <span>{isHi ? `वैकल्पिक टैक्स / GST (${estimate.taxPct}%)` : `Optional Tax / GST (${estimate.taxPct}%)`}</span>
              <strong>{formatINR(totals.taxAmount)}</strong>
            </div>
          )}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingTop: '8px',
              marginTop: '6px',
              borderTop: '2px solid #0B3D2E',
              fontSize: '15px',
              fontWeight: 800,
              color: '#0B3D2E',
            }}
          >
            <span>{isHi ? 'अनुमानित कुल' : 'Estimated Total'}</span>
            <span>{formatINR(totals.grandTotal)}</span>
          </div>
          {totals.costPerPrimaryUnit > 0 && (
            <div style={{ textAlign: 'right', fontSize: '10.5px', color: '#5F5D57', marginTop: '2px' }}>
              ≈ {formatINR(totals.costPerPrimaryUnit)} / {totals.primaryUnitLabel}
            </div>
          )}
        </div>
      </div>

      {/* Assumptions & Exclusions */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          fontSize: '10px',
          color: '#5F5D57',
          marginBottom: '12px',
        }}
      >
        <div style={{ border: '1px solid #E4E0D8', borderRadius: '6px', padding: '8px 10px' }}>
          <strong style={{ color: '#0B3D2E' }}>{isHi ? 'मान्य शर्तें / मान्यताएँ:' : 'Assumptions:'}</strong>
          <div style={{ marginTop: '3px' }}>{estimate.assumptionsNote || '—'}</div>
        </div>
        <div style={{ border: '1px solid #E4E0D8', borderRadius: '6px', padding: '8px 10px' }}>
          <strong style={{ color: '#0B3D2E' }}>{isHi ? 'शामिल नहीं (Exclusions):' : 'Exclusions:'}</strong>
          <div style={{ marginTop: '3px' }}>{estimate.exclusionsNote || '—'}</div>
        </div>
      </div>

      {/* Mandatory Preliminary Disclaimer */}
      <div
        style={{
          border: '1px solid #D9B45A',
          backgroundColor: '#FFFBEB',
          borderRadius: '8px',
          padding: '10px 12px',
          fontSize: '9.5px',
          lineHeight: 1.5,
          color: '#5E4209',
        }}
      >
        <div style={{ fontWeight: 800, marginBottom: '2px' }}>
          Preliminary Estimate — Not a Final Market Quote
        </div>
        <div>{ESTIMATOR_DISCLAIMER_HI}</div>
        <div style={{ marginTop: '2px' }}>{ESTIMATOR_DISCLAIMER_EN}</div>
      </div>
    </div>
  );
};
