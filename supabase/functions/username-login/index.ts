const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};

const response = (body: Record<string, unknown>, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, "Content-Type": "application/json" },
  });

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers });
  }
  if (request.method !== "POST") {
    return response({ error: "Method not allowed" }, 405);
  }

  const rawBody = await request.text();
  if (rawBody.length > 4096) {
    return response({ error: "Invalid request" }, 400);
  }

  let input: { username?: unknown; password?: unknown };
  try {
    input = JSON.parse(rawBody);
  } catch {
    return response({ error: "Invalid request" }, 400);
  }

  const username = typeof input.username === "string" ? input.username.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";
  if (!/^[a-z0-9_]{3,20}$/.test(username) || password.length < 1 || password.length > 256) {
    return response({ error: "아이디 또는 비밀번호를 확인해 주세요." }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const publicKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !serviceRoleKey || !publicKey) {
    return response({ error: "인증 서버 설정이 완료되지 않았습니다." }, 500);
  }

  try {
    const lookup = await fetch(`${supabaseUrl}/rest/v1/rpc/email_for_member_username`, {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ p_username: username }),
    });
    if (!lookup.ok) {
      return response({ error: "로그인을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요." }, 500);
    }

    const email: unknown = await lookup.json();
    if (typeof email !== "string" || !email) {
      return response({ error: "아이디 또는 비밀번호를 확인해 주세요." }, 401);
    }

    const signIn = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: publicKey, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!signIn.ok) {
      return response({ error: "아이디 또는 비밀번호를 확인해 주세요." }, 401);
    }

    const session = await signIn.json();
    return response(session, 200);
  } catch {
    return response({ error: "인증 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요." }, 503);
  }
});
