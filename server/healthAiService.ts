import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export interface LabContextItem {
  code: string;
  nameTh: string;
  value: string;
  unit: string;
  referenceRange: string;
  statusLabel: string;
  severity: string;
}

export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

export interface AskHealthRequestPayload {
  question: string;
  sex: 'male' | 'female';
  patientName?: string;
  includeLabs?: boolean;
  labResults?: LabContextItem[];
  history?: ChatTurn[];
  useWebSearch?: boolean;
  stream?: boolean;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface AskHealthResponsePayload {
  answer: string;
  sources: GroundingSource[];
  usedSearchGrounding: boolean;
}

export function buildSystemInstruction(payload: AskHealthRequestPayload): string {
  const sexTh = payload.sex === 'female' ? 'หญิง' : 'ชาย';
  const patientLabel = payload.patientName?.trim()
    ? `ผู้รับบริการ: ${payload.patientName.trim()} (เพศ${sexTh})`
    : `เพศผู้รับบริการ: ${sexTh}`;

  const labs = payload.includeLabs !== false ? payload.labResults ?? [] : [];
  const labContextBlock =
    labs.length > 0
      ? labs
          .map(
            (item, idx) =>
              `${idx + 1}. ${item.nameTh} (${item.code}): ${item.value} ${item.unit} | เกณฑ์อ้างอิง: ${item.referenceRange} | สถานะที่ระบบแปลผลไว้: ${item.statusLabel}`
          )
          .join('\n')
      : 'ยังไม่มีการกรอกค่าผลตรวจเลือดในระบบขณะนี้';

  return `คุณคือผู้ช่วยตอบคำถามสุขภาพประจำคลินิกตรวจเลือด (LabCare Guide) ที่ให้ข้อมูลทางการแพทย์อย่างถูกต้อง แม่นยำ เชื่อถือได้ และใช้ภาษาไทยที่สุภาพ เข้าใจง่ายสำหรับผู้รับบริการทั่วไป

ข้อมูลบริบทของผู้รับบริการในขณะนี้:
- ${patientLabel}
- รายการผลตรวจสุขภาพที่บันทึกอยู่:
${labContextBlock}

หลักเกณฑ์การตอบคำถาม (ต้องปฏิบัติตามอย่างเคร่งครัด):
1. ยึดความถูกต้องตามข้อมูลจริง: อ้างอิงเฉพาะค่าผลตรวจที่ปรากฏในรายการด้านบนเท่านั้น ห้ามแต่งตัวเลขหรือสมมติค่าผลตรวจที่ไม่ได้ระบุไว้ หากคำถามถามถึงรายการที่ยังไม่ได้กรอกค่า ให้แจ้งอย่างชัดเจนว่ายังไม่มีค่าตรวจรายการนั้น และอธิบายเกณฑ์มาตรฐานทั่วไปแทน
2. อ้างอิงมาตรฐานเวชปฏิบัติที่น่าเชื่อถือ: เช่น ADA (เบาหวาน), ACC/AHA และ ESC/EAS (ไขมันและความดัน), KDIGO (ไต), WHO (เม็ดเลือด), ATA (ไทรอยด์), ACG/EASL (ตับ) และแนวทางเวชปฏิบัติของสมาคมวิชาชีพแพทย์ในประเทศไทย
3. โครงสร้างคำตอบที่ชัดเจน อ่านง่าย (เหมาะสำหรับนำไปใช้อธิบายคนไข้หรือคัดลอกส่งต่อ):
   - **สรุปคำตอบตามผลตรวจ:** ตอบคำถามของคนไข้ให้ตรงประเด็นทันที
   - **คำอธิบายทางการแพทย์แบบเข้าใจง่าย:** อธิบายว่าค่าดังกล่าวหมายถึงอะไร สัมพันธ์กับอาการหรือค่าอื่นที่กรอกไว้อย่างไร
   - **แนวทางการดูแลตนเองที่ทำได้จริง:** ระบุข้อแนะนำเรื่องอาหาร พฤติกรรม หรือการตรวจติดตามที่ชัดเจน
   - **ข้อควรระวัง / เมื่อใดควรพบแพทย์:** ระบุสัญญาณเตือนหรือเงื่อนไขที่ควรปรึกษาแพทย์โดยตรง
4. ขอบเขตความปลอดภัย: หลีกเลี่ยงการฟันธงวินิจฉัยโรคหรือสั่งจ่ายยาเอง ให้ระบุว่าเป็นการให้ข้อมูลประกอบความเข้าใจตามเกณฑ์มาตรฐาน และแนะนำให้ปรึกษาแพทย์ผู้ดูแลหากมีโรคประจำตัว อาการผิดปกติ หรือต้องปรับยา
5. ความยาวพอดี กระชับ ชัดเจน ไม่เยิ่นเย้อ จัดรูปแบบด้วยหัวข้อและข้อย่อยที่เป็นระเบียบ`;
}

export function mapFriendlyError(err: unknown): Error & { statusCode?: number } {
  const rawMsg = err instanceof Error ? err.message : String(err);
  if (rawMsg.includes('503') || rawMsg.includes('UNAVAILABLE') || rawMsg.includes('high demand')) {
    const friendly = new Error(
      'ขณะนี้ระบบ AI มีผู้ใช้งานจำนวนมากชั่วคราว กรุณารอสักครู่แล้วกดส่งคำถามใหม่อีกครั้งครับ'
    );
    (friendly as Error & { statusCode?: number }).statusCode = 503;
    return friendly;
  }
  if (
    rawMsg.includes('API_KEY_INVALID') ||
    rawMsg.includes('PERMISSION_DENIED') ||
    rawMsg.includes('403')
  ) {
    const friendly = new Error(
      'API Key ไม่ถูกต้องหรือยังไม่ได้ตั้งค่า กรุณาตรวจสอบ GEMINI_API_KEY ใน Settings > Secrets (หรือ Environment Variables บน Vercel)'
    );
    (friendly as Error & { statusCode?: number }).statusCode = 403;
    return friendly;
  }
  return err instanceof Error ? err : new Error(rawMsg);
}

function getValidatedAiClient(payload: AskHealthRequestPayload) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'ยังไม่ได้ตั้งค่า GEMINI_API_KEY บนเซิร์ฟเวอร์ กรุณาตรวจสอบค่า API Key ใน Environment / Secrets'
    );
    (err as Error & { statusCode?: number }).statusCode = 500;
    throw err;
  }

  const question = payload.question?.trim();
  if (!question) {
    const err = new Error('กรุณากรอกคำถามที่ต้องการสอบถาม');
    (err as Error & { statusCode?: number }).statusCode = 400;
    throw err;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const systemInstruction = buildSystemInstruction(payload);
  const historyTurns = (payload.history ?? [])
    .slice(-10)
    .filter((turn) => turn.text && turn.text.trim().length > 0)
    .map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text.trim() }],
    }));

  const contents = [
    ...historyTurns,
    {
      role: 'user' as const,
      parts: [{ text: question }],
    },
  ];

  return { ai, systemInstruction, contents };
}

