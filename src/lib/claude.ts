const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

async function callEdgeFunction(fnName: string, payload: unknown): Promise<string> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/${fnName}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      Apikey: SUPABASE_ANON_KEY,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Edge function error: ${err}`);
  }

  const data = await res.json();
  return data.result as string;
}

export async function generateEmail(prompt: string): Promise<string> {
  return callEdgeFunction('generate-email', { prompt });
}

export async function generatePrepKit(prompt: string): Promise<string> {
  return callEdgeFunction('generate-prep-kit', { prompt });
}

export async function parseProfile(prompt: string): Promise<string> {
  return callEdgeFunction('parse-profile', { prompt });
}
