import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CalendarDays,
  CheckSquare,
  ClipboardList,
  Download,
  FileSpreadsheet,
  Flag,
  NotebookPen,
  Plus,
  Printer,
  RotateCcw,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TOOLS_TRANSLATIONS } from '../../i18n/toolsTranslations';
import {
  downloadCsv,
  downloadJson,
  formatINR,
  triggerBrowserPrint,
} from '../../utils/toolExportHelpers';

type ChecklistStageId =
  | 'site_visit'
  | 'requirements'
  | 'materials'
  | 'milestones'
  | 'handover';

type PlannerMode = 'gantt' | 'diary' | 'checklists';

interface ChecklistItem {
  id: string;
  title: string;
  done: boolean;
  owner: string;
  dueDate: string;
  notes: string;
}

type ChecklistMap = Record<ChecklistStageId, ChecklistItem[]>;

interface GanttTask {
  id: string;
  phase: string;
  title: string;
  startDate: string;
  endDate: string;
  progress: number;
  dependsOn: string;
  assignee: string;
  budgetInr: number;
  workers: number;
  isMilestone: boolean;
  actualStatus: 'planned' | 'on_track' | 'delayed' | 'done';
}

interface SiteDiaryEntry {
  id: string;
  date: string;
  weather: string;
  workersCount: number;
  workDone: string;
  issues: string;
}

interface PlannerProjectMeta {
  name: string;
  client: string;
  location: string;
}

const PLANNER_STORAGE_KEY = 'bb_work_planner_v1';
const GANTT_STORAGE_KEY = 'bb_gantt_planner_v2';
const DIARY_STORAGE_KEY = 'bb_site_diary_v2';
const META_STORAGE_KEY = 'bb_planner_meta_v2';

const STAGE_META: Array<{ id: ChecklistStageId; hi: string; en: string }> = [
  { id: 'site_visit', hi: '1. साइट विज़िट व माप', en: '1. Site Visit & Measurements' },
  { id: 'requirements', hi: '2. ग्राहक आवश्यकताएँ', en: '2. Customer Requirements' },
  { id: 'materials', hi: '3. मटेरियल चयन', en: '3. Material Selection' },
  { id: 'milestones', hi: '4. कार्य चरण व माइलस्टोन', en: '4. Work Stages & Milestones' },
  { id: 'handover', hi: '5. हैंडओवर व स्नैग लिस्ट', en: '5. Handover & Snag List' },
];

