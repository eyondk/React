// src/api/products.ts
export type ProductRow = {
  prod_id: number;
  user_id: string;
  p_categ_id: number;
  size_id: number;
  disc_id?: number | null;
  prod_name: string;
  prod_description: string | null;
  product_qty: number;
  prod_unit_price: string;     // comes back as text from SQL
  prod_status: string;
  prod_img: string | null;
  created_at: string;
  updated_at: string;
  category?: string | null;    // joined from product_category
  size_name?: string | null;   // NEW: joined from size table
};

export type CreateProductInput = {
  category: string;                 // e.g. "Egg"
  prod_name: string;
  prod_description?: string;
  size_id: number;                  // required
  disc_id?: number | null;          // optional
  product_qty: number;
  prod_unit_price: number | string; // accepts number or string
  prod_status: string;              // e.g. "active"
  imageFile?: File | null;
};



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
    // server returned HTML or plain text error
    throw new Error(text.slice(0, 400));
  }
}

/**
 * GET /api/products/list/?type=Egg  (type is optional; 'All' ignored)
 */
export async function listProducts(opts?: { type?: string }): Promise<ProductRow[]> {
  const u = new URL("/api/products/list/", window.location.origin);
  if (opts?.type && opts.type !== "All") u.searchParams.set("type", opts.type);

  const res = await fetch(u.pathname + u.search, { credentials: "include" });
  const data = await parseMaybeJSON(res);
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `listProducts failed (${res.status})`);
  }
  return data.items as ProductRow[];
}

/**
 * POST /api/products/create/
 */
export async function createProduct(input: CreateProductInput) {
  const fd = new FormData();
  fd.append("category", input.category);
  fd.append("prod_name", input.prod_name);
  fd.append("prod_description", input.prod_description ?? "");
  fd.append("size_id", String(input.size_id));
  if (input.disc_id != null) fd.append("disc_id", String(input.disc_id));
  fd.append("product_qty", String(input.product_qty));
  fd.append("prod_unit_price", String(input.prod_unit_price));
  fd.append("prod_status", input.prod_status);
  if (input.imageFile) fd.append("image", input.imageFile);

  const res = await fetch("/api/products/create/", {
    method: "POST",
    credentials: "include",
    headers: { "X-CSRFToken": getCookie("csrftoken") ?? "" },
    body: fd,
  });

  const data = await parseMaybeJSON(res);
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `create failed (${res.status})`);
  }
  return data as { ok: true; prod_id: number; image_url?: string };
}

/**
 * POST /api/products/update/<prod_id>/
 * Send only the fields you want to change.
 */

export type UpdateProductInput = {
  category?: string;
  prod_name?: string;
  prod_description?: string;
  size_id?: number;
  disc_id?: number | null;
  product_qty?: number;
  prod_unit_price?: number | string;
  prod_status?: string;
  imageFile?: File | null;
};

export async function updateProduct(prod_id: number, input: UpdateProductInput) {
  const fd = new FormData();
  if (input.category != null)         fd.append("category", input.category);
  if (input.prod_name != null)        fd.append("prod_name", input.prod_name);
  if (input.prod_description != null) fd.append("prod_description", input.prod_description);
  if (input.size_id != null)          fd.append("size_id", String(input.size_id));
  if (input.disc_id != null)          fd.append("disc_id", String(input.disc_id));
  if (input.product_qty != null)      fd.append("product_qty", String(input.product_qty));
  if (input.prod_unit_price != null)  fd.append("prod_unit_price", String(input.prod_unit_price));
  if (input.prod_status != null)      fd.append("prod_status", input.prod_status);
  if (input.imageFile)                fd.append("image", input.imageFile);

  const res = await fetch(`/api/products/update/${prod_id}/`, {
    method: "POST",
    credentials: "include",
    headers: { "X-CSRFToken": getCookie("csrftoken") ?? "" },
    body: fd,
  });

  const raw = await res.text();
  try {
    const data = JSON.parse(raw);
    if (!res.ok || !data?.ok) throw new Error(data?.error || `update failed (${res.status})`);
    return data as { ok: true; image_url?: string };
  } catch {
    // If Django returned the 404 HTML page, this will help you see it:
    throw new Error(raw.slice(0, 400));
  }
}
