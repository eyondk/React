export type UserRow = {
  auth_id: number;
  user_uuid?: string;
  email: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  role_name?: string | null;
  is_active: boolean;
  contact_no?: string | null;
  sex?: string | null;
};

export async function listUsers(role /* 'Admin' | 'Farmer' | 'Buyer' | undefined */) {
  const q = role ? `?role=${encodeURIComponent(role)}` : "";
  const res = await fetch(`/api/users/list/${q}`, { credentials: "include" });
  const raw = await res.text();
  try {
    const data = JSON.parse(raw);
    if (!res.ok || !data?.ok) throw new Error(data?.error || `listUsers failed (${res.status})`);
    return data.items;
  } catch {
    throw new Error(raw.slice(0, 400));
  }
}

export async function userStats(): Promise<Record<string, number>> {
  const res = await fetch("/api/users/stats/", { credentials: "include" });
  if (!res.ok) throw new Error(`userStats failed (${res.status})`);
  const data = await res.json();
  if (!data?.ok) throw new Error(data?.error || "userStats failed");
  return data.stats as Record<string, number>;
}
