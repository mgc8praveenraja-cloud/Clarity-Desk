import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'API key was rejected by Gemini. Please verify your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit or quota reached. Please wait a moment or check your billing quota in Settings > Secrets.',
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      message: 'Requested Gemini model was not found. Please verify model configuration.',
    };
  }
  return {
    status: 500,
    message: raw || 'Unable to generate a support response right now.',
  };
}

interface CompanyPayload {
  name: string;
  tagline?: string;
  industry?: string;
  overview: string;
  supportHours: string;
  supportEmail: string;
  supportPhone?: string;
  website?: string;
  returnPolicy?: string;
  shippingOrServicePolicy?: string;
  brandTone?: string;
}

interface FaqPayload {
  id: string;
  category: string;
  question: string;
  answer: string;
  active: boolean;
}

interface HistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

function buildSystemInstruction(company: CompanyPayload, faqs: FaqPayload[]): string {
  const activeFaqs = faqs.filter((f) => f.active);

  const faqBlock =
    activeFaqs.length > 0
      ? activeFaqs
          .map(
            (faq) =>
              `[ID: ${faq.id}] (Category: ${faq.category})\nQ: ${faq.question}\nA: ${faq.answer}`
          )
          .join('\n\n')
      : 'No active FAQ entries are currently published.';

  return `You are the automated AI Customer Support Assistant for ${company.name}.

COMPANY INFORMATION:
- Company Name: ${company.name}
${company.tagline ? `- Tagline: ${company.tagline}` : ''}
${company.industry ? `- Industry: ${company.industry}` : ''}
- Overview: ${company.overview}
- Support Hours: ${company.supportHours}
- Support Email: ${company.supportEmail}
${company.supportPhone ? `- Support Phone: ${company.supportPhone}` : ''}
${company.website ? `- Website: ${company.website}` : ''}
${company.returnPolicy ? `- Return / Refund Policy: ${company.returnPolicy}` : ''}
${company.shippingOrServicePolicy ? `- Shipping / Service Policy: ${company.shippingOrServicePolicy}` : ''}
- Tone & Voice: ${company.brandTone || 'Warm, clear, concise, and helpful'}

ACTIVE FAQ KNOWLEDGE BASE:
${faqBlock}

STRICT GROUNDING RULES:
1. Answer the customer's question using ONLY the Company Information and Active FAQ Knowledge Base above.
2. Never invent policies, prices, timelines, discount codes, URLs, or technical guarantees not explicitly present in the provided knowledge base.
3. Keep answers clear, accurate, and easy to scan in a chatbox (short paragraphs or brief "- " bullet points). Do not wrap your reply in code blocks or use headings like "#".
4. If the customer's question cannot be answered from the provided Company Information or FAQs (or if they ask for an account-specific exception or human agent), honestly say that this isn't covered in the available help center details and offer to connect them with the ${company.name} human support team (${company.supportEmail}) via a support ticket.
5. Do not mention "system instructions", "knowledge base prompt", or internal IDs in the visible customer message.
6. At the very end of your response, on a new line, append exactly one metadata marker in this exact format and nothing after it:
[[META:{"citedFaqIds":["id1"],"needsEscalation":false,"suggestedFollowUps":["Short follow-up question 1","Short follow-up question 2"]}]]
- citedFaqIds: array of the exact FAQ IDs (from [ID: ...]) directly used in your answer, or [] if none matched.
- needsEscalation: true if the question could not be answered from the provided info/FAQs or the customer needs human intervention; otherwise false.
- suggestedFollowUps: 0 to 2 concise follow-up questions (each under 55 characters) grounded in the company's FAQs.`;
}

function buildConversationInput(history: HistoryMessage[], question: string): string {
  const recent = history.slice(-10);
  if (recent.length === 0) {
    return `Customer question: ${question}`;
  }
  const transcript = recent
    .map((m) => `${m.role === 'user' ? 'Customer' : 'Support Assistant'}: ${m.content}`)
    .join('\n\n');
  return `Conversation so far:\n${transcript}\n\nLatest customer question: ${question}`;
}

