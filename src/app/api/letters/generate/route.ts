import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { draftLetter } from '@/lib/ai/draft-letter';
import { generateLetterSchema } from '@/lib/validation/schemas';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = generateLetterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const { actionSlug, language, company, sender, additionalInfo, documentId, analysisId } = parsed.data;

    // Optionally fetch document context for better letter generation
    let documentContext = '';
    if (analysisId) {
      const { data: analysis } = await supabase
        .from('document_analyses')
        .select('summary, document_type_label, detected_language')
        .eq('id', analysisId)
        .eq('user_id', user.id)
        .single();
      if (analysis) {
        documentContext = `Document type: ${analysis.document_type_label}. Summary: ${analysis.summary}`;
      }
    }

    const draft = await draftLetter({
      actionSlug,
      language,
      companyName:    company.name,
      companyAddress: [company.street, `${company.postalCode} ${company.city}`, company.country].filter(Boolean).join(', '),
      senderName:     sender.fullName,
      senderAddress:  [sender.street, `${sender.postalCode} ${sender.city}`, sender.country].filter(Boolean).join(', '),
      additionalInfo,
      documentContext,
    });

    // Save letter to DB
    const { data: letter, error: letterError } = await supabase
      .from('generated_letters')
      .insert({
        user_id:        user.id,
        document_id:    documentId || null,
        analysis_id:    analysisId || null,
        company_name:   company.name,
        company_street: company.street,
        company_city:   company.city,
        company_postal: company.postalCode,
        company_country:company.country,
        action_type:    actionSlug,
        language,
        subject:        draft.subject,
        body:           draft.body,
        sender_name:    sender.fullName,
        sender_street:  sender.street,
        sender_city:    sender.city,
        sender_postal:  sender.postalCode,
        sender_country: sender.country,
        status:         'draft',
      })
      .select()
      .single();

    if (letterError) {
      console.error('Letter save error:', letterError);
    }

    return NextResponse.json({
      letterId: letter?.id,
      subject:  draft.subject,
      body:     draft.body,
    });

  } catch (error: any) {
    console.error('Letter generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Brief konnte nicht generiert werden.' },
      { status: 500 }
    );
  }
}
