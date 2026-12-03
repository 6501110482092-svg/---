import { InterpretedResult, LabCategoryId, LabDefinition, PatientSex } from '../types/lab';

export const LAB_CATEGORIES: { id: LabCategoryId; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'sugar', label: 'น้ำตาลในเลือด' },
  { id: 'lipid', label: 'ไขมันในเลือด' },
  { id: 'liver', label: 'การทำงานของตับ' },
  { id: 'kidney', label: 'ไตและกรดยูริก' },
  { id: 'cbc', label: 'ความสมบูรณ์เม็ดเลือด' },
  { id: 'thyroid_vitals', label: 'ไทรอยด์และความดัน' },
  { id: 'custom', label: 'รายการเพิ่มเติม' },
];

export const LAB_DEFINITIONS: LabDefinition[] = [
  // ==================== 1. BLOOD SUGAR ====================
  {
    id: 'fbs',
    code: 'FBS',
    nameTh: 'ระดับน้ำตาลในเลือดหลังงดอาหาร',
    nameEn: 'Fasting Blood Sugar',
    category: 'sugar',
    unit: 'mg/dL',
    step: '1',
    placeholder: 'เช่น 92',
    referenceText: {
      male: '70 – 99 mg/dL',
      female: '70 – 99 mg/dL',
    },
    medicalSource: 'ADA Standards of Care 2024 · สมาคมโรคเบาหวานแห่งประเทศไทย',
    shortDescription: 'ตรวจวัดระดับกลูโคสในเลือดหลังงดอาหารและเครื่องดื่มที่มีพลังงานอย่างน้อย 8 ชั่วโมง',
    scaleMin: 40,
    scaleMax: 200,
    getZones: () => [
      { from: 40, to: 70, severity: 'low', label: 'ต่ำ' },
      { from: 70, to: 100, severity: 'normal', label: 'ปกติ' },
      { from: 100, to: 126, severity: 'borderline', label: 'เสี่ยงเบาหวาน' },
      { from: 126, to: 200, severity: 'high', label: 'สูง' },
    ],
    getRules: () => [
      { max: 54, severity: 'critical', statusLabel: 'น้ำตาลต่ำมาก (ควรพบแพทย์)', templateKey: 'critical_low' },
      { min: 54, max: 70, severity: 'low', statusLabel: 'น้ำตาลค่อนข้างต่ำ', templateKey: 'low' },
      { min: 70, max: 100, severity: 'normal', statusLabel: 'ปกติ', templateKey: 'normal' },
      { min: 100, max: 126, severity: 'borderline', statusLabel: 'เกือบเกินเกณฑ์ / เสี่ยงเบาหวาน', templateKey: 'borderline_high' },
      { min: 126, max: 200, severity: 'high', statusLabel: 'สูง / เข้าเกณฑ์เบาหวาน', templateKey: 'high' },
      { min: 200, severity: 'critical', statusLabel: 'สูงมาก (ควรพบแพทย์)', templateKey: 'critical_high' },
    ],
    defaultAdvices: {
      normal:
        'ระดับน้ำตาลในเลือดหลังอดอาหารอยู่ในเกณฑ์ปกติครับ แนะนำให้ดูแลสุขภาพต่อเนื่องโดยเลือกทานอาหารที่มีกากใยสูง ลดเครื่องดื่มรสหวานหรือชานมกาแฟใส่น้ำตาล และออกกำลังกายสม่ำเสมออย่างน้อยสัปดาห์ละ 150 นาที เพื่อรักษาระดับน้ำตาลให้สมดุลในระยะยาว',
      borderline_high:
        'ระดับน้ำตาลอยู่ในช่วง "เสี่ยงเบาหวาน" (100–125 mg/dL) ยังสามารถปรับพฤติกรรมให้กลับมาปกติได้ครับ แนะนำให้ลดเครื่องดื่มที่มีน้ำตาล ข้าวขาว/ขนมปังขัดสี และผลไม้รสหวานจัด เพิ่มผักใบเขียวและโปรตีนไม่ติดมัน ออกกำลังกายสม่ำเสมอ 30 นาที/วัน (อย่างน้อย 5 วัน/สัปดาห์) และควรตรวจติดตามซ้ำใน 3–6 เดือนครับ',
      high:
        'ระดับน้ำตาลในเลือดสูงกว่าเกณฑ์มาตรฐาน (≥126 mg/dL) แนะนำให้นำผลตรวจเข้าพบแพทย์เพื่อตรวจยืนยันซ้ำหรือตรวจน้ำตาลสะสม (HbA1c) เพิ่มเติม เพื่อวางแผนการดูแลที่เหมาะสม ในระหว่างนี้ควรคุมอาหารจำพวกแป้งและน้ำตาลอย่างเคร่งครัด งดเครื่องดื่มรสหวานทุกชนิด และหมั่นสังเกตอาการกระหายน้ำหรือปัสสาวะบ่อยครับ',
      critical_high:
        'ระดับน้ำตาลในเลือดสูงมาก แนะนำให้พบแพทย์โดยเร็วเพื่อประเมินอาการและรับการดูแลรักษาอย่างใกล้ชิด หากมีอาการผิดปกติ เช่น อ่อนเพลียมาก คลื่นไส้อาเจียน หายใจหอบ หรือซึมลง ควรไปโรงพยาบาลทันทีครับ',
      low:
        'ระดับน้ำตาลในเลือดค่อนข้างต่ำ (<70 mg/dL) อาจเกิดจากการอดอาหารนานเกินไป หรือการใช้ยาลดน้ำตาล แนะนำให้รับประทานอาหารให้ตรงเวลา ไม่ปล่อยให้ท้องว่างนาน หากมีอาการใจสั่น มือสั่น เหงื่อออกมาก หรือหน้ามืด ควรรีบดื่มน้ำหวานหรือลูกอมเล็กน้อยแล้วปรึกษาแพทย์ครับ',
      critical_low:
        'ระดับน้ำตาลในเลือดต่ำมาก (<54 mg/dL) เป็นภาวะที่ต้องระมัดระวังเป็นพิเศษ หากรู้สึกตัวดีให้รีบรับประทานคาร์โบไฮเดรตที่ดูดซึมเร็ว เช่น น้ำผลไม้ 1/2 แก้ว หรือลูกอม 3–4 เม็ด แล้วตรวจซ้ำใน 15 นาที และควรพบแพทย์เพื่อหาสาเหตุหรือปรับขนาดยาครับ',
    },
  },
  {
    id: 'hba1c',
    code: 'HbA1c',
    nameTh: 'ระดับน้ำตาลสะสมเฉลี่ย 3 เดือน',
    nameEn: 'Hemoglobin A1c',
    category: 'sugar',
    unit: '%',
    step: '0.1',
    placeholder: 'เช่น 5.4',
    referenceText: {
      male: '< 5.7 %',
      female: '< 5.7 %',
    },
    medicalSource: 'ADA Standards of Care 2024 · WHO',
    shortDescription: 'สะท้อนระดับน้ำตาลเฉลี่ยในเลือดช่วง 2–3 เดือนที่ผ่านมา ไม่ขึ้นกับการอดอาหารก่อนเจาะเลือด',
    scaleMin: 4.0,
    scaleMax: 10.0,
    getZones: () => [
      { from: 4.0, to: 5.7, severity: 'normal', label: 'ปกติ' },
      { from: 5.7, to: 6.5, severity: 'borderline', label: 'เสี่ยงเบาหวาน' },
      { from: 6.5, to: 10.0, severity: 'high', label: 'สูง' },
    ],
    getRules: () => [
      { max: 4.0, severity: 'low', statusLabel: 'ต่ำกว่าค่าอ้างอิงทั่วไป', templateKey: 'low' },
      { min: 4.0, max: 5.7, severity: 'normal', statusLabel: 'ปกติ', templateKey: 'normal' },
      { min: 5.7, max: 6.5, severity: 'borderline', statusLabel: 'ภาวะเสี่ยงเบาหวาน (Prediabetes)', templateKey: 'borderline_high' },
      { min: 6.5, max: 9.0, severity: 'high', statusLabel: 'สูง / เข้าเกณฑ์เบาหวาน', templateKey: 'high' },
      { min: 9.0, severity: 'critical', statusLabel: 'สูงมาก (ควรพบแพทย์)', templateKey: 'critical_high' },
    ],
    defaultAdvices: {
      normal:
        'ค่าน้ำตาลสะสม (HbA1c) อยู่ในเกณฑ์ปกติ (<5.7%) แสดงว่าการควบคุมระดับน้ำตาลในช่วง 2–3 เดือนที่ผ่านมาดีมากครับ แนะนำให้รักษาพฤติกรรมการทานอาหารสมดุลและการออกกำลังกายสม่ำเสมอต่อไป และตรวจเช็กประจำปีทุก 1 ปีครับ',
      borderline_high:
        'ค่าน้ำตาลสะสมอยู่ในช่วงเสี่ยงเบาหวาน (5.7–6.4%) แนะนำให้ปรับพฤติกรรมการทานอาหาร โดยแบ่งสัดส่วนจานอาหารเป็น ผัก 2 ส่วน โปรตีน 1 ส่วน และข้าว/แป้งไม่ขัดสี 1 ส่วน ลดของหวาน ขนมเบเกอรี่ และน้ำอัดลม ควบคู่กับควบคุมน้ำหนักตัวหากเกินเกณฑ์ แล้วนัดตรวจติดตามซ้ำในอีก 3–6 เดือนครับ',
      high:
        'ค่าน้ำตาลสะสมอยู่ในเกณฑ์สูง (≥6.5%) แนะนำให้นำผลพบแพทย์เพื่อประเมินและวางแผนการรักษาหรือปรับยา (ในกรณีที่รักษาเบาหวานอยู่แล้ว เป้าหมายทั่วไปมักอยู่ที่ <7.0% ตามดุลยพินิจแพทย์) ควรดูแลอาหารจำพวกคาร์โบไฮเดรตอย่างสม่ำเสมอและออกกำลังกายตามความเหมาะสมของร่างกายครับ',
      critical_high:
        'ค่าน้ำตาลสะสมอยู่ในเกณฑ์สูงมาก (≥9.0%) สะท้อนว่าน้ำตาลเฉลี่ยช่วง 3 เดือนที่ผ่านมาสูงต่อเนื่อง ซึ่งอาจเพิ่มความเสี่ยงต่อภาวะแทรกซ้อนทางตา ไต และหลอดเลือด แนะนำให้รีบเข้าพบแพทย์เพื่อปรับแผนการรักษาและการดูแลอาหารอย่างใกล้ชิดครับ',
      low:
        'ค่าน้ำตาลสะสมค่อนข้างต่ำ หากไม่เคยมีอาการน้ำตาลต่ำมาก่อนอาจพบได้ในบางภาวะ เช่น ภาวะซีดหรือเม็ดเลือดแดงแตกง่าย แนะนำให้นำผลปรึกษาแพทย์ควบคู่กับค่าความสมบูรณ์ของเม็ดเลือด (CBC) ครับ',
    },
  },

  // ==================== 2. LIPID PROFILE ====================
  {
    id: 'tc',
    code: 'Total Chol',
    nameTh: 'คอเลสเตอรอลรวม',
    nameEn: 'Total Cholesterol',
    category: 'lipid',
    unit: 'mg/dL',
    step: '1',
    placeholder: 'เช่น 185',
    referenceText: {
      male: '< 200 mg/dL',
      female: '< 200 mg/dL',
    },
    medicalSource: 'ACC/AHA Cholesterol Guideline · NCEP ATP III',
    shortDescription: 'ผลรวมของไขมันคอเลสเตอรอลทุกชนิดในเลือด ควรแปลผลร่วมกับค่า HDL-C และ LDL-C เสมอ',
    scaleMin: 100,
    scaleMax: 320,
    getZones: () => [
      { from: 100, to: 200, severity: 'normal', label: 'เหมาะสม' },
      { from: 200, to: 240, severity: 'borderline', label: 'ค่อนข้างสูง' },
      { from: 240, to: 320, severity: 'high', label: 'สูง' },
    ],
    getRules: () => [
      { max: 120, severity: 'low', statusLabel: 'ค่อนข้างต่ำ', templateKey: 'low' },
      { min: 120, max: 200, severity: 'normal', statusLabel: 'ปกติ / เหมาะสม', templateKey: 'normal' },
      { min: 200, max: 240, severity: 'borderline', statusLabel: 'ค่อนข้างสูง', templateKey: 'borderline_high' },
      { min: 240, severity: 'high', statusLabel: 'สูง', templateKey: 'high' },
    ],
    defaultAdvices: {
      normal:
        'ระดับคอเลสเตอรอลรวมอยู่ในเกณฑ์เหมาะสม (<200 mg/dL) ครับ แนะนำให้รักษาระดับนี้ไว้โดยเน้นรับประทานผัก ผลไม้ ธัญพืชไม่ขัดสี เนื้อปลา และหลีกเลี่ยงอาหารที่มีไขมันทรานส์หรือของทอดน้ำมันซ้ำครับ',
      borderline_high:
        'คอเลสเตอรอลรวมค่อนข้างสูงเล็กน้อย (200–239 mg/dL) ควรพิจารณาดูค่าไขมันเลว (LDL-C) และไขมันดี (HDL-C) ประกอบกัน แนะนำให้ลดอาหารที่มีไขมันอิ่มตัวสูง เช่น หนังสัตว์ หมูสามชั้น เนย ครีมเทียม เบเกอรี่ และออกกำลังกายแบบแอโรบิกสม่ำเสมอ จากนั้นตรวจติดตามซ้ำใน 3–6 เดือนครับ',
      high:
        'ระดับคอเลสเตอรอลรวมสูงกว่าเกณฑ์ (≥240 mg/dL) แนะนำให้ปรับลดอาหารไขมันสูง ของทอด อาหารทะเลบางชนิด (เช่น ปลาหมึก หอยนางรม) และเครื่องในสัตว์ เพิ่มกากใยจากผักและข้าวกล้อง พร้อมนำผลไปปรึกษาแพทย์เพื่อประเมินความเสี่ยงโรคหัวใจและหลอดเลือดรวมถึงความจำเป็นในการใช้ยาครับ',
      low:
        'ระดับคอเลสเตอรอลรวมค่อนข้างต่ำ หากสุขภาพแข็งแรงดีและรับประทานอาหารครบหมู่ถือว่าไม่มีอันตราย แต่หากมีอาการอ่อนเพลีย น้ำหนักลดผิดปกติ หรือเบื่ออาหาร ควรปรึกษาแพทย์เพื่อประเมินภาวะโภชนาการและการดูดซึมอาหารครับ',
    },
  },
  {
    id: 'tg',
    code: 'Triglyceride',
    nameTh: 'ไตรกลีเซอไรด์',
    nameEn: 'Triglycerides',
    category: 'lipid',
    unit: 'mg/dL',
    step: '1',
    placeholder: 'เช่น 110',
    referenceText: {
      male: '< 150 mg/dL',
      female: '< 150 mg/dL',
    },
    medicalSource: 'ACC/AHA Lipid Guideline · Endocrine Society',
    shortDescription: 'ไขมันที่สัมพันธ์โดยตรงกับการบริโภคแป้ง น้ำตาล ของทอด และเครื่องดื่มแอลกอฮอล์',
    scaleMin: 30,
    scaleMax: 550,
    getZones: () => [
      { from: 30, to: 150, severity: 'normal', label: 'ปกติ' },
      { from: 150, to: 200, severity: 'borderline', label: 'ค่อนข้างสูง' },
      { from: 200, to: 500, severity: 'high', label: 'สูง' },
      { from: 500, to: 550, severity: 'critical', label: 'สูงมาก' },
    ],
    getRules: () => [
      { max: 150, severity: 'normal', statusLabel: 'ปกติ', templateKey: 'normal' },
      { min: 150, max: 200, severity: 'borderline', statusLabel: 'ค่อนข้างสูง', templateKey: 'borderline_high' },
      { min: 200, max: 500, severity: 'high', statusLabel: 'สูง', templateKey: 'high' },
      { min: 500, severity: 'critical', statusLabel: 'สูงมาก (เสี่ยงตับอ่อนอักเสบ)', templateKey: 'critical_high' },
    ],
    defaultAdvices: {
      normal:
        'ระดับไตรกลีเซอไรด์อยู่ในเกณฑ์ปกติ (<150 mg/dL) ครับ แนะนำให้รักษาวินัยการทานอาหารที่ไม่หวานจัด ไม่มันจัด และจำกัดเครื่องดื่มแอลกอฮอล์ต่อไปครับ',
      borderline_high:
        'ไตรกลีเซอไรด์ค่อนข้างสูง (150–199 mg/dL) ค่านี้ตอบสนองไวต่อการปรับอาหารมากครับ แนะนำให้ลดน้ำหวาน ชานม น้ำอัดลม ขนมหวาน ข้าวขาว/เส้นก๋วยเตี๋ยวในปริมาณมาก และงดหรือลดเครื่องดื่มแอลกอฮอล์ เพิ่มการทานปลาทะเลที่มีโอเมก้า-3 เช่น ปลาทู ปลาแซลมอน และออกกำลังกายสม่ำเสมอครับ',
      high:
        'ระดับไตรกลีเซอไรด์สูง (200–499 mg/dL) เพิ่มความเสี่ยงต่อภาวะไขมันพอกตับและโรคหลอดเลือดหัวใจ แนะนำให้งดเครื่องดื่มแอลกอฮอล์และเครื่องดื่มรสหวานทุกชนิด ลดอาหารทอดและแป้งขัดสี ควบคุมน้ำหนักตัว และนำผลปรึกษาแพทย์เพื่อวางแผนการดูแลหรือตรวจระดับน้ำตาลร่วมด้วยครับ',
      critical_high:
        'ระดับไตรกลีเซอไรด์สูงมาก (≥500 mg/dL) มีความเสี่ยงต่อภาวะตับอ่อนอักเสบเฉียบพลันได้ครับ แนะนำให้รีบเข้าพบแพทย์เพื่อรับยาลดไตรกลีเซอไรด์ พร้อมงดเครื่องดื่มแอลกอฮอล์ อาหารมันจัด ของทอด และน้ำตาลอย่างเด็ดขาดทันทีครับ',
    },
  },
  {
    id: 'hdl',
    code: 'HDL-C',
    nameTh: 'ไขมันดี (เอชดีแอล)',
    nameEn: 'High-Density Lipoprotein',
    category: 'lipid',
    unit: 'mg/dL',
    step: '1',
    placeholder: 'เช่น 55',
    referenceText: {
      male: '≥ 40 mg/dL (ดีมาก ≥ 60)',
      female: '≥ 50 mg/dL (ดีมาก ≥ 60)',
    },
    medicalSource: 'NCEP ATP III · ACC/AHA Guideline',
    shortDescription: 'ไขมันชนิดดีที่ช่วยเก็บกวาดคอเลสเตอรอลส่วนเกินออกจากผนังหลอดเลือด ยิ่งสูงยิ่งช่วยป้องกันโรคหัวใจ',
    scaleMin: 20,
    scaleMax: 100,
    getZones: (sex: PatientSex) => {
      const minNormal = sex === 'male' ? 40 : 50;
      return [
        { from: 20, to: minNormal, severity: 'low', label: 'ต่ำกว่าเกณฑ์' },
        { from: minNormal, to: 100, severity: 'normal', label: 'ปกติ / ดี' },
      ];
    },
    getRules: (sex: PatientSex) => {
      const minNormal = sex === 'male' ? 40 : 50;
      return [
        { max: minNormal, severity: 'low', statusLabel: 'ต่ำกว่าเกณฑ์', templateKey: 'low' },
        { min: minNormal, max: 60, severity: 'normal', statusLabel: 'ปกติ', templateKey: 'normal' },
        { min: 60, severity: 'normal', statusLabel: 'ดีมาก (ช่วยป้องกันหลอดเลือด)', templateKey: 'borderline_high' },
      ];
    },
    defaultAdvices: {
      normal:
        'ระดับไขมันดี (HDL-C) อยู่ในเกณฑ์ปกติครับ หากต้องการเพิ่มระดับไขมันดีให้สูงขึ้นอีกเพื่อช่วยปกป้องหลอดเลือดหัวใจ แนะนำให้ออกกำลังกายแบบคาร์ดิโอต่อเนื่อง เช่น เดินเร็ว วิ่ง ปั่นจักรยาน หรือว่ายน้ำ สัปดาห์ละ 150 นาที และเลือกทานไขมันดีจากอะโวคาโด ถั่วเปลือกแข็ง น้ำมันมะกอก หรือปลาทะเลครับ',
      borderline_high:
        'ระดับไขมันดี (HDL-C) อยู่ในเกณฑ์ดีมาก (≥60 mg/dL) ช่วยลดความเสี่ยงโรคหัวใจและหลอดเลือดได้ดีครับ แนะนำให้รักษาการออกกำลังกายสม่ำเสมอและการเลือกทานไขมันดีแบบนี้ต่อไปครับ',
      low:
        'ระดับไขมันดี (HDL-C) ต่ำกว่าเกณฑ์แนะนำ การเพิ่มไขมันดีทำได้โดยการออกกำลังกายแบบแอโรบิกสม่ำเสมอครั้งละ 30 นาทีขึ้นไป งดสูบบุหรี่และเลี่ยงควันบุหรี่ หลีกเลี่ยงไขมันทรานส์ (ครีมเทียม มาการีน ของทอดซ้ำ) และเพิ่มไขมันไม่อิ่มตัวเชิงเดี่ยว เช่น น้ำมันรำข้าว น้ำมันมะกอก ถั่วอัลมอนด์ ปลาทะเลครับ',
    },
  },
  {
    id: 'ldl',
    code: 'LDL-C',
    nameTh: 'ไขมันเลว (แอลดีแอล)',
    nameEn: 'Low-Density Lipoprotein',
    category: 'lipid',
    unit: 'mg/dL',
    step: '1',
    placeholder: 'เช่น 115',
    referenceText: {
      male: '< 100 mg/dL (ทั่วไป < 130)',
      female: '< 100 mg/dL (ทั่วไป < 130)',
    },
    medicalSource: 'ESC/EAS & ACC/AHA Dyslipidemia Guideline',
    shortDescription: 'ไขมันตัวหลักที่สะสมตามผนังหลอดเลือดและทำให้หลอดเลือดตีบตัน ควรควบคุมให้ต่ำตามความเสี่ยงบุคคล',
    scaleMin: 40,
    scaleMax: 240,
    getZones: () => [
      { from: 40, to: 130, severity: 'normal', label: 'ปกติ/เหมาะสม' },
      { from: 130, to: 160, severity: 'borderline', label: 'ค่อนข้างสูง' },
      { from: 160, to: 190, severity: 'high', label: 'สูง' },
      { from: 190, to: 240, severity: 'critical', label: 'สูงมาก' },
    ],
    getRules: () => [
      { max: 100, severity: 'normal', statusLabel: 'เหมาะสมมาก (Optimal)', templateKey: 'normal' },
      { min: 100, max: 130, severity: 'normal', statusLabel: 'ปกติสำหรับคนทั่วไป', templateKey: 'normal' },
      { min: 130, max: 160, severity: 'borderline', statusLabel: 'ค่อนข้างสูง', templateKey: 'borderline_high' },
      { min: 160, max: 190, severity: 'high', statusLabel: 'สูง', templateKey: 'high' },
      { min: 190, severity: 'critical', statusLabel: 'สูงมาก (ควรพบแพทย์)', templateKey: 'critical_high' },
    ],
    defaultAdvices: {
      normal:
        'ระดับไขมันเลว (LDL-C) อยู่ในเกณฑ์ดีครับ (หากท่านมีโรคประจำตัวเช่น เบาหวาน ความดัน หรือโรคหัวใจ แพทย์อาจแนะนำเป้าหมายเฉพาะรายที่ <100 หรือ <70 mg/dL) แนะนำให้ทานผักใบเขียว ธัญพืชเต็มเมล็ด และเลี่ยงไขมันอิ่มตัวเพื่อคงค่านี้ไว้ครับ',
      borderline_high:
        'ระดับไขมันเลว (LDL-C) ค่อนข้างสูงเล็กน้อย (130–159 mg/dL) แนะนำให้ปรับอาหารโดยลดเนื้อสัตว์ติดมัน หนังไก่ หมูกรอบ เบเกอรี่ กะทิ ชีส เนย และอาหารทอด เพิ่มใยอาหารที่ละลายน้ำได้ เช่น ข้าวโอ๊ต แอปเปิล ถั่วต่าง ๆ และผักสด ออกกำลังกายสม่ำเสมอ แล้วตรวจติดตามซ้ำใน 3–6 เดือนครับ',
      high:
        'ระดับไขมันเลว (LDL-C) สูง (160–189 mg/dL) เพิ่มโอกาสเกิดคราบไขมันอุดตันหลอดเลือดในระยะยาว แนะนำให้ควบคุมอาหารที่มีไขมันอิ่มตัวและไขมันทรานส์อย่างจริงจัง และควรเข้าพบแพทย์เพื่อประเมินความเสี่ยงโรคหัวใจโดยรวมว่าจำเป็นต้องใช้ยาลดไขมันร่วมกับการปรับพฤติกรรมหรือไม่ครับ',
      critical_high:
        'ระดับไขมันเลว (LDL-C) สูงมาก (≥190 mg/dL) ซึ่งอาจสัมพันธ์กับปัจจัยทางพันธุกรรมร่วมกับพฤติกรรมอาหาร แนะนำให้พบแพทย์เพื่อประเมินและพิจารณาการรักษาด้วยยาควบคู่กับการควบคุมอาหารอย่างใกล้ชิด เพื่อลดความเสี่ยงโรคหลอดเลือดหัวใจและสมองครับ',
    },
  },

  // ==================== 3. LIVER FUNCTION ====================
  {
    id: 'ast',
    code: 'AST (SGOT)',
    nameTh: 'เอนไซม์ตับ AST',
    nameEn: 'Aspartate Aminotransferase',
    category: 'liver',
    unit: 'U/L',
    step: '1',
    placeholder: 'เช่น 22',
    referenceText: {
      male: '0 – 40 U/L',
      female: '0 – 32 U/L',
    },
    medicalSource: 'ACG Clinical Guideline · EASL',
    shortDescription: 'เอนไซม์ที่พบในตับและกล้ามเนื้อ ใช้ประเมินการอักเสบของตับร่วมกับค่า ALT',
    scaleMin: 0,
    scaleMax: 140,
    getZones: (sex: PatientSex) => {
      const upper = sex === 'male' ? 40 : 32;
      return [
        { from: 0, to: upper, severity: 'normal', label: 'ปกติ' },
        { from: upper, to: upper * 2.5, severity: 'borderline', label: 'สูงเล็กน้อย' },
        { from: upper * 2.5, to: 140, severity: 'high', label: 'สูง' },
      ];
    },
    getRules: (sex: PatientSex) => {
      const upper = sex === 'male' ? 40 : 32;
      return [
        { max: upper + 0.01, severity: 'normal', statusLabel: 'ปกติ', templateKey: 'normal' },
        { min: upper + 0.01, max: upper * 2.5, severity: 'borderline', statusLabel: 'สูงกว่าเกณฑ์เล็กน้อย', templateKey: 'borderline_high' },
        { min: upper * 2.5, severity: 'high', statusLabel: 'สูงชัดเจน (ควรพบแพทย์)', templateKey: 'high' },
      ];
    },
    defaultAdvices: {
      normal:
        'ค่าเอนไซม์ตับ AST อยู่ในเกณฑ์ปกติครับ แสดงว่าไม่มีสัญญาณการอักเสบของเซลล์ตับเฉียบพลัน แนะนำให้ดูแลตับต่อเนื่องโดยงดหรือจำกัดแอลกอฮอล์ ไม่ทานยาหรืออาหารเสริมโดยไม่จำเป็น และรักษาน้ำหนักตัวให้อยู่ในเกณฑ์เหมาะสมครับ',
      borderline_high:
        'ค่าเอนไซม์ตับ AST สูงกว่าเกณฑ์เล็กน้อย อาจเกิดได้จากภาวะไขมันพอกตับ การดื่มแอลกอฮอล์ การรับประทานยา/สมุนไพรบางชนิด หรือแม้แต่การออกกำลังกายหนักก่อนวันเจาะเลือด แนะนำให้งดแอลกอฮอล์ งดอาหารเสริมที่ไม่ทราบแหล่งที่มา พักผ่อนให้เพียงพอ และตรวจซ้ำหรือปรึกษาแพทย์ใน 1–3 เดือนครับ',
      high:
        'ค่าเอนไซม์ตับ AST สูงกว่าเกณฑ์ชัดเจน แนะนำให้เข้าพบแพทย์เพื่อตรวจหาสาเหตุเพิ่มเติม เช่น อัลตราซาวนด์ตับ หรือตรวจคัดกรองไวรัสตับอักเสบ ควรหยุดเครื่องดื่มแอลกอฮอล์และอาหารเสริม/ยาสมุนไพรที่ไม่ได้สั่งโดยแพทย์ทันทีครับ',
    },
  },
  {
    id: 'alt',
    code: 'ALT (SGPT)',
    nameTh: 'เอนไซม์ตับ ALT',
    nameEn: 'Alanine Aminotransferase',
    category: 'liver',
    unit: 'U/L',
    step: '1',
    placeholder: 'เช่น 24',
    referenceText: {
      male: '0 – 40 U/L',
      female: '0 – 33 U/L',
    },
    medicalSource: 'ACG Clinical Guideline · EASL',
    shortDescription: 'เอนไซม์ที่จำเพาะต่อเซลล์ตับมากที่สุด ใช้ติดตามภาวะไขมันพอกตับและตับอักเสบ',
    scaleMin: 0,
    scaleMax: 140,
    getZones: (sex: PatientSex) => {
      const upper = sex === 'male' ? 40 : 33;
      return [
        { from: 0, to: upper, severity: 'normal', label: 'ปกติ' },
        { from: upper, to: upper * 2.5, severity: 'borderline', label: 'สูงเล็กน้อย' },
        { from: upper * 2.5, to: 140, severity: 'high', label: 'สูง' },
      ];
    },
    getRules: (sex: PatientSex) => {
      const upper = sex === 'male' ? 40 : 33;
      return [
        { max: upper + 0.01, severity: 'normal', statusLabel: 'ปกติ', templateKey: 'normal' },
        { min: upper + 0.01, max: upper * 2.5, severity: 'borderline', statusLabel: 'สูงกว่าเกณฑ์เล็กน้อย', templateKey: 'borderline_high' },
        { min: upper * 2.5, severity: 'high', statusLabel: 'สูงชัดเจน (ควรพบแพทย์)', templateKey: 'high' },
      ];
    },
    defaultAdvices: {
      normal:
        'ค่าเอนไซม์ตับ ALT อยู่ในเกณฑ์ปกติครับ บ่งชี้ว่าการทำงานของเซลล์ตับปกติดี แนะนำให้ดูแลสุขภาพตับโดยทานอาหารสะอาด ปรุงสุก หลีกเลี่ยงแอลกอฮอล์ และระวังการใช้ยาแก้ปวดหรือสมุนไพรต่อเนื่องโดยไม่ปรึกษาแพทย์ครับ',
      borderline_high:
        'ค่าเอนไซม์ตับ ALT สูงกว่าเกณฑ์เล็กน้อย สาเหตุที่พบบ่อยในปัจจุบันคือ "ภาวะไขมันพอกตับ" จากน้ำหนักเกิน ไขมันไตรกลีเซอไรด์สูง หรือการดื่มแอลกอฮอล์/ยาสมุนไพร แนะนำให้ลดของหวาน ของมัน งดแอลกอฮอล์ ออกกำลังกายลดไขมันสะสม และตรวจติดตามซ้ำใน 1–3 เดือนครับ',
      high:
        'ค่าเอนไซม์ตับ ALT สูงชัดเจน บ่งชี้ว่ามีการอักเสบของเซลล์ตับ แนะนำให้นำผลตรวจเข้าพบแพทย์พร้อมแจ้งรายการยาและอาหารเสริมที่ทานอยู่ทั้งหมด เพื่อตรวจหาสาเหตุอย่างละเอียด (เช่น ไขมันพอกตับ ไวรัสตับอักเสบ หรือผลข้างเคียงยา) และงดแอลกอฮอล์เด็ดขาดครับ',
    },
  },
  {
    id: 'alp',
    code: 'ALP',
    nameTh: 'เอนไซม์ตับและท่อน้ำดี ALP',
    nameEn: 'Alkaline Phosphatase',
    category: 'liver',
    unit: 'U/L',
    step: '1',
    placeholder: 'เช่น 72',
    referenceText: {
      male: '35 – 120 U/L',
      female: '35 – 105 U/L',
    },
    medicalSource: 'ACG Liver Chemistry Guideline',
    shortDescription: 'เอนไซม์ที่สัมพันธ์กับท่อน้ำดีในตับและกระดูก',
    scaleMin: 10,
    scaleMax: 200,
    getZones: (sex: PatientSex) => {
      const upper = sex === 'male' ? 120 : 105;
      return [
        { from: 10, to: 35, severity: 'low', label: 'ต่ำ' },
        { from: 35, to: upper, severity: 'normal', label: 'ปกติ' },
        { from: upper, to: 200, severity: 'high', label: 'สูง' },
      ];
    },
    getRules: (sex: PatientSex) => {
      const upper = sex === 'male' ? 120 : 105;
      return [
        { max: 35, severity: 'low', statusLabel: 'ค่อนข้างต่ำ', templateKey: 'low' },
        { min: 35, max: upper + 0.01, severity: 'normal', statusLabel: 'ปกติ', templateKey: 'normal' },
        { min: upper + 0.01, max: upper * 2, severity: 'borderline', statusLabel: 'สูงกว่าเกณฑ์เล็กน้อย', templateKey: 'borderline_high' },
        { min: upper * 2, severity: 'high', statusLabel: 'สูงชัดเจน (ควรพบแพทย์)', templateKey: 'high' },
      ];
    },
    defaultAdvices: {
      normal:
        'ค่า ALP อยู่ในเกณฑ์ปกติครับ บ่งชี้ว่าท่อน้ำดีและการทำงานส่วนที่เกี่ยวข้องของตับปกติดี',
      borderline_high:
        'ค่า ALP สูงกว่าเกณฑ์เล็กน้อย อาจสัมพันธ์กับอาหารไขมันสูงก่อนตรวจ ยาบางชนิด หรือท่อน้ำดี/กระดูก แนะนำให้สังเกตอาการปวดชายโครงขวา ตัวเหลืองตาเหลือง หากไม่มีอาการควรตรวจติดตามซ้ำหรือนำผลปรึกษาแพทย์ครับ',
      high:
        'ค่า ALP สูงกว่าเกณฑ์ แนะนำให้พบแพทย์เพื่อประเมินเพิ่มเติม (เช่น ตรวจ GGT หรืออัลตราซาวนด์ตับและทางเดินน้ำดี) โดยเฉพาะหากมีอาการปวดท้องด้านขวาบน ปัสสาวะสีเข้ม หรือตาเหลืองตัวเหลืองครับ',
      low:
        'ค่า ALP ค่อนข้างต่ำเล็กน้อย โดยทั่วไปมักไม่มีนัยสำคัญทางคลินิกหากผลตรวจตับและเลือดตัวอื่นปกติ แต่หากทานอาหารได้น้อยหรือขาดสารอาหารบางชนิด เช่น สังกะสี/แมกนีเซียม ควรทานอาหารให้ครบ 5 หมู่และปรึกษาแพทย์ครับ',
    },
  },

  // ==================== 4. KIDNEY & URIC ACID ====================
  {
    id: 'bun',
    code: 'BUN',
    nameTh: 'ค่ายูเรียไนโตรเจนในเลือด',
    nameEn: 'Blood Urea Nitrogen',
    category: 'kidney',
    unit: 'mg/dL',
    step: '0.1',
    placeholder: 'เช่น 13.5',
    referenceText: {
      male: '7.0 – 20.0 mg/dL',
      female: '7.0 – 20.0 mg/dL',
    },
    medicalSource: 'KDIGO CKD Clinical Practice Guideline',
    shortDescription: 'วัดปริมาณของเสียจากการย่อยโปรตีนที่ไตขับออก ค่าขึ้นอยู่กับภาวะขาดน้ำและปริมาณโปรตีนที่ทานด้วย',
    scaleMin: 0,
    scaleMax: 45,
    getZones: () => [
      { from: 0, to: 7, severity: 'low', label: 'ต่ำ' },
      { from: 7, to: 20, severity: 'normal', label: 'ปกติ' },
      { from: 20, to: 45, severity: 'high', label: 'สูง' },
    ],
    getRules: () => [
      { max: 7, severity: 'low', statusLabel: 'ค่อนข้างต่ำ', templateKey: 'low' },
      { min: 7, max: 20.01, severity: 'normal', statusLabel: 'ปกติ', templateKey: 'normal' },
      { min: 20.01, max: 30, severity: 'borderline', statusLabel: 'สูงกว่าเกณฑ์เล็กน้อย', templateKey: 'borderline_high' },
      { min: 30, severity: 'high', statusLabel: 'สูง (ควรพบแพทย์)', templateKey: 'high' },
    ],
    defaultAdvices: {
      normal:
        'ค่า BUN อยู่ในเกณฑ์ปกติครับ แสดงว่าไตขับของเสียจากโปรตีนได้ดี แนะนำให้ดื่มน้ำเปล่าให้เพียงพอวันละ 1.5–2 ลิตร และทานอาหารรสไม่เค็มจัดเพื่อถนอมไตครับ',
      borderline_high:
        'ค่า BUN สูงกว่าเกณฑ์เล็กน้อย (20–30 mg/dL) มักพบได้บ่อยจากภาวะดื่มน้ำน้อยก่อนเจาะเลือด (โดยเฉพาะหลังอดน้ำอดอาหาร) หรือทานโปรตีนสูงมาก แนะนำให้ดื่มน้ำเปล่าให้เพียงพอ ลดอาหารเค็มและเนื้อสัตว์ปริมาณมากเกินไป แล้วดูร่วมกับค่า Creatinine และ eGFR หากค่าเหล่านั้นปกติถือว่ายังไม่น่ากังวลครับ',
      high:
        'ค่า BUN สูงกว่าเกณฑ์ชัดเจน แนะนำให้นำผลตรวจปรึกษาแพทย์ร่วมกับค่า Creatinine และ eGFR เพื่อประเมินการทำงานของไต ควรดื่มน้ำให้เพียงพอ (ยกเว้นแพทย์สั่งจำกัดน้ำ) หลีกเลี่ยงยาแก้ปวดกลุ่ม NSAIDs และลดอาหารรสเค็มครับ',
      low:
        'ค่า BUN ค่อนข้างต่ำ (<7 mg/dL) อาจเกิดจากการดื่มน้ำมากหรือรับประทานโปรตีนค่อนข้างน้อย แนะนำให้ทานโปรตีนคุณภาพดีในปริมาณที่เหมาะสม เช่น ไข่ขาว เนื้อปลา เต้าหู้ หากไม่มีอาการผิดปกติไม่ถือว่าอันตรายครับ',
    },
  },
  {
    id: 'creatinine',
    code: 'Creatinine',
    nameTh: 'ค่าครีเอตินิน (การทำงานของไต)',
    nameEn: 'Serum Creatinine',
    category: 'kidney',
    unit: 'mg/dL',
    step: '0.01',
    placeholder: 'เช่น 0.92',
    referenceText: {
      male: '0.70 – 1.30 mg/dL',
      female: '0.55 – 1.10 mg/dL',
    },
    medicalSource: 'KDIGO CKD Guideline · สมาคมโรคไตแห่งประเทศไทย',
    shortDescription: 'ตัวชี้วัดหลักในการประเมินความสามารถการกรองของเสียของไต',
    scaleMin: 0.2,
    scaleMax: 2.5,
    getZones: (sex: PatientSex) => {
      const minN = sex === 'male' ? 0.7 : 0.55;
      const maxN = sex === 'male' ? 1.3 : 1.1;
      return [
        { from: 0.2, to: minN, severity: 'low', label: 'ต่ำ' },
        { from: minN, to: maxN, severity: 'normal', label: 'ปกติ' },
        { from: maxN, to: 2.5, severity: 'high', label: 'สูง' },
      ];
    },
    getRules: (sex: PatientSex) => {
      const minN = sex === 'male' ? 0.7 : 0.55;
      const maxN = sex === 'male' ? 1.3 : 1.1;
      return [
        { max: minN, severity: 'normal', statusLabel: 'ปกติ (ค่อนข้างต่ำ)', templateKey: 'low' },
        { min: minN, max: maxN + 0.001, severity: 'normal', statusLabel: 'ปกติ', templateKey: 'normal' },
        { min: maxN + 0.001, max: maxN + 0.4, severity: 'borderline', statusLabel: 'สูงกว่าเกณฑ์เล็กน้อย', templateKey: 'borderline_high' },
        { min: maxN + 0.4, severity: 'high', statusLabel: 'สูง (ควรพบแพทย์ประเมินไต)', templateKey: 'high' },
      ];
    },
    defaultAdvices: {
      normal:
        'ค่า Creatinine อยู่ในเกณฑ์ปกติครับ บ่งชี้ว่าการทำงานของไตปกติดี แนะนำให้ดูแลไตอย่างต่อเนื่องโดยดื่มน้ำสะอาดให้เพียงพอ ลดอาหารเค็มจัด อาหารแปรรูป และหลีกเลี่ยงการซื้อยาแก้ปวดข้อ/ยาชุด/สมุนไพรที่ไม่ทราบส่วนผสมมารับประทานเองครับ',
      borderline_high:
        'ค่า Creatinine สูงกว่าเกณฑ์เล็กน้อย อาจเกิดจากภาวะขาดน้ำ กล้ามเนื้อมาก การทานอาหารเสริมโปรตีน/ครีเอทีน หรือการทำงานของไตเริ่มลดลง แนะนำให้ดูค่า eGFR ประกอบกัน ดื่มน้ำให้เพียงพอ ลดอาหารเค็ม งดยาแก้ปวดกลุ่ม NSAIDs และตรวจซ้ำใน 1–3 เดือนหรือปรึกษาแพทย์ครับ',
      high:
        'ค่า Creatinine สูงกว่าเกณฑ์ แนะนำให้เข้าพบแพทย์เพื่อประเมินอัตราการกรองของไต (eGFR) ตรวจปัสสาวะ (ดูโปรตีนรั่ว) และควบคุมปัจจัยเสี่ยง เช่น ความดันโลหิตและเบาหวาน ควรงดยาแก้ปวดข้อกลุ่มต้านการอักเสบ (NSAIDs) สมุนไพรบำรุงไต/ยาหม้อ และจำกัดอาหารรสเค็มทันทีครับ',
      low:
        'ค่า Creatinine ค่อนข้างต่ำเล็กน้อย ซึ่งมักพบได้ในผู้ที่มีมวลกล้ามเนื้อน้อยหรือรูปร่างเล็ก ไม่ได้บ่งบอกถึงโรคไตแต่อย่างใดครับ แนะนำให้ทานโปรตีนให้เพียงพอและออกกำลังกายเสริมสร้างกล้ามเนื้อตามความเหมาะสมครับ',
    },
  },
  {
    id: 'egfr',
    code: 'eGFR',
    nameTh: 'อัตราการกรองของไต',
    nameEn: 'Estimated GFR',
    category: 'kidney',
    unit: 'mL/min/1.73m²',
    step: '1',
    placeholder: 'เช่น 98',
    referenceText: {
      male: '≥ 90 mL/min/1.73m²',
      female: '≥ 90 mL/min/1.73m²',
    },
    medicalSource: 'KDIGO CKD Staging (G1–G5)',
    shortDescription: 'ค่าคำนวณประสิทธิภาพการกรองของไต ยิ่งค่าสูงแสดงว่าไตยิ่งทำงานได้ดี',
    scaleMin: 15,
    scaleMax: 130,
    getZones: () => [
      { from: 15, to: 60, severity: 'high', label: 'ลดลงปานกลาง-มาก' },
      { from: 60, to: 90, severity: 'borderline', label: 'ลดลงเล็กน้อย' },
      { from: 90, to: 130, severity: 'normal', label: 'ปกติ (G1)' },
    ],
    getRules: () => [
      { max: 30, severity: 'critical', statusLabel: 'การทำงานของไตลดลงมาก (G4–G5)', templateKey: 'critical_low' },
      { min: 30, max: 60, severity: 'low', statusLabel: 'การทำงานของไตลดลงปานกลาง (G3)', templateKey: 'low' },
      { min: 60, max: 90, severity: 'borderline', statusLabel: 'ลดลงเล็กน้อย (G2) — ติดตามต่อเนื่อง', templateKey: 'borderline_low' },
      { min: 90, severity: 'normal', statusLabel: 'ปกติ (G1)', templateKey: 'normal' },
    ],
    defaultAdvices: {
      normal:
        'อัตราการกรองของไต (eGFR) อยู่ในเกณฑ์ปกติ (≥90) แสดงว่าไตทำงานกรองของเสียได้อย่างเต็มประสิทธิภาพครับ แนะนำให้ดื่มน้ำให้เพียงพอ ลดเค็ม และตรวจสุขภาพประจำปีสม่ำเสมอครับ',
      borderline_low:
        'ค่า eGFR อยู่ในช่วง 60–89 (ลดลงเล็กน้อยตามเกณฑ์ G2 ซึ่งพบได้ตามอายุที่เพิ่มขึ้น) หากตรวจปัสสาวะไม่พบไข่ขาว/โปรตีนรั่วถือว่าอยู่ในเกณฑ์ติดตามดูแลได้ครับ แนะนำให้ควบคุมความดันโลหิตและน้ำตาลให้อยู่ในเกณฑ์ดี ดื่มน้ำเพียงพอ ลดอาหารเค็ม และหลีกเลี่ยงยาแก้ปวดที่เป็นพิษต่อไตครับ',
      low:
        'ค่า eGFR ลดลงอยู่ในช่วง 30–59 (ระดับ G3) แนะนำให้เข้าพบแพทย์เพื่อประเมินสุขภาพไต ตรวจปัสสาวะ และวางแผนชะลอความเสื่อมของไตอย่างถูกวิธี ควรควบคุมความดัน เบาหวาน ลดอาหารรสเค็ม หลีกเลี่ยงอาหารแปรรูป และงดยาแก้ปวดกลุ่ม NSAIDs หรือยาสมุนไพรที่ไม่ผ่านการรับรองจากแพทย์ครับ',
      critical_low:
        'ค่า eGFR ลดลงมาก (<30) แนะนำให้พบแพทย์เฉพาะทางโรคไตโดยเร็ว เพื่อวางแผนการรักษา ปรับขนาดยาประจำตัว และการควบคุมอาหาร (เช่น โปรตีน โซเดียม โพแทสเซียม ฟอสฟอรัส) ให้เหมาะสมกับระยะของไตอย่างปลอดภัยครับ',
    },
  },
  {
    id: 'uric',
    code: 'Uric Acid',
    nameTh: 'ระดับกรดยูริกในเลือด',
    nameEn: 'Serum Uric Acid',
    category: 'kidney',
    unit: 'mg/dL',
    step: '0.1',
    placeholder: 'เช่น 5.8',
    referenceText: {
      male: '3.5 – 7.2 mg/dL',
      female: '2.6 – 6.0 mg/dL',
    },
    medicalSource: 'ACR Gout Management Guideline',
    shortDescription: 'สารที่เกิดจากการสลายพิวรีน หากสะสมสูงอาจตกผลึกตามข้อทำให้เกิดโรคเกาต์หรือนิ่วในไต',
    scaleMin: 1.5,
    scaleMax: 11.0,
    getZones: (sex: PatientSex) => {
      const minN = sex === 'male' ? 3.5 : 2.6;
      const maxN = sex === 'male' ? 7.2 : 6.0;
      return [
        { from: 1.5, to: minN, severity: 'low', label: 'ต่ำ' },
        { from: minN, to: maxN, severity: 'normal', label: 'ปกติ' },
        { from: maxN, to: 11.0, severity: 'high', label: 'สูง' },
      ];
    },
    getRules: (sex: PatientSex) => {
      const minN = sex === 'male' ? 3.5 : 2.6;
      const maxN = sex === 'male' ? 7.2 : 6.0;
      return [
        { max: minN, severity: 'normal', statusLabel: 'ปกติ (ค่อนข้างต่ำ)', templateKey: 'low' },
        { min: minN, max: maxN + 0.01, severity: 'normal', statusLabel: 'ปกติ', templateKey: 'normal' },
        { min: maxN + 0.01, max: 9.0, severity: 'borderline', statusLabel: 'สูงกว่าเกณฑ์', templateKey: 'borderline_high' },
        { min: 9.0, severity: 'high', statusLabel: 'สูงชัดเจน (เสี่ยงเกาต์/นิ่ว)', templateKey: 'high' },
      ];
    },
    defaultAdvices: {
      normal:
        'ระดับกรดยูริกอยู่ในเกณฑ์ปกติครับ แนะนำให้ดื่มน้ำเปล่าให้เพียงพอวันละ 1.5–2 ลิตร เพื่อช่วยขับกรดยูริกส่วนเกินออกทางปัสสาวะอย่างต่อเนื่องครับ',
      borderline_high:
        'ระดับกรดยูริกสูงกว่าเกณฑ์เล็กน้อย แต่หากยังไม่มีอาการปวดบวมแดงตามข้อ (เช่น ข้อนิ้วหัวแม่เท้า ข้อเท้า) มักยังไม่จำเป็นต้องทานยาลดยูริกครับ แนะนำให้ดื่มน้ำเปล่าให้มากขึ้น ลดเครื่องดื่มแอลกอฮอล์ (โดยเฉพาะเบียร์) เครื่องดื่มที่มีน้ำตาลฟรุกโตส เครื่องในสัตว์ น้ำซุปกระดูกเข้มข้น และอาหารทะเลบางชนิดครับ',
      high:
        'ระดับกรดยูริกสูงชัดเจน (≥9.0 mg/dL) เพิ่มความเสี่ยงต่ออาการข้ออักเสบจากโรคเกาต์และนิ่วในทางเดินปัสสาวะ แนะนำให้พบแพทย์เพื่อประเมินการดูแลรักษา ควรดื่มน้ำสะอาดวันละ 2 ลิตรขึ้นไป งดเบียร์และแอลกอฮอล์ ลดเครื่องในสัตว์ สัตว์ปีก อาหารทะเล และน้ำหวานฟรุกโตสครับ',
      low:
        'ระดับกรดยูริกค่อนข้างต่ำ โดยทั่วไปไม่ก่อให้เกิดอันตรายและไม่มีอาการผิดปกติครับ',
    },
  },

  // ==================== 5. COMPLETE BLOOD COUNT (CBC) ====================
  {
    id: 'hb',
    code: 'Hb',
    nameTh: 'ความเข้มข้นของฮีโมโกลบิน',
    nameEn: 'Hemoglobin',
    category: 'cbc',
    unit: 'g/dL',
    step: '0.1',
    placeholder: 'เช่น 13.8',
    referenceText: {
      male: '13.5 – 17.5 g/dL',
      female: '12.0 – 15.5 g/dL',
    },
    medicalSource: 'WHO Haemoglobin Concentrations for Anaemia',
    shortDescription: 'โปรตีนในเม็ดเลือดแดงที่ทำหน้าที่ลำเลียงออกซิเจนไปเลี้ยงส่วนต่าง ๆ ของร่างกาย',
    scaleMin: 7.0,
    scaleMax: 20.0,
    getZones: (sex: PatientSex) => {
      const minN = sex === 'male' ? 13.5 : 12.0;
      const maxN = sex === 'male' ? 17.5 : 15.5;
      return [
        { from: 7, to: minN, severity: 'low', label: 'ต่ำ (ภาวะซีด)' },
        { from: minN, to: maxN, severity: 'normal', label: 'ปกติ' },
        { from: maxN, to: 20, severity: 'high', label: 'สูง' },
      ];
    },
    getRules: (sex: PatientSex) => {
      const minN = sex === 'male' ? 13.5 : 12.0;
      const maxN = sex === 'male' ? 17.5 : 15.5;
      return [
        { max: 9.0, severity: 'critical', statusLabel: 'ภาวะซีดระดับปานกลาง-มาก (ควรพบแพทย์)', templateKey: 'critical_low' },
        { min: 9.0, max: minN, severity: 'low', statusLabel: 'ต่ำ / มีภาวะซีดเล็กน้อย', templateKey: 'low' },
        { min: minN, max: maxN + 0.01, severity: 'normal', statusLabel: 'ปกติ', templateKey: 'normal' },
        { min: maxN + 0.01, severity: 'high', statusLabel: 'ความเข้มข้นเลือดสูง', templateKey: 'high' },
      ];
    },
    defaultAdvices: {
      normal:
        'ระดับฮีโมโกลบินอยู่ในเกณฑ์ปกติครับ ไม่มีภาวะโลหิตจาง แนะนำให้รับประทานอาหารที่มีธาตุเหล็กและวิตามินบีครบถ้วนอย่างสม่ำเสมอต่อไปครับ',
      low:
        'ค่าความเข้มข้นเลือดต่ำกว่าเกณฑ์เล็กน้อย (มีภาวะซีดจาง) อาจเกิดจากการขาดธาตุเหล็ก เสียเลือดจากประจำเดือน หรือพาหะธาลัสซีเมีย แนะนำให้ทานอาหารที่มีธาตุเหล็กสูง เช่น เนื้อแดงไม่ติดมัน ตับ เลือด ไข่แดง ผักใบเขียวเข้ม คู่กับผลไม้ที่มีวิตามินซีเพื่อช่วยดูดซึม และปรึกษาแพทย์เพื่อตรวจหาสาเหตุ (เช่น ค่า MCV / Ferritin) ก่อนซื้อยาธาตุเหล็กทานเองครับ',
      critical_low:
        'ระดับฮีโมโกลบินต่ำค่อนข้างมาก (<9.0 g/dL) แนะนำให้เข้าพบแพทย์เพื่อตรวจหาสาเหตุของภาวะโลหิตจางอย่างละเอียดและรับการรักษาที่เหมาะสม หากมีอาการหน้ามืด เวียนศีรษะ ใจสั่น หรือเหนื่อยง่ายผิดปกติ ควรรีบไปพบแพทย์ครับ',
      high:
        'ความเข้มข้นเลือดสูงกว่าเกณฑ์ อาจเกิดจากภาวะขาดน้ำ การสูบบุหรี่ นอนกรนหยุดหายใจขณะหลับ หรือภาวะเม็ดเลือดแดงมาก แนะนำให้ดื่มน้ำให้เพียงพอ ลดการสูบบุหรี่ และนำผลตรวจพบแพทย์เพื่อประเมินเพิ่มเติมครับ',
    },
  },
  {
    id: 'hct',
    code: 'Hct',
    nameTh: 'ความเข้มข้นเม็ดเลือดแดงอัดแน่น',
    nameEn: 'Hematocrit',
    category: 'cbc',
    unit: '%',
    step: '0.1',
    placeholder: 'เช่น 41.5',
    referenceText: {
      male: '40.0 – 52.0 %',
      female: '36.0 – 47.0 %',
    },
    medicalSource: 'WHO / ICSH Hematology Reference',
    shortDescription: 'สัดส่วนปริมาตรของเม็ดเลือดแดงเทียบกับปริมาตรเลือดทั้งหมด ใช้ประเมินภาวะซีดและภาวะเลือดข้น',
    scaleMin: 20,
    scaleMax: 62,
    getZones: (sex: PatientSex) => {
      const minN = sex === 'male' ? 40 : 36;
      const maxN = sex === 'male' ? 52 : 47;
      return [
        { from: 20, to: minN, severity: 'low', label: 'ต่ำ' },
        { from: minN, to: maxN, severity: 'normal', label: 'ปกติ' },
        { from: maxN, to: 62, severity: 'high', label: 'สูง' },
      ];
    },
    getRules: (sex: PatientSex) => {
      const minN = sex === 'male' ? 40 : 36;
      const maxN = sex === 'male' ? 52 : 47;
      return [
        { max: minN, severity: 'low', statusLabel: 'ต่ำกว่าเกณฑ์', templateKey: 'low' },
        { min: minN, max: maxN + 0.01, severity: 'normal', statusLabel: 'ปกติ', templateKey: 'normal' },
        { min: maxN + 0.01, severity: 'high', statusLabel: 'สูงกว่าเกณฑ์ (เลือดข้น)', templateKey: 'high' },
      ];
    },
    defaultAdvices: {
      normal:
        'ค่าเม็ดเลือดแดงอัดแน่น (Hematocrit) อยู่ในเกณฑ์ปกติครับ สอดคล้องกับการไหลเวียนเลือดและออกซิเจนที่ดี',
      low:
        'ค่า Hct ต่ำกว่าเกณฑ์ บ่งชี้ภาวะโลหิตจางเล็กน้อย ควรดูควบคู่กับค่าฮีโมโกลบิน (Hb) และ MCV แนะนำให้ทานอาหารบำรุงเลือดครบหมู่ พักผ่อนให้เพียงพอ และปรึกษาแพทย์เพื่อหาสาเหตุที่แท้จริงครับ',
      high:
        'ค่า Hct สูงกว่าเกณฑ์ บ่งชี้ภาวะเลือดค่อนข้างข้น ซึ่งอาจเกิดจากการดื่มน้ำน้อย สูบบุหรี่ หรือภาวะเม็ดเลือดแดงมาก แนะนำให้ดื่มน้ำเปล่าให้เพียงพอและปรึกษาแพทย์เพื่อตรวจติดตามครับ',
    },
  },
  {
    id: 'wbc',
    code: 'WBC',
    nameTh: 'จำนวนเม็ดเลือดขาว',
    nameEn: 'White Blood Cell Count',
    category: 'cbc',
    unit: '×10³/µL',
    step: '0.1',
    placeholder: 'เช่น 6.8',
    referenceText: {
      male: '4.0 – 10.0 ×10³/µL',
      female: '4.0 – 10.0 ×10³/µL',
    },
    medicalSource: 'WHO / Standard Hematology Reference',
    shortDescription: 'เซลล์ภูมิคุ้มกันของร่างกาย (4.0–10.0 เทียบเท่า 4,000–10,000 เซลล์/ลบ.มม.)',
    scaleMin: 1.0,
    scaleMax: 18.0,
    getZones: () => [
      { from: 1.0, to: 4.0, severity: 'low', label: 'ต่ำ' },
      { from: 4.0, to: 10.0, severity: 'normal', label: 'ปกติ' },
      { from: 10.0, to: 18.0, severity: 'high', label: 'สูง' },
    ],
    getRules: () => [
      { max: 2.5, severity: 'critical', statusLabel: 'ต่ำมาก (ควรพบแพทย์)', templateKey: 'critical_low' },
      { min: 2.5, max: 4.0, severity: 'low', statusLabel: 'ต่ำกว่าเกณฑ์เล็กน้อย', templateKey: 'low' },
      { min: 4.0, max: 10.01, severity: 'normal', statusLabel: 'ปกติ', templateKey: 'normal' },
      { min: 10.01, max: 14.0, severity: 'borderline', statusLabel: 'สูงกว่าเกณฑ์เล็กน้อย', templateKey: 'borderline_high' },
      { min: 14.0, severity: 'high', statusLabel: 'สูงชัดเจน (ควรพบแพทย์)', templateKey: 'high' },
    ],
    defaultAdvices: {
      normal:
        'จำนวนเม็ดเลือดขาวอยู่ในเกณฑ์ปกติครับ (4,000–10,000 เซลล์/ลบ.มม.) แสดงว่าระบบภูมิคุ้มกันโดยรวมเป็นปกติ ไม่มีสัญญาณการติดเชื้อหรืออักเสบเฉียบพลันครับ',
      low:
        'จำนวนเม็ดเลือดขาวต่ำกว่าเกณฑ์เล็กน้อย อาจพบได้หลังการติดเชื้อไวรัสทั่วไป พักผ่อนไม่เพียงพอ หรือผลข้างเคียงจากยาบางชนิด หากไม่มีอาการไข้ เจ็บคอ หรือติดเชื้อบ่อย แนะนำให้พักผ่อนให้เพียงพอ ทานอาหารปรุงสุกสะอาด และตรวจติดตามซ้ำใน 1–3 เดือนครับ',
      critical_low:
        'จำนวนเม็ดเลือดขาวต่ำค่อนข้างมาก แนะนำให้พบแพทย์เพื่อประเมินสาเหตุ และระมัดระวังการติดเชื้อเป็นพิเศษ เช่น ล้างมือบ่อย ๆ ทานอาหารปรุงสุกใหม่ และหลีกเลี่ยงสถานที่แออัดครับ',
      borderline_high:
        'จำนวนเม็ดเลือดขาวสูงกว่าเกณฑ์เล็กน้อย มักตอบสนองต่อการอักเสบเล็กน้อยในร่างกาย การพักผ่อนน้อย ความเครียด การสูบบุหรี่ หรือเพิ่งหายจากการเป็นหวัด หากไม่มีไข้หรืออาการผิดปกติ แนะนำให้ตรวจติดตามซ้ำใน 1–2 เดือนครับ',
      high:
        'จำนวนเม็ดเลือดขาวสูงกว่าเกณฑ์ชัดเจน อาจบ่งชี้ถึงภาวะการติดเชื้อหรือการอักเสบในร่างกาย แนะนำให้พบแพทย์เพื่อซักประวัติ ตรวจร่างกาย และดูสัดส่วนชนิดของเม็ดเลือดขาว (Differential count) เพิ่มเติมครับ',
    },
  },
  {
    id: 'plt',
    code: 'Platelet',
    nameTh: 'จำนวนเกล็ดเลือด',
    nameEn: 'Platelet Count',
    category: 'cbc',
    unit: '×10³/µL',
    step: '1',
    placeholder: 'เช่น 260',
    referenceText: {
      male: '150 – 450 ×10³/µL',
      female: '150 – 450 ×10³/µL',
    },
    medicalSource: 'WHO / Standard Hematology Reference',
    shortDescription: 'เซลล์ที่ช่วยในการแข็งตัวของเลือดและหยุดเลือด (150–450 เทียบเท่า 150,000–450,000 /µL)',
    scaleMin: 50,
    scaleMax: 600,
    getZones: () => [
      { from: 50, to: 150, severity: 'low', label: 'ต่ำ' },
      { from: 150, to: 450, severity: 'normal', label: 'ปกติ' },
      { from: 450, to: 600, severity: 'high', label: 'สูง' },
    ],
    getRules: () => [
      { max: 100, severity: 'critical', statusLabel: 'ต่ำมาก (ควรพบแพทย์)', templateKey: 'critical_low' },
      { min: 100, max: 150, severity: 'low', statusLabel: 'ค่อนข้างต่ำ', templateKey: 'low' },
      { min: 150, max: 450.01, severity: 'normal', statusLabel: 'ปกติ', templateKey: 'normal' },
      { min: 450.01, severity: 'high', statusLabel: 'สูงกว่าเกณฑ์', templateKey: 'high' },
    ],
    defaultAdvices: {
      normal:
        'จำนวนเกล็ดเลือดอยู่ในเกณฑ์ปกติครับ (150,000–450,000 /µL) ระบบการแข็งตัวของเลือดและการหยุดเลือดทำงานได้ตามปกติครับ',
      low:
        'จำนวนเกล็ดเลือดค่อนข้างต่ำเล็กน้อย (100,000–149,000 /µL) แนะนำให้นำผลตรวจปรึกษาแพทย์เพื่อตรวจติดตามซ้ำ และสังเกตอาการผิดปกติ เช่น จ้ำเลือดตามตัว เลือดกำเดาไหล หรือเลือดออกตามไรฟันง่ายกว่าปกติ ช่วงนี้ควรหลีกเลี่ยงการใช้ยาแอสไพรินหรือยาแก้ปวดกลุ่ม NSAIDs โดยไม่ปรึกษาแพทย์ครับ',
      critical_low:
        'จำนวนเกล็ดเลือดต่ำกว่า 100,000 /µL มีความเสี่ยงต่อภาวะเลือดออกง่าย แนะนำให้รีบเข้าพบแพทย์เพื่อตรวจยืนยันและหาสาเหตุ หลีกเลี่ยงกิจกรรมที่มีแรงกระแทกหรือเสี่ยงต่อการเกิดบาดแผลครับ',
      high:
        'จำนวนเกล็ดเลือดสูงกว่าเกณฑ์ (>450,000 /µL) อาจพบได้ชั่วคราวจากการอักเสบ การติดเชื้อ หรือภาวะขาดธาตุเหล็ก แนะนำให้เข้าพบแพทย์เพื่อตรวจประเมินและติดตามผลซ้ำครับ',
    },
  },

  // ==================== 6. THYROID & VITALS ====================
  {
    id: 'tsh',
    code: 'TSH',
    nameTh: 'ฮอร์โมนกระตุ้นต่อมไทรอยด์',
    nameEn: 'Thyroid Stimulating Hormone',
    category: 'thyroid_vitals',
    unit: 'mIU/L',
    step: '0.01',
    placeholder: 'เช่น 1.85',
    referenceText: {
      male: '0.40 – 4.00 mIU/L',
      female: '0.40 – 4.00 mIU/L',
    },
    medicalSource: 'American Thyroid Association (ATA)',
    shortDescription: 'ฮอร์โมนคัดกรองการทำงานของต่อมไทรอยด์ (ไทรอยด์เป็นพิษค่าจะต่ำ ไทรอยด์ทำงานต่ำค่าจะสูง)',
    scaleMin: 0,
    scaleMax: 8.0,
    getZones: () => [
      { from: 0, to: 0.4, severity: 'low', label: 'ต่ำ (เสี่ยงไทรอยด์สูง)' },
      { from: 0.4, to: 4.0, severity: 'normal', label: 'ปกติ' },
      { from: 4.0, to: 8.0, severity: 'high', label: 'สูง (เสี่ยงไทรอยด์ต่ำ)' },
    ],
    getRules: () => [
      { max: 0.4, severity: 'low', statusLabel: 'ต่ำกว่าเกณฑ์ (สงสัยไทรอยด์เป็นพิษ)', templateKey: 'low' },
      { min: 0.4, max: 4.01, severity: 'normal', statusLabel: 'ปกติ', templateKey: 'normal' },
      { min: 4.01, max: 10.0, severity: 'borderline', statusLabel: 'สูงกว่าเกณฑ์เล็กน้อย', templateKey: 'borderline_high' },
      { min: 10.0, severity: 'high', statusLabel: 'สูง (สงสัยไทรอยด์ทำงานต่ำ)', templateKey: 'high' },
    ],
    defaultAdvices: {
      normal:
        'ค่าฮอร์โมนไทรอยด์ (TSH) อยู่ในเกณฑ์ปกติครับ แสดงว่าต่อมไทรอยด์ทำงานสมดุลดี ไม่พบภาวะไทรอยด์เป็นพิษหรือไทรอยด์ทำงานต่ำครับ',
      low:
        'ค่า TSH ต่ำกว่าเกณฑ์ (<0.40 mIU/L) ซึ่งอาจสัมพันธ์กับภาวะต่อมไทรอยด์ทำงานเกิน (ไทรอยด์เป็นพิษ) แนะนำให้เข้าพบแพทย์เพื่อตรวจฮอร์โมนไทรอยด์ Free T3 และ Free T4 เพิ่มเติม พร้อมสังเกตอาการใจสั่น มือสั่น เหงื่อออกมาก หรือน้ำหนักลดโดยไม่ทราบสาเหตุครับ',
      borderline_high:
        'ค่า TSH สูงกว่าเกณฑ์เล็กน้อย (4.0–10.0 mIU/L) อาจเป็นภาวะไทรอยด์ทำงานต่ำแบบแฝง แนะนำให้นำผลปรึกษาแพทย์เพื่อตรวจ Free T4 เพิ่มเติมและติดตามซ้ำ หากมีอาการอ่อนเพลีย เฉื่อยชา น้ำหนักขึ้นง่าย หรือขี้หนาว ควรแจ้งแพทย์ครับ',
      high:
        'ค่า TSH สูงชัดเจน (>10.0 mIU/L) บ่งชี้ภาวะต่อมไทรอยด์ทำงานต่ำ แนะนำให้พบแพทย์เพื่อตรวจยืนยันระดับ Free T4 และพิจารณาการให้ฮอร์โมนไทรอยด์ทดแทนตามความเหมาะสมครับ',
    },
  },
  {
    id: 'sbp',
    code: 'Systolic BP',
    nameTh: 'ความดันโลหิตตัวบน',
    nameEn: 'Systolic Blood Pressure',
    category: 'thyroid_vitals',
    unit: 'mmHg',
    step: '1',
    placeholder: 'เช่น 118',
    referenceText: {
      male: '< 120 mmHg',
      female: '< 120 mmHg',
    },
    medicalSource: 'ACC/AHA & สมาคมความดันโลหิตสูงแห่งประเทศไทย',
    shortDescription: 'แรงดันเลือดขณะหัวใจบีบตัว ค่าปกติที่เหมาะสมควรต่ำกว่า 120 mmHg (เกณฑ์วินิจฉัยความดันสูง ≥140 mmHg)',
    scaleMin: 70,
    scaleMax: 190,
    getZones: () => [
      { from: 70, to: 90, severity: 'low', label: 'ต่ำ' },
      { from: 90, to: 120, severity: 'normal', label: 'ปกติ' },
      { from: 120, to: 140, severity: 'borderline', label: 'ค่อนข้างสูง' },
      { from: 140, to: 190, severity: 'high', label: 'สูง' },
    ],
    getRules: () => [
      { max: 90, severity: 'low', statusLabel: 'ความดันค่อนข้างต่ำ', templateKey: 'low' },
      { min: 90, max: 120, severity: 'normal', statusLabel: 'ปกติ / เหมาะสม', templateKey: 'normal' },
      { min: 120, max: 140, severity: 'borderline', statusLabel: 'เริ่มสูง / ค่อนข้างสูง', templateKey: 'borderline_high' },
      { min: 140, max: 180, severity: 'high', statusLabel: 'ความดันโลหิตสูง', templateKey: 'high' },
      { min: 180, severity: 'critical', statusLabel: 'ความดันสูงวิกฤต (ควรพบแพทย์ทันที)', templateKey: 'critical_high' },
    ],
    defaultAdvices: {
      normal:
        'ความดันโลหิตตัวบนอยู่ในเกณฑ์ปกติ (<120 mmHg) แนะนำให้รักษาระดับนี้ไว้โดยควบคุมปริมาณโซเดียมในอาหาร นอนหลับให้เพียงพอ และออกกำลังกายสม่ำเสมอครับ',
      borderline_high:
        'ความดันโลหิตตัวบนเริ่มค่อนข้างสูง (120–139 mmHg) แนะนำให้นั่งพักอย่างน้อย 5–10 นาทีแล้ววัดซ้ำที่บ้านในสภาวะผ่อนคลาย ควบคู่กับลดอาหารรสเค็ม ซอสปรุงรส และอาหารแปรรูป ลดคาเฟอีน/แอลกอฮอล์ ออกกำลังกายสม่ำเสมอ และจัดการความเครียดครับ',
      high:
        'ความดันโลหิตตัวบนอยู่ในเกณฑ์สูง (≥140 mmHg) แนะนำให้วัดความดันซ้ำที่บ้านเช้า-เย็นจดบันทึกไว้ 7 วัน และนำผลเข้าพบแพทย์เพื่อประเมินการรักษาและป้องกันภาวะแทรกซ้อนต่อหัวใจ สมอง และไต ควรลดเค็ม งดสูบบุหรี่ และพักผ่อนให้เพียงพอครับ',
      critical_high:
        'ความดันโลหิตตัวบนสูงมาก (≥180 mmHg) แนะนำให้เข้าพบแพทย์โดยด่วน โดยเฉพาะหากมีอาการปวดศีรษะรุนแรง เจ็บหน้าอก ตามัว แขนขาอ่อนแรง หรือหายใจลำบาก ควรไปโรงพยาบาลทันทีครับ',
      low:
        'ความดันโลหิตตัวบนค่อนข้างต่ำ (<90 mmHg) หากไม่มีอาการหน้ามืด วิงเวียน หรือเป็นลม อาจพบได้ในผู้ที่มีรูปร่างเล็กหรือนักกีฬา แนะนำให้ดื่มน้ำให้เพียงพอ เปลี่ยนอิริยาบถจากนอน/นั่งเป็นยืนช้า ๆ และหากมีอาการหน้ามืดบ่อยควรปรึกษาแพทย์ครับ',
    },
  },
  {
    id: 'dbp',
    code: 'Diastolic BP',
    nameTh: 'ความดันโลหิตตัวล่าง',
    nameEn: 'Diastolic Blood Pressure',
    category: 'thyroid_vitals',
    unit: 'mmHg',
    step: '1',
    placeholder: 'เช่น 76',
    referenceText: {
      male: '< 80 mmHg',
      female: '< 80 mmHg',
    },
    medicalSource: 'ACC/AHA & สมาคมความดันโลหิตสูงแห่งประเทศไทย',
    shortDescription: 'แรงดันเลือดขณะหัวใจคลายตัว ค่าปกติที่เหมาะสมควรต่ำกว่า 80 mmHg (เกณฑ์วินิจฉัยความดันสูง ≥90 mmHg)',
    scaleMin: 40,
    scaleMax: 130,
    getZones: () => [
      { from: 40, to: 60, severity: 'low', label: 'ต่ำ' },
      { from: 60, to: 80, severity: 'normal', label: 'ปกติ' },
      { from: 80, to: 90, severity: 'borderline', label: 'ค่อนข้างสูง' },
      { from: 90, to: 130, severity: 'high', label: 'สูง' },
    ],
    getRules: () => [
      { max: 60, severity: 'low', statusLabel: 'ค่อนข้างต่ำ', templateKey: 'low' },
      { min: 60, max: 80, severity: 'normal', statusLabel: 'ปกติ / เหมาะสม', templateKey: 'normal' },
      { min: 80, max: 90, severity: 'borderline', statusLabel: 'เริ่มสูง / ค่อนข้างสูง', templateKey: 'borderline_high' },
      { min: 90, max: 120, severity: 'high', statusLabel: 'ความดันโลหิตสูง', templateKey: 'high' },
      { min: 120, severity: 'critical', statusLabel: 'ความดันสูงวิกฤต (ควรพบแพทย์ทันที)', templateKey: 'critical_high' },
    ],
    defaultAdvices: {
      normal:
        'ความดันโลหิตตัวล่างอยู่ในเกณฑ์ปกติ (<80 mmHg) แสดงว่าหลอดเลือดมีความยืดหยุ่นดี แนะนำให้ดูแลสุขภาพและการพักผ่อนให้สมดุลต่อเนื่องครับ',
      borderline_high:
        'ความดันโลหิตตัวล่างค่อนข้างสูงเล็กน้อย (80–89 mmHg) มักสัมพันธ์กับความเครียด การพักผ่อนน้อย หรือการทานอาหารเค็ม แนะนำให้วัดซ้ำตอนพักผ่อน ลดอาหารรสจัด/เค็ม ออกกำลังกายสม่ำเสมอ และนอนหลับให้ครบ 7–8 ชั่วโมงครับ',
      high:
        'ความดันโลหิตตัวล่างสูง (≥90 mmHg) แนะนำให้วัดความดันติดตามที่บ้านอย่างสม่ำเสมอและนำค่าเข้าพบแพทย์เพื่อประเมินร่วมกับความดันตัวบน รวมถึงลดเค็ม ลดน้ำหนักหากเกินเกณฑ์ และงดสูบบุหรี่ครับ',
      critical_high:
        'ความดันโลหิตตัวล่างสูงมาก (≥120 mmHg) ควรพบแพทย์โดยเร็วเพื่อตรวจประเมินและควบคุมความดันโลหิตอย่างปลอดภัยครับ',
      low:
        'ความดันโลหิตตัวล่างค่อนข้างต่ำ (<60 mmHg) หากไม่มีอาการมึนงงหรือหน้ามืดถือว่าไม่น่ากังวล แนะนำให้ดื่มน้ำให้เพียงพอและลุกเปลี่ยนท่าอย่างค่อยเป็นค่อยไปครับ',
    },
  },
];

