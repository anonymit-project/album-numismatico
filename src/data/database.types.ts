export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Table<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      catalog_evidence: Table<
        { id: string; source_id: string; subject_type: string; subject_id: string; field_name: string; locator: string | null; excerpt: string | null; verification_status: "verified" | "partially_verified" | "unverified" | "disputed"; supersedes_evidence_id: string | null; reviewed_at: string | null; reviewer: string | null },
        { id?: string; source_id: string; subject_type: string; subject_id: string; field_name: string; locator?: string | null; excerpt?: string | null; verification_status?: "verified" | "partially_verified" | "unverified" | "disputed"; supersedes_evidence_id?: string | null; reviewed_at?: string | null; reviewer?: string | null },
        Partial<{ source_id: string; subject_type: string; subject_id: string; field_name: string; locator: string | null; excerpt: string | null; verification_status: "verified" | "partially_verified" | "unverified" | "disputed"; supersedes_evidence_id: string | null; reviewed_at: string | null; reviewer: string | null }>
      >;

      catalog_image: Table<
        { id: string; design_side_id: string | null; catalog_issue_id: string | null; storage_uri: string | null; author: string | null; reference_uri: string | null; license: string | null; attribution: string | null; restrictions: string | null; license_verified_on: string | null },
        { id?: string; design_side_id?: string | null; catalog_issue_id?: string | null; storage_uri?: string | null; author?: string | null; reference_uri?: string | null; license?: string | null; attribution?: string | null; restrictions?: string | null; license_verified_on?: string | null },
        Partial<{ design_side_id: string | null; catalog_issue_id: string | null; storage_uri: string | null; author: string | null; reference_uri: string | null; license: string | null; attribution: string | null; restrictions: string | null; license_verified_on: string | null }>
      >;
      design_side: Table<
        { id: string; side_type: "obverse" | "reverse" | "other"; description: string },
        { id?: string; side_type: "obverse" | "reverse" | "other"; description: string },
        Partial<{ side_type: "obverse" | "reverse" | "other"; description: string }>
      >;
      catalog_design: Table<
        { id: string; item_type: "coin" | "banknote"; currency_id: string; primary_issuer_id: string; description: string | null; obverse_side_id: string; reverse_side_id: string },
        { id?: string; item_type: "coin" | "banknote"; currency_id: string; primary_issuer_id: string; description?: string | null; obverse_side_id: string; reverse_side_id: string },
        Partial<{ item_type: "coin" | "banknote"; currency_id: string; primary_issuer_id: string; description: string | null; obverse_side_id: string; reverse_side_id: string }>
      >;
      catalog_issue: Table<
        { id: string; design_id: string; currency_id: string; issuer_id: string; year: number | null; series: string | null; mintage: number | null; circulation_intent: string | null; face_value_original: string; face_value_numerator: number | null; face_value_denominator: number | null; metal: string | null; diameter_mm: number | null; notes: string | null },
        { id?: string; design_id: string; currency_id: string; issuer_id: string; year?: number | null; series?: string | null; mintage?: number | null; circulation_intent?: string | null; face_value_original: string; face_value_numerator?: number | null; face_value_denominator?: number | null; metal?: string | null; diameter_mm?: number | null; notes?: string | null },
        Partial<{ year: number | null; series: string | null; mintage: number | null; circulation_intent: string | null; face_value_original: string; face_value_numerator: number | null; face_value_denominator: number | null; metal: string | null; diameter_mm: number | null; notes: string | null }>
      >;
      issuer: Table<
        { id: string; name: string; issuer_type: string; description: string | null; iso3166_1_alpha2: string | null; iso3166_1_alpha3: string | null; iso3166_1_numeric: string | null; iso3166_3_code: string | null; valid_from: string | null; valid_to: string | null; continent: string | null; latitude: number | null; longitude: number | null },
        { id?: string; name: string; issuer_type: string; description?: string | null },
        Partial<{ name: string; issuer_type: string; description: string | null }>
      >;
      currency: Table<
        { id: string; name: string; iso4217_code: string | null; symbol: string | null; major_unit: string | null; minor_unit: string | null; valid_from: string | null; valid_to: string | null },
        { id?: string; name: string; iso4217_code?: string | null; symbol?: string | null; major_unit?: string | null; minor_unit?: string | null },
        Partial<{ name: string; iso4217_code: string | null; symbol: string | null; major_unit: string | null; minor_unit: string | null }>
      >;
      user_collection_entry: Table<
        { id: string; owner_id: string; catalog_design_id: string; catalog_issue_id: string | null; quantity: number; specific_year: number | null; condition_grade: number | null; acquired_on: string | null; notes: string | null; physical_location: string | null; estimated_value_amount: number | null; estimated_value_currency_id: string | null },
        { id?: string; owner_id?: string; catalog_design_id: string; catalog_issue_id?: string | null; quantity?: number; specific_year?: number | null; condition_grade?: number | null; notes?: string | null },
        Partial<{ catalog_design_id: string; catalog_issue_id: string | null; quantity: number; specific_year: number | null; condition_grade: number | null; notes: string | null }>
      >;
      user_own_piece: Table<
        { id: string; owner_id: string; item_type: "coin" | "banknote"; country_name: string; denomination: string; year: number | null; quantity: number; condition_grade: number | null; notes: string | null; created_at: string; currency_code?: string | null },
        { id?: string; owner_id?: string; item_type: "coin" | "banknote"; country_name: string; denomination: string; year?: number | null; quantity?: number; condition_grade?: number | null; notes?: string | null; currency_code?: string | null },
        Partial<{ item_type: "coin" | "banknote"; country_name: string; denomination: string; year: number | null; quantity: number; condition_grade: number | null; notes: string | null; currency_code: string | null }>
      >;
      user_photo: Table<
        { id: string; owner_id: string; own_piece_id: string | null; entry_id: string | null; side: "obverse" | "reverse"; storage_path: string; created_at: string },
        { id?: string; owner_id?: string; own_piece_id?: string | null; entry_id?: string | null; side: "obverse" | "reverse"; storage_path: string },
        Partial<{ storage_path: string }>
      >;
      user_preferences: Table<
        { owner_id: string; album_issuer_filter: string | null; album_item_type_filter: string | null; album_order: string | null; active_filters: Json },
        { owner_id?: string; album_issuer_filter?: string | null; album_item_type_filter?: string | null; album_order?: string | null; active_filters?: Json },
        Partial<{ album_issuer_filter: string | null; album_item_type_filter: string | null; album_order: string | null; active_filters: Json }>
      >;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
