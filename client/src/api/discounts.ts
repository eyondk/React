
export type DiscountRow = {
  disc_id: number;
  disc_code: string;
  disc_value: string;          // string from server; parse as needed
  disc_method: "fixed" | "percentage";
  min_qty: number;
  min_ord_total?: string | null;
  max_uses?: number | null;
  valid_from?: string | null;
  valid_until?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type DiscountItem = DiscountRow & {
  is_current: boolean;
  product_count: number;
  is_linked?: boolean; // NEW (backend sends it)
};

export type DiscountListParams = {
  disc_id?: number;
  disc_code?: string;
  only_current?: boolean;
  status?: "all" | "current" | "active" | "inactive";     // NEW
  linked?: "any" | "linked" | "unlinked";                  // NEW
  now?: string;                                            // NEW (ISO)
  limit?: number;
  offset?: number;
};


export type DiscountListResponse = {
  ok: true;
  items: DiscountItem[];
  page: { limit: number; offset: number; total: number };
};

export type CreateDiscountInput = {
  disc_code: string;
  disc_value: number | string;
  disc_method: "fixed" | "percentage";
  min_qty: number;
  min_ord_total?: number | string;
  max_uses?: number;
  valid_from?: string;
  valid_until?: string;
  is_active?: boolean;
};

export type UpdateDiscountInput = {
  disc_id: number; // we’ll use the id to target the row
  new_disc_code?: string;
  disc_value?: number | string;
  disc_method?: "fixed" | "percentage";
  min_qty?: number;
  min_ord_total?: number | string;
  max_uses?: number;
  valid_from?: string;
  valid_until?: string;
  is_active?: boolean;
};

/* ---------- Eligible products for discount ---------- */

export type EligibleProductsParams = {
  disc_id?: number | null;   // optional, your SQL also accepts null
  q?: string;                // search text
  only_unlinked?: boolean;   // default true in backend
  limit?: number;            // default 20 in backend
  offset?: number;           // default 0 in backend
};

export type EligibleProductRow = {
  prod_id: number;
  prod_name: string;
  prod_unit_price: number;
  size_id: number | null;
  size_description?: string;     // <— add
  p_categ_id: number | null;
  product_qty?: number | null;   // <— add
  has_discount: boolean;
};

export type EligibleProductsResponse = {
  items: EligibleProductRow[];
  page: { total: number; limit: number; offset: number; has_more: boolean };
  echo: { q?: string; only_unlinked: boolean; disc_id: number | null };
};

/* =========================
   Utilities
   ========================= */

function appendIf(fd: FormData, key: string, v: unknown) {
  if (v === undefined || v === null) return;
  fd.append(key, String(v));
}

function getCookie(name: string): string | undefined {
  return document.cookie
    .split("; ")
    .find((row) => row.startsWith(name + "="))
    ?.split("=")[1];
}

async function parseMaybeJSON(res: Response) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(text.slice(0, 400));
  }
}

function buildQuery(params?: Record<string, unknown>) {
  const search = new URLSearchParams();
  if (!params) return "";
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    search.append(k, String(v));
  });
  const s = search.toString();
  return s ? `?${s}` : "";
}

/* =========================
   API Calls
   ========================= */

/**
 * GET /api/discounts/list/
 * Mirrors your discount_list view: optional filters + pagination.
 */
export async function listDiscounts(
  params?: DiscountListParams
): Promise<DiscountListResponse> {
  const res = await fetch(`/api/discounts/list/${buildQuery(params)}`, {
    credentials: "include",
  });
  const data = await parseMaybeJSON(res);
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `listDiscounts failed (${res.status})`);
  }
  return data as DiscountListResponse;
}

/** Convenience helpers (optional) */
export async function listCurrentDiscounts(limit = 50, offset = 0) {
  return listDiscounts({ only_current: true, limit, offset });
}
export async function getDiscountById(disc_id: number) {
  const resp = await listDiscounts({ disc_id, limit: 1, offset: 0 });
  return resp.items[0] ?? null;
}