export function interpretLabValue(
  lab: LabDefinition,
  rawValue: string,
  sex: PatientSex,
  templateOverrides?: Partial<Record<string, Partial<Record<string, string>>>>
): InterpretedResult | null {
  const trimmed = rawValue.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  if (Number.isNaN(num)) return null;

  const rules = lab.getRules(sex);
  for (const rule of rules) {
    const minOk = rule.min === undefined || num >= rule.min;
    const maxOk =
      rule.max === undefined || (rule.isMaxInclusive ? num <= rule.max : num < rule.max);
    if (minOk && maxOk) {
      const overridden = templateOverrides?.[lab.id]?.[rule.templateKey];
      const fallbackAdvice =
        lab.defaultAdvices[rule.templateKey] ??
        lab.defaultAdvices.normal ??
        'แนะนำให้นำผลตรวจปรึกษาแพทย์เพื่อรับคำแนะนำเฉพาะบุคคลครับ';
      return {
        severity: rule.severity,
        statusLabel: rule.statusLabel,
        templateKey: rule.templateKey,
        defaultAdvice: overridden !== undefined ? overridden : fallbackAdvice,
      };
    }
  }

  return {
    severity: 'normal',
    statusLabel: 'ปกติ',
    templateKey: 'normal',
    defaultAdvice: lab.defaultAdvices.normal ?? '',
  };
}
