import React, { useEffect, useState } from "react";
import Table from "../../Table";
import { listProducts } from "../../../api/product"; // your API client

export default function ProductTable({ type, refreshKey, selectedId, onSelect }) {
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState(null);

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        setErr(null);
        const items = await listProducts({ type });
        if (!ignore) setRows(items);
      } catch (e) {
        if (!ignore) setErr(String(e));
      }
    })();
    return () => { ignore = true; };
  }, [type, refreshKey]);

  const headers = [
    "Category",
    "Size",
    "Description",
    "Price(₱)",
    "Stock Quantity",
    "Status",
    "" // select column
  ];

  if (err) {
    return <div className="text-red-600">Error: {err}</div>;
  }

  return (
    <Table headers={headers}>
      {rows.map((r) => {
        const checked = selectedId === r.prod_id;
        return (
          <tr
            key={r.prod_id}
            className="bg-yellow-100 text-gray-700 cursor-pointer"
            onClick={() => onSelect?.(r)}
          >
            <td className="px-4 py-3 text-center font-medium">{r.category || "—"}</td>
            <td className="px-4 py-3 text-center">{r.size_name || "—"}</td>
            <td className="px-4 py-3">{r.prod_description || "—"}</td>
            <td className="px-4 py-3 text-center">{r.prod_unit_price}</td>
            <td className="px-4 py-3 text-center">{r.product_qty}</td>
            <td className={`px-4 py-3 text-center ${r.prod_status === "active" ? "text-green-600" : "text-red-500"}`}>
              {r.prod_status}
            </td>
            <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
              <input
                type="radio"        // single selection
                name="product-select"
                className="accent-primaryYellow"
                checked={checked}
                onChange={() => onSelect?.(r)}
              />
            </td>
          </tr>
        );
      })}
    </Table>
  );
}
