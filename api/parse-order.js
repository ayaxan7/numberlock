export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(503).json({ error: 'OPENAI_API_KEY is not configured', demo: true });
  const transcript = typeof req.body?.transcript === 'string' ? req.body.transcript.trim() : '';
  if (!transcript) return res.status(400).json({ error: 'Transcript is required' });
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      input: [{ role: 'system', content: 'Extract a merchant order into JSON. Never invent missing values. Use INR numbers. Return only JSON matching the schema.' }, { role: 'user', content: transcript }],
      text: { format: { type: 'json_schema', name: 'invoice', strict: true, schema: { type: 'object', additionalProperties: false, properties: { customer: { type: 'string' }, items: { type: 'array', items: { type: 'object', additionalProperties: false, properties: { name: { type: 'string' }, quantity: { type: 'number' }, unitPrice: { type: 'number' }, confidence: { type: 'number' } }, required: ['name', 'quantity', 'unitPrice', 'confidence'] } }, total: { type: 'number' }, needsConfirmation: { type: 'boolean' }, question: { type: 'string' } }, required: ['customer', 'items', 'total', 'needsConfirmation', 'question'] } } }
    })
  });
  const data = await response.json();
  if (!response.ok) return res.status(response.status).json({ error: data.error?.message || 'OpenAI request failed' });
  const output = data.output_text || data.output?.flatMap(x => x.content || []).find(x => x.text)?.text;
  try { return res.status(200).json(JSON.parse(output)); } catch { return res.status(502).json({ error: 'Model returned invalid invoice data' }); }
}
sed: --: No such file or directory