/**
 * POST /api/discounts/create/
 */
export async function createDiscount(input: CreateDiscountInput) {
  const fd = new FormData();
  fd.append("disc_code", input.disc_code);
  fd.append("disc_value", String(input.disc_value));
  fd.append("disc_method", input.disc_method);
  fd.append("min_qty", String(input.min_qty));
  appendIf(fd, "min_ord_total", input.min_ord_total);
  appendIf(fd, "max_uses", input.max_uses);
  appendIf(fd, "valid_from", input.valid_from);
  appendIf(fd, "valid_until", input.valid_until);
  fd.append("is_active", String(input.is_active ?? true));

  const res = await fetch("/api/discounts/create/", {
    method: "POST",
    credentials: "include",
    headers: { "X-CSRFToken": getCookie("csrftoken") ?? "" },
    body: fd,
  });

  const data = await parseMaybeJSON(res);
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `createDiscount failed (${res.status})`);
  }
  return data as { ok: true; disc_id: number };
}

export async function updateDiscount(input: UpdateDiscountInput) {
  const fd = new FormData();
  if (input.new_disc_code !== undefined) fd.append("new_disc_code", input.new_disc_code);
  if (input.disc_value !== undefined)    fd.append("disc_value", String(input.disc_value));
  if (input.disc_method !== undefined)   fd.append("disc_method", input.disc_method);
  if (input.min_qty !== undefined)       fd.append("min_qty", String(input.min_qty));
  if (input.min_ord_total !== undefined) fd.append("min_ord_total", String(input.min_ord_total));
  if (input.max_uses !== undefined)      fd.append("max_uses", String(input.max_uses));
  if (input.valid_from !== undefined)    fd.append("valid_from", input.valid_from ?? "");
  if (input.valid_until !== undefined)   fd.append("valid_until", input.valid_until ?? "");
  if (typeof input.is_active === "boolean") fd.append("is_active", String(input.is_active));

  const res = await fetch(`/api/discounts/update/${input.disc_id}/`, {
    method: "POST",
    credentials: "include",
    headers: { "X-CSRFToken": getCookie("csrftoken") ?? "" },
    body: fd,
  });

  const data = await parseMaybeJSON(res);
  if (!res.ok || !data?.ok) {
    if (res.status === 409) {
      // linked to products — editing is blocked
      throw new Error(data?.error || "Cannot edit: discount is linked to products.");
    }
    throw new Error(data?.error || `updateDiscount failed (${res.status})`);
  }
  return data as { ok: true; disc_id: number; updated: number };
}

/** Shortcuts */
export async function renameDiscount(disc_id: number, newCode: string) {
  return updateDiscount({ disc_id, new_disc_code: newCode });
}

export async function setDiscountActive(disc_id: number, active: boolean) {
  return updateDiscount({ disc_id, is_active: active });
}
export async function setDiscountWindow(
  disc_id: number,
  valid_from?: string,
  valid_until?: string
) {
  return updateDiscount({ disc_id, valid_from, valid_until });
}

/**
 * POST /api/discounts/archive/<disc_id>/
 * or POST /api/discounts/archive/ (identify by code)
 */
export type ArchiveDiscountInput =
  | { disc_id: number; end_now?: boolean }
  | { ident_disc_code: string; end_now?: boolean };

export async function archiveDiscount(input: ArchiveDiscountInput) {
  const fd = new FormData();
  if ("disc_id" in input) fd.append("disc_id", String(input.disc_id));
  if ("ident_disc_code" in input) fd.append("ident_disc_code", input.ident_disc_code);
  if (typeof input.end_now === "boolean") fd.append("end_now", String(input.end_now));

  const url =
    "disc_id" in input
      ? `/api/discounts/archive/${input.disc_id}/`
      : `/api/discounts/archive/`;

  const res = await fetch(url, {
    method: "POST",
    credentials: "include",
    headers: { "X-CSRFToken": getCookie("csrftoken") ?? "" },
    body: fd,
  });

  const data = await parseMaybeJSON(res);
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `archiveDiscount failed (${res.status})`);
  }
  return data as { ok: true; disc_id: number };
}

