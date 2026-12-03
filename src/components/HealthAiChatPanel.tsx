import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { PatientSex } from '../types/lab';
import { FilledLabSummaryItem } from './SummarySidebar';

interface GroundingSource {
  title: string;
  uri: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  sources?: GroundingSource[];
  usedSearchGrounding?: boolean;
  timestamp: string;
}

interface HealthAiChatPanelProps {
  sex: PatientSex;
  patientName: string;
  filledItems: FilledLabSummaryItem[];
  pendingQuestion: string | null;
  onClearPendingQuestion: () => void;
  onBackToLabs: () => void;
  onLoadSampleCase: () => void;
}

function renderFormattedInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-slate-700">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedMedicalAnswer({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed text-slate-800">
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={index} className="h-1.5" />;
        }

        if (/^[-*_]{3,}$/.test(line)) {
          return <hr key={index} className="my-2 border-slate-200" />;
        }

        if (/^#{1,4}\s+/.test(line)) {
          const cleanHeading = line.replace(/^#{1,4}\s+/, '').replace(/\*\*/g, '');
          return (
            <h4 key={index} className="text-sm font-semibold text-slate-900 pt-2 first:pt-0">
              {cleanHeading}
            </h4>
          );
        }

        if (line.startsWith('- ') || line.startsWith('* ')) {
          const content = line.slice(2);
          return (
            <div key={index} className="flex items-start gap-2 pl-1">
              <span className="text-teal-700 font-semibold mt-0.5" aria-hidden="true">
                •
              </span>
              <span className="flex-1">{renderFormattedInline(content)}</span>
            </div>
          );
        }

        const numberedMatch = line.match(/^(\d+\.)\s+(.*)$/);
        if (numberedMatch) {
          return (
            <div key={index} className="flex items-start gap-2 pl-1">
              <span className="font-mono text-xs font-semibold text-teal-700 mt-1 shrink-0">
                {numberedMatch[1]}
              </span>
              <span className="flex-1">{renderFormattedInline(numberedMatch[2])}</span>
            </div>
          );
        }

        return <p key={index}>{renderFormattedInline(line)}</p>;
      })}
    </div>
  );
}

