import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Copy,
  MessageSquareText,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  AdviceKey,
  InterpretedResult,
  LabDefinition,
  PatientSex,
  ResultSeverity,
} from '../types/lab';
import { RangeSpectrumBar } from './RangeSpectrumBar';

interface LabItemCardProps {
  lab: LabDefinition;
  sex: PatientSex;
  value: string;
  customAdvice: string | null;
  interpreted: InterpretedResult | null;
  includeHeaderOnItemCopy: boolean;
  onValueChange: (labId: string, val: string) => void;
  onAdviceChange: (labId: string, advice: string | null) => void;
  onSaveAsClinicTemplate: (labId: string, key: AdviceKey, text: string) => void;
  onDeleteCustomLab?: (labId: string) => void;
  onAskAi?: (lab: LabDefinition, value: string, interpreted: InterpretedResult | null) => void;
}

const SEVERITY_STYLES: Record<
  ResultSeverity,
  { text: string; bg: string; border: string; icon: React.ReactNode }
> = {
  normal: {
    text: 'text-emerald-700',
    bg: 'bg-emerald-50/70',
    border: 'border-emerald-200',
    icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />,
  },
  borderline: {
    text: 'text-amber-800',
    bg: 'bg-amber-50/80',
    border: 'border-amber-200',
    icon: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />,
  },
  low: {
    text: 'text-amber-800',
    bg: 'bg-amber-50/80',
    border: 'border-amber-200',
    icon: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />,
  },
  high: {
    text: 'text-rose-700',
    bg: 'bg-rose-50/80',
    border: 'border-rose-200',
    icon: <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />,
  },
  critical: {
    text: 'text-red-800',
    bg: 'bg-red-50',
    border: 'border-red-300',
    icon: <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />,
  },
};

