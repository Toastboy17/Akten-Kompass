import { PDFDocument, rgb, StandardFonts, PageSizes } from 'pdf-lib';

type LetterPdfInput = {
  subject: string;
  body: string;
  senderName: string;
  senderStreet?: string;
  senderCity?: string;
  senderPostal?: string;
  senderCountry?: string;
  senderEmail?: string;
  companyName: string;
  companyStreet?: string;
  companyCity?: string;
  companyPostal?: string;
  companyCountry?: string;
  date?: string;
  language?: string;
};

const DISCLAIMER = {
  de: 'Erstellt mit AktenKompass — Kein Rechtsrat. Dies ist ein Vorlagenschreiben.',
  en: 'Created with AktenKompass — Not legal advice. This is a template letter.',
  fr: 'Créé avec AktenKompass — Pas de conseil juridique. Ceci est un modèle de lettre.',
  it: 'Creato con AktenKompass — Nessuna consulenza legale. Questa è una lettera modello.',
};

export async function generateLetterPdf(input: LetterPdfInput): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage(PageSizes.A4);
  const { width, height } = page.getSize();

  const font     = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  // Colors
  const brandColor  = rgb(0.384, 0.439, 0.945); // brand-600 approx
  const textColor   = rgb(0.118, 0.161, 0.231);  // slate-900
  const mutedColor  = rgb(0.392, 0.455, 0.545);  // slate-500
  const lineColor   = rgb(0.886, 0.910, 0.941);  // slate-200

  const MARGIN_X = 65;
  const MARGIN_TOP = 55;
  let y = height - MARGIN_TOP;

  // ── Header bar ──
  page.drawRectangle({ x: 0, y: height - 8, width, height: 8, color: brandColor });

  // ── Logo / App name ──
  page.drawText('AktenKompass', {
    x: MARGIN_X, y: y - 2,
    font: fontBold, size: 10, color: brandColor,
  });
  y -= 28;

  // ── Sender address ──
  const senderLines = [
    input.senderName,
    input.senderStreet,
    `${input.senderPostal ?? ''} ${input.senderCity ?? ''}`.trim(),
    input.senderCountry !== 'Switzerland' ? input.senderCountry : undefined,
    input.senderEmail,
  ].filter(Boolean) as string[];

  for (const line of senderLines) {
    page.drawText(line, { x: MARGIN_X, y, font, size: 9, color: textColor });
    y -= 14;
  }

  y -= 20;

  // ── Date ──
  const dateStr = input.date ?? new Date().toLocaleDateString('de-CH', { year: 'numeric', month: 'long', day: 'numeric' });
  page.drawText(dateStr, {
    x: width - MARGIN_X - font.widthOfTextAtSize(dateStr, 9),
    y,
    font, size: 9, color: mutedColor,
  });
  y -= 30;

  // ── Recipient ──
  const recipientLines = [
    input.companyName,
    input.companyStreet,
    `${input.companyPostal ?? ''} ${input.companyCity ?? ''}`.trim(),
    input.companyCountry && input.companyCountry !== 'Switzerland' ? input.companyCountry : undefined,
  ].filter(Boolean) as string[];

  for (const line of recipientLines) {
    page.drawText(line, { x: MARGIN_X, y, font, size: 10, color: textColor });
    y -= 15;
  }

  y -= 20;

  // ── Divider ──
  page.drawLine({
    start: { x: MARGIN_X, y },
    end:   { x: width - MARGIN_X, y },
    thickness: 0.5,
    color: lineColor,
  });
  y -= 20;

  // ── Subject ──
  page.drawText(input.subject, {
    x: MARGIN_X, y,
    font: fontBold, size: 11, color: textColor,
  });
  y -= 25;

  // ── Body ──
  const bodyLines = wrapText(input.body, font, 10, width - MARGIN_X * 2);
  const lineHeight = 15;

  for (const line of bodyLines) {
    if (y < 120) {
      // Add new page if running out of space
      const newPage = doc.addPage(PageSizes.A4);
      y = newPage.getSize().height - 60;
    }
    page.drawText(line, { x: MARGIN_X, y, font, size: 10, color: textColor });
    y -= lineHeight;
  }

  y -= 30;

  // ── Signature area ──
  page.drawText('________________________', {
    x: MARGIN_X, y,
    font, size: 10, color: mutedColor,
  });
  y -= 14;
  page.drawText(input.senderName, {
    x: MARGIN_X, y,
    font: fontBold, size: 10, color: textColor,
  });

  // ── Footer disclaimer ──
  const disclaimer = DISCLAIMER[(input.language as keyof typeof DISCLAIMER) ?? 'de'] ?? DISCLAIMER.de;
  const lastPage = doc.getPages()[doc.getPageCount() - 1];
  lastPage.drawText(disclaimer, {
    x: MARGIN_X,
    y: 30,
    font, size: 7, color: mutedColor,
  });

  return doc.save();
}

/**
 * Word-wrap text to fit within maxWidth at fontSize.
 */
function wrapText(text: string, font: { widthOfTextAtSize: (t: string, s: number) => number }, fontSize: number, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    if (paragraph.trim() === '') { lines.push(''); continue; }
    const words = paragraph.split(' ');
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(test, fontSize) <= maxWidth) {
        current = test;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}
