import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

type LetterDraftInput = {
  actionSlug: string;
  language: string;
  companyName: string;
  companyAddress?: string;
  senderName: string;
  senderAddress?: string;
  additionalInfo?: string;
  documentContext?: string; // summary/context from analyzed doc
};

type LetterDraftResult = {
  subject: string;
  body: string;
};

const ACTION_DESCRIPTIONS: Record<string, Record<string, string>> = {
  contract_cancellation: {
    de: 'Vertragskündigung zum nächstmöglichen Zeitpunkt',
    en: 'Contract cancellation at the earliest possible date',
    fr: 'Résiliation du contrat à la date la plus proche possible',
    it: 'Disdetta del contratto alla data più vicina possibile',
  },
  subscription_cancellation: {
    de: 'Kündigung eines Abonnements',
    en: 'Subscription cancellation',
    fr: "Résiliation d'un abonnement",
    it: 'Disdetta di un abbonamento',
  },
  complaint: {
    de: 'Formelle Beschwerde',
    en: 'Formal complaint',
    fr: 'Plainte formelle',
    it: 'Reclamo formale',
  },
  refund_request: {
    de: 'Rückerstattungsantrag',
    en: 'Refund request',
    fr: 'Demande de remboursement',
    it: 'Richiesta di rimborso',
  },
  support_inquiry: {
    de: 'Anfrage zur Klärung',
    en: 'Request for clarification',
    fr: 'Demande de clarification',
    it: 'Richiesta di chiarimento',
  },
  data_deletion: {
    de: 'Antrag auf Datenlöschung gemäss DSGVO/DSG',
    en: 'Data erasure request under GDPR/DSG',
    fr: 'Demande de suppression de données selon RGPD/LPD',
    it: 'Richiesta di cancellazione dati ai sensi GDPR/LPD',
  },
  dispute_charge: {
    de: 'Bestreitung einer Abbuchung',
    en: 'Dispute of a charge',
    fr: "Contestation d'un débit",
    it: 'Contestazione di un addebito',
  },
  reply_general: {
    de: 'Allgemeine Antwort',
    en: 'General reply',
    fr: 'Réponse générale',
    it: 'Risposta generale',
  },
};

const GREETINGS: Record<string, string> = {
  de: 'Sehr geehrte Damen und Herren',
  en: 'Dear Sir or Madam',
  fr: 'Madame, Monsieur',
  it: 'Gentili Signore e Signori',
};

const CLOSINGS: Record<string, string> = {
  de: 'Mit freundlichen Grüssen',
  en: 'Yours sincerely',
  fr: 'Veuillez agréer, Madame, Monsieur, l\'expression de mes salutations distinguées',
  it: 'Distinti saluti',
};

export async function draftLetter(input: LetterDraftInput): Promise<LetterDraftResult> {
  const lang = input.language || 'de';
  const actionDesc = ACTION_DESCRIPTIONS[input.actionSlug]?.[lang]
    ?? ACTION_DESCRIPTIONS[input.actionSlug]?.['de']
    ?? 'Formelles Schreiben';

  const systemPrompt = `You are a professional letter writing assistant. You draft formal, polite business letters in ${lang}.

Rules:
- Write ONLY the body of the letter (no address block, no date, no signature block — those are added separately)
- Use the greeting: "${GREETINGS[lang] ?? GREETINGS.de}"
- End with the closing: "${CLOSINGS[lang] ?? CLOSINGS.de},"
- Language: ${lang} — ensure perfect grammar and formal register
- Be concise but complete (150-350 words)
- Do NOT provide legal advice — only draft a polite, professional request
- If the user provided additional context, incorporate it naturally
- Add a placeholder [REFERENZNUMMER] where appropriate if a reference number would be expected
- Respond with a JSON object: { "subject": "...", "body": "..." }
- Subject line should be professional and specific (in ${lang})
- Do not include markdown or any text outside the JSON object`;

  const userPrompt = `Draft a formal ${actionDesc} letter.

Recipient company: ${input.companyName}
${input.companyAddress ? `Company address: ${input.companyAddress}` : ''}
Sender: ${input.senderName}
${input.senderAddress ? `Sender address: ${input.senderAddress}` : ''}
${input.additionalInfo ? `Additional context from user: ${input.additionalInfo}` : ''}
${input.documentContext ? `Context from analyzed document: ${input.documentContext}` : ''}

Respond with JSON only: { "subject": "...", "body": "..." }`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    max_tokens: 1200,
    temperature: 0.4,
    response_format: { type: 'json_object' },
  });

  const raw = response.choices[0].message.content ?? '{}';
  const parsed = JSON.parse(raw);

  return {
    subject: parsed.subject ?? `${actionDesc} — ${input.companyName}`,
    body:    parsed.body ?? '',
  };
}