function stripMarkdownForPatientCopy(text: string): string {
  return text
    .replace(/^[-*_]{3,}$/gm, '')
    .replace(/^#{1,4}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^\*\s+/gm, '- ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const QUICK_PATIENT_QUESTIONS = [
  'ช่วยสรุปผลตรวจทั้งหมดที่กรอกไว้ด้วยภาษาที่เข้าใจง่ายสำหรับอธิบายให้คนไข้ฟังหน่อย',
  'จากผลตรวจที่มี คนไข้ควรปรับอาหารหรือหลีกเลี่ยงอะไรเป็นพิเศษบ้าง?',
  'ค่าไหนบ้างที่เริ่มผิดปกติหรือต้องเฝ้าระวัง และควรนัดตรวจติดตามซ้ำเมื่อไหร่?',
  'คนไข้ถามว่าค่าไขมันหรือน้ำตาลระดับนี้ต้องเริ่มทานยาเลยไหม หรือปรับพฤติกรรมก่อนได้?',
];

export const HealthAiChatPanel: React.FC<HealthAiChatPanelProps> = ({
  sex,
  patientName,
  filledItems,
  pendingQuestion,
  onClearPendingQuestion,
  onBackToLabs,
  onLoadSampleCase,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [includeLabs, setIncludeLabs] = useState(true);
  const [useWebSearch, setUseWebSearch] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (pendingQuestion) {
      setInput(pendingQuestion);
      onClearPendingQuestion();
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 50);
    }
  }, [pendingQuestion, onClearPendingQuestion]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, isLoading]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    setErrorMsg(null);
    const nowTime = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: nowTime,
    };

    const modelId = `model_${Date.now() + 1}`;
    const priorHistory = messages.map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const labPayload = filledItems.map((item) => ({
        code: item.lab.code,
        nameTh: item.lab.nameTh,
        value: item.entry.value.trim(),
        unit: item.lab.unit,
        referenceRange:
          sex === 'male' ? item.lab.referenceText.male : item.lab.referenceText.female,
        statusLabel: item.interpreted.statusLabel,
        severity: item.interpreted.severity,
      }));

      const res = await fetch('/api/ask-health', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          sex,
          patientName,
          includeLabs,
          useWebSearch,
          stream: true,
          labResults: labPayload,
          history: priorHistory,
        }),
      });

      const contentType = res.headers.get('content-type') || '';

      if (contentType.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let modelCreated = false;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split('\n\n');
          buffer = lines.pop() ?? '';

          for (const block of lines) {
            const dataLine = block
              .split('\n')
              .find((l) => l.startsWith('data: '));
            if (!dataLine) continue;

            const jsonStr = dataLine.slice(6);
            const evt = JSON.parse(jsonStr) as {
              type: 'chunk' | 'done' | 'error';
              text?: string;
              sources?: GroundingSource[];
              usedSearchGrounding?: boolean;
              error?: string;
            };

            if (evt.type === 'error') {
              throw new Error(evt.error || 'เกิดข้อผิดพลาดในการสร้างคำตอบ');
            }

            if (evt.type === 'chunk' && evt.text) {
              accumulated += evt.text;
              if (!modelCreated) {
                modelCreated = true;
                setMessages((prev) => [
                  ...prev,
                  {
                    id: modelId,
                    role: 'model',
                    text: accumulated,
                    timestamp: new Date().toLocaleTimeString('th-TH', {
                      hour: '2-digit',
                      minute: '2-digit',
                    }),
                  },
                ]);
              } else {
                setMessages((prev) =>
                  prev.map((m) => (m.id === modelId ? { ...m, text: accumulated } : m))
                );
              }
            }

            if (evt.type === 'done') {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === modelId
                    ? {
                        ...m,
                        sources: evt.sources ?? [],
                        usedSearchGrounding: evt.usedSearchGrounding,
                      }
                    : m
                )
              );
            }
          }
        }

        if (!modelCreated) {
          throw new Error('ไม่สามารถรับคำตอบจากระบบ AI ได้ในขณะนี้');
        }
      } else {
        const data = (await res.json()) as {
          answer?: string;
          sources?: GroundingSource[];
          usedSearchGrounding?: boolean;
          error?: string;
        };

        if (!res.ok || !data.answer) {
          throw new Error(data.error || 'ไม่สามารถรับคำตอบจากระบบ AI ได้ในขณะนี้');
        }

        setMessages((prev) => [
          ...prev,
          {
            id: modelId,
            role: 'model',
            text: data.answer!,
            sources: data.sources ?? [],
            usedSearchGrounding: data.usedSearchGrounding,
            timestamp: new Date().toLocaleTimeString('th-TH', {
              hour: '2-digit',
              minute: '2-digit',
            }),
          },
        ]);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง';
      setErrorMsg(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendQuestion(input);
    }
  };

  const handleCopyAnswer = async (msg: ChatMessage) => {
    const cleanText = stripMarkdownForPatientCopy(msg.text);
    try {
      await navigator.clipboard.writeText(cleanText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = cleanText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(msg.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
      {/* Main AI Q&A Panel */}
      <section className="min-w-0 bg-white rounded-xl border border-slate-200 flex flex-col min-h-[600px] max-h-[78vh]">
        {/* Top Context & Options Bar */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              ถาม AI สุขภาพ (อ้างอิงตามผลตรวจและเกณฑ์แพทย์)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              พิมพ์คำถามที่คนไข้สงสัยหรือขอคำอธิบายเฉพาะทาง แล้วคัดลอกคำตอบไปใช้แนะนำต่อได้ทันที
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setErrorMsg(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>เริ่มบทสนทนาใหม่</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBackToLabs}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-medium text-slate-700 hover:bg-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>กลับหน้ากรอกผลตรวจ</span>
            </button>
          </div>
        </div>

        {/* Grounding Options Strip */}
        <div className="px-5 py-2.5 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-700">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeLabs}
              onChange={(e) => setIncludeLabs(e.target.checked)}
              className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <span>
              อ้างอิงค่าผลตรวจที่กรอกไว้ ({filledItems.length} รายการ · เพศ
              {sex === 'male' ? 'ชาย' : 'หญิง'})
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={useWebSearch}
              onChange={(e) => setUseWebSearch(e.target.checked)}
              className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <span>ค้นหาข้อมูลอ้างอิงเพิ่มเติมจากเว็บ (Google Search)</span>
          </label>
        </div>

        {/* Conversation Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {messages.length === 0 ? (
            <div className="max-w-2xl mx-auto py-4 space-y-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5">
                <h3 className="text-sm font-semibold text-slate-900">
                  พร้อมตอบคำถามสุขภาพเฉพาะรายจากผลตรวจจริง
                </h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  คุณสามารถพิมพ์คำถามที่คนไข้สอบถามเข้ามา เช่น เรื่องอาหารที่ทานได้/ควรงด ความหมายของค่าเลือดที่สูงหรือต่ำเล็กน้อย
                  ความสัมพันธ์ระหว่างหลายค่า (เช่น FBS กับ HbA1c หรือ Creatinine กับ eGFR) หรือแนวทางปฏิบัติตัวก่อนพบแพทย์
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-600 mb-2.5">
                  ตัวอย่างคำถามที่ใช้บ่อย (คลิกเพื่อถามทันที):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {QUICK_PATIENT_QUESTIONS.map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => void sendQuestion(q)}
                      className="text-left p-3 rounded-lg border border-slate-200 bg-white hover:border-teal-600 hover:bg-teal-50/30 transition-colors text-xs leading-relaxed text-slate-700 cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                {msg.role === 'user' ? (
                  <div className="max-w-[85%] rounded-xl bg-slate-900 text-white px-4 py-3 text-sm leading-relaxed">
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    <div className="mt-1 text-[11px] text-slate-300 text-right font-mono tabular-nums">
                      {msg.timestamp}
                    </div>
                  </div>
                ) : (
                  <div className="w-full max-w-[95%] rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                    <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-200/80">
                      <span className="text-xs font-semibold text-teal-800">
                        คำแนะนำจากผู้ช่วย AI คลินิก
                        <span className="font-normal text-slate-500 ml-2 font-mono tabular-nums">
                          {msg.timestamp}
                          {msg.usedSearchGrounding ? ' · ค้นหาข้อมูลอ้างอิงแล้ว' : ''}
                        </span>
                      </span>

                      <button
                        type="button"
                        onClick={() => handleCopyAnswer(msg)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          copiedId === msg.id
                            ? 'bg-emerald-600 text-white'
                            : 'bg-teal-700 text-white hover:bg-teal-800'
                        }`}
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>คัดลอกคำตอบแล้ว</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>คัดลอกคำตอบ</span>
                          </>
                        )}
                      </button>
                    </div>

                    <FormattedMedicalAnswer text={msg.text} />

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-slate-200/80">
                        <p className="text-[11px] font-medium text-slate-500 mb-1.5">
                          แหล่งข้อมูลอ้างอิงเพิ่มเติม:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {msg.sources.map((src, sIdx) => (
                            <a
                              key={sIdx}
                              href={src.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-teal-700 hover:text-teal-900 underline underline-offset-2 max-w-[260px] truncate"
                              title={src.title}
                            >
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              <span className="truncate">{src.title}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}

          {isLoading && (
            <div className="flex items-center gap-2.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 w-fit">
              <Loader2 className="w-4 h-4 animate-spin text-teal-700" />
              <span>กำลังวิเคราะห์คำถามร่วมกับผลตรวจและมาตรฐานทางการแพทย์...</span>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 flex items-start gap-2.5 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <p className="font-semibold">ไม่สามารถสร้างคำตอบได้</p>
                <p className="mt-0.5">{errorMsg}</p>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleFormSubmit} className="p-4 border-t border-slate-200 bg-white rounded-b-xl">
          <div className="flex items-end gap-2.5">
            <textarea
              ref={textareaRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="พิมพ์คำถามสุขภาพของคนไข้ที่นี่ (เช่น คนไข้ค่าไขมัน LDL 142 กินไข่ได้วันละกี่ฟอง? หรือกด Enter เพื่อส่ง)"
              className="flex-1 rounded-lg border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15 resize-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              <span>ถาม AI</span>
            </button>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            ข้อมูลจาก AI ใช้เพื่อประกอบการอธิบายสุขภาพเบื้องต้นตามเกณฑ์มาตรฐาน ควรใช้ควบคู่กับดุลยพินิจของแพทย์เสมอ
          </p>
        </form>
      </section>

      {/* Right Context Sidebar: Shows exact lab values attached to AI */}
      <aside className="bg-white rounded-xl border border-slate-200 p-5 sticky top-6">
        <div className="pb-3 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900">
            ผลตรวจที่ใช้เป็นข้อมูลอ้างอิงให้ AI
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {patientName.trim() ? `${patientName.trim()} · ` : ''}
            เพศ{sex === 'male' ? 'ชาย' : 'หญิง'}
          </p>
        </div>

        {filledItems.length > 0 ? (
          <div className="mt-3 space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
            {filledItems.map((item) => {
              const statusColor =
                item.interpreted.severity === 'normal'
                  ? 'text-emerald-700'
                  : item.interpreted.severity === 'borderline' || item.interpreted.severity === 'low'
                    ? 'text-amber-700'
                    : 'text-rose-700';

              return (
                <div
                  key={item.lab.id}
                  className="py-2 border-b border-slate-100 last:border-b-0 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {item.lab.nameTh} ({item.lab.code})
                    </div>
                    <div className={`text-[11px] mt-0.5 ${statusColor}`}>
                      {item.interpreted.statusLabel}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs font-semibold tabular-nums text-slate-900">
                      {item.entry.value} {item.lab.unit}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center">
            <p className="text-xs text-slate-600 leading-relaxed">
              ยังไม่ได้กรอกผลตรวจในหน้าหลัก คุณยังสามารถถามคำถามสุขภาพทั่วไปกับ AI ได้ หรือกลับไปกรอกค่าผลตรวจเพื่อให้อ้างอิงเฉพาะบุคคล
            </p>
            <div className="mt-3 flex flex-col gap-2">
              <button
                type="button"
                onClick={onBackToLabs}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
              >
                ไปกรอกค่าผลตรวจ
              </button>
              <button
                type="button"
                onClick={onLoadSampleCase}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                <span>ลองใส่ค่าตรวจตัวอย่าง</span>
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
