// Centralised access to server-only secrets. Each getter throws a clear error
// if the variable is missing, so failures surface at the call site with a
// readable message instead of an opaque "undefined" deep in an API client.

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. Add it to .env.local.`
    );
  }
  return value;
}

export const env = {
  get supabaseUrl() {
    return required("NEXT_PUBLIC_SUPABASE_URL");
  },
  get supabaseServiceRoleKey() {
    return required("SUPABASE_SERVICE_ROLE_KEY");
  },
  get anthropicApiKey() {
    return required("ANTHROPIC_API_KEY");
  },
  get openaiApiKey() {
    return required("OPENAI_API_KEY");
  },
  // Model used for grounded chat and PDF vision OCR. Defaults to Haiku for
  // cheaper dev usage; production sets AI_MODEL to a Sonnet build.
  get aiModel() {
    return process.env.AI_MODEL || "claude-haiku-4-5-20251001";
  },
};
