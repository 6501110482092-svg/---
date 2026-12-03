import React, { useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { AdviceKey, ClinicTemplateOverrides, LabDefinition } from '../types/lab';

interface TemplateManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  labs: LabDefinition[];
  overrides: ClinicTemplateOverrides;
  onSaveOverride: (labId: string, key: AdviceKey, text: string) => void;
  onResetAllOverrides: () => void;
}

const ADVICE_KEY_LABELS: Record<AdviceKey, string> = {
  normal: 'ระดับปกติ',
  borderline_high: 'ระดับค่อนข้างสูง / เสี่ยง',
  high: 'ระดับสูง',
  critical_high: 'ระดับสูงมาก (พบแพทย์ด่วน)',
  borderline_low: 'ระดับเริ่มลดลง / ค่อนข้างต่ำ',
  low: 'ระดับต่ำ',
  critical_low: 'ระดับต่ำมาก (พบแพทย์ด่วน)',
};

export const TemplateManagerModal: React.FC<TemplateManagerModalProps> = ({
  isOpen,
  onClose,
  labs,
  overrides,
  onSaveOverride,
  onResetAllOverrides,
}) => {
  const [selectedLabId, setSelectedLabId] = useState<string>(labs[0]?.id ?? 'fbs');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const activeLab = labs.find((l) => l.id === selectedLabId) ?? labs[0];
  const availableKeys = Object.keys(activeLab.defaultAdvices) as AdviceKey[];

  const handleTextBlurOrSave = (key: AdviceKey, text: string) => {
    onSaveOverride(activeLab.id, key, text);
    setSavedNotice(key);
    setTimeout(() => setSavedNotice(null), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-modal-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="template-modal-title" className="text-lg font-semibold text-slate-900">
              จัดการเทมเพลตคำแนะนำมาตรฐานของคลินิก
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ปรับแต่งถ้อยคำเริ่มต้นสำหรับแต่ละรายการตรวจ ระบบจะบันทึกไว้ในเบราว์เซอร์ของคุณอัตโนมัติ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[240px_1fr]">
          {/* Lab list */}
          <div className="border-b md:border-b-0 md:border-r border-slate-200 overflow-y-auto p-3 space-y-1 bg-slate-50/70 max-h-48 md:max-h-none">
            {labs.map((lab) => {
              const hasOverride = Boolean(
                overrides[lab.id] && Object.keys(overrides[lab.id] ?? {}).length > 0
              );
              return (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => setSelectedLabId(lab.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    lab.id === activeLab.id
                      ? 'bg-teal-700 text-white font-semibold'
                      : 'text-slate-700 hover:bg-slate-200/60'
                  }`}
                >
                  <span className="truncate">
                    {lab.code} · {lab.nameTh}
                  </span>
                  {hasOverride && (
                    <span
                      className={`text-[10px] shrink-0 ${
                        lab.id === activeLab.id ? 'text-teal-100' : 'text-teal-700'
                      }`}
                    >
                      แก้ไขแล้ว
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Template editor */}
          <div className="overflow-y-auto p-6 space-y-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {activeLab.nameTh} ({activeLab.code})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeLab.medicalSource}
              </p>
            </div>

            {availableKeys.map((key) => {
              const standardVal = activeLab.defaultAdvices[key] ?? '';
              const currentVal = overrides[activeLab.id]?.[key] ?? standardVal;
              const isCustomized =
                overrides[activeLab.id]?.[key] !== undefined &&
                overrides[activeLab.id]?.[key] !== standardVal;

              return (
                <div key={key} className="space-y-1.5 pb-4 border-b border-slate-100 last:border-b-0">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`tpl-${activeLab.id}-${key}`}
                      className="text-xs font-semibold text-slate-800"
                    >
                      {ADVICE_KEY_LABELS[key] ?? key}
                    </label>
                    <div className="flex items-center gap-3">
                      {savedNotice === key && (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-medium">
                          <Check className="w-3.5 h-3.5" />
                          บันทึกแล้ว
                        </span>
                      )}
                      {isCustomized && (
                        <button
                          type="button"
                          onClick={() => handleTextBlurOrSave(key, standardVal)}
                          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>ใช้ข้อความเดิม</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <textarea
                    id={`tpl-${activeLab.id}-${key}`}
                    rows={3}
                    value={currentVal}
                    onChange={(e) => handleTextBlurOrSave(key, e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 leading-relaxed focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-6 py-3.5 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={onResetAllOverrides}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>คืนค่าเทมเพลตมาตรฐานทั้งหมด</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 transition-colors cursor-pointer"
          >
            เสร็จสิ้น
          </button>
        </div>
      </div>
    </div>
  );
};
