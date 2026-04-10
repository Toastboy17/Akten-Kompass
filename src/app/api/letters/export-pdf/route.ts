import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateLetterPdf } from '@/lib/pdf/generate-letter';
import { exportPdfSchema } from '@/lib/validation/schemas';

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = exportPdfSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const { subject, body: letterBody, company, sender, language, letterId } = parsed.data;

    const pdfBytes = await generateLetterPdf({
      subject,
      body:         letterBody,
      senderName:   sender.fullName,
      senderStreet: sender.street,
      senderCity:   sender.city,
      senderPostal: sender.postalCode,
      senderCountry:sender.country,
      senderEmail:  sender.email,
      companyName:  company.name,
      companyStreet:company.street,
      companyCity:  company.city,
      companyPostal:company.postalCode,
      companyCountry:company.country,
      language,
    });

    // Optionally save PDF to storage and update letter record
    if (letterId) {
      const pdfPath = `${user.id}/letters/${letterId}.pdf`;
      await supabase.storage
        .from('documents')
        .upload(pdfPath, pdfBytes, { contentType: 'application/pdf', upsert: true });

      await supabase
        .from('generated_letters')
        .update({ pdf_path: pdfPath, status: 'final' })
        .eq('id', letterId)
        .eq('user_id', user.id);
    }

    const filename = `brief_${company.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;

    return new NextResponse(pdfBytes, {
      headers: {
        'Content-Type':        'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length':      String(pdfBytes.byteLength),
      },
    });

  } catch (error: any) {
    console.error('PDF export error:', error);
    return NextResponse.json(
      { error: error.message || 'PDF-Export fehlgeschlagen.' },
      { status: 500 }
    );
  }
}
