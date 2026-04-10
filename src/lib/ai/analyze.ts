import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export type DocumentAnalysisResult = {
  detectedLanguage: string;
  documentType: string;
  documentTypeLabel: string;
  summary: string;
  explanation: string;
  translation?: string;
  suggestedActions: Array<{
    id: string;
    label: string;
    description: string;
    templateSlug: string;
  }>;
  keyInfo: Record<string, string>;
};

const DOCUMENT_TYPES = [
  'contract', 'invoice', 'cancellation_policy', 'subscription',
  'reminder', 'legal_notice', 'support_message', 'insurance_letter',
  'bank_letter', 'other',
];

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  contract:            'Vertrag',
  invoice:             'Rechnung',
  cancellation_policy: 'Kündigungsrichtlinie',
  subscription:        'Abonnement',
  reminder:            'Mahnung',
  legal_notice:        'Rechtlicher Hinweis',
  support_message:     'Kundendienstnachricht',
  insurance_letter:    'Versicherungsbrief',
  bank_letter:         'Bankbrief',
  other:               'Dokument',
};

const ACTION_TEMPLATES = [
  { id: 'cancel-contract', label: 'Vertrag kündigen', description: 'Senden Sie eine formelle Kündigungsanfrage', templateSlug: 'contract_cancellation' },
  { id: 'cancel-sub',      label: 'Abonnement kündigen', description: 'Beenden Sie ein Abo fristgerecht', templateSlug: 'subscription_cancellation' },
  { id: 'complain',        label: 'Beschwerde einreichen', description: 'Reichen Sie eine formelle Beschwerde ein', templateSlug: 'complaint' },
  { id: 'refund',          label: 'Rückerstattung beantragen', description: 'Fordern Sie bereits bezahlte Beträge zurück', templateSlug: 'refund_request' },
  { id: 'inquire',         label: 'Um Klärung bitten', description: 'Fragen Sie nach Details oder Informationen', templateSlug: 'support_inquiry' },
  { id: 'delete-data',     label: 'Datenlöschung beantragen', description: 'Beantragen Sie die Löschung Ihrer Daten', templateSlug: 'data_deletion' },
  { id: 'dispute',         label: 'Abbuchung bestreiten', description: 'Fechten Sie eine ungerechtfertigte Abbuchung an', templateSlug: 'dispute_charge' },
  { id: 'reply',           label: 'Allgemein antworten', description: 'Senden Sie eine allgemeine Antwort', templateSlug: 'reply_general' },
];

export async function analyzeDocument(
  text: string,
  targetLanguage: string = 'de'
): Promise<DocumentAnalysisResult> {

  const systemPrompt = `You are a document analysis assistant. Your task is to analyze letters, contracts, invoices, and official documents.
Always respond with a valid JSON object matching the schema exactly. Do not include markdown fences or any text outside the JSON.

Response schema:
{
  "detectedLanguage": "<ISO 639-1 code, e.g. 'de', 'fr', 'en'>",
  "documentType": "<one of: ${DOCUMENT_TYPES.join(', ')}>",
  "documentTypeLabel": "<human-readable label in the target language>",
  "summary": "<clear, simple summary in ${targetLanguage} (3-5 sentences, plain language for non-experts)>",
  "explanation": "<'what does this mean for me?' in ${targetLanguage}, practical impact for the recipient>",
  "translation": "<full translated text in ${targetLanguage}, only if detectedLanguage differs from targetLanguage, otherwise null>",
  "keyInfo": {
    "<key>": "<value>"
    // Extract: dates, amounts, deadlines, reference numbers, names, contract numbers
    // 3-8 entries max. Keys in ${targetLanguage}
  },
  "suggestedActions": [
    "<one of the following slugs, pick 2-4 most relevant>:
     contract_cancellation, subscription_cancellation, complaint,
     refund_request, support_inquiry, data_deletion, dispute_charge, reply_general"
  ]
}

Rules:
- Summary must be in plain, simple ${targetLanguage} — understandable by a non-native speaker
- Never provide legal advice; only describe what the document says
- Suggested actions must be 2-4 most relevant slug strings from the allowed list`;

  const userPrompt = `Analyze this document and respond with JSON only:\n\n---\n${text.slice(0, 8000)}\n---\n\nTarget language for output: ${targetLanguage}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    max_tokens: 2000,
    temperature: 0.3,
    response_format: { type: 'json_object' },
  });

  const raw = response.choices[0].message.content ?? '{}';
  const parsed = JSON.parse(raw);

  // Map action slugs to full action objects
  const suggestedSlugs: string[] = Array.isArray(parsed.suggestedActions) ? parsed.suggestedActions : [];
  const suggestedActions = ACTION_TEMPLATES.filter(t => suggestedSlugs.includes(t.templateSlug));

  return {
    detectedLanguage:  parsed.detectedLanguage ?? 'unknown',
    documentType:      parsed.documentType ?? 'other',
    documentTypeLabel: parsed.documentTypeLabel ?? DOCUMENT_TYPE_LABELS[parsed.documentType] ?? 'Dokument',
    summary:           parsed.summary ?? '',
    explanation:       parsed.explanation ?? '',
    translation:       parsed.translation ?? undefined,
    suggestedActions,
    keyInfo:           parsed.keyInfo ?? {},
  };
}
