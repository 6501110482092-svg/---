import React, { useEffect, useMemo, useState } from 'react';
import { MessageSquareText, Plus, RotateCcw, Search, Sparkles } from 'lucide-react';
import { AddCustomLabModal } from './components/AddCustomLabModal';
import { HealthAiChatPanel } from './components/HealthAiChatPanel';
import { LabItemCard } from './components/LabItemCard';
import { MedicalGuidelinesModal } from './components/MedicalGuidelinesModal';
import { FilledLabSummaryItem, SummarySidebar } from './components/SummarySidebar';
import { TemplateManagerModal } from './components/TemplateManagerModal';
import { interpretLabValue, LAB_CATEGORIES, LAB_DEFINITIONS } from './data/labDefinitions';
import {
  AdviceKey,
  ClinicTemplateOverrides,
  InterpretedResult,
  LabCategoryId,
  LabDefinition,
  LabEntryState,
  PatientSex,
} from './types/lab';

const STORAGE_KEYS = {
  TEMPLATE_OVERRIDES: 'labcare_template_overrides_v1',
  CUSTOM_LABS: 'labcare_custom_labs_v1',
};

interface SerializedCustomLab {
  id: string;
  code: string;
  nameTh: string;
  unit: string;
  minNormal: number;
  maxNormal: number;
  normalAdvice: string;
  highAdvice: string;
  lowAdvice: string;
}

function rehydrateCustomLab(raw: SerializedCustomLab): LabDefinition {
  const span = Math.max(raw.maxNormal - raw.minNormal, 1);
  const scaleMin = Math.max(0, Number((raw.minNormal - span * 0.5).toFixed(1)));
  const scaleMax = Number((raw.maxNormal + span * 0.8).toFixed(1));

  return {
    id: raw.id,
    code: raw.code,
    nameTh: raw.nameTh,
    nameEn: raw.code,
    category: 'custom',
    unit: raw.unit,
    step: '0.1',
    placeholder: `เช่น ${((raw.minNormal + raw.maxNormal) / 2).toFixed(1)}`,
    referenceText: {
      male: `${raw.minNormal} – ${raw.maxNormal} ${raw.unit}`,
      female: `${raw.minNormal} – ${raw.maxNormal} ${raw.unit}`,
    },
    medicalSource: 'กำหนดเกณฑ์โดยคลินิก',
    shortDescription: 'รายการตรวจเพิ่มเติมที่กำหนดเอง',
    scaleMin,
    scaleMax,
    getZones: () => [
      ...(raw.minNormal > scaleMin
        ? [{ from: scaleMin, to: raw.minNormal, severity: 'low' as const, label: 'ต่ำกว่าเกณฑ์' }]
        : []),
      { from: raw.minNormal, to: raw.maxNormal, severity: 'normal' as const, label: 'ปกติ' },
      { from: raw.maxNormal, to: scaleMax, severity: 'high' as const, label: 'สูงกว่าเกณฑ์' },
    ],
    getRules: () => [
      { max: raw.minNormal, severity: 'low', statusLabel: 'ต่ำกว่าเกณฑ์', templateKey: 'low' },
      {
        min: raw.minNormal,
        max: raw.maxNormal,
        isMaxInclusive: true,
        severity: 'normal',
        statusLabel: 'ปกติ',
        templateKey: 'normal',
      },
      { min: raw.maxNormal, severity: 'high', statusLabel: 'สูงกว่าเกณฑ์', templateKey: 'high' },
    ],
    defaultAdvices: {
      normal: raw.normalAdvice,
      high: raw.highAdvice,
      low: raw.lowAdvice,
    },
    isCustom: true,
  };
}

