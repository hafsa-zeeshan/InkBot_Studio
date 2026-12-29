interface ApiRequest {
  method?: string;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: Record<string, unknown>) => void;
}

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  return res.status(200).json({
    status: 'ok',
    brand: 'InkBot Studio',
    runtime: 'vercel',
    configured: Boolean(process.env.GEMINI_API_KEY),
  });
}
