import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import type { IncomingMessage, ServerResponse } from 'http';

interface LabContextItem {
  code: string;
  nameTh: string;
  value: string;
  unit: string;
  referenceRange: string;
  statusLabel: string;
  severity: string;
}

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

interface AskHealthRequestPayload {
  question: string;
  sex: 'male' | 'female';
  patientName?: string;
  includeLabs?: boolean;
  labResults?: LabContextItem[];
  history?: ChatTurn[];
  useWebSearch?: boolean;
  stream?: boolean;
}

interface GroundingSource {
  title: string;
  uri: string;
}

interface VercelLikeRequest extends IncomingMessage {
  method?: string;
  body?: unknown;
}

interface VercelLikeResponse extends ServerResponse {
  status: (code: number) => VercelLikeResponse;
  json: (data: unknown) => void;
}

function buildSystemInstruction(payload: AskHealthRequestPayload): string {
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

function mapFriendlyErrorMessage(err: unknown): { status: number; message: string } {
  const rawMsg = err instanceof Error ? err.message : String(err);
  if (rawMsg.includes('503') || rawMsg.includes('UNAVAILABLE') || rawMsg.includes('high demand')) {
    return {
      status: 503,
      message: 'ขณะนี้ระบบ AI มีผู้ใช้งานจำนวนมากชั่วคราว กรุณารอสักครู่แล้วกดส่งคำถามใหม่อีกครั้งครับ',
    };
  }
  if (
    rawMsg.includes('API_KEY_INVALID') ||
    rawMsg.includes('PERMISSION_DENIED') ||
    rawMsg.includes('403')
  ) {
    return {
      status: 403,
      message:
        'API Key ไม่ถูกต้องหรือยังไม่ได้ตั้งค่า กรุณาตรวจสอบ GEMINI_API_KEY ใน Environment Variables ของ Vercel',
    };
  }
  const statusCode = (err as { statusCode?: number; status?: number })?.statusCode ?? 500;
  return {
    status: statusCode >= 400 && statusCode < 600 ? statusCode : 500,
    message: rawMsg || 'เกิดข้อผิดพลาดในการเชื่อมต่อระบบ AI กรุณาลองใหม่อีกครั้ง',
  };
}

function extractSources(
  rawChunks: Array<{ web?: { uri?: string; title?: string } }>
): GroundingSource[] {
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

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  let payload: AskHealthRequestPayload;
  try {
    if (typeof req.body === 'string') {
      payload = JSON.parse(req.body) as AskHealthRequestPayload;
    } else if (req.body && typeof req.body === 'object') {
      payload = req.body as AskHealthRequestPayload;
    } else {
      payload = { question: '', sex: 'male' };
    }
  } catch {
    res.status(400).json({ error: 'รูปแบบข้อมูลคำขอไม่ถูกต้อง' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    res.status(500).json({
      error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY บนเซิร์ฟเวอร์ กรุณาเพิ่มค่าใน Environment Variables ของ Vercel',
    });
    return;
  }

  const question = payload.question?.trim();
  if (!question) {
    res.status(400).json({ error: 'กรุณากรอกคำถามที่ต้องการสอบถาม' });
    return;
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

  const enableSearch = payload.useWebSearch === true;

  const isCapacityError = (err: unknown): boolean => {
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
  };

  if (payload.stream) {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');

    const runStream = async (modelName: string, withSearch: boolean) => {
      const stream = await ai.models.generateContentStream({
        model: modelName,
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          ...(withSearch ? { tools: [{ googleSearch: {} }] } : {}),
        },
      });

      let emitted = false;
      let lastChunks: Array<{ web?: { uri?: string; title?: string } }> = [];

      for await (const chunk of stream) {
        const piece = chunk.text ?? '';
        if (piece) {
          emitted = true;
          res.write(`data: ${JSON.stringify({ type: 'chunk', text: piece })}\n\n`);
        }
        const gm = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (gm && gm.length > 0) {
          lastChunks = gm as Array<{ web?: { uri?: string; title?: string } }>;
        }
      }

      if (!emitted) {
        throw new Error('โมเดลไม่ได้ส่งข้อความตอบกลับ กรุณาลองถามใหม่อีกครั้ง');
      }

      res.write(
        `data: ${JSON.stringify({
          type: 'done',
          sources: extractSources(lastChunks),
          usedSearchGrounding: withSearch,
        })}\n\n`
      );
      res.end();
    };

    try {
      try {
        await runStream('gemini-4-hydrogen', enableSearch);
      } catch (primaryErr) {
        if (enableSearch) {
          try {
            await runStream('gemini-4-hydrogen', false);
          } catch (noSearchErr) {
            if (isCapacityError(noSearchErr)) {
              await runStream('gemini-3.1-flash-lite', false);
            } else {
              throw noSearchErr;
            }
          }
        } else if (isCapacityError(primaryErr)) {
          await runStream('gemini-3.1-flash-lite', false);
        } else {
          throw primaryErr;
        }
      }
    } catch (err) {
      const mapped = mapFriendlyErrorMessage(err);
      res.write(`data: ${JSON.stringify({ type: 'error', error: mapped.message })}\n\n`);
      res.end();
    }
    return;
  }

  try {
    const callModel = (modelName: string, withSearch: boolean) =>
      ai.models.generateContent({
        model: modelName,
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          ...(withSearch ? { tools: [{ googleSearch: {} }] } : {}),
        },
      });

    let response;
    let usedSearchGrounding = false;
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

    const answer = (response.text ?? '').trim();
    if (!answer) {
      res.status(502).json({ error: 'โมเดลไม่ได้ส่งข้อความตอบกลับ กรุณาลองถามใหม่อีกครั้ง' });
      return;
    }

    const rawChunks = (response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? []) as Array<{
      web?: { uri?: string; title?: string };
    }>;
    res.status(200).json({
      answer,
      sources: extractSources(rawChunks),
      usedSearchGrounding,
    });
  } catch (err) {
    const mapped = mapFriendlyErrorMessage(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
}
