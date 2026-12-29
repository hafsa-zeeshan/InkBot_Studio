import { GoogleGenAI } from '@google/genai';

interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: Record<string, unknown>) => void;
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseBody(raw: unknown): Record<string, unknown> {
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  if (raw && typeof raw === 'object') {
    return raw as Record<string, unknown>;
  }
  return {};
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    const body = parseBody(req.body);
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const templateTitle = typeof body.templateTitle === 'string' ? body.templateTitle : 'General Copywriting';
    const tone = typeof body.tone === 'string' ? body.tone : 'luxury';
    const category = typeof body.category === 'string' ? body.category : 'marketing';
    const targetAudience = typeof body.targetAudience === 'string' ? body.targetAudience.trim() : '';
    const keywords = Array.isArray(body.keywords)
      ? body.keywords.filter((k): k is string => typeof k === 'string' && k.trim().length > 0).slice(0, 20)
      : [];
    const approxWordsRaw = typeof body.approxWords === 'number' ? body.approxWords : 250;
    const approxWords = Math.min(1200, Math.max(50, Math.round(approxWordsRaw)));
    const brandVoiceName = typeof body.brandVoiceName === 'string' ? body.brandVoiceName : 'InkBot Signature';
    const brandVoiceDescription =
      typeof body.brandVoiceDescription === 'string' ? body.brandVoiceDescription.trim() : '';
    const avoidWords = Array.isArray(body.avoidWords)
      ? body.avoidWords.filter((w): w is string => typeof w === 'string' && w.trim().length > 0).slice(0, 20)
      : [];
    const voiceKeywords = Array.isArray(body.voiceKeywords)
      ? body.voiceKeywords.filter((k): k is string => typeof k === 'string' && k.trim().length > 0).slice(0, 20)
      : [];
    const includeCallToAction = body.includeCallToAction !== false;

    if (!prompt) {
      return res.status(400).json({ error: 'A valid text prompt is required.' });
    }

    const ai = getClient();
    const mergedKeywords = Array.from(new Set([...voiceKeywords, ...keywords]));

    const systemInstruction = `You are InkBot, a senior copywriter and editorial strategist in a refined writing studio.
Your writing is distinguished by clarity, cadence, emotional resonance, and concrete specificity.
Avoid generic buzzwords and clichés such as 'supercharge', 'empower', 'game-changer', 'unleash', or 'delve'.${
      brandVoiceDescription ? `\nBrand voice guidance: ${brandVoiceDescription}` : ''
    }${
      avoidWords.length > 0 ? `\nStrictly avoid these words and phrases: ${avoidWords.join(', ')}.` : ''
    }
${
  includeCallToAction
    ? 'Close with a natural, crisp call to action fitting the format.'
    : 'End cleanly without a hard promotional call to action.'
}

Return strict JSON matching the requested schema with:
1. "content": The polished primary copy (target roughly ${approxWords} words).
2. "headlineVariations": 3 distinct, compelling alternative headlines or hooks.
3. "keyTakeaways": 3 concise highlight points.
4. "readabilityScore": An estimated reading ease score between 72 and 98.
5. "estimatedReadingTime": Short string such as "45 sec read" or "2 min read".`;

    const userInput = `Template Type: ${templateTitle} (${category})
Tone: ${tone}
Brand Voice: ${brandVoiceName}
Target Audience: ${targetAudience || 'Discerning general audience'}
Keywords to weave naturally: ${mergedKeywords.length > 0 ? mergedKeywords.join(', ') : 'None specified'}
Approximate length: ${approxWords} words

Brief:
${prompt}`;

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

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: unknown) {
    console.error('Error generating copy:', error);
    const message = error instanceof Error ? error.message : 'An error occurred while generating copy.';
    const status = message.includes('GEMINI_API_KEY') ? 500 : 502;
    return res.status(status).json({ error: message });
  }
}
