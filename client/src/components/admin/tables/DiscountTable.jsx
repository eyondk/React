import React, { useEffect, useMemo, useState } from "react";
import { listDiscounts } from "../../../api/discounts";
import { FiEdit2, FiTrash2 } from "react-icons/fi";

export default function DiscountTable({
  refreshKey,
  selectedId,
  onSelect,
  onEdit,
  onArchive,
  onManageProducts,
}) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  // filters / pagination
  const [discCode, setDiscCode] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");       // 'all' | 'current' | 'active' | 'inactive'
  const [linkedFilter, setLinkedFilter] = useState("any");       // 'any' | 'linked' | 'unlinked'  // NEW
  const [limit, setLimit] = useState(20);
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);

  const page = useMemo(() => {
    const current = Math.floor(offset / limit) + 1;
    const pages = Math.max(1, Math.ceil(total / limit));
    return { current, pages };
  }, [offset, limit, total]);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const resp = await listDiscounts({
          disc_code: discCode || undefined,
          status: statusFilter === "all" ? undefined : statusFilter, // NEW
          linked: linkedFilter === "any" ? undefined : linkedFilter, // NEW
          limit,
          offset,
        });
        if (!alive) return;
        setRows(resp.items || []);
        setTotal(resp.page?.total ?? 0);
      } catch (e) {
        if (!alive) return;
        setErr(e?.message || "Failed to load discounts");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [discCode, statusFilter, linkedFilter, limit, offset, refreshKey]);

  // reset to first page when filters change (except offset/limit)
  useEffect(() => {
    setOffset(0);
  }, [discCode, statusFilter, linkedFilter, limit]);

  // Server already sorts: (unlinked first) → current → created_at desc → disc_id desc.
  // If you still want a stable client sort, keep it minimal (no re-order across groups).
  const viewRows = rows;

  if (loading) return <div className="p-4">Loading…</div>;
  if (err) return <div className="p-4 text-red-600">Error: {err}</div>;

  const peso = (v) => (v ? `₱${Number(v).toLocaleString()}` : "—");

  return (
    <div className="w-full space-y-3">
      {/* Filters */}
      <div className="flex flex-wrap items-end gap-3 px-2">

        {/* Status filter */}
        <div className="flex flex-col">
          <label className="text-sm text-gray-600 mb-1">Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border rounded-md px-2 py-2 text-sm"
          >
            <option value="all">All</option>
            <option value="current">Current</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Linked filter (NEW) */}
        <div className="flex flex-col">
          <label className="text-sm text-gray-600 mb-1">Linked</label>
          <select
            value={linkedFilter}
            onChange={(e) => setLinkedFilter(e.target.value)}
            className="border rounded-md px-2 py-2 text-sm"
          >
            <option value="any">Any</option>
            <option value="linked">Linked</option>
            <option value="unlinked">Unlinked</option>
          </select>
        </div>

        {/* Rows per page (optional) */}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-sm text-gray-600">Rows per page</span>
          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="border rounded-md px-2 py-2 text-sm"
          >
            {[10, 20, 50, 100].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="w-full overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="text-left text-gray-600 border-b">
              <th className="px-4 py-3"></th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Min. Tray Qty</th>
              <th className="px-4 py-3">Min. Order</th>
              <th className="px-4 py-3">Max. Uses</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Assigned Products</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {viewRows.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-6 text-center text-gray-500">
                  No discounts.
                </td>
              </tr>
            ) : (
              viewRows.map((d) => {
                const isSelected = d.disc_id === selectedId;
                const discountLabel =
                  d.disc_method === "percentage"
                    ? `${Number(d.disc_value).toLocaleString()}% OFF`
                    : `${peso(d.disc_value)} OFF`;

                const isLinked = d.is_linked ?? (d.product_count || 0) > 0; // backend sends is_linked

                return (
                  <tr
                    key={d.disc_id}
                    className={`hover:bg-yellow-50 transition cursor-pointer ${
                      isSelected ? "ring-2 ring-yellow-400" : ""
                    }`}
                    onClick={() => onSelect?.(d)}
                  >
                    {/* Select */}
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        className="accent-yellow-500 focus:ring-2 focus:ring-black"
                        checked={isSelected}
                        onChange={() => onSelect?.(d)}
                      />
                    </td>

                    <td className="px-4 py-3 font-medium">{d.disc_code}</td>
                    <td className="px-4 py-3">{discountLabel}</td>
                    <td className="px-4 py-3 capitalize">{d.disc_method}</td>
                    <td className="px-4 py-3">{d.min_qty}</td>
                    <td className="px-4 py-3">{d.min_ord_total ? peso(d.min_ord_total) : "—"}</td>
                    <td className="px-4 py-3">{d.max_uses ?? "∞"}</td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                          d.is_current
                            ? "bg-green-100 text-green-700"
                            : d.is_active
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {d.is_current ? "Current" : d.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* Assigned products + linked badge */}
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-2">
                        <button
                          className="underline text-blue-700 hover:opacity-70"
                          title="View / change products"
                          onClick={() => onManageProducts?.(d)}
                        >
                          {d.product_count || 0}
                        </button>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            isLinked ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"
                          }`}
                          title={isLinked ? "Has linked products" : "No linked products"}
                        >
                          {isLinked ? "Linked" : "Unlinked"}
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-2">
                        <button
                          className="p-2 rounded-md border hover:bg-yellow-50"
                          title="Edit"
                          onClick={() => onEdit?.(d)}
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          className="p-2 rounded-md border hover:bg-red-50"
                          title="Archive"
                          onClick={() => onArchive?.(d)}
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-2 py-2">
        <div className="text-sm text-gray-600">
          Page {page.current} of {page.pages} • {total.toLocaleString()} result
          {total === 1 ? "" : "s"}
        </div>
        <div className="flex items-center gap-2">
          <button
            className="px-3 py-2 border rounded-md disabled:opacity-50"
            disabled={offset <= 0}
            onClick={() => setOffset(Math.max(0, offset - limit))}
          >
            Prev
          </button>
          <button
            className="px-3 py-2 border rounded-md disabled:opacity-50"
            disabled={offset + limit >= total}
            onClick={() => setOffset(offset + limit)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
