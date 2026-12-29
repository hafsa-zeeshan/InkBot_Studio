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
    const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
    const brandVoiceName = typeof body.brandVoiceName === 'string' ? body.brandVoiceName : 'InkBot Signature';
    const targetAudience = typeof body.targetAudience === 'string' ? body.targetAudience.trim() : '';

    if (!topic) {
      return res.status(400).json({ error: 'A topic or product description is required.' });
    }

    const ai = getClient();

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Topic or Product: ${topic}
Brand Voice: ${brandVoiceName}
Audience: ${targetAudience || 'General discerning audience'}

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

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: unknown) {
    console.error('Error generating ideas:', error);
    const message = error instanceof Error ? error.message : 'An error occurred while generating ideas.';
    const status = message.includes('GEMINI_API_KEY') ? 500 : 502;
    return res.status(status).json({ error: message });
  }
}