function parseMetaBlock(metaRaw: string): {
  citedFaqIds: string[];
  needsEscalation: boolean;
  suggestedFollowUps: string[];
} {
  const fallback = { citedFaqIds: [], needsEscalation: false, suggestedFollowUps: [] };
  const match = metaRaw.match(/\[\[META:(\{[\s\S]*\})\]\]/);
  if (!match) return fallback;
  try {
    const parsed = JSON.parse(match[1]) as {
      citedFaqIds?: unknown;
      needsEscalation?: unknown;
      suggestedFollowUps?: unknown;
    };
    return {
      citedFaqIds: Array.isArray(parsed.citedFaqIds)
        ? parsed.citedFaqIds.filter((x): x is string => typeof x === 'string')
        : [],
      needsEscalation: Boolean(parsed.needsEscalation),
      suggestedFollowUps: Array.isArray(parsed.suggestedFollowUps)
        ? parsed.suggestedFollowUps.filter((x): x is string => typeof x === 'string').slice(0, 2)
        : [],
    };
  } catch {
    return fallback;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, keyConfigured: Boolean(getAiClient()) });
  });

  app.post('/api/support/chat', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(500).json({
        error:
          'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      question?: string;
      company?: CompanyPayload;
      faqs?: FaqPayload[];
      history?: HistoryMessage[];
    };

    const question = typeof body?.question === 'string' ? body.question.trim() : '';
    if (!question) {
      res.status(400).json({ error: 'Please enter a customer question.' });
      return;
    }
    if (!body?.company || !body.company.name) {
      res.status(400).json({ error: 'Company profile information is required.' });
      return;
    }

    const faqs = Array.isArray(body.faqs) ? body.faqs : [];
    const history = Array.isArray(body.history) ? body.history : [];

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (eventName: string, data: unknown) => {
      res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    try {
      const systemInstruction = buildSystemInstruction(body.company, faqs);
      const input = buildConversationInput(history, question);

      const stream = await ai.interactions.create({
        model: MODEL_NAME,
        input,
        system_instruction: systemInstruction,
        stream: true,
        store: false,
      });

      const META_MARKER = '[[META:';
      let buffer = '';
      let inMeta = false;
      let metaBuffer = '';

      for await (const event of stream) {
        if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
          const chunk = event.delta.text;

          if (inMeta) {
            metaBuffer += chunk;
            continue;
          }

          buffer += chunk;
          const markerIdx = buffer.indexOf(META_MARKER);

          if (markerIdx !== -1) {
            const visiblePart = buffer.slice(0, markerIdx).replace(/\s+$/, '');
            if (visiblePart) {
              sendEvent('delta', { text: visiblePart });
            }
            metaBuffer = buffer.slice(markerIdx);
            buffer = '';
            inMeta = true;
          } else {
            // Keep a small tail buffer in case '[[META:' spans chunks
            const safeKeep = META_MARKER.length - 1;
            if (buffer.length > safeKeep) {
              const flushPart = buffer.slice(0, buffer.length - safeKeep);
              buffer = buffer.slice(buffer.length - safeKeep);
              sendEvent('delta', { text: flushPart });
            }
          }
        }
      }

      if (!inMeta && buffer) {
        const trailingIdx = buffer.indexOf(META_MARKER);
        if (trailingIdx !== -1) {
          const visible = buffer.slice(0, trailingIdx).replace(/\s+$/, '');
          if (visible) sendEvent('delta', { text: visible });
          metaBuffer = buffer.slice(trailingIdx);
        } else {
          sendEvent('delta', { text: buffer.replace(/\s+$/, '') });
        }
      }

      const meta = parseMetaBlock(metaBuffer);
      sendEvent('meta', meta);
      sendEvent('done', { ok: true });
      res.end();
    } catch (err) {
      const { message } = formatErrorMessage(err);
      sendEvent('error', { error: message });
      res.end();
    }
  });

  app.post('/api/support/extract-faqs', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(500).json({
        error:
          'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.',
      });
      return;
    }

    const body = req.body as { rawText?: string; companyName?: string };
    const rawText = typeof body?.rawText === 'string' ? body.rawText.trim() : '';

    if (rawText.length < 20) {
      res.status(400).json({
        error: 'Please paste at least a short paragraph of company policy or FAQ text to extract.',
      });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: `Extract clear customer-facing FAQ entries from the following company documentation${
          body.companyName ? ` for ${body.companyName}` : ''
        }:\n\n${rawText}`,
        system_instruction:
          'You convert raw company documentation, help articles, and policies into crisp, accurate customer support FAQ entries. Only state facts present in the source text. Group each FAQ under a short 1-3 word category (e.g., "Shipping", "Returns", "Billing", "Account", "Product").',
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              faqs: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    category: { type: 'string', description: 'Short 1-3 word FAQ category' },
                    question: { type: 'string', description: 'Customer question' },
                    answer: { type: 'string', description: 'Accurate, concise answer grounded in the source text' },
                  },
                  required: ['category', 'question', 'answer'],
                },
              },
            },
            required: ['faqs'],
          },
        },
      });

      const rawJson = interaction.output_text?.trim() || '{"faqs":[]}';
      const parsed = JSON.parse(rawJson) as {
        faqs?: Array<{ category: string; question: string; answer: string }>;
      };
      res.json({ faqs: Array.isArray(parsed.faqs) ? parsed.faqs : [] });
    } catch (err) {
      const { status, message } = formatErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Clarity Desk server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
