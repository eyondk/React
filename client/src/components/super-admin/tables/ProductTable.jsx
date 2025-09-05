// client/src/components/super-admin/tables/ProductTable.jsx
import React, { useEffect, useState } from "react";
import { listProducts } from "../../../api/product";

export default function ProductTable({ type, refreshKey, selectedId, onSelect }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const data = await listProducts();
        if (!alive) return;
        setRows(data);
      } catch (e) {
        if (!alive) return;
        setErr(e?.message || "Failed to load products");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [refreshKey]);

  const filtered = rows.filter((r) => {
    if (!type || type === "All") return true;
    return (r.category || "").toLowerCase() === type.toLowerCase();
  });

  if (loading) return <div className="p-4">Loading…</div>;
  if (err) return <div className="p-4 text-red-600">Error: {err}</div>;
  if (!filtered.length) return <div className="p-4">No products.</div>;

  return (
    <div className="w-full overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr className="text-left text-gray-600">
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Size</th>
            <th className="px-4 py-3">Description</th>
            <th className="px-4 py-3">Price(₱)</th>
            <th className="px-4 py-3">Stock Quantity</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-center">Select</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((r) => {
            const isSelected = r.prod_id === selectedId;
            return (
              <tr
                key={r.prod_id}
                className={`bg-yellow-100 text-gray-700 rounded-lg transition cursor-pointer ${
                  isSelected ? "ring-2 ring-primaryYellow" : ""
                }`}
                onClick={() => onSelect?.(r)} // click anywhere selects
              >
                <td className="px-4 py-3">{r.category || "—"}</td>
                <td className="px-4 py-3">{r.size_label || "—"}</td>
                <td className="px-4 py-3">
                  {r.prod_description || "—"}
                </td>
                <td className="px-4 py-3">{Number(r.prod_unit_price).toFixed(2)}</td>
                <td className="px-4 py-3">{r.product_qty}</td>
                <td
                  className={`px-4 py-3 font-medium ${
                    (r.prod_status || "").toLowerCase() === "active"
                      ? "text-green-600"
                      : "text-red-500"
                  }`}
                >
                  {r.prod_status}
                </td>
                <td
                  className="px-4 py-3 text-center"
                  onClick={(e) => e.stopPropagation()} // avoid double toggle
                >
                  {/* single-selection; checkbox is controlled by parent */}
                  <input
                    type="checkbox"
                    className="accent-primaryYellow focus:ring-2 focus:ring-black"
                    checked={isSelected}
                    onChange={() => onSelect?.(r)}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
