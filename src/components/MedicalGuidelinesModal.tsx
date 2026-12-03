import React from 'react';
import { BookOpen, X } from 'lucide-react';

interface MedicalGuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const REFERENCES = [
  {
    group: 'ระดับน้ำตาลในเลือดและเบาหวาน (FBS, HbA1c)',
    source: 'American Diabetes Association (ADA) Standards of Care 2024 · สมาคมโรคเบาหวานแห่งประเทศไทย',
    summary:
      'FBS ปกติ 70–99 mg/dL, เสี่ยงเบาหวาน 100–125 mg/dL, เข้าเกณฑ์เบาหวาน ≥126 mg/dL · HbA1c ปกติ <5.7%, เสี่ยงเบาหวาน 5.7–6.4%, เข้าเกณฑ์เบาหวาน ≥6.5%',
  },
  {
    group: 'ไขมันในเลือด (Total Cholesterol, TG, HDL-C, LDL-C)',
    source: 'ACC/AHA Cholesterol Management Guideline · NCEP ATP III · ESC/EAS',
    summary:
      'Total Chol <200 mg/dL · Triglyceride <150 mg/dL · HDL-C ชาย ≥40 / หญิง ≥50 mg/dL · LDL-C เป้าหมายคนทั่วไป <130 mg/dL และเหมาะสมมาก <100 mg/dL',
  },
  {
    group: 'การทำงานของตับ (AST, ALT, ALP)',
    source: 'American College of Gastroenterology (ACG) · EASL Clinical Practice Guidelines',
    summary:
      'ประเมินภาวะไขมันพอกตับ ตับอักเสบจากแอลกอฮอล์/ยา/สมุนไพร หรือไวรัสตับอักเสบ โดยพิจารณาเพศและระดับความสูงเทียบกับขีดบนปกติ (ULN)',
  },
  {
    group: 'การทำงานของไตและกรดยูริก (BUN, Creatinine, eGFR, Uric Acid)',
    source: 'KDIGO CKD Guideline · สมาคมโรคไตแห่งประเทศไทย · ACR Gout Guideline',
    summary:
      'eGFR ≥90 ปกติ (G1), 60–89 ลดลงเล็กน้อย (G2), <60 ควรติดตามและป้องกันไตเสื่อมอย่างใกล้ชิด · กรดยูริก ชาย 3.5–7.2 / หญิง 2.6–6.0 mg/dL',
  },
  {
    group: 'ความสมบูรณ์ของเม็ดเลือด (Hb, Hct, WBC, Platelet)',
    source: 'World Health Organization (WHO) · ICSH Hematology Standards',
    summary:
      'Hb ชาย 13.5–17.5 / หญิง 12.0–15.5 g/dL · WBC 4.0–10.0 ×10³/µL · Platelet 150–450 ×10³/µL',
  },
  {
    group: 'ไทรอยด์และความดันโลหิต (TSH, Systolic/Diastolic BP)',
    source: 'American Thyroid Association (ATA) · สมาคมความดันโลหิตสูงแห่งประเทศไทย',
    summary:
      'TSH ปกติ 0.40–4.00 mIU/L · ความดันโลหิตเหมาะสม <120/80 mmHg และเกณฑ์วินิจฉัยความดันโลหิตสูง ≥140/90 mmHg',
  },
];

export const MedicalGuidelinesModal: React.FC<MedicalGuidelinesModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guidelines-modal-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-teal-700" />
            <h2 id="guidelines-modal-title" className="text-lg font-semibold text-slate-900">
              มาตรฐานทางการแพทย์อ้างอิง
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-4">
          <p className="text-xs leading-relaxed text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3.5">
            เกณฑ์อ้างอิงและแนวทางคำแนะนำในระบบจัดทำขึ้นโดยอ้างอิงมาตรฐานเวชปฏิบัติสากลและสมาคมวิชาชีพทางการแพทย์ของไทย
            ทั้งนี้ ช่วงค่าปกติของห้องปฏิบัติการแต่ละแห่งอาจแตกต่างกันเล็กน้อยตามเครื่องมือตรวจและน้ำยาที่ใช้
            และควรแปลผลร่วมกับประวัติอาการและโรคประจำตัวของผู้รับบริการแต่ละรายเสมอ
          </p>

          <div className="divide-y divide-slate-100">
            {REFERENCES.map((ref) => (
              <div key={ref.group} className="py-3.5 first:pt-0 last:pb-0">
                <h3 className="text-sm font-semibold text-slate-900">{ref.group}</h3>
                <p className="text-xs font-medium text-teal-700 mt-0.5">{ref.source}</p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{ref.summary}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end px-6 py-3.5 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 cursor-pointer"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};
