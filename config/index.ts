// Environment variables with fallbacks
export const config = {
  // API URLs
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",

  // Supabase
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",

  // Feature flags
  enableExplainability: true,
  enableAutoML: true,

  // Default settings
  defaultModelType: "random_forest",
  defaultDatasetCategory: "tabular",
}
