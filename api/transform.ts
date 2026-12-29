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
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    const action = typeof body.action === 'string' ? body.action : 'rewrite';
    const targetTone = typeof body.targetTone === 'string' ? body.targetTone : 'luxury';
    const targetLanguage = typeof body.targetLanguage === 'string' ? body.targetLanguage : 'French';
    const avoidWords = Array.isArray(body.avoidWords)
      ? body.avoidWords.filter((w): w is string => typeof w === 'string' && w.trim().length > 0).slice(0, 20)
      : [];

    if (!content) {
      return res.status(400).json({ error: 'Text content is required for transformation.' });
    }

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

    const ai = getClient();

    const systemInstruction = `You are InkBot, a senior editor in a publishing studio.
${actionInstruction}${
      avoidWords.length > 0 ? `\nStrictly avoid these words and phrases: ${avoidWords.join(', ')}.` : ''
    }
Return strict JSON with:
1. "transformedContent": The updated copy text.
2. "changeSummary": A brief one-sentence summary of what changed.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Original Text:\n${content}`,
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

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: unknown) {
    console.error('Error transforming copy:', error);
    const message = error instanceof Error ? error.message : 'An error occurred while transforming text.';
    const status = message.includes('GEMINI_API_KEY') ? 500 : 502;
    return res.status(status).json({ error: message });
  }
}
