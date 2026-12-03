import React, { useMemo, useState } from 'react';
import { Check, Copy, FileText, Printer } from 'lucide-react';
import { InterpretedResult, LabDefinition, LabEntryState, PatientSex } from '../types/lab';

export interface FilledLabSummaryItem {
  lab: LabDefinition;
  entry: LabEntryState;
  interpreted: InterpretedResult;
  finalAdvice: string;
}

interface SummarySidebarProps {
  patientName: string;
  onPatientNameChange: (name: string) => void;
  sex: PatientSex;
  filledItems: FilledLabSummaryItem[];
  onCopyAllDone?: () => void;
}

export const SummarySidebar: React.FC<SummarySidebarProps> = ({
  patientName,
  onPatientNameChange,
  sex,
  filledItems,
}) => {
  const [onlyAbnormal, setOnlyAbnormal] = useState(false);
  const [includeReference, setIncludeReference] = useState(true);
  const [copiedAll, setCopiedAll] = useState(false);

  const stats = useMemo(() => {
    let normal = 0;
    let borderline = 0;
    let abnormal = 0;
    for (const item of filledItems) {
      if (item.interpreted.severity === 'normal') normal++;
      else if (item.interpreted.severity === 'borderline') borderline++;
      else abnormal++;
    }
    return { total: filledItems.length, normal, borderline, abnormal };
  }, [filledItems]);

  const filteredItems = useMemo(() => {
    if (!onlyAbnormal) return filledItems;
    return filledItems.filter((item) => item.interpreted.severity !== 'normal');
  }, [filledItems, onlyAbnormal]);

  const compiledReport = useMemo(() => {
    if (filteredItems.length === 0) return '';

    const todayStr = new Date().toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const lines: string[] = [];
    lines.push('สรุปผลตรวจสุขภาพเบื้องต้นและคำแนะนำการดูแลตนเอง');
    if (patientName.trim()) {
      lines.push(`ผู้รับบริการ: ${patientName.trim()} (เพศ${sex === 'male' ? 'ชาย' : 'หญิง'})`);
    } else {
      lines.push(`ข้อมูลอ้างอิง: เพศ${sex === 'male' ? 'ชาย' : 'หญิง'}`);
    }
    lines.push(`วันที่สรุปผล: ${todayStr}`);
    lines.push('----------------------------------------');

    filteredItems.forEach((item, index) => {
      const refText =
        sex === 'male' ? item.lab.referenceText.male : item.lab.referenceText.female;
      lines.push(
        `${index + 1}. ${item.lab.nameTh} (${item.lab.code}): ${item.entry.value.trim()} ${item.lab.unit}`
      );
      lines.push(`   สถานะ: ${item.interpreted.statusLabel}${includeReference ? ` (เกณฑ์ปกติ ${refText})` : ''}`);
      lines.push(`   คำแนะนำ: ${item.finalAdvice.trim()}`);
      lines.push('');
    });

    lines.push('----------------------------------------');
    lines.push(
      'หมายเหตุ: คำแนะนำนี้จัดทำขึ้นเพื่อส่งเสริมความเข้าใจเบื้องต้น หากมีอาการผิดปกติหรือโรคประจำตัว ควรปรึกษาแพทย์เพื่อวางแผนการดูแลเฉพาะบุคคล'
    );

    return lines.join('\n');
  }, [filteredItems, patientName, sex, includeReference]);

  const handleCopyAll = async () => {
    if (!compiledReport) return;
    try {
      await navigator.clipboard.writeText(compiledReport);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = compiledReport;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    }
  };

  return (
    <aside className="bg-white rounded-xl border border-slate-200 p-5 sticky top-6 print-only-panel">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h2 className="text-base font-semibold text-slate-900">สรุปผลสำหรับส่งต่อผู้รับบริการ</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            รวบรวมรายการที่กรอกค่าแล้วพร้อมคำแนะนำที่แก้ไขไว้
          </p>
        </div>
        <FileText className="w-5 h-5 text-teal-700 shrink-0 no-print" />
      </div>

      {/* Patient name input */}
      <div className="mt-4 no-print">
        <label htmlFor="patient-name-input" className="block text-xs font-medium text-slate-700 mb-1">
          ชื่อผู้รับบริการ / HN (ไม่บังคับ)
        </label>
        <input
          id="patient-name-input"
          type="text"
          value={patientName}
          onChange={(e) => onPatientNameChange(e.target.value)}
          placeholder="เช่น คุณสมชาย ใจดี"
          className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
        />
      </div>

      {/* Compact numeric summary strip */}
      <div className="mt-4 grid grid-cols-3 gap-2 text-center bg-slate-50 rounded-lg p-2.5 border border-slate-100">
        <div>
          <div className="font-mono text-lg font-semibold tabular-nums text-emerald-700">
            {stats.normal}
          </div>
          <div className="text-[11px] text-slate-600">ปกติ</div>
        </div>
        <div className="border-x border-slate-200">
          <div className="font-mono text-lg font-semibold tabular-nums text-amber-700">
            {stats.borderline}
          </div>
          <div className="text-[11px] text-slate-600">เริ่มสูง/เสี่ยง</div>
        </div>
        <div>
          <div className="font-mono text-lg font-semibold tabular-nums text-rose-700">
            {stats.abnormal}
          </div>
          <div className="text-[11px] text-slate-600">ควรติดตาม</div>
        </div>
      </div>

      {/* Format toggles */}
      <div className="mt-4 space-y-2 no-print">
        <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={onlyAbnormal}
            onChange={(e) => setOnlyAbnormal(e.target.checked)}
            className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
          />
          <span>แสดงเฉพาะรายการที่ต้องเฝ้าระวัง / ผิดปกติ</span>
        </label>
        <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={includeReference}
            onChange={(e) => setIncludeReference(e.target.checked)}
            className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
          />
          <span>แนบช่วงค่าปกติอ้างอิงในข้อความสรุป</span>
        </label>
      </div>

      {/* Preview box */}
      <div className="mt-4">
        <div className="text-xs font-medium text-slate-700 mb-1.5 flex items-center justify-between">
          <span>ตัวอย่างข้อความสรุป ({filteredItems.length} รายการ)</span>
        </div>

        {filteredItems.length > 0 ? (
          <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3.5 max-h-[340px] overflow-y-auto print:max-h-none print:bg-white print:border-none print:p-0">
            {compiledReport}
          </pre>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center">
            <p className="text-xs text-slate-500 leading-relaxed">
              {filledItems.length === 0
                ? 'ยังไม่มีรายการที่กรอกค่าผลตรวจ กรอกตัวเลขในรายการด้านซ้ายเพื่อให้ระบบสร้างข้อความสรุปให้อัตโนมัติ'
                : 'ผลตรวจที่กรอกทั้งหมดอยู่ในเกณฑ์ปกติ (หากต้องการแสดงทั้งหมด ให้เอาเครื่องหมาย "เฉพาะรายการที่ต้องเฝ้าระวัง" ออก)'}
            </p>
          </div>
        )}
      </div>

      {/* Primary Copy & Print Actions */}
      <div className="mt-4 flex flex-col sm:flex-row lg:flex-col gap-2 no-print">
        <button
          type="button"
          disabled={!compiledReport}
          onClick={handleCopyAll}
          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
            copiedAll
              ? 'bg-emerald-600 text-white'
              : 'bg-teal-700 text-white hover:bg-teal-800'
          }`}
        >
          {copiedAll ? (
            <>
              <Check className="w-4 h-4" />
              <span>คัดลอกสรุปผลทั้งหมดแล้ว</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>คัดลอกสรุปผลทั้งหมด</span>
            </>
          )}
        </button>

        <button
          type="button"
          disabled={!compiledReport}
          onClick={() => window.print()}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Printer className="w-4 h-4" />
          <span>พิมพ์ / บันทึกเป็น PDF</span>
        </button>
      </div>
    </aside>
  );
};
