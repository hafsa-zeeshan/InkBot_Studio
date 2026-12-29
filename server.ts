import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initialiser for Gemini AI SDK
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured on the server.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Health Check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    brand: 'InkBot Studio',
    runtime: 'express',
    configured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// API Route: Copy Generation
app.post('/api/generate', async (req, res) => {
  try {
    const {
      prompt,
      templateTitle = 'General Copywriting',
      tone = 'luxury',
      category = 'marketing',
      targetAudience = '',
      keywords = [],
      voiceKeywords = [],
      avoidWords = [],
      approxWords = 250,
      brandVoiceName = 'InkBot Signature',
      brandVoiceDescription = '',
      includeCallToAction = true,
    } = req.body ?? {};

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({ error: 'A valid text prompt is required.' });
    }

    const ai = getGeminiClient();
    const safeWords = Math.min(1200, Math.max(50, Math.round(Number(approxWords) || 250)));
    const safeKeywords = Array.isArray(keywords)
      ? keywords.filter((k): k is string => typeof k === 'string' && k.trim().length > 0).slice(0, 20)
      : [];
    const safeVoiceKeywords = Array.isArray(voiceKeywords)
      ? voiceKeywords.filter((k): k is string => typeof k === 'string' && k.trim().length > 0).slice(0, 20)
      : [];
    const safeAvoidWords = Array.isArray(avoidWords)
      ? avoidWords.filter((w): w is string => typeof w === 'string' && w.trim().length > 0).slice(0, 20)
      : [];
    const mergedKeywords = Array.from(new Set([...safeVoiceKeywords, ...safeKeywords]));

    const systemInstruction = `You are InkBot, a senior copywriter and editorial strategist in a refined writing studio.
Your writing is distinguished by clarity, cadence, emotional resonance, and concrete specificity.
Avoid generic buzzwords and clichés such as 'supercharge', 'empower', 'game-changer', 'unleash', or 'delve'.${
      brandVoiceDescription ? `\nBrand voice guidance: ${String(brandVoiceDescription).trim()}` : ''
    }${
      safeAvoidWords.length > 0 ? `\nStrictly avoid these words and phrases: ${safeAvoidWords.join(', ')}.` : ''
    }
${
  includeCallToAction !== false
    ? 'Close with a natural, crisp call to action fitting the format.'
    : 'End cleanly without a hard promotional call to action.'
}

Return strict JSON matching the requested schema with:
1. "content": The polished primary copy (target roughly ${safeWords} words).
2. "headlineVariations": 3 distinct, compelling alternative headlines or hooks.
3. "keyTakeaways": 3 concise highlight points.
4. "readabilityScore": An estimated reading ease score between 72 and 98.
5. "estimatedReadingTime": Short string such as "45 sec read" or "2 min read".`;

    const userInput = `Template Type: ${templateTitle} (${category})
Tone: ${tone}
Brand Voice: ${brandVoiceName}
Target Audience: ${String(targetAudience).trim() || 'Discerning general audience'}
Keywords to weave naturally: ${mergedKeywords.length > 0 ? mergedKeywords.join(', ') : 'None specified'}
Approximate length: ${safeWords} words

Brief:
${prompt.trim()}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: userInput,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            content: { type: 'string', description: 'The main polished copy text.' },
            headlineVariations: {
              type: 'array',
              items: { type: 'string' },
              description: '3 alternative headline variations.',
            },
            keyTakeaways: {
              type: 'array',
              items: { type: 'string' },
              description: '3 concise value highlights.',
            },
            readabilityScore: { type: 'number', description: 'Estimated reading ease score.' },
            estimatedReadingTime: { type: 'string', description: 'Short reading time estimate.' },
          },
          required: ['content', 'headlineVariations', 'keyTakeaways'],
        },
      },
    });

    const jsonText = interaction.output_text?.trim() || '{}';
    let result: Record<string, unknown>;
    try {
      result = JSON.parse(jsonText);
    } catch {
      return res.status(502).json({ error: 'The AI response could not be parsed. Please try again.' });
    }

    return res.json({
      success: true,
      data: result,
    });
  } catch (error: unknown) {
    console.error('Error generating copy with Gemini:', error);
    const message = error instanceof Error ? error.message : 'An error occurred while generating copy.';
    const status = message.includes('GEMINI_API_KEY') ? 500 : 502;
    return res.status(status).json({ error: message });
  }
});

// API Route: Copy Transformation
app.post('/api/transform', async (req, res) => {
  try {
    const {
      content,
      action = 'rewrite',
      targetTone = 'luxury',
      targetLanguage = 'French',
      avoidWords = [],
    } = req.body ?? {};

    if (!content || typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ error: 'Text content is required for transformation.' });
    }

    const ai = getGeminiClient();
    const safeAvoidWords = Array.isArray(avoidWords)
      ? avoidWords.filter((w): w is string => typeof w === 'string' && w.trim().length > 0).slice(0, 20)
      : [];

    let actionInstruction = '';
    switch (action) {
      case 'rewrite':
        actionInstruction =
          'Rewrite and rephrase the text to be fresher, clearer, and more engaging while preserving every factual detail.';
        break;
      case 'expand':
        actionInstruction =
          'Elaborate on this text by adding vivid detail, depth, supporting explanations, and narrative flow without filler.';
        break;
      case 'shorten':
        actionInstruction =
          'Condense this text into a tighter, high-impact version preserving only the essential message.';
        break;
      case 'improve_tone':
        actionInstruction = `Reshape the voice of this text to match a "${targetTone}" tone naturally and consistently.`;
        break;
      case 'translate':
        actionInstruction = `Translate this copy accurately and idiomatically into ${targetLanguage}, preserving rhythm and nuance.`;
        break;
      case 'bulletize':
        actionInstruction =
          'Reformat the key points into clean, scannable bullet points with concise bold leading phrases.';
        break;
      case 'seo_optimize':
        actionInstruction =
          'Structure this copy for web readability with crisp subheadings, scannable short paragraphs, and clear keyword placement.';
        break;
      case 'grammar_fix':
        actionInstruction =
          'Proofread and polish spelling, grammar, punctuation, and awkward phrasing while preserving the author voice and structure.';
        break;
      case 'hook_polish':
        actionInstruction =
          'Sharpen the opening sentence and closing line so the hook grabs attention immediately while keeping the body cohesive.';
        break;
      default:
        actionInstruction = 'Polish and enhance the copy for clarity and resonance.';
    }

    const systemInstruction = `You are InkBot, a senior editor in a publishing studio.
${actionInstruction}${
      safeAvoidWords.length > 0 ? `\nStrictly avoid these words and phrases: ${safeAvoidWords.join(', ')}.` : ''
    }
Return strict JSON with:
1. "transformedContent": The updated copy text.
2. "changeSummary": A brief one-sentence summary of what changed.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Original Text:\n${content.trim()}`,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            transformedContent: { type: 'string' },
            changeSummary: { type: 'string' },
          },
          required: ['transformedContent', 'changeSummary'],
        },
      },
    });

    const jsonText = interaction.output_text?.trim() || '{}';
    let result: Record<string, unknown>;
    try {
      result = JSON.parse(jsonText);
    } catch {
      return res.status(502).json({ error: 'The AI edit response could not be parsed. Please try again.' });
    }

    return res.json({
      success: true,
      data: result,
    });
  } catch (error: unknown) {
    console.error('Error transforming copy:', error);
    const message = error instanceof Error ? error.message : 'An error occurred while transforming text.';
    const status = message.includes('GEMINI_API_KEY') ? 500 : 502;
    return res.status(status).json({ error: message });
  }
});

// API Route: Campaign Idea Generator
app.post('/api/ideas', async (req, res) => {
  try {
    const { topic, brandVoiceName = 'InkBot Signature', targetAudience = '' } = req.body ?? {};
    if (!topic || typeof topic !== 'string' || !topic.trim()) {
      return res.status(400).json({ error: 'A topic or product description is required.' });
    }

    const ai = getGeminiClient();

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Topic or Product: ${topic.trim()}
Brand Voice: ${brandVoiceName}
Audience: ${String(targetAudience).trim() || 'General discerning audience'}

Generate 4 distinct, ready-to-write campaign angles spanning social, email, landing page, or editorial formats.`,
      system_instruction:
        'You are a creative strategist. Generate crisp, original, concrete copywriting angles with no clichés or buzzwords. Return strict JSON.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            ideas: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string', description: 'Short angle headline.' },
                  format: { type: 'string', description: 'Best channel such as Social, Email, Landing Page, or Blog.' },
                  templateId: {
                    type: 'string',
                    description:
                      'One of: social-caption, blog-post, email-campaign, hero-copy, product-desc, ad-copy, origin-story, newsletter-brief',
                  },
                  prompt: { type: 'string', description: 'A concrete writing brief ready to send to the generator.' },
                },
                required: ['title', 'format', 'templateId', 'prompt'],
              },
            },
          },
          required: ['ideas'],
        },
      },
    });

    const jsonText = interaction.output_text?.trim() || '{"ideas":[]}';
    let result: Record<string, unknown>;
    try {
      result = JSON.parse(jsonText);
    } catch {
      return res.status(502).json({ error: 'The AI ideas response could not be parsed. Please try again.' });
    }

    return res.json({
      success: true,
      data: result,
    });
  } catch (error: unknown) {
    console.error('Error generating ideas:', error);
    const message = error instanceof Error ? error.message : 'An error occurred while generating ideas.';
    const status = message.includes('GEMINI_API_KEY') ? 500 : 502;
    return res.status(status).json({ error: message });
  }
});

// Vite Middleware & Production Static Serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✨ InkBot Studio Server running on http://localhost:${PORT}`);
  });
}

startServer();
