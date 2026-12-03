import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { LabDefinition } from '../types/lab';

interface AddCustomLabModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLab: (lab: LabDefinition) => void;
}

export const AddCustomLabModal: React.FC<AddCustomLabModalProps> = ({
  isOpen,
  onClose,
  onAddLab,
}) => {
  const [nameTh, setNameTh] = useState('');
  const [code, setCode] = useState('');
  const [unit, setUnit] = useState('mg/dL');
  const [minNormal, setMinNormal] = useState('0');
  const [maxNormal, setMaxNormal] = useState('100');
  const [normalAdvice, setNormalAdvice] = useState(
    'ผลตรวจอยู่ในเกณฑ์ปกติครับ แนะนำให้ดูแลสุขภาพและตรวจติดตามประจำปีอย่างต่อเนื่อง'
  );
  const [highAdvice, setHighAdvice] = useState(
    'ค่าผลตรวจสูงกว่าเกณฑ์ปกติ แนะนำให้นำผลตรวจปรึกษาแพทย์เพื่อวางแผนการดูแลและการตรวจติดตามที่เหมาะสมครับ'
  );
  const [lowAdvice, setLowAdvice] = useState(
    'ค่าผลตรวจต่ำกว่าเกณฑ์ปกติ แนะนำให้นำผลตรวจปรึกษาแพทย์เพื่อประเมินสาเหตุเพิ่มเติมครับ'
  );
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const minVal = Number(minNormal);
    const maxVal = Number(maxNormal);
    if (!nameTh.trim() || !code.trim()) {
      setError('กรุณากรอกชื่อรายการตรวจและรหัสย่อ');
      return;
    }
    if (Number.isNaN(minVal) || Number.isNaN(maxVal) || minVal >= maxVal) {
      setError('กรุณากรอกช่วงค่าปกติ (ต่ำสุด – สูงสุด) ให้ถูกต้อง');
      return;
    }

    const span = maxVal - minVal;
    const scaleMin = Math.max(0, Number((minVal - span * 0.5).toFixed(1)));
    const scaleMax = Number((maxVal + span * 0.8).toFixed(1));

    const newLab: LabDefinition = {
      id: `custom_${Date.now()}`,
      code: code.trim(),
      nameTh: nameTh.trim(),
      nameEn: code.trim(),
      category: 'custom',
      unit: unit.trim() || '-',
      step: '0.1',
      placeholder: `เช่น ${((minVal + maxVal) / 2).toFixed(1)}`,
      referenceText: {
        male: `${minVal} – ${maxVal} ${unit.trim()}`,
        female: `${minVal} – ${maxVal} ${unit.trim()}`,
      },
      medicalSource: 'กำหนดเกณฑ์โดยคลินิก',
      shortDescription: 'รายการตรวจเพิ่มเติมที่กำหนดเอง',
      scaleMin,
      scaleMax,
      getZones: () => [
        ...(minVal > scaleMin
          ? [{ from: scaleMin, to: minVal, severity: 'low' as const, label: 'ต่ำกว่าเกณฑ์' }]
          : []),
        { from: minVal, to: maxVal, severity: 'normal' as const, label: 'ปกติ' },
        { from: maxVal, to: scaleMax, severity: 'high' as const, label: 'สูงกว่าเกณฑ์' },
      ],
      getRules: () => [
        { max: minVal, severity: 'low', statusLabel: 'ต่ำกว่าเกณฑ์', templateKey: 'low' },
        {
          min: minVal,
          max: maxVal,
          isMaxInclusive: true,
          severity: 'normal',
          statusLabel: 'ปกติ',
          templateKey: 'normal',
        },
        { min: maxVal, severity: 'high', statusLabel: 'สูงกว่าเกณฑ์', templateKey: 'high' },
      ],
      defaultAdvices: {
        normal: normalAdvice.trim(),
        high: highAdvice.trim(),
        low: lowAdvice.trim(),
      },
      isCustom: true,
    };

    onAddLab(newLab);
    setNameTh('');
    setCode('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-custom-lab-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200">
          <h2 id="add-custom-lab-title" className="text-lg font-semibold text-slate-900">
            เพิ่มรายการตรวจเพิ่มเติม
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                ชื่อรายการตรวจ (ภาษาไทย) *
              </label>
              <input
                type="text"
                value={nameTh}
                onChange={(e) => setNameTh(e.target.value)}
                placeholder="เช่น วิตามินดีในเลือด"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                รหัสย่อ / ชื่ออังกฤษ *
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="เช่น Vitamin D (25-OH)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">หน่วย</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="ng/mL"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                เกณฑ์ปกติต่ำสุด
              </label>
              <input
                type="number"
                step="0.01"
                value={minNormal}
                onChange={(e) => setMinNormal(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                เกณฑ์ปกติสูงสุด
              </label>
              <input
                type="number"
                step="0.01"
                value={maxNormal}
                onChange={(e) => setMaxNormal(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              คำแนะนำเมื่อผล "ปกติ"
            </label>
            <textarea
              rows={2}
              value={normalAdvice}
              onChange={(e) => setNormalAdvice(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs leading-relaxed focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              คำแนะนำเมื่อผล "สูงกว่าเกณฑ์"
            </label>
            <textarea
              rows={2}
              value={highAdvice}
              onChange={(e) => setHighAdvice(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs leading-relaxed focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              คำแนะนำเมื่อผล "ต่ำกว่าเกณฑ์"
            </label>
            <textarea
              rows={2}
              value={lowAdvice}
              onChange={(e) => setLowAdvice(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs leading-relaxed focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>เพิ่มรายการตรวจ</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
