/* The AI and model choices shown in the dropdowns. Model names change often: edit this list to match your account. */
const PROVIDERS = [
  { id: "anthropic", name: "Claude (Anthropic)", models: ["claude-opus-5-6", "claude-sonnet-5-6", "claude-haiku-5-5", "claude-fable-5-2"] },
  { id: "openai", name: "ChatGPT (OpenAI)", models: ["gpt-5", "gpt-5-mini"] },
  { id: "google", name: "Gemini (Google)", models: ["gemini-2.5-pro", "gemini-2.5-flash"] },
  { id: "ollama", name: "Ollama (on your PC)", models: ["llama3.2", "qwen2.5", "gemma3"] },
  { id: "other", name: "Other", models: [] },
];