export function App() {
  const [sex, setSex] = useState<PatientSex>('male');
  const [patientName, setPatientName] = useState('');
  const [activeCategory, setActiveCategory] = useState<LabCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFilledFilter, setOnlyFilledFilter] = useState(false);
  const [includeHeaderOnItemCopy, setIncludeHeaderOnItemCopy] = useState(true);

  const [entries, setEntries] = useState<Record<string, LabEntryState>>({});
  const [templateOverrides, setTemplateOverrides] = useState<ClinicTemplateOverrides>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TEMPLATE_OVERRIDES);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [customLabs, setCustomLabs] = useState<LabDefinition[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_LABS);
      if (!saved) return [];
      const parsed: SerializedCustomLab[] = JSON.parse(saved);
      return parsed.map(rehydrateCustomLab);
    } catch {
      return [];
    }
  });

  const [workspaceMode, setWorkspaceMode] = useState<'labs' | 'ai'>('labs');
  const [pendingAiQuestion, setPendingAiQuestion] = useState<string | null>(null);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isAddCustomModalOpen, setIsAddCustomModalOpen] = useState(false);
  const [isGuidelinesModalOpen, setIsGuidelinesModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TEMPLATE_OVERRIDES, JSON.stringify(templateOverrides));
    } catch {
      // ignore storage quota issues
    }
  }, [templateOverrides]);

  const allLabs = useMemo(() => [...LAB_DEFINITIONS, ...customLabs], [customLabs]);

  const handleValueChange = (labId: string, val: string) => {
    setEntries((prev) => ({
      ...prev,
      [labId]: {
        value: val,
        customAdvice: prev[labId]?.customAdvice ?? null,
      },
    }));
  };

  const handleAdviceChange = (labId: string, advice: string | null) => {
    setEntries((prev) => ({
      ...prev,
      [labId]: {
        value: prev[labId]?.value ?? '',
        customAdvice: advice,
      },
    }));
  };

  const handleSaveAsClinicTemplate = (labId: string, key: AdviceKey, text: string) => {
    setTemplateOverrides((prev) => ({
      ...prev,
      [labId]: {
        ...(prev[labId] ?? {}),
        [key]: text,
      },
    }));
    // Sync current customAdvice back to null so it uses the newly saved clinic template
    setEntries((prev) => {
      if (!prev[labId]) return prev;
      return {
        ...prev,
        [labId]: {
          ...prev[labId],
          customAdvice: null,
        },
      };
    });
  };

  const handleResetAllTemplates = () => {
    setTemplateOverrides({});
  };

  const handleAddCustomLab = (newLab: LabDefinition) => {
    setCustomLabs((prev) => {
      const updated = [...prev, newLab];
      try {
        const serializable: SerializedCustomLab[] = updated.map((l) => {
          const rules = l.getRules('male');
          const normalRule = rules.find((r) => r.templateKey === 'normal');
          return {
            id: l.id,
            code: l.code,
            nameTh: l.nameTh,
            unit: l.unit,
            minNormal: normalRule?.min ?? 0,
            maxNormal: normalRule?.max ?? 100,
            normalAdvice: l.defaultAdvices.normal ?? '',
            highAdvice: l.defaultAdvices.high ?? '',
            lowAdvice: l.defaultAdvices.low ?? '',
          };
        });
        localStorage.setItem(STORAGE_KEYS.CUSTOM_LABS, JSON.stringify(serializable));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
    setActiveCategory('custom');
  };

  const handleDeleteCustomLab = (labId: string) => {
    setCustomLabs((prev) => {
      const updated = prev.filter((l) => l.id !== labId);
      try {
        const serializable: SerializedCustomLab[] = updated.map((l) => {
          const rules = l.getRules('male');
          const normalRule = rules.find((r) => r.templateKey === 'normal');
          return {
            id: l.id,
            code: l.code,
            nameTh: l.nameTh,
            unit: l.unit,
            minNormal: normalRule?.min ?? 0,
            maxNormal: normalRule?.max ?? 100,
            normalAdvice: l.defaultAdvices.normal ?? '',
            highAdvice: l.defaultAdvices.high ?? '',
            lowAdvice: l.defaultAdvices.low ?? '',
          };
        });
        localStorage.setItem(STORAGE_KEYS.CUSTOM_LABS, JSON.stringify(serializable));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleLoadSampleCase = () => {
    setPatientName('คุณตัวอย่าง สุขภาพดี');
    setSex('male');
    setEntries({
      fbs: { value: '108', customAdvice: null },
      hba1c: { value: '5.9', customAdvice: null },
      tc: { value: '218', customAdvice: null },
      tg: { value: '175', customAdvice: null },
      hdl: { value: '48', customAdvice: null },
      ldl: { value: '142', customAdvice: null },
      alt: { value: '46', customAdvice: null },
      creatinine: { value: '0.96', customAdvice: null },
      egfr: { value: '95', customAdvice: null },
      uric: { value: '7.6', customAdvice: null },
      hb: { value: '14.5', customAdvice: null },
      sbp: { value: '126', customAdvice: null },
      dbp: { value: '82', customAdvice: null },
    });
  };

  const handleClearAllValues = () => {
    setEntries({});
    setPatientName('');
  };

  const handleAskAiForLab = (
    lab: LabDefinition,
    value: string,
    interpreted: InterpretedResult | null
  ) => {
    const trimmedVal = value.trim();
    const prompt =
      trimmedVal && interpreted
        ? `คนไข้ถามเกี่ยวกับค่า ${lab.nameTh} (${lab.code}) ที่วัดได้ ${trimmedVal} ${lab.unit} (${interpreted.statusLabel}) ว่ามีความหมายอย่างไร และควรดูแลตัวเองหรือปรับอาหารอย่างไรบ้าง?`
        : `ช่วยอธิบายความสำคัญของค่า ${lab.nameTh} (${lab.code}) และเกณฑ์ปกติรวมถึงวิธีดูแลสุขภาพให้ค่านี้สมดุลแบบเข้าใจง่ายสำหรับคนไข้หน่อย`;
    setPendingAiQuestion(prompt);
    setWorkspaceMode('ai');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const interpretedMap = useMemo(() => {
    const map: Record<string, ReturnType<typeof interpretLabValue>> = {};
    for (const lab of allLabs) {
      const val = entries[lab.id]?.value ?? '';
      map[lab.id] = interpretLabValue(lab, val, sex, templateOverrides);
    }
    return map;
  }, [allLabs, entries, sex, templateOverrides]);

  const filledItems: FilledLabSummaryItem[] = useMemo(() => {
    const list: FilledLabSummaryItem[] = [];
    for (const lab of allLabs) {
      const entry = entries[lab.id];
      const interpreted = interpretedMap[lab.id];
      if (entry && entry.value.trim() !== '' && interpreted) {
        list.push({
          lab,
          entry,
          interpreted,
          finalAdvice: entry.customAdvice !== null ? entry.customAdvice : interpreted.defaultAdvice,
        });
      }
    }
    return list;
  }, [allLabs, entries, interpretedMap]);

  const filteredLabs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLabs.filter((lab) => {
      if (activeCategory !== 'all' && lab.category !== activeCategory) return false;
      if (onlyFilledFilter && !interpretedMap[lab.id]) return false;
      if (!q) return true;
      return (
        lab.nameTh.toLowerCase().includes(q) ||
        lab.nameEn.toLowerCase().includes(q) ||
        lab.code.toLowerCase().includes(q)
      );
    });
  }, [allLabs, activeCategory, onlyFilledFilter, searchQuery, interpretedMap]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3.5 no-print">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single-line wordmark */}
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            LabCare Guide
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => {
                setWorkspaceMode('labs');
                setActiveCategory('all');
              }}
              className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 ${
                workspaceMode === 'labs'
                  ? 'text-teal-700 font-semibold underline'
                  : 'hover:text-slate-900 hover:underline'
              }`}
            >
              รายการตรวจทั้งหมด
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceMode('ai')}
              className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 ${
                workspaceMode === 'ai'
                  ? 'text-teal-700 font-semibold underline'
                  : 'hover:text-slate-900 hover:underline'
              }`}
            >
              ถาม AI สุขภาพ
            </button>
            <button
              type="button"
              onClick={() => setIsTemplateModalOpen(true)}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              แก้ไขคำแนะนำมาตรฐาน
            </button>
            <button
              type="button"
              onClick={() => setIsAddCustomModalOpen(true)}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              เพิ่มรายการตรวจ
            </button>
            <button
              type="button"
              onClick={() => setIsGuidelinesModalOpen(true)}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              เกณฑ์อ้างอิงแพทย์
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsTemplateModalOpen(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ตั้งค่าเทมเพลตคลินิก
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-8 py-6">
        {/* Intro & Context Control Strip */}
        <section className="mb-6 no-print">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                ระบบแปลผลตรวจสุขภาพและจัดทำคำแนะนำคลินิก
              </h1>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                กรอกค่าผลตรวจในช่องแต่ละรายการเพื่อแปลผลตามเกณฑ์มาตรฐานทางการแพทย์
                ปรับแต่งคำแนะนำให้เหมาะกับผู้รับบริการแต่ละราย แล้วคัดลอกส่งต่อได้ทันที
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Compact mode toggle for < lg screens */}
              <div className="flex lg:hidden items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                <button
                  type="button"
                  onClick={() => setWorkspaceMode('labs')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                    workspaceMode === 'labs' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  แปลผลตรวจ
                </button>
                <button
                  type="button"
                  onClick={() => setWorkspaceMode('ai')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                    workspaceMode === 'ai' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  ถาม AI สุขภาพ
                </button>
              </div>
              <button
                type="button"
                onClick={() => setWorkspaceMode(workspaceMode === 'labs' ? 'ai' : 'labs')}
                className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-teal-200 bg-teal-50/70 text-xs font-semibold text-teal-800 hover:bg-teal-100/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquareText className="w-3.5 h-3.5 text-teal-700" />
                <span>{workspaceMode === 'labs' ? 'ถาม AI สุขภาพ' : 'กลับหน้ากรอกผลตรวจ'}</span>
              </button>
              <button
                type="button"
                onClick={handleLoadSampleCase}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                <span>ลองใส่ค่าตัวอย่าง</span>
              </button>
              <button
                type="button"
                onClick={() => setIsAddCustomModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-teal-700" />
                <span>เพิ่มรายการตรวจ</span>
              </button>
              {filledItems.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAllValues}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 bg-white text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>ล้างค่าที่กรอก ({filledItems.length})</span>
                </button>
              )}
            </div>
          </div>

          {workspaceMode === 'labs' && (
            <>
              {/* Workspace Toolbar: Sex Toggle, Search, Copy Mode */}
              <div className="mt-5 bg-white rounded-xl border border-slate-200 p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4">
                  {/* Sex Selector (affects Hb, Hct, HDL, Cr, Uric, AST/ALT) */}
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-medium text-slate-700 whitespace-nowrap">
                      เพศผู้รับบริการ:
                    </span>
                    <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setSex('male')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          sex === 'male'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        ชาย
                      </button>
                      <button
                        type="button"
                        onClick={() => setSex('female')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          sex === 'female'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        หญิง
                      </button>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeHeaderOnItemCopy}
                      onChange={(e) => setIncludeHeaderOnItemCopy(e.target.checked)}
                      className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                    />
                    <span>คัดลอกพร้อมชื่อรายการและค่าผลตรวจ</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={onlyFilledFilter}
                      onChange={(e) => setOnlyFilledFilter(e.target.checked)}
                      className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                    />
                    <span>แสดงเฉพาะรายการที่กรอกค่าแล้ว ({filledItems.length})</span>
                  </label>
                </div>

                {/* Live Search */}
                <div className="relative w-full xl:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ค้นหาชื่อรายการตรวจ (เช่น LDL, น้ำตาล, ไต)..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
                  />
                </div>
              </div>

              {/* Category Filter Tabs */}
              <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
                {LAB_CATEGORIES.map((cat) => {
                  const count =
                    cat.id === 'all'
                      ? allLabs.length
                      : allLabs.filter((l) => l.category === cat.id).length;
                  if (cat.id === 'custom' && count === 0) return null;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeCategory === cat.id
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {cat.label} ({count})
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </section>

        {workspaceMode === 'ai' ? (
          <HealthAiChatPanel
            sex={sex}
            patientName={patientName}
            filledItems={filledItems}
            pendingQuestion={pendingAiQuestion}
            onClearPendingQuestion={() => setPendingAiQuestion(null)}
            onBackToLabs={() => setWorkspaceMode('labs')}
            onLoadSampleCase={handleLoadSampleCase}
          />
        ) : (
          /* Two-Column Split Workspace */
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
            {/* Left Column: Lab Items */}
            <div className="min-w-0 space-y-4 no-print">
              {filteredLabs.length > 0 ? (
                filteredLabs.map((lab) => {
                  const entry = entries[lab.id] ?? { value: '', customAdvice: null };
                  return (
                    <LabItemCard
                      key={lab.id}
                      lab={lab}
                      sex={sex}
                      value={entry.value}
                      customAdvice={entry.customAdvice}
                      interpreted={interpretedMap[lab.id]}
                      includeHeaderOnItemCopy={includeHeaderOnItemCopy}
                      onValueChange={handleValueChange}
                      onAdviceChange={handleAdviceChange}
                      onSaveAsClinicTemplate={handleSaveAsClinicTemplate}
                      onDeleteCustomLab={lab.isCustom ? handleDeleteCustomLab : undefined}
                      onAskAi={handleAskAiForLab}
                    />
                  );
                })
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
                  <p className="text-sm font-medium text-slate-800">
                    ไม่พบรายการตรวจที่ตรงกับเงื่อนไขการค้นหา
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    ลองเปลี่ยนคำค้นหา เลือกหมวดหมู่ทั้งหมด หรือเพิ่มรายการตรวจใหม่ด้วยตนเอง
                  </p>
                  <div className="mt-4 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setActiveCategory('all');
                        setOnlyFilledFilter(false);
                      }}
                      className="px-4 py-2 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                    >
                      แสดงรายการทั้งหมด
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddCustomModalOpen(true)}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 cursor-pointer"
                    >
                      เพิ่มรายการตรวจใหม่
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Sticky Summary & Export Sidebar */}
            <div>
              <SummarySidebar
                patientName={patientName}
                onPatientNameChange={setPatientName}
                sex={sex}
                filledItems={filledItems}
              />
            </div>
          </div>
        )}
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12 py-5 px-4 sm:px-8 no-print">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            LabCare Guide · เครื่องมือช่วยแปลผลตรวจสุขภาพเบื้องต้นและจัดทำคำแนะนำสำหรับคลินิก
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsGuidelinesModalOpen(true)}
              className="hover:text-slate-800 underline underline-offset-2 cursor-pointer"
            >
              ดูแหล่งอ้างอิงทางการแพทย์
            </button>
            <button
              type="button"
              onClick={() => setIsTemplateModalOpen(true)}
              className="hover:text-slate-800 underline underline-offset-2 cursor-pointer"
            >
              จัดการเทมเพลตคำแนะนำ
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <TemplateManagerModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        labs={allLabs}
        overrides={templateOverrides}
        onSaveOverride={handleSaveAsClinicTemplate}
        onResetAllOverrides={handleResetAllTemplates}
      />

      <AddCustomLabModal
        isOpen={isAddCustomModalOpen}
        onClose={() => setIsAddCustomModalOpen(false)}
        onAddLab={handleAddCustomLab}
      />

      <MedicalGuidelinesModal
        isOpen={isGuidelinesModalOpen}
        onClose={() => setIsGuidelinesModalOpen(false)}
      />
    </div>
  );
}

export default App;