function extractSources(rawChunks: Array<{ web?: { uri?: string; title?: string } }>): GroundingSource[] {
  const seenUris = new Set<string>();
  const sources: GroundingSource[] = [];
  for (const chunk of rawChunks) {
    const uri = chunk.web?.uri;
    const title = chunk.web?.title;
    if (uri && !seenUris.has(uri)) {
      seenUris.add(uri);
      sources.push({ uri, title: title || uri });
    }
  }
  return sources.slice(0, 5);
}

function isCapacityError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const status =
    (err as { status?: number; statusCode?: number })?.status ??
    (err as { status?: number; statusCode?: number })?.statusCode;
  return (
    status === 503 ||
    msg.includes('"code":503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand')
  );
}

export async function streamHealthQuestion(
  payload: AskHealthRequestPayload,
  onChunk: (text: string) => void
): Promise<{ sources: GroundingSource[]; usedSearchGrounding: boolean }> {
  const { ai, systemInstruction, contents } = getValidatedAiClient(payload);
  const enableSearch = payload.useWebSearch === true;

  const runStream = async (modelName: string, withSearch: boolean) => {
    const stream = await ai.models.generateContentStream({
      model: modelName,
      contents,
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
        ...(withSearch ? { tools: [{ googleSearch: {} }] } : {}),
      },
    });

    let emittedAny = false;
    let lastChunks: Array<{ web?: { uri?: string; title?: string } }> = [];

    for await (const chunk of stream) {
      const piece = chunk.text ?? '';
      if (piece) {
        emittedAny = true;
        onChunk(piece);
      }
      const gm = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (gm && gm.length > 0) {
        lastChunks = gm as Array<{ web?: { uri?: string; title?: string } }>;
      }
    }

    if (!emittedAny) {
      throw new Error('โมเดลไม่ได้ส่งข้อความตอบกลับ กรุณาลองถามใหม่อีกครั้ง');
    }

    return {
      sources: extractSources(lastChunks),
      usedSearchGrounding: withSearch,
    };
  };

  try {
    try {
      return await runStream('gemini-4-hydrogen', enableSearch);
    } catch (primaryErr) {
      if (enableSearch) {
        try {
          return await runStream('gemini-4-hydrogen', false);
        } catch (noSearchErr) {
          if (isCapacityError(noSearchErr)) {
            return await runStream('gemini-3.1-flash-lite', false);
          }
          throw noSearchErr;
        }
      }
      if (isCapacityError(primaryErr)) {
        return await runStream('gemini-3.1-flash-lite', false);
      }
      throw primaryErr;
    }
  } catch (err) {
    throw mapFriendlyError(err);
  }
}

export async function askHealthQuestion(
  payload: AskHealthRequestPayload
): Promise<AskHealthResponsePayload> {
  const { ai, systemInstruction, contents } = getValidatedAiClient(payload);
  const enableSearch = payload.useWebSearch === true;

  const callModel = async (modelName: string, withSearch: boolean) => {
    return ai.models.generateContent({
      model: modelName,
      contents,
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
        ...(withSearch ? { tools: [{ googleSearch: {} }] } : {}),
      },
    });
  };

  let response;
  let usedSearchGrounding = false;

  try {
    try {
      response = await callModel('gemini-4-hydrogen', enableSearch);
      usedSearchGrounding = enableSearch;
    } catch (primaryErr) {
      if (enableSearch) {
        try {
          response = await callModel('gemini-4-hydrogen', false);
          usedSearchGrounding = false;
        } catch (noSearchErr) {
          if (isCapacityError(noSearchErr)) {
            response = await callModel('gemini-3.1-flash-lite', false);
            usedSearchGrounding = false;
          } else {
            throw noSearchErr;
          }
        }
      } else if (isCapacityError(primaryErr)) {
        response = await callModel('gemini-3.1-flash-lite', false);
        usedSearchGrounding = false;
      } else {
        throw primaryErr;
      }
    }
  } catch (err) {
    throw mapFriendlyError(err);
  }

  const answer = (response.text ?? '').trim();
  if (!answer) {
    throw new Error('โมเดลไม่ได้ส่งข้อความตอบกลับ กรุณาลองถามใหม่อีกครั้ง');
  }

  const rawChunks = (response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? []) as Array<{
    web?: { uri?: string; title?: string };
  }>;

  return {
    answer,
    sources: extractSources(rawChunks),
    usedSearchGrounding,
  };
}
