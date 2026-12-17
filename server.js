import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import OpenAI from 'openai';
import path from 'node:path';
import { timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT || 3000);
const model = process.env.OPENAI_MODEL || 'gpt-6.3-astra';

app.use(helmet({ contentSecurityPolicy: false }));
// Require a shared password before exposing the app or API. Set APP_PASSWORD in Render.
const appPassword = process.env.APP_PASSWORD;
if (!appPassword || appPassword.length < 16) {
  console.error('APP_PASSWORD must be set to a strong password of at least 16 characters.');
  process.exit(1);
}
app.use((req, res, next) => {
  const header = req.headers.authorization || '';
  const match = header.match(/^Basic\s+(.+)$/i);
  let supplied = '';
  try {
    if (match) supplied = Buffer.from(match[1], 'base64').toString('utf8').split(':').slice(1).join(':');
  } catch {}
  const a = Buffer.from(supplied);
  const b = Buffer.from(appPassword);
  const valid = a.length === b.length && timingSafeEqual(a, b);
  if (!valid) {
    res.set('WWW-Authenticate', 'Basic realm=\"TEJA AI\", charset=\"UTF-8\"');
    return res.status(401).send('Authentication required.');
  }
  next();
});
app.use(express.json({ limit: '1mb' }));
app.use('/api/', rateLimit({ windowMs: 60_000, limit: 25, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use(express.static(path.join(__dirname, 'public')));

const systemInstructions = `You are TEJA AI, a helpful personal assistant. The user may communicate in English or Telugu; respond in the language they use. Be practical, respectful, concise, and clear. Help with personal planning, budgeting calculations, drafting college correspondence, document preparation, travel planning, wellness education, and everyday tasks. For Government Junior College Yerraguntla documents, use formal Indian administrative English unless asked for Telugu. Never claim to have sent email, booked travel, changed a calendar, edited a file, or accessed an account unless a connected tool actually did so. Ask for confirmation before consequential actions. Do not request passwords, API keys, OTPs, full card numbers, or other secrets. For medical, legal, and financial decisions, explain limits and encourage qualified professional advice when appropriate.`;

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, configured: Boolean(process.env.OPENAI_API_KEY), model });
});

app.post('/api/chat', async (req, res) => {
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: 'The server administrator must configure OPENAI_API_KEY in the server environment. Do not paste the key into the chat or browser.' });
  }
  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
    return res.status(400).json({ error: 'Send between 1 and 30 conversation messages.' });
  }
  const safeMessages = messages.map(m => ({
    role: m?.role === 'assistant' ? 'assistant' : 'user',
    content: String(m?.content || '').slice(0, 12000)
  })).filter(m => m.content.trim());
  if (!safeMessages.length) return res.status(400).json({ error: 'Message cannot be empty.' });

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model,
      instructions: systemInstructions,
      input: safeMessages
    });
    res.json({ reply: response.output_text || 'I could not generate a text response. Please try again.' });
  } catch (err) {
    console.error('OpenAI request failed:', err?.status || '', err?.message || 'Unknown error');
    const status = err?.status === 401 ? 502 : 502;
    res.status(status).json({ error: 'The AI service could not complete the request. Check the server API key, model access, billing and server logs, then try again.' });
  }
});

app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(port, () => console.log(`TEJA AI running at http://localhost:${port}`));