export const LabItemCard: React.FC<LabItemCardProps> = ({
  lab,
  sex,
  value,
  customAdvice,
  interpreted,
  includeHeaderOnItemCopy,
  onValueChange,
  onAdviceChange,
  onSaveAsClinicTemplate,
  onDeleteCustomLab,
  onAskAi,
}) => {
  const [copied, setCopied] = useState(false);
  const [savedTemplateFlash, setSavedTemplateFlash] = useState(false);
  const [previewKey, setPreviewKey] = useState<AdviceKey>('normal');

  const zones = lab.getZones(sex);
  const refText = sex === 'male' ? lab.referenceText.male : lab.referenceText.female;

  // Determine the displayed advice text:
  // 1) If user has manually typed customAdvice, show customAdvice
  // 2) Else if interpreted (a numeric value is entered), show interpreted.defaultAdvice
  // 3) Else allow browsing standard templates (previewKey)
  const fallbackPreviewAdvice =
    lab.defaultAdvices[previewKey] ??
    lab.defaultAdvices.normal ??
    Object.values(lab.defaultAdvices)[0] ??
    '';

  const activeAdviceText =
    customAdvice !== null
      ? customAdvice
      : interpreted
        ? interpreted.defaultAdvice
        : fallbackPreviewAdvice;

  const isEdited =
    customAdvice !== null &&
    (interpreted ? customAdvice !== interpreted.defaultAdvice : customAdvice !== fallbackPreviewAdvice);

  const handleCopyAdvice = async () => {
    const textToCopy =
      includeHeaderOnItemCopy && interpreted && value.trim()
        ? `${lab.nameTh} (${lab.code}): ${value.trim()} ${lab.unit} — ${interpreted.statusLabel}\nคำแนะนำ: ${activeAdviceText}`
        : activeAdviceText;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback clipboard copy
      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleSaveTemplate = () => {
    const targetKey = interpreted ? interpreted.templateKey : previewKey;
    onSaveAsClinicTemplate(lab.id, targetKey, activeAdviceText);
    setSavedTemplateFlash(true);
    setTimeout(() => setSavedTemplateFlash(false), 1800);
  };

  const severityStyle = interpreted ? SEVERITY_STYLES[interpreted.severity] : null;

  return (
    <article
      className={`bg-white rounded-xl border transition-colors duration-150 p-5 ${
        interpreted
          ? severityStyle?.border ?? 'border-slate-200'
          : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      {/* Top Header & Input Row */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-base font-semibold text-slate-900 leading-snug">
              {lab.nameTh}{' '}
              <span className="font-mono text-sm font-medium text-slate-500">({lab.code})</span>
            </h3>
            {lab.isCustom && onDeleteCustomLab && (
              <button
                type="button"
                onClick={() => onDeleteCustomLab(lab.id)}
                className="text-xs text-slate-400 hover:text-rose-600 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                title="ลบรายการนี้"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ลบ</span>
              </button>
            )}
          </div>

          {/* Unboxed clean metadata with dot separator */}
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            <span>เกณฑ์ปกติ: {refText}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{lab.medicalSource}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">{lab.shortDescription}</p>
        </div>

        {/* Numeric Value Input & Clear */}
        <div className="w-full lg:w-64 shrink-0">
          <label
            htmlFor={`lab-input-${lab.id}`}
            className="block text-xs font-medium text-slate-600 mb-1.5"
          >
            ค่าผลตรวจที่วัดได้
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                id={`lab-input-${lab.id}`}
                type="number"
                step={lab.step}
                value={value}
                onChange={(e) => onValueChange(lab.id, e.target.value)}
                placeholder={lab.placeholder}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-16 font-mono text-base font-semibold tabular-nums text-slate-900 placeholder:font-sans placeholder:text-xs placeholder:font-normal placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
                {lab.unit}
              </span>
            </div>
            {value.trim() !== '' && (
              <button
                type="button"
                onClick={() => {
                  onValueChange(lab.id, '');
                  onAdviceChange(lab.id, null);
                }}
                className="px-2.5 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="ล้างค่า"
              >
                ล้าง
              </button>
            )}
          </div>

          <RangeSpectrumBar
            value={value}
            scaleMin={lab.scaleMin}
            scaleMax={lab.scaleMax}
            zones={zones}
          />
        </div>
      </div>

      {/* Interpretation Status Line */}
      {interpreted && severityStyle ? (
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 ${severityStyle.bg}`}
        >
          <div className="flex items-center gap-2">
            {severityStyle.icon}
            <span className={`text-sm font-semibold ${severityStyle.text}`}>
              ผลการแปลเบื้องต้น: {interpreted.statusLabel}
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600">
            ค่าที่กรอก: {value} {lab.unit} (เกณฑ์ {refText})
          </span>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <span className="text-xs text-slate-500">
            กรอกค่าผลตรวจด้านบนเพื่อแปลผลอัตโนมัติ หรือเลือกดูตัวอย่างคำแนะนำตามระดับ:
          </span>
          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
            {(['normal', 'borderline_high', 'high', 'low'] as AdviceKey[])
              .filter((k) => Boolean(lab.defaultAdvices[k]))
              .map((k) => {
                const labelMap: Partial<Record<AdviceKey, string>> = {
                  normal: 'ปกติ',
                  borderline_high: 'ค่อนข้างสูง',
                  high: 'สูง',
                  low: 'ต่ำ',
                };
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setPreviewKey(k);
                      if (customAdvice !== null) onAdviceChange(lab.id, null);
                    }}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      previewKey === k
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {labelMap[k]}
                  </button>
                );
              })}
          </div>
        </div>
      )}

      {/* Editable Advice Area */}
      <div className="mt-3">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <label
            htmlFor={`advice-${lab.id}`}
            className="text-xs font-medium text-slate-700 flex items-center gap-2"
          >
            <span>คำแนะนำสำหรับผู้รับบริการ (แก้ไขข้อความได้ตามต้องการ)</span>
            {isEdited && (
              <span className="text-xs font-normal text-teal-700">· แก้ไขเฉพาะรายแล้ว</span>
            )}
          </label>

          <div className="flex items-center gap-2">
            {isEdited && (
              <>
                <button
                  type="button"
                  onClick={() => onAdviceChange(lab.id, null)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>คืนค่ามาตรฐาน</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveTemplate}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="บันทึกข้อความนี้เป็นคำแนะนำมาตรฐานของคลินิกสำหรับระดับผลตรวจนี้"
                >
                  <BookmarkCheck className="w-3.5 h-3.5" />
                  <span>{savedTemplateFlash ? 'บันทึกเทมเพลตแล้ว' : 'ตั้งเป็นค่าเริ่มต้นคลินิก'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        <textarea
          id={`advice-${lab.id}`}
          rows={3}
          value={activeAdviceText}
          onChange={(e) => onAdviceChange(lab.id, e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 focus:bg-white focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15 resize-y"
        />

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-400">
            {interpreted
              ? 'สามารถปรับคำพูดและคัดลอกส่งให้คนไข้ได้ทันที'
              : 'เลือกดูตัวอย่าง หรือแก้ไขคำแนะนำแล้วกดคัดลอกได้เลย'}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            {onAskAi && (
              <button
                type="button"
                onClick={() => onAskAi(lab, value, interpreted)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquareText className="w-3.5 h-3.5 text-teal-700" />
                <span>ถาม AI เพิ่มเติม</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyAdvice}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-teal-700 text-white hover:bg-teal-800'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>คัดลอกคำแนะนำแล้ว</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>คัดลอกคำแนะนำ</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
