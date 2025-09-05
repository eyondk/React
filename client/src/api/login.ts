// client/src/api/login.ts
// TypeScript API client for session login (no JWT)

export type User = {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
};

export type MeResponse =
  | { authenticated: true; user: User }
  | { authenticated: false };

export type LoginResponse =
  | { ok: true; user: User }
  | { ok: false; error: string };

function getCookie(name: string): string | undefined {
  return document.cookie
    .split("; ")
    .find((row) => row.startsWith(name + "="))
    ?.split("=")[1];
}

/** Fetch CSRF cookie so we can POST safely */
export async function fetchCsrf(): Promise<void> {
  const res = await fetch("/api/auth/csrf/", { credentials: "include" });
  console.log("GET /api/auth/csrf/ →", res.status);
}

/** POST email/username + password; Django sets the session cookie on success */
export async function login(
  identifier: string, // email OR username
  password: string
): Promise<LoginResponse> {
  if (!identifier || !password) {
    return { ok: false, error: "Email and password required" };
  }

  const csrftoken = getCookie("csrftoken") ?? "";
  const isEmail = identifier.includes("@");
  const payload = isEmail
    ? { email: identifier, password }
    : { username: identifier, password };

  // Debug (do NOT log the real password)
  console.log("POST /api/auth/login/ payload →", {
    ...payload,
    password: "(hidden)",
  });

  const res = await fetch("/api/auth/login/", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": csrftoken,
    },
    body: JSON.stringify(payload),
  });
  console.log("POST /api/auth/login/ →", res.status);

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    /* ignore */
  }

  if (!res.ok || !data?.ok) {
    return {
      ok: false,
      error: data?.error || `Login failed (${res.status})`,
    };
  }

  return data as LoginResponse;
}

/** Who am I? Uses the session cookie (no token) */
export async function me(): Promise<MeResponse> {
  const res = await fetch("/api/auth/me/", { credentials: "include" });
  console.log("GET /api/auth/me/ →", res.status);
  return (await res.json()) as MeResponse;
}

/** Log out (clears the session) */
export async function logout(): Promise<{ ok: true }> {
  const csrftoken = getCookie("csrftoken") ?? "";
  const res = await fetch("/api/auth/logout/", {
    method: "POST",
    credentials: "include",
    headers: { "X-CSRFToken": csrftoken },
  });
  console.log("POST /api/auth/logout/ →", res.status);
  return { ok: true };
}
