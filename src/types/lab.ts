export type PatientSex = 'male' | 'female';

export type LabCategoryId =
  | 'all'
  | 'sugar'
  | 'lipid'
  | 'liver'
  | 'kidney'
  | 'cbc'
  | 'thyroid_vitals'
  | 'custom';

export type ResultSeverity = 'normal' | 'borderline' | 'high' | 'low' | 'critical';

export interface ReferenceZone {
  from: number;
  to: number;
  severity: ResultSeverity;
  label: string;
}

export interface ThresholdRule {
  min?: number; // inclusive
  max?: number; // exclusive unless isMaxInclusive
  isMaxInclusive?: boolean;
  severity: ResultSeverity;
  statusLabel: string;
  templateKey: AdviceKey;
}

export type AdviceKey =
  | 'normal'
  | 'borderline_high'
  | 'high'
  | 'critical_high'
  | 'borderline_low'
  | 'low'
  | 'critical_low';

export interface LabDefinition {
  id: string;
  code: string;
  nameTh: string;
  nameEn: string;
  category: Exclude<LabCategoryId, 'all'>;
  unit: string;
  step: string;
  placeholder: string;
  referenceText: {
    male: string;
    female: string;
  };
  medicalSource: string;
  shortDescription: string;
  scaleMin: number;
  scaleMax: number;
  getZones: (sex: PatientSex) => ReferenceZone[];
  getRules: (sex: PatientSex) => ThresholdRule[];
  defaultAdvices: Partial<Record<AdviceKey, string>>;
  isCustom?: boolean;
}

export interface InterpretedResult {
  severity: ResultSeverity;
  statusLabel: string;
  templateKey: AdviceKey;
  defaultAdvice: string;
}

export interface LabEntryState {
  value: string;
  customAdvice: string | null; // null means use template/default
}

export type ClinicTemplateOverrides = Record<string, Partial<Record<AdviceKey, string>>>;
