// ============================================================
// Auto-generated types for Supabase tables.
// Run `npm run db:types` to regenerate after schema changes.
// This is a manually-maintained stub — replace with generated output.
// ============================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id:             string;
          full_name:      string | null;
          email:          string | null;
          preferred_lang: string;
          street:         string | null;
          city:           string | null;
          postal_code:    string | null;
          country:        string | null;
          phone:          string | null;
          created_at:     string;
          updated_at:     string;
        };
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      documents: {
        Row: {
          id:           string;
          user_id:      string;
          title:        string | null;
          source_type:  string;
          storage_path: string | null;
          raw_text:     string | null;
          file_size:    number | null;
          mime_type:    string | null;
          status:       string;
          created_at:   string;
          updated_at:   string;
        };
        Insert: Omit<Database['public']['Tables']['documents']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['documents']['Insert']>;
      };
      document_analyses: {
        Row: {
          id:                  string;
          document_id:         string;
          user_id:             string;
          detected_language:   string | null;
          document_type:       string | null;
          document_type_label: string | null;
          summary:             string | null;
          summary_lang:        string | null;
          translation:         string | null;
          translation_lang:    string | null;
          explanation:         string | null;
          suggested_actions:   Json | null;
          key_info:            Json | null;
          model_used:          string | null;
          processing_ms:       number | null;
          created_at:          string;
        };
        Insert: Omit<Database['public']['Tables']['document_analyses']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['document_analyses']['Insert']>;
      };
      companies: {
        Row: {
          id:              string;
          name:            string;
          category:        string;
          street:          string | null;
          city:            string | null;
          postal_code:     string | null;
          country:         string | null;
          email:           string | null;
          phone:           string | null;
          website:         string | null;
          complaint_email: string | null;
          notes:           string | null;
          is_verified:     boolean;
          created_at:      string;
        };
        Insert: Omit<Database['public']['Tables']['companies']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['companies']['Insert']>;
      };
      generated_letters: {
        Row: {
          id:              string;
          user_id:         string;
          document_id:     string | null;
          analysis_id:     string | null;
          template_id:     string | null;
          company_id:      string | null;
          company_name:    string;
          company_street:  string | null;
          company_city:    string | null;
          company_postal:  string | null;
          company_country: string | null;
          action_type:     string;
          language:        string;
          subject:         string;
          body:            string;
          sender_name:     string | null;
          sender_street:   string | null;
          sender_city:     string | null;
          sender_postal:   string | null;
          sender_country:  string | null;
          letter_date:     string;
          pdf_path:        string | null;
          email_copy:      string | null;
          status:          string;
          created_at:      string;
          updated_at:      string;
        };
        Insert: Omit<Database['public']['Tables']['generated_letters']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['generated_letters']['Insert']>;
      };
      action_templates: {
        Row: {
          id:         string;
          slug:       string;
          name_de:    string;
          name_en:    string;
          name_fr:    string | null;
          name_it:    string | null;
          category:   string;
          subject_de: string;
          subject_en: string;
          body_de:    string;
          body_en:    string;
          is_active:  boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['action_templates']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['action_templates']['Insert']>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