function addDaysIso(base: string, days: number): string {
  const d = new Date(base + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return base;
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function daysBetween(start: string, end: string): number {
  const s = new Date(start + 'T00:00:00').getTime();
  const e = new Date(end + 'T00:00:00').getTime();
  if (Number.isNaN(s) || Number.isNaN(e)) return 1;
  return Math.max(1, Math.round((e - s) / 86400000) + 1);
}

function getDefaultTasks(): GanttTask[] {
  const base = new Date().toISOString().slice(0, 10);
  return [
    { id: 'T1', phase: 'Planning', title: 'Site survey, layout & measurements', startDate: base, endDate: addDaysIso(base, 4), progress: 100, dependsOn: '', assignee: 'Engineer', budgetInr: 15000, workers: 2, isMilestone: true, actualStatus: 'done' },
    { id: 'T2', phase: 'Civil', title: 'Demolition, clearing & masonry', startDate: addDaysIso(base, 5), endDate: addDaysIso(base, 18), progress: 65, dependsOn: 'T1', assignee: 'Civil Team', budgetInr: 185000, workers: 8, isMilestone: false, actualStatus: 'on_track' },
    { id: 'T3', phase: 'MEP', title: 'Concealed plumbing & electrical conduits', startDate: addDaysIso(base, 16), endDate: addDaysIso(base, 26), progress: 30, dependsOn: 'T2', assignee: 'Plumber / Electrician', budgetInr: 95000, workers: 4, isMilestone: false, actualStatus: 'planned' },
    { id: 'T4', phase: 'Finishes', title: 'Plastering, waterproofing & flooring tiles', startDate: addDaysIso(base, 25), endDate: addDaysIso(base, 40), progress: 0, dependsOn: 'T3', assignee: 'Masonry Team', budgetInr: 160000, workers: 6, isMilestone: false, actualStatus: 'planned' },
    { id: 'T5', phase: 'Interiors', title: 'Woodwork, putty, primer & painting', startDate: addDaysIso(base, 38), endDate: addDaysIso(base, 56), progress: 0, dependsOn: 'T4', assignee: 'Carpenter / Painter', budgetInr: 220000, workers: 6, isMilestone: false, actualStatus: 'planned' },
    { id: 'T6', phase: 'Handover', title: 'Final fittings, snag check & handover', startDate: addDaysIso(base, 57), endDate: addDaysIso(base, 62), progress: 0, dependsOn: 'T5', assignee: 'Supervisor', budgetInr: 35000, workers: 3, isMilestone: true, actualStatus: 'planned' },
  ];
}

function getDefaultChecklists(lang: 'hi' | 'en'): ChecklistMap {
  const mk = (id: string, hi: string, en: string, ownerHi: string, ownerEn: string): ChecklistItem => ({
    id,
    title: lang === 'hi' ? hi : en,
    done: false,
    owner: lang === 'hi' ? ownerHi : ownerEn,
    dueDate: '',
    notes: '',
  });
  return {
    site_visit: [
      mk('sv-1', 'प्लॉट या कमरे की लंबाई, चौड़ाई व छत की ऊँचाई नापें', 'Measure room/plot length, width, and clear ceiling height', 'साइट टीम', 'Site Team'),
      mk('sv-2', 'पानी सप्लाई, ड्रेनेज स्लोप और मुख्य इलेक्ट्रिकल पैनल की स्थिति नोट करें', 'Note water supply, drainage slope, and main electrical DB location', 'सुपरवाइज़र', 'Supervisor'),
      mk('sv-3', 'मौजूदा दीवार सीलन, दरारें या रिपेयर की जगह फोटो के साथ दर्ज करें', 'Record existing dampness, cracks, or structural obstacles', 'इंजीनियर / कॉन्ट्रैक्टर', 'Engineer / Contractor'),
    ],
    requirements: [
      mk('rq-1', 'अनुमानित बजट सीमा (INR) और प्राथमिकता वाले कमरे तय करें', 'Confirm target INR budget range and priority rooms', 'ग्राहक', 'Client'),
      mk('rq-2', 'प्रोजेक्ट शुरू करने और संभावित पूर्णता तिथि पर चर्चा करें', 'Agree on target start window and realistic completion timeline', 'ग्राहक / टीम', 'Client / Team'),
    ],
    materials: [
      mk('mt-1', 'मुख्य सिविल सामग्री (सीमेंट, रेत, एग्रीगेट, स्टील ग्रेड) तय करें', 'Finalize civil materials (cement brand, sand, aggregate, steel grade)', 'कॉन्ट्रैक्टर / इंजीनियर', 'Contractor / Engineer'),
      mk('mt-2', 'पेंट शेड, पुट्टी, प्लाईवुड मोटाई व लेमिनेट सैंपल जांचें', 'Approve paint shades, plywood grade, and laminate/polish samples', 'ग्राहक / पेंटर / बढ़ई', 'Client / Painter / Carpenter'),
    ],
    milestones: [
      mk('ms-1', 'सिविल चिनाई, प्लंबिंग कन्सील्ड पाइपिंग व इलेक्ट्रिकल कंड्यूट', 'Masonry, concealed plumbing lines & electrical conduits', 'प्लंबर / इलेक्ट्रीशियन', 'Plumber / Electrician'),
      mk('ms-2', 'फ़ाइनल फ़िटिंग, लाइट्स, अंतिम पेंट कोट व सफाई', 'Final fixtures, lights, top paint coat & deep cleaning', 'संपूर्ण टीम', 'Full Team'),
    ],
    handover: [
      mk('ho-1', 'सभी नल, फ्लश, गीज़र और ड्रेन फ्लो में लीकेज की जांच करें', 'Check all taps, flush valves, and floor drains for leaks', 'ग्राहक / प्लंबर', 'Client / Plumber'),
      mk('ho-2', 'अंतिम बिल, वारंटी कार्ड और चाबियाँ प्राप्त करें', 'Verify final measured bill, appliance/material warranties & keys', 'ग्राहक', 'Client'),
    ],
  };
}

export const WorkPlannerTool: React.FC = () => {
  const { lang, navigate } = useApp();
  const isHi = lang === 'hi';
  const tt = TOOLS_TRANSLATIONS[lang];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const csvImportRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<PlannerMode>('gantt');
  const [activeStage, setActiveStage] = useState<ChecklistStageId>('site_visit');

  const [meta, setMeta] = useState<PlannerProjectMeta>(() => {
    try {
      const saved = localStorage.getItem(META_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as PlannerProjectMeta;
    } catch {
      // ignore
    }
    return {
      name: 'Sample Residential Renovation (DEMO)',
      client: '',
      location: '',
    };
  });

  const [tasks, setTasks] = useState<GanttTask[]>(() => {
    try {
      const saved = localStorage.getItem(GANTT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as GanttTask[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return getDefaultTasks();
  });

  const [diary, setDiary] = useState<SiteDiaryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(DIARY_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as SiteDiaryEntry[];
    } catch {
      // ignore
    }
    return [];
  });

  const [lists, setLists] = useState<ChecklistMap>(() => {
    try {
      const saved = localStorage.getItem(PLANNER_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ChecklistMap;
        if (parsed && Array.isArray(parsed.site_visit)) return parsed;
      }
    } catch {
      // ignore
    }
    return getDefaultChecklists(lang);
  });

  const [newTitle, setNewTitle] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [diaryDate, setDiaryDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [diaryWeather, setDiaryWeather] = useState('Clear / Sunny');
  const [diaryWorkers, setDiaryWorkers] = useState(6);
  const [diaryWorkDone, setDiaryWorkDone] = useState('');
  const [diaryIssues, setDiaryIssues] = useState('');

  useEffect(() => {
    try { localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta)); } catch { /* ignore */ }
  }, [meta]);
  useEffect(() => {
    try { localStorage.setItem(GANTT_STORAGE_KEY, JSON.stringify(tasks)); } catch { /* ignore */ }
  }, [tasks]);
  useEffect(() => {
    try { localStorage.setItem(DIARY_STORAGE_KEY, JSON.stringify(diary)); } catch { /* ignore */ }
  }, [diary]);
  useEffect(() => {
    try { localStorage.setItem(PLANNER_STORAGE_KEY, JSON.stringify(lists)); } catch { /* ignore */ }
  }, [lists]);

  const ganttBounds = useMemo(() => {
    if (tasks.length === 0) return { minMs: Date.now(), totalDays: 30 };
    const starts = tasks.map((t) => new Date(t.startDate + 'T00:00:00').getTime()).filter((n) => !Number.isNaN(n));
    const ends = tasks.map((t) => new Date(t.endDate + 'T00:00:00').getTime()).filter((n) => !Number.isNaN(n));
    const minMs = Math.min(...starts);
    const maxMs = Math.max(...ends);
    const totalDays = Math.max(7, Math.round((maxMs - minMs) / 86400000) + 1);
    return { minMs, totalDays };
  }, [tasks]);

  const totalBudget = useMemo(() => tasks.reduce((s, t) => s + (Number(t.budgetInr) || 0), 0), [tasks]);
  const avgProgress = useMemo(() => {
    if (tasks.length === 0) return 0;
    return Math.round(tasks.reduce((s, t) => s + (Number(t.progress) || 0), 0) / tasks.length);
  }, [tasks]);
  const delayedCount = tasks.filter((t) => t.actualStatus === 'delayed').length;
  const maxWorkers = tasks.reduce((m, t) => Math.max(m, Number(t.workers) || 0), 0);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(''), 2600);
  };

  // Gantt CRUD
  const addTask = () => {
    const base = tasks[tasks.length - 1]?.endDate || new Date().toISOString().slice(0, 10);
    setTasks((prev) => [
      ...prev,
      {
        id: `T${prev.length + 1}`,
        phase: 'Execution',
        title: 'New Work Task',
        startDate: base,
        endDate: addDaysIso(base, 7),
        progress: 0,
        dependsOn: '',
        assignee: '',
        budgetInr: 0,
        workers: 2,
        isMilestone: false,
        actualStatus: 'planned',
      },
    ]);
  };

  const updateTask = (id: string, patch: Partial<GanttTask>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const handleExportGanttCsv = () => {
    const rows: Array<Array<string | number | boolean>> = [
      ['ID', 'Phase', 'Task', 'StartDate', 'EndDate', 'ProgressPct', 'DependsOn', 'Assignee', 'BudgetINR', 'Workers', 'Milestone', 'Status'],
      ...tasks.map((t) => [t.id, t.phase, t.title, t.startDate, t.endDate, t.progress, t.dependsOn, t.assignee, t.budgetInr, t.workers, t.isMilestone, t.actualStatus]),
    ];
    downloadCsv(rows, 'mn-construction-4d-schedule.csv');
  };

  const handleImportGanttCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) return;
      const imported: GanttTask[] = lines.slice(1).map((line, i) => {
        const cols = line.split(',').map((c) => c.replace(/^"|"$/g, '').trim());
        return {
          id: cols[0] || `T${i + 1}`,
          phase: cols[1] || 'Phase',
          title: cols[2] || 'Imported Task',
          startDate: cols[3] || new Date().toISOString().slice(0, 10),
          endDate: cols[4] || new Date().toISOString().slice(0, 10),
          progress: Math.min(100, Math.max(0, Number(cols[5]) || 0)),
          dependsOn: cols[6] || '',
          assignee: cols[7] || '',
          budgetInr: Number(cols[8]) || 0,
          workers: Number(cols[9]) || 0,
          isMilestone: cols[10] === 'true',
          actualStatus: (['planned', 'on_track', 'delayed', 'done'].includes(cols[11])
            ? cols[11]
            : 'planned') as GanttTask['actualStatus'],
        };
      });
      setTasks(imported);
      flash(isHi ? 'CSV शेड्यूल इम्पोर्ट हो गया!' : 'CSV schedule imported!');
    } catch {
      flash(tt.common.invalidImport);
    }
  };

  // Site diary
  const handleAddDiary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!diaryWorkDone.trim()) return;
    setDiary((prev) => [
      {
        id: `dr-${Date.now()}`,
        date: diaryDate,
        weather: diaryWeather,
        workersCount: diaryWorkers,
        workDone: diaryWorkDone.trim(),
        issues: diaryIssues.trim(),
      },
      ...prev,
    ]);
    setDiaryWorkDone('');
    setDiaryIssues('');
    flash(isHi ? 'साइट डायरी प्रविष्टि सहेजी गई।' : 'Site diary entry added.');
  };

  // Checklist helpers (preserved)
  const items = lists[activeStage] || [];
  const doneCount = items.filter((i) => i.done).length;
  const updateItem = (id: string, patch: Partial<ChecklistItem>) => {
    setLists((prev) => ({
      ...prev,
      [activeStage]: prev[activeStage].map((it) => (it.id === id ? { ...it, ...patch } : it)),
    }));
  };
  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setLists((prev) => ({
      ...prev,
      [activeStage]: [...prev[activeStage], { id: `${activeStage}-${Date.now()}`, title: newTitle.trim(), done: false, owner: '', dueDate: '', notes: '' }],
    }));
    setNewTitle('');
  };
  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [removed] = next.splice(idx, 1);
    next.splice(target, 0, removed);
    setLists((prev) => ({ ...prev, [activeStage]: next }));
  };

  return (
    <div className="space-y-6">
      {/* Honest 2D Gantt vs 3D 4D Simulation Note */}
      <div className="print-hide flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C99A35]/40 bg-[#FFFDF6] px-4 py-3 text-xs text-[#5F5D57]">
        <p>
          <strong className="text-[#0B3D2E]">
            {isHi ? 'ईमानदार तकनीकी सूचना:' : 'Scope Note:'}
          </strong>{' '}
          {isHi
            ? 'यह 2D Gantt शेड्यूल व प्रोग्रेस प्लानर ब्राउज़र में बिना API के चलता है। 3D रूम विज़ुअलाइज़ेशन के लिए हमारा अलग 3D प्रिव्यू टूल खोलें।'
            : 'This workspace provides real 2D Gantt scheduling, milestones, budgets & site diaries in-browser (zero API). For 3D spatial preview, open the companion Three.js Room Preview.'}
        </p>
        <button
          type="button"
          onClick={() => {
            navigate('tools');
            window.location.hash = '#/tools?tool=preview3d';
          }}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#0B3D2E] bg-white px-3 py-1.5 font-semibold text-[#0B3D2E] hover:bg-[#EDEAE2]"
        >
          {isHi ? '3D प्रिव्यू खोलें' : 'Open 3D Preview'}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="print-hide flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E0D8] bg-white p-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'gantt', label: isHi ? 'Gantt शेड्यूल व माइलस्टोन' : 'Schedule & Gantt Timeline', icon: CalendarDays },
              { id: 'diary', label: isHi ? `साइट डायरी (${diary.length})` : `Site Diary (${diary.length})`, icon: NotebookPen },
              { id: 'checklists', label: isHi ? 'साइट चेकलिस्ट (5)' : 'Checklists (5)', icon: ClipboardList },
            ] as const
          ).map((tabItem) => {
            const Icon = tabItem.icon;
            return (
              <button
                key={tabItem.id}
                type="button"
                onClick={() => setMode(tabItem.id)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  mode === tabItem.id
                    ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white'
                    : 'border-[#D8D3C8] bg-[#FAF9F6] text-[#202522] hover:bg-[#EDEAE2]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tabItem.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={triggerBrowserPrint}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0B3D2E] px-4 py-1.5 text-xs font-semibold text-white"
        >
          <Printer className="h-3.5 w-3.5 text-[#C99A35]" />
          {tt.common.printPdf}
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-[#0B3D2E]/30 bg-[#0B3D2E]/10 px-4 py-2 text-xs font-semibold text-[#0B3D2E]">
          {statusMsg}
        </div>
      )}

      {/* MODE 1: SCHEDULE & GANTT TIMELINE */}
      {mode === 'gantt' && (
        <div className="space-y-5">
          {/* Summary KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E4E0D8] bg-white p-4">
              <p className="text-xs text-[#707873]">{isHi ? 'कुल अवधि' : 'Total Duration'}</p>
              <p className="mt-1 font-mono-num text-2xl font-bold text-[#0B3D2E]">{ganttBounds.totalDays} {isHi ? 'दिन' : 'days'}</p>
            </div>
            <div className="rounded-xl border border-[#E4E0D8] bg-white p-4">
              <p className="text-xs text-[#707873]">{isHi ? 'औसत प्रगति' : 'Avg. Progress'}</p>
              <p className="mt-1 font-mono-num text-2xl font-bold text-[#0B3D2E]">{avgProgress}%</p>
            </div>
            <div className="rounded-xl border border-[#E4E0D8] bg-white p-4">
              <p className="text-xs text-[#707873]">{isHi ? 'कुल योजना बजट (INR)' : 'Planned Budget (INR)'}</p>
              <p className="mt-1 font-mono-num text-2xl font-bold text-[#0B3D2E]">{formatINR(totalBudget)}</p>
            </div>
            <div className="rounded-xl border border-[#E4E0D8] bg-white p-4">
              <p className="text-xs text-[#707873]">{isHi ? 'पीक लेबर / देरी' : 'Peak Workers / Delays'}</p>
              <p className="mt-1 font-mono-num text-2xl font-bold text-[#202522]">
                {maxWorkers} <span className={`text-sm ${delayedCount > 0 ? 'text-red-700' : 'text-[#0B3D2E]'}`}>· {delayedCount} {isHi ? 'देरी' : 'delayed'}</span>
              </p>
            </div>
          </div>

          {/* Project Meta & CSV toolbar */}
          <div className="print-hide flex flex-wrap items-end gap-3 rounded-xl border border-[#E4E0D8] bg-white p-4">
            <label className="flex-1 min-w-[180px] text-[11px] font-medium text-[#5F5D57]">
              {isHi ? 'प्रोजेक्ट नाम' : 'Project Name'}
              <input type="text" value={meta.name} onChange={(e) => setMeta((p) => ({ ...p, name: e.target.value }))} className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-semibold" />
            </label>
            <label className="min-w-[140px] text-[11px] font-medium text-[#5F5D57]">
              {isHi ? 'ग्राहक' : 'Client'}
              <input type="text" value={meta.client} onChange={(e) => setMeta((p) => ({ ...p, client: e.target.value }))} className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs" />
            </label>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={addTask} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#0B3D2E] px-3 text-xs font-semibold text-white">
                <Plus className="h-3.5 w-3.5" /> {isHi ? 'कार्य जोड़ें' : 'Add Task'}
              </button>
              <button type="button" onClick={() => csvImportRef.current?.click()} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-3 text-xs font-semibold">
                <Upload className="h-3.5 w-3.5" /> CSV Import
              </button>
              <input ref={csvImportRef} type="file" accept=".csv,text/csv" onChange={handleImportGanttCsv} className="hidden" />
              <button type="button" onClick={handleExportGanttCsv} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-3 text-xs font-semibold">
                <FileSpreadsheet className="h-3.5 w-3.5" /> CSV Export
              </button>
            </div>
          </div>

          {/* Horizontal CSS Gantt Chart */}
          <div className="print-sheet rounded-2xl border border-[#E4E0D8] bg-white p-5 space-y-4">
            <h3 className="font-display text-base font-bold text-[#0B3D2E]">
              {meta.name} — {isHi ? 'Gantt टाइमलाइन' : 'Gantt Timeline'}
            </h3>
            <div className="space-y-2.5 overflow-x-auto pb-2">
              {tasks.map((task) => {
                const startMs = new Date(task.startDate + 'T00:00:00').getTime();
                const dur = daysBetween(task.startDate, task.endDate);
                const offsetDays = Math.max(0, Math.round((startMs - ganttBounds.minMs) / 86400000));
                const leftPct = (offsetDays / ganttBounds.totalDays) * 100;
                const widthPct = Math.max(2.5, (dur / ganttBounds.totalDays) * 100);
                const barColor =
                  task.actualStatus === 'delayed'
                    ? '#B91C1C'
                    : task.actualStatus === 'done'
                      ? '#0B3D2E'
                      : task.isMilestone
                        ? '#C99A35'
                        : '#1E523F';
                return (
                  <div key={task.id} className="min-w-[600px] grid grid-cols-12 items-center gap-3 text-xs">
                    <div className="col-span-4 truncate">
                      <span className="font-mono-num text-[10px] font-bold text-[#707873] mr-1.5">{task.id}</span>
                      <span className="font-semibold text-[#202522]">{task.title}</span>
                      {task.isMilestone && <Flag className="inline ml-1 h-3 w-3 text-[#C99A35]" />}
                    </div>
                    <div className="col-span-6 relative h-7 rounded-md bg-[#F2EFE8]">
                      <div
                        className="absolute top-1 bottom-1 rounded-md transition-all flex items-center px-1.5 text-[10px] font-bold text-white overflow-hidden whitespace-nowrap"
                        style={{
                          left: `${Math.min(96, leftPct)}%`,
                          width: `${Math.min(100 - leftPct, widthPct)}%`,
                          backgroundColor: barColor,
                        }}
                        title={`${task.startDate} → ${task.endDate} (${task.progress}%)`}
                      >
                        <div className="absolute inset-y-0 left-0 bg-white/20" style={{ width: `${task.progress}%` }} />
                        <span className="relative z-10">{task.progress}%</span>
                      </div>
                    </div>
                    <div className="col-span-2 text-right font-mono-num text-[11px] text-[#5F5D57]">
                      {dur}d · {formatINR(task.budgetInr)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Editable WBS Task Table */}
          <div className="print-hide rounded-2xl border border-[#E4E0D8] bg-white p-5 overflow-x-auto">
            <table className="w-full min-w-[820px] text-xs">
              <thead>
                <tr className="border-b border-[#E4E0D8] text-left text-[#707873]">
                  <th className="py-2 pr-2">ID</th>
                  <th className="py-2 px-2">Phase</th>
                  <th className="py-2 px-2">Task</th>
                  <th className="py-2 px-2">Start</th>
                  <th className="py-2 px-2">End</th>
                  <th className="py-2 px-2">%</th>
                  <th className="py-2 px-2">Budget (₹)</th>
                  <th className="py-2 px-2">Status</th>
                  <th className="py-2 pl-2" />
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t.id} className="border-b border-[#EDEAE2]">
                    <td className="py-2 pr-2 font-mono-num font-bold text-[#707873]">{t.id}</td>
                    <td className="py-2 px-2"><input type="text" value={t.phase} onChange={(e) => updateTask(t.id, { phase: e.target.value })} className="w-24 rounded border border-[#D8D3C8] px-1.5 py-1" /></td>
                    <td className="py-2 px-2"><input type="text" value={t.title} onChange={(e) => updateTask(t.id, { title: e.target.value })} className="w-48 rounded border border-[#D8D3C8] px-1.5 py-1 font-medium" /></td>
                    <td className="py-2 px-2"><input type="date" value={t.startDate} onChange={(e) => updateTask(t.id, { startDate: e.target.value })} className="rounded border border-[#D8D3C8] px-1.5 py-1 font-mono-num" /></td>
                    <td className="py-2 px-2"><input type="date" value={t.endDate} onChange={(e) => updateTask(t.id, { endDate: e.target.value })} className="rounded border border-[#D8D3C8] px-1.5 py-1 font-mono-num" /></td>
                    <td className="py-2 px-2"><input type="number" min="0" max="100" value={t.progress} onChange={(e) => updateTask(t.id, { progress: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })} className="w-14 rounded border border-[#D8D3C8] px-1.5 py-1 font-mono-num" /></td>
                    <td className="py-2 px-2"><input type="number" min="0" value={t.budgetInr} onChange={(e) => updateTask(t.id, { budgetInr: Number(e.target.value) || 0 })} className="w-24 rounded border border-[#D8D3C8] px-1.5 py-1 font-mono-num" /></td>
                    <td className="py-2 px-2">
                      <select value={t.actualStatus} onChange={(e) => updateTask(t.id, { actualStatus: e.target.value as GanttTask['actualStatus'] })} className="rounded border border-[#D8D3C8] px-1.5 py-1">
                        <option value="planned">Planned</option>
                        <option value="on_track">On Track</option>
                        <option value="delayed">Delayed</option>
                        <option value="done">Done</option>
                      </select>
                    </td>
                    <td className="py-2 pl-2 text-right">
                      <button type="button" onClick={() => setTasks((prev) => prev.filter((x) => x.id !== t.id))} className="text-red-700"><Trash2 className="h-3.5 w-3.5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODE 2: SITE DIARY */}
      {mode === 'diary' && (
        <div className="space-y-5">
          <form onSubmit={handleAddDiary} className="print-hide rounded-2xl border border-[#E4E0D8] bg-white p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-[#0B3D2E]">{isHi ? 'नई साइट डायरी प्रविष्टि' : 'Log Daily Site Diary Entry'}</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <input type="date" value={diaryDate} onChange={(e) => setDiaryDate(e.target.value)} className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 font-mono-num text-xs" />
              <input type="text" value={diaryWeather} onChange={(e) => setDiaryWeather(e.target.value)} placeholder="Weather" className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs" />
              <input type="number" min="0" value={diaryWorkers} onChange={(e) => setDiaryWorkers(Number(e.target.value) || 0)} placeholder="Workers count" className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 font-mono-num text-xs" />
            </div>
            <textarea rows={2} value={diaryWorkDone} onChange={(e) => setDiaryWorkDone(e.target.value)} placeholder={isHi ? 'आज पूरा हुआ कार्य...' : 'Work completed today...'} className="w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs" />
            <input type="text" value={diaryIssues} onChange={(e) => setDiaryIssues(e.target.value)} placeholder={isHi ? 'बाधाएँ / सामग्री मांग / नोट्स (वैकल्पिक)' : 'Delays, material needs or issues (optional)'} className="w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs" />
            <button type="submit" className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0B3D2E] px-4 py-2 text-xs font-semibold text-white">
              <Plus className="h-3.5 w-3.5" /> {isHi ? 'प्रविष्टि जोड़ें' : 'Add Entry'}
            </button>
          </form>

          {diary.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8D3C8] bg-white p-8 text-center text-xs text-[#707873]">
              {isHi ? 'अभी कोई साइट डायरी प्रविष्टि नहीं है।' : 'No site diary entries logged yet.'}
            </div>
          ) : (
            <div className="space-y-3">
              {diary.map((entry) => (
                <div key={entry.id} className="print-sheet rounded-xl border border-[#E4E0D8] bg-white p-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono-num font-bold text-[#0B3D2E]">{entry.date}</span>
                    <span className="text-[#707873]">{entry.weather} · {entry.workersCount} workers</span>
                    <button type="button" onClick={() => setDiary((p) => p.filter((x) => x.id !== entry.id))} className="print-hide text-red-700"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                  <p className="text-sm text-[#202522]">{entry.workDone}</p>
                  {entry.issues && <p className="text-xs text-[#8A5A36]"><strong>Notes/Issues:</strong> {entry.issues}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODE 3: INTERACTIVE CHECKLISTS (preserved) */}
      {mode === 'checklists' && (
        <div className="space-y-4">
          <div className="print-hide flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E4E0D8] bg-white p-4">
            <div className="flex flex-wrap gap-2">
              {STAGE_META.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveStage(st.id)}
                  className={`min-h-[38px] rounded-lg border px-3 py-1 text-xs font-semibold ${
                    activeStage === st.id ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white' : 'border-[#D8D3C8] bg-[#FAF9F6]'
                  }`}
                >
                  {st[lang]} ({lists[st.id]?.filter((i) => i.done).length || 0}/{lists[st.id]?.length || 0})
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setLists(getDefaultChecklists(lang)); flash(isHi ? 'डिफ़ॉल्ट चेकलिस्ट बहाल।' : 'Default checklists restored.'); }} className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D8D3C8] px-2.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" /> {tt.common.reset}
              </button>
              <button type="button" onClick={() => fileInputRef.current?.click()} className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D8D3C8] px-2.5 text-xs">
                <Upload className="h-3.5 w-3.5" /> JSON
              </button>
              <input ref={fileInputRef} type="file" accept=".json" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; try { const p = JSON.parse(await f.text()) as ChecklistMap; if (p?.site_visit) setLists(p); } catch { flash(tt.common.invalidImport); } }} className="hidden" />
              <button type="button" onClick={() => downloadJson(lists, 'mn-construction-checklists.json')} className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D8D3C8] px-2.5 text-xs">
                <Download className="h-3.5 w-3.5" /> JSON
              </button>
            </div>
          </div>

          <div className="print-sheet rounded-2xl border border-[#E4E0D8] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#E4E0D8] pb-3">
              <h3 className="font-display text-lg font-bold text-[#1C1B18]">{STAGE_META.find((s) => s.id === activeStage)?.[lang]}</h3>
              <span className="font-mono-num text-sm font-bold text-[#0B3D2E]">{doneCount} / {items.length}</span>
            </div>
            <form onSubmit={addItem} className="print-hide mt-4 flex gap-2">
              <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={isHi ? 'नया कार्य जोड़ें...' : 'Add checklist item...'} className="flex-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs" />
              <button type="submit" className="rounded-lg bg-[#0B3D2E] px-4 py-2 text-xs font-semibold text-white">{tt.common.addRow}</button>
            </form>
            <div className="mt-4 space-y-2.5">
              {items.map((item, idx) => (
                <div key={item.id} className={`flex items-start gap-3 rounded-xl border p-3.5 ${item.done ? 'border-[#0B3D2E]/30 bg-[#0B3D2E]/[0.03]' : 'border-[#E4E0D8] bg-[#FAF9F6]'}`}>
                  <button type="button" onClick={() => updateItem(item.id, { done: !item.done })} className="mt-0.5 text-[#0B3D2E]">
                    {item.done ? <CheckSquare className="h-5 w-5" /> : <Square className="h-5 w-5 text-[#5F5D57]" />}
                  </button>
                  <div className="flex-1 space-y-2">
                    <input type="text" value={item.title} onChange={(e) => updateItem(item.id, { title: e.target.value })} className={`w-full bg-transparent text-sm font-semibold ${item.done ? 'text-[#707873] line-through' : 'text-[#202522]'}`} />
                    <div className="grid gap-2 sm:grid-cols-3">
                      <input type="text" value={item.owner} onChange={(e) => updateItem(item.id, { owner: e.target.value })} placeholder="Owner" className="rounded border border-[#E4E0D8] bg-white px-2 py-1 text-xs" />
                      <input type="date" value={item.dueDate} onChange={(e) => updateItem(item.id, { dueDate: e.target.value })} className="rounded border border-[#E4E0D8] bg-white px-2 py-1 font-mono-num text-xs" />
                      <input type="text" value={item.notes} onChange={(e) => updateItem(item.id, { notes: e.target.value })} placeholder="Notes..." className="rounded border border-[#E4E0D8] bg-white px-2 py-1 text-xs" />
                    </div>
                  </div>
                  <div className="print-hide flex flex-col gap-1">
                    <button type="button" onClick={() => moveItem(idx, -1)} disabled={idx === 0} className="rounded border border-[#D8D3C8] bg-white p-1 disabled:opacity-30"><ArrowUp className="h-3 w-3" /></button>
                    <button type="button" onClick={() => moveItem(idx, 1)} disabled={idx === items.length - 1} className="rounded border border-[#D8D3C8] bg-white p-1 disabled:opacity-30"><ArrowDown className="h-3 w-3" /></button>
                    <button type="button" onClick={() => setLists((p) => ({ ...p, [activeStage]: p[activeStage].filter((x) => x.id !== item.id) }))} className="rounded border border-red-200 bg-white p-1 text-red-700"><Trash2 className="h-3 w-3" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
