import type { IncomingMessage, ServerResponse } from 'http';
import { askHealthQuestion, type AskHealthRequestPayload } from '../server/healthAiService';

interface VercelLikeRequest extends IncomingMessage {
  method?: string;
  body?: unknown;
}

interface VercelLikeResponse extends ServerResponse {
  status: (code: number) => VercelLikeResponse;
  json: (data: unknown) => void;
}

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  try {
    let payload: AskHealthRequestPayload;
    if (typeof req.body === 'string') {
      payload = JSON.parse(req.body) as AskHealthRequestPayload;
    } else if (req.body && typeof req.body === 'object') {
      payload = req.body as AskHealthRequestPayload;
    } else {
      payload = { question: '', sex: 'male' };
    }

    const result = await askHealthQuestion(payload);
    res.status(200).json(result);
  } catch (error) {
    const err = error as Error & { statusCode?: number; status?: number };
    const status = err.statusCode ?? err.status ?? 500;
    const message =
      err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อระบบ AI กรุณาลองใหม่อีกครั้ง';
    console.error('Vercel /api/ask-health error:', err);
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
  }
}
