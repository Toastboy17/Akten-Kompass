import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { analyzeDocument } from '@/lib/ai/analyze';
import { extractText } from '@/lib/ocr/extract';
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE } from '@/lib/validation/schemas';

export const maxDuration = 60; // 60 second timeout for AI calls

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const pastedText = formData.get('text') as string | null;
    const targetLang = (formData.get('targetLang') as string) || 'de';

    let rawText = '';
    let sourceType: 'pdf' | 'image' | 'text' = 'text';
    let storagePath: string | null = null;
    let mimeType: string | null = null;
    let fileSize: number | null = null;

    if (file) {
      // Validate file
      if (!ALLOWED_MIME_TYPES.includes(file.type as any)) {
        return NextResponse.json({ error: 'Nicht unterstützter Dateityp.' }, { status: 400 });
      }
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: 'Datei ist zu gross (max. 10 MB).' }, { status: 400 });
      }

      mimeType = file.type;
      fileSize = file.size;
      sourceType = file.type === 'application/pdf' ? 'pdf' : 'image';

      const buffer = await file.arrayBuffer();

      // Upload to Supabase Storage
      const fileName = `${user.id}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(fileName, buffer, { contentType: file.type, upsert: false });

      if (!uploadError) {
        storagePath = uploadData.path;
      }

      // Extract text
      rawText = await extractText(buffer, file.type);

    } else if (pastedText) {
      rawText = pastedText.trim();
      sourceType = 'text';
    } else {
      return NextResponse.json({ error: 'Keine Datei oder Text angegeben.' }, { status: 400 });
    }

    if (!rawText || rawText.length < 10) {
      return NextResponse.json({ error: 'Kein Text extrahiert. Bitte prüfen Sie die Datei.' }, { status: 400 });
    }

    // Save document record
    const { data: docRecord, error: docError } = await supabase
      .from('documents')
      .insert({
        user_id:     user.id,
        source_type: sourceType,
        raw_text:    rawText,
        storage_path: storagePath,
        mime_type:   mimeType,
        file_size:   fileSize,
        status:      'processing',
      })
      .select()
      .single();

    if (docError || !docRecord) {
      throw new Error('Dokument konnte nicht gespeichert werden.');
    }

    const startMs = Date.now();

    // Run AI analysis
    const analysis = await analyzeDocument(rawText, targetLang);

    const processingMs = Date.now() - startMs;

    // Save analysis
    const { data: analysisRecord, error: analysisError } = await supabase
      .from('document_analyses')
      .insert({
        document_id:         docRecord.id,
        user_id:             user.id,
        detected_language:   analysis.detectedLanguage,
        document_type:       analysis.documentType,
        document_type_label: analysis.documentTypeLabel,
        summary:             analysis.summary,
        summary_lang:        targetLang,
        translation:         analysis.translation,
        translation_lang:    targetLang,
        explanation:         analysis.explanation,
        suggested_actions:   analysis.suggestedActions,
        key_info:            analysis.keyInfo,
        processing_ms:       processingMs,
      })
      .select()
      .single();

    if (analysisError) {
      console.error('Analysis save error:', analysisError);
    }

    // Update document status
    await supabase
      .from('documents')
      .update({ status: 'done' })
      .eq('id', docRecord.id);

    return NextResponse.json({
      documentId:        docRecord.id,
      analysisId:        analysisRecord?.id,
      detectedLanguage:  analysis.detectedLanguage,
      documentType:      analysis.documentType,
      documentTypeLabel: analysis.documentTypeLabel,
      summary:           analysis.summary,
      explanation:       analysis.explanation,
      translation:       analysis.translation,
      suggestedActions:  analysis.suggestedActions,
      keyInfo:           analysis.keyInfo,
    });

  } catch (error: any) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: error.message || 'Analyse fehlgeschlagen.' },
      { status: 500 }
    );
  }
}
