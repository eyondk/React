// components/super-admin/tables/AdminVerTable.jsx
import React, { useEffect, useMemo, useState } from "react";
import Table from "../../Table";

/**
 * Props:
 *  - rows: Array of user rows from the API (user_uuid, first_name, last_name, email, role_name, is_active, created_at)
 *  - option: "Pending" | "Approved" | "Rejected" | "All"
 */
export default function AdminVerTable({ rows = [], option = "All" }) {
  // normalize incoming rows into what we render
  const normalized = useMemo(
    () =>
      rows.map((u, idx) => {
        const status =
          u?.is_active === null
            ? "Pending"
            : u?.is_active
            ? "Approved"
            : "Rejected";

        return {
          key: u?.user_uuid || u?.auth_id || `row-${idx}`,
          name: [u?.first_name, u?.middle_name, u?.last_name]
            .filter(Boolean)
            .join(" ") || "—",
          email: u?.email || "—",
          role: u?.role_name || "Admin",
          status,
          created: u?.created_at
            ? new Date(u.created_at).toLocaleString()
            : "—",
        };
      }),
    [rows]
  );

  const filtered = useMemo(() => {
    if (!option || option === "All") return normalized;
    return normalized.filter((r) => r.status === option);
  }, [normalized, option]);

  // selection state is tied to the currently filtered list
  const [selected, setSelected] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  useEffect(() => {
    setSelected(Array(filtered.length).fill(false));
    setSelectAll(false);
  }, [filtered]);

  const toggleRow = (i) => {
    const copy = [...selected];
    copy[i] = !copy[i];
    setSelected(copy);
    setSelectAll(copy.every(Boolean));
  };

  const headers = [
    "Admin",
    "Email",
    "Role",
    "Status",
    "Created",
    <input
      key="selectAll"
      type="checkbox"
      className="accent-primaryYellow focus:ring-2 focus:ring-black"
      checked={selectAll}
      onChange={(e) => {
        const v = e.target.checked;
        setSelectAll(v);
        setSelected(Array(filtered.length).fill(v));
      }}
    />,
  ];

  return (
    <Table headers={headers}>
      {filtered.length === 0 ? (
        <tr>
          <td className="px-4 py-3 text-center text-gray-500" colSpan={6}>
            No admins to show.
          </td>
        </tr>
      ) : (
        filtered.map((r, i) => (
          <tr
            key={r.key}
            className="bg-yellow-100 text-gray-700 rounded-lg shadow-sm transition"
          >
            <td className="px-4 py-3 text-center font-medium">{r.name}</td>
            <td className="px-4 py-3 text-center">{r.email}</td>
            <td className="px-4 py-3 text-center">{r.role}</td>
            <td
              className={`px-4 py-3 text-center font-medium ${
                r.status === "Approved"
                  ? "text-green-600"
                  : r.status === "Pending"
                  ? "text-amber-600"
                  : "text-red-500"
              }`}
            >
              {r.status}
            </td>
            <td className="px-4 py-3 text-center">{r.created}</td>
            <td className="px-4 py-3 text-center">
              <input
                type="checkbox"
                className="accent-primaryYellow focus:ring-2 focus:ring-black"
                checked={selected[i] || false}
                onChange={() => toggleRow(i)}
              />
            </td>
          </tr>
        ))
      )}
    </Table>
  );
}
