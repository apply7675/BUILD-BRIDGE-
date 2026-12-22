import React from 'react';
import { useApp } from '../context/AppContext';
import { WorkPlannerTool } from './tools/WorkPlannerTool';

export const ConstructionPlannerPage: React.FC = () => {
  const { lang } = useApp();
  const isHi = lang === 'hi';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-20 sm:px-6 lg:px-8">
      <div className="print-hide mb-6 border-b border-[#E4E0D8] pb-5">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0B3D2E]">
          {isHi ? 'मुफ़्त निर्माण प्लानिंग टूल · बिना API' : 'Free Construction Planning Tool · Zero API'}
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#202522]">
          {isHi ? '4D कंस्ट्रक्शन प्लानर व Gantt टाइमलाइन' : '4D Construction Planner & Gantt Timeline'}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#707873]">
          {isHi
            ? 'कार्य चरण, समय-सीमा, बजट (INR), दैनिक साइट डायरी और 5 इंटरैक्टिव चेकलिस्ट एक साथ प्रबंधित करें।'
            : 'Plan WBS phases, task timelines, milestones, INR budgets, daily site diaries, and 5 interactive checklists in your browser.'}
        </p>
      </div>
      <WorkPlannerTool />
    </div>
  );
};
