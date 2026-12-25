import React, { useEffect, useState } from 'react';
import { MessageSquareQuote, ShieldCheck, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabaseClient';
import type { DbReviewRecord } from '../types';

export const ReviewsSection: React.FC = () => {
  const { lang, supabaseConfigured, navigate } = useApp();
  const isHi = lang === 'hi';
  const [approvedReviews, setApprovedReviews] = useState<DbReviewRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!supabaseConfigured || !supabase) return;
    const client = supabase;
    let active = true;
    const loadReviews = async () => {
      setLoading(true);
      try {
        const { data } = await client
          .from('reviews')
          .select('id, customer_id, professional_id, appointment_id, reviewer_display_name, rating, comment, moderation_status, created_at')
          .eq('moderation_status', 'approved')
          .order('created_at', { ascending: false })
          .limit(8);
        if (active) {
          setApprovedReviews((data || []) as DbReviewRecord[]);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadReviews();
    return () => {
      active = false;
    };
  }, [supabaseConfigured]);

  return (
    <section
      aria-label={isHi ? 'सत्यापित ग्राहक समीक्षाएँ' : 'Verified Client Feedback'}
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#0B3D2E]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C99A35]" aria-hidden="true" />
            {isHi ? 'सत्यापित ग्राहक प्रतिक्रिया' : 'Verified Client Feedback'}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#202522] sm:text-3xl">
            {isHi ? 'केवल असली और स्वीकृत ग्राहक समीक्षाएँ' : 'Genuine, Approved Reviews Only'}
          </h2>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#707873]">
            {isHi
              ? 'M N CONSTRUCTION AND PAINT WORKS कभी भी नकली नाम, बनावटी रेटिंग या उदाहरण समीक्षाएँ नहीं दिखाता। यहाँ केवल काम पूरा होने के बाद प्राप्त और एडमिन द्वारा जांची गई वास्तविक समीक्षाएँ प्रकाशित होती हैं।'
              : 'M N CONSTRUCTION AND PAINT WORKS never displays fake names, invented star ratings, or illustrative testimonials. Only genuine feedback submitted after completed work and approved by the owner appears here.'}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 rounded-2xl border border-[#E4E0D8] bg-white p-6 text-center text-sm text-[#707873]">
          {isHi ? 'सत्यापित समीक्षाएँ लोड हो रही हैं...' : 'Loading verified reviews...'}
        </div>
      ) : approvedReviews.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-[#E4E0D8] bg-white p-6 sm:p-8">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ECF4F1] text-[#0B3D2E]">
                <MessageSquareQuote className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-base font-bold text-[#202522]">
                  {isHi
                    ? 'अभी कोई सत्यापित समीक्षा प्रकाशित नहीं है'
                    : 'No verified reviews published yet'}
                </h3>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#707873]">
                  {isHi
                    ? 'हम काम की गुणवत्ता और पारदर्शी लिखित कोटेशन पर भरोसा करते हैं। यदि आपका काम पूरा हो चुका है, तो अपनी असली प्रतिक्रिया साझा करने के लिए हमसे संपर्क करें।'
                    : 'We let honest written quotations and finished work speak for themselves. Once verified client reviews are approved in Owner Mode, they will appear here automatically.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('appointment')}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg bg-[#0B3D2E] px-5 py-2.5 text-xs font-semibold text-[#F8F7F2] hover:bg-[#072B20] whitespace-nowrap"
            >
              {isHi ? 'कोटेशन का अनुरोध करें' : 'Request a Quotation'}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {approvedReviews.map((rev) => (
            <article
              key={rev.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E4E0D8] bg-white p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`${rev.rating} out of 5 stars`}
                  >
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
                  <span className="text-[11px] font-medium text-[#0B3D2E]">
                    {isHi ? 'सत्यापित' : 'Verified'}
                  </span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#202522]">
                  “{rev.comment}”
                </p>
              </div>
              <div className="mt-4 border-t border-[#EDEAE2] pt-3 text-xs">
                <p className="font-bold text-[#0B3D2E]">{rev.reviewer_display_name}</p>
                <p className="text-[11px] text-[#707873]">
                  {new Date(rev.created_at).toLocaleDateString(isHi ? 'hi-IN' : 'en-IN')}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