/** Convenience helpers */
export async function archiveById(disc_id: number, end_now = true) {
  return archiveDiscount({ disc_id, end_now });
}
export async function archiveByCode(code: string, end_now = true) {
  return archiveDiscount({ ident_disc_code: code, end_now });
}

/**
 * GET /api/discounts/eligible/
 * Works with your SQL + Django view that returns:
 * {
 *   results: [ ...rows ],
 *   meta: { total, limit, offset, has_more, q, only_unlinked, disc_id }
 * }
 */
export async function fetchEligibleProductsForDiscount(params?: EligibleProductsParams) {
  const queryParams: Record<string, unknown> = {
    q: params?.q,
    only_unlinked: params?.only_unlinked,
    limit: params?.limit,
    offset: params?.offset,
  };

  // Important: pass disc_id to trigger stock/active checks; pass "null" to mean SQL NULL.
  if (params && ("disc_id" in params)) {
    queryParams.disc_id = params.disc_id === null ? "null" : params.disc_id;
  }

  const res = await fetch(`/api/discounts/eligible/${buildQuery(queryParams)}`, {
    credentials: "include",
  });
  const data = await parseMaybeJSON(res);
  if (!res.ok) throw new Error(data?.error || `fetchEligibleProductsForDiscount failed (${res.status})`);

  const items: EligibleProductRow[] = (data.results ?? []).map((r: any) => ({
    prod_id: Number(r.prod_id),
    prod_name: String(r.prod_name ?? ""),
    prod_unit_price: Number(r.prod_unit_price ?? 0),
    size_id: r.size_id ?? null,
    size_description: String(r.size_description ?? "-"),
    p_categ_id: r.p_categ_id ?? null,
    product_qty: r.product_qty ?? null,
    has_discount: !!r.has_discount,
  }));

  return {
    items,
    page: {
      total: Number(data.meta?.total ?? 0),
      limit: Number(data.meta?.limit ?? (params?.limit ?? 20)),
      offset: Number(data.meta?.offset ?? (params?.offset ?? 0)),
      has_more: !!data.meta?.has_more,
    },
    echo: {
      q: data.meta?.q,
      only_unlinked: !!data.meta?.only_unlinked,
      disc_id: data.meta?.disc_id ?? null,
    },
  };
}


// discounts.ts (add this)

export type CreateAndApplyInput = {
  disc_code: string;
  disc_value: number | string;
  disc_method: "fixed" | "percentage";
  min_qty: number;
  min_ord_total?: number | string;
  max_uses?: number | string
  valid_from?: string | null;
  valid_until?: string | null;
  is_active?: boolean;
  product_ids?: number[];      // optional
  require_unlinked?: boolean;  // optional, defaults true
};

export async function createDiscountAndApply(input: CreateAndApplyInput) {
  const payload = {
    disc_code: input.disc_code,
    disc_value: Number(input.disc_value),
    disc_method: input.disc_method,
    min_qty: Number(input.min_qty),
    min_ord_total:
      input.min_ord_total === undefined || input.min_ord_total === null || input.min_ord_total === ""
        ? null
        : Number(input.min_ord_total),
    max_uses:
      input.max_uses === undefined || input.max_uses === null || input.max_uses === ""
        ? null
        : Number(input.max_uses),
    valid_from: input.valid_from ?? null,
    valid_until: input.valid_until ?? null,
    is_active: input.is_active ?? true,
    product_ids: Array.isArray(input.product_ids) ? input.product_ids : [],
    require_unlinked: input.require_unlinked ?? true,
  };

  const res = await fetch("/api/discounts/create_apply/", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": getCookie("csrftoken") ?? "",
    },
    body: JSON.stringify(payload),
  });

  const data = await parseMaybeJSON(res);
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `createDiscountAndApply failed (${res.status})`);
  }
  return data as { ok: true; disc_id: number; updated_count: number };
}
