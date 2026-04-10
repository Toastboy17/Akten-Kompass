import { z } from 'zod';

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const analyzeTextSchema = z.object({
  text: z.string().min(20, 'Text muss mindestens 20 Zeichen lang sein').max(50000),
  targetLang: z.string().length(2).optional().default('de'),
});

export const generateLetterSchema = z.object({
  actionSlug: z.enum([
    'contract_cancellation',
    'subscription_cancellation',
    'complaint',
    'refund_request',
    'support_inquiry',
    'data_deletion',
    'dispute_charge',
    'reply_general',
  ]),
  language: z.enum(['de', 'en', 'fr', 'it']).default('de'),
  company: z.object({
    id:          z.string().uuid().optional(),
    name:        z.string().min(1, 'Unternehmensname erforderlich').max(200),
    street:      z.string().max(200).optional().default(''),
    city:        z.string().max(100).optional().default(''),
    postalCode:  z.string().max(20).optional().default(''),
    country:     z.string().max(100).optional().default('Switzerland'),
  }),
  sender: z.object({
    fullName:   z.string().min(2, 'Name erforderlich').max(200),
    street:     z.string().max(200).optional().default(''),
    city:       z.string().max(100).optional().default(''),
    postalCode: z.string().max(20).optional().default(''),
    country:    z.string().max(100).optional().default('Switzerland'),
    email:      z.string().email().optional().or(z.literal('')),
    phone:      z.string().max(50).optional().default(''),
  }),
  additionalInfo: z.string().max(2000).optional().default(''),
  documentId:     z.string().uuid().optional(),
  analysisId:     z.string().uuid().optional(),
});

export const updateProfileSchema = z.object({
  full_name:      z.string().max(200).optional(),
  preferred_lang: z.enum(['de', 'en', 'fr', 'it']).optional(),
  street:         z.string().max(200).optional(),
  city:           z.string().max(100).optional(),
  postal_code:    z.string().max(20).optional(),
  country:        z.string().max(100).optional(),
  phone:          z.string().max(50).optional(),
});

export const exportPdfSchema = z.object({
  letterId: z.string().uuid().optional(),
  body:     z.string().min(1).max(10000),
  subject:  z.string().min(1).max(500),
  language: z.string().optional().default('de'),
  company: z.object({
    name:       z.string(),
    street:     z.string().optional().default(''),
    city:       z.string().optional().default(''),
    postalCode: z.string().optional().default(''),
    country:    z.string().optional().default('Switzerland'),
  }),
  sender: z.object({
    fullName:   z.string(),
    street:     z.string().optional().default(''),
    city:       z.string().optional().default(''),
    postalCode: z.string().optional().default(''),
    country:    z.string().optional().default('Switzerland'),
    email:      z.string().optional().default(''),
  }),
});
