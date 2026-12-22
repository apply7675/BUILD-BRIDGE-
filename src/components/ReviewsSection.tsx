import React, { useState } from 'react';
import { Building2, Hammer, HardHat, Home, Star, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMMUNITY_REVIEWS, type ReviewerRole } from '../data/communityReviews';

type FilterRole = 'all' | ReviewerRole;

const ROLE_ICON: Record<ReviewerRole, React.ElementType> = {
  client: Home,
  contractor: HardHat,
  labour: Hammer,
  builder: Building2,
};

export const ReviewsSection: React.FC = () => {
  const { lang } = useApp();
  const isHi = lang === 'hi';
  const [filter, setFilter] = useState<FilterRole>('all');

  const visibleReviews =
    filter === 'all'
      ? COMMUNITY_REVIEWS
      : COMMUNITY_REVIEWS.filter((r) => r.role === filter);

  const filters: Array<{ id: FilterRole; hi: string; en: string }> = [
    { id: 'all', hi: 'सभी समीक्षाएँ', en: 'All' },
    { id: 'client', hi: 'ग्राहक / मालिक', en: 'Clients' },
    { id: 'contractor', hi: 'ठेकेदार', en: 'Contractors' },
    { id: 'labour', hi: 'कारीगर / श्रमिक', en: 'Labours' },
    { id: 'builder', hi: 'बिल्डर', en: 'Builders' },
  ];

  return (
    <section
      aria-label={isHi ? 'भारतीय उपयोगकर्ता अनुभव व समीक्षाएँ' : 'Indian Community Reviews'}
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#0B3D2E]">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            {isHi ? 'भारतीय निर्माण समुदाय के अनुभव' : 'Voices Across India’s Construction Community'}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#202522] sm:text-3xl">
            {isHi
              ? 'ग्राहक, ठेकेदार, कारीगर और बिल्डर क्या कहते हैं'
              : 'Clients, Contractors, Craftsmen & Builders'}
          </h2>
          <p className="mt-1.5 text-xs text-[#707873]">
            {isHi
              ? 'उदाहरण के लिए प्रदर्शित नमूना समीक्षाएँ (Illustrative Sample Reviews) — लाइव होने पर सत्यापित उपयोगकर्ता समीक्षाओं से अपडेट की जा सकती हैं।'
              : 'Illustrative sample reviews shown for demonstration — replace with verified user reviews from your Supabase admin dashboard as your community grows.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`min-h-[36px] rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
                filter === f.id
                  ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white'
                  : 'border-[#D8D3C8] bg-white text-[#202522] hover:bg-[#EDEAE2]'
              }`}
            >
              {isHi ? f.hi : f.en}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visibleReviews.map((rev) => {
          const Icon = ROLE_ICON[rev.role];
          return (
            <article
              key={rev.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E4E0D8] bg-white p-5 transition-colors hover:border-[#0B3D2E]/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5" aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rev.rating
                            ? 'fill-[#C99A35] text-[#C99A35]'
                            : 'text-[#D8D3C8]'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span className="rounded bg-[#FAF9F6] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#707873]">
                    {isHi ? 'नमूना' : 'Sample'}
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#202522]">
                  “{isHi ? rev.commentHi : rev.commentEn}”
                </p>
              </div>

              <div className="mt-4 flex items-start gap-2.5 border-t border-[#EDEAE2] pt-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ECF4F1] text-[#0B3D2E]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 text-[11px]">
                  <p className="font-bold text-[#0B3D2E]">{rev.name}</p>
                  <p className="font-medium text-[#5F5D57]">
                    {isHi ? rev.roleLabelHi : rev.roleLabelEn}
                  </p>
                  <p className="text-[10px] text-[#707873]">
                    {isHi ? rev.cityHi : rev.cityEn} · {isHi ? rev.projectHi : rev.projectEn}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
