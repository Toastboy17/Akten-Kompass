/**
 * Text extraction utilities.
 * - PDF: uses pdf-lib + pdfjs-dist (server-side)
 * - Image: placeholder — in production use Tesseract.js (client) or a cloud OCR API
 */

/**
 * Extract text from a PDF buffer using pdfjs-dist.
 */
export async function extractTextFromPdf(buffer: ArrayBuffer): Promise<string> {
  try {
    // Dynamic import to avoid SSR issues
    const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');

    // Point to the worker
    pdfjsLib.GlobalWorkerOptions.workerSrc = '';

    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buffer) }).promise;
    const texts: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items
        .filter((item): item is { str: string } => 'str' in item)
        .map(item => item.str)
        .join(' ');
      texts.push(pageText);
    }

    return texts.join('\n\n').trim();
  } catch (error) {
    console.error('PDF extraction error:', error);
    throw new Error('PDF-Text konnte nicht extrahiert werden. Bitte versuchen Sie, den Text manuell einzufügen.');
  }
}

/**
 * Placeholder OCR for images.
 * In production, replace with:
 * - Tesseract.js (client-side, works in browser)
 * - Google Cloud Vision API
 * - AWS Textract
 * - Azure Computer Vision
 */
export async function extractTextFromImage(_buffer: ArrayBuffer, _mimeType: string): Promise<string> {
  // PLACEHOLDER — returns a descriptive message
  // To implement: call a cloud OCR API with the image buffer
  console.warn('[OCR] Image OCR is a placeholder. Implement a real OCR service.');

  // Example of how you'd call OpenAI Vision (GPT-4o with image):
  // const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  // const base64 = Buffer.from(buffer).toString('base64');
  // const response = await openai.chat.completions.create({
  //   model: 'gpt-4o',
  //   messages: [{
  //     role: 'user',
  //     content: [
  //       { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64}` } },
  //       { type: 'text', text: 'Extract all text from this document image. Return only the raw text.' }
  //     ]
  //   }],
  //   max_tokens: 2000,
  // });
  // return response.choices[0].message.content ?? '';

  throw new Error(
    'Bildtexterkennung (OCR) ist noch nicht konfiguriert. ' +
    'Bitte fügen Sie den Text manuell ein oder verwenden Sie eine PDF-Datei.'
  );
}

/**
 * Route extraction based on file type
 */
export async function extractText(
  buffer: ArrayBuffer,
  mimeType: string
): Promise<string> {
  if (mimeType === 'application/pdf') {
    return extractTextFromPdf(buffer);
  }
  if (mimeType.startsWith('image/')) {
    return extractTextFromImage(buffer, mimeType);
  }
  throw new Error(`Nicht unterstützter Dateityp: ${mimeType}`);
}
