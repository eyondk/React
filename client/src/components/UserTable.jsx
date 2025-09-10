// // components/UserTable.jsx
// import React, { useEffect, useMemo, useState } from "react";
// import { FaRegEye } from "react-icons/fa";
// import { FiEdit } from "react-icons/fi";
// import Table from "./Table";
// import { Link } from "react-router-dom";

// /**
//  * Props
//  *  - role:      url prefix for view/edit routes (e.g. "super-admin")
//  *  - option:    role filter tab: "Admin" | "Farmer" | "Buyer" | "All"
//  *  - type:      status filter: "Active" | "Inactive" | "All"
//  *  - rows:      array from the backend. Accepts flexible shapes:
//  *               {
//  *                 user_uuid | id,
//  *                 first_name, middle_name, last_name,
//  *                 email,
//  *                 role_name | role,
//  *                 is_active | status (boolean or "Active"/"Inactive")
//  *               }
//  */


// export default function UserTable({ role = "super-admin", option = "All", type = "All", rows = [] }) {
//   // Normalize incoming rows to a consistent shape for rendering
//   const normalized = useMemo(() => {
//     return rows.map((u, idx) => {
//       const id =
//         u.user_uuid || u.uuid || u.id || `row-${idx}`;

//       const first =
//         u.first_name ?? u.firstName ?? "";
//       const middle =
//         u.middle_name ?? u.middleName ?? "";
//       const last =
//         u.last_name ?? u.lastName ?? "";

//       const fullName = [first, middle, last].filter(Boolean).join(" ") || "—";

//       const roleName =
//         u.role_name ?? u.role ?? "—";

//       // status may arrive as boolean (is_active) or string ("Active"/"Inactive")
//       const statusBool =
//         typeof u.is_active === "boolean"
//           ? u.is_active
//           : typeof u.status === "string"
//           ? u.status.toLowerCase() === "active"
//           : null;

//       const status =
//         statusBool === null
//           ? (u.status ? String(u.status) : "Inactive")
//           : statusBool
//           ? "Active"
//           : "Inactive";

//       return {
//         key: id,
//         name: fullName,
//         email: u.email ?? "—",
//         role: roleName,
//         status,
//         raw: u,
//       };
//     });
//   }, [rows]);

//   // Apply role + status filters
//   const filteredUsers = useMemo(() => {
//     return normalized.filter((u) => {
//       const roleMatch =
//         !option || option === "All" ? true : u.role.toLowerCase() === option.toLowerCase();
//       const statusMatch =
//         !type || type === "All" ? true : u.status.toLowerCase() === type.toLowerCase();
//       return roleMatch && statusMatch;
//     });
//   }, [normalized, option, type]);

//   // Selection state tied to the filtered list
//   const [selected, setSelected] = useState([]);
//   const [selectAll, setSelectAll] = useState(false);

//   useEffect(() => {
//     setSelected(Array(filteredUsers.length).fill(false));
//     setSelectAll(false);
//   }, [filteredUsers]);

//   const toggleRow = (index) => {
//     const next = [...selected];
//     next[index] = !next[index];
//     setSelected(next);
//     setSelectAll(next.every(Boolean));
//   };

//   const headers = [
//     <input
//       key="selectAll"
//       type="checkbox"
//       checked={selectAll}
//       className="accent-primaryYellow focus:ring-2 focus:ring-black"
//       onChange={(e) => {
//         const v = e.target.checked;
//         setSelectAll(v);
//         setSelected(Array(filteredUsers.length).fill(v));
//       }}
//     />,
//     "Full Name",
//     "Email",
//     "Role",
//     "Status",
//     "Actions",
//   ];

//   return (
//     <Table headers={headers}>
//       {filteredUsers.length === 0 ? (
//         <tr>
//           <td className="px-4 py-3 text-center text-gray-500" colSpan={6}>
//             No users to display.
//           </td>
//         </tr>
//       ) : (
//         filteredUsers.map((item, index) => (
//           <tr key={item.key} className="bg-yellow-100 text-gray-700 rounded-lg shadow-sm transition">
//             <td className="px-4 py-3 text-center">
//               <input
//                 type="checkbox"
//                 checked={selected[index] || false}
//                 onChange={() => toggleRow(index)}
//                 className="accent-primaryYellow focus:ring-2 focus:ring-black"
//               />
//             </td>

//             <td className="px-4 py-3 text-center font-medium">{item.name}</td>
//             <td className="px-4 py-3 text-center">{item.email}</td>
//             <td className="px-4 py-3 text-center">{item.role}</td>

//             <td
//               className={`px-4 py-3 text-center font-medium ${
//                 item.status === "Active" ? "text-green-600" : "text-red-500"
//               }`}
//             >
//               {item.status}
//             </td>

//             <td className="px-4 py-3 text-center">
//               <div className="flex flex-row gap-3 justify-center">
//                 <Link
//                   to={`/${role}/users/view-users`}
//                   state={{ user: item.raw }}
//                   className="flex items-center gap-2 bg-primaryYellow text-black px-4 py-2 rounded-lg hover:opacity-90"
//                 >
//                   <FaRegEye />
//                   <span>View</span>
//                 </Link>

//                 <Link
//                   to={`/${role}/users/edit-users`}
//                   state={{ user: item.raw }}
//                   className="flex items-center gap-2 bg-yellow-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-yellow-200"
//                 >
//                   <FiEdit />
//                   <span>Edit</span>
//                 </Link>
//               </div>
//             </td>
//           </tr>
//         ))
//       )}
//     </Table>
//   );
// }


// components/UserTable.jsx
import React, { useEffect, useMemo, useState } from "react";
import { FaRegEye } from "react-icons/fa";
import { FiEdit } from "react-icons/fi";
import Table from "./Table";
import { Link } from "react-router-dom";

/**
 * Props
 *  - role:      url prefix for view/edit routes (e.g. "super-admin")
 *  - option:    role filter tab: "Admin" | "Farmer" | "Buyer" | "All"
 *  - type:      status filter: "Active" | "Inactive" | "All"
 *  - rows:      array from the backend. Accepts flexible shapes:
 *               {
 *                 user_uuid | id,
 *                 first_name, middle_name, last_name,
 *                 email,
 *                 role_name | role,
 *                 is_active | status (boolean or "Active"/"Inactive")
 *               }
 *  - onSelectionChange?: (selectedIds: string[]) => void
 */

export default function UserTable({
  role = "super-admin",
  option = "All",
  type = "All",
  rows = [],
  onSelectionChange, // <-- NEW PROP
}) {
  // Normalize incoming rows to a consistent shape for rendering
  const normalized = useMemo(() => {
    return rows.map((u, idx) => {
      const id = u.user_uuid || u.uuid || u.id || `row-${idx}`;

      const first = u.first_name ?? u.firstName ?? "";
      const middle = u.middle_name ?? u.middleName ?? "";
      const last = u.last_name ?? u.lastName ?? "";

      const fullName = [first, middle, last].filter(Boolean).join(" ") || "—";

      const roleName = u.role_name ?? u.role ?? "—";

      // status may arrive as boolean (is_active) or string ("Active"/"Inactive")
      const statusBool =
        typeof u.is_active === "boolean"
          ? u.is_active
          : typeof u.status === "string"
          ? u.status.toLowerCase() === "active"
          : null;

      const status =
        statusBool === null
          ? (u.status ? String(u.status) : "Inactive")
          : statusBool
          ? "Active"
          : "Inactive";

      return {
        key: id,
        name: fullName,
        email: u.email ?? "—",
        role: roleName,
        status,
        raw: u,
      };
    });
  }, [rows]);

  // Apply role + status filters
  const filteredUsers = useMemo(() => {
    return normalized.filter((u) => {
      const roleMatch =
        !option || option === "All"
          ? true
          : u.role.toLowerCase() === option.toLowerCase();
      const statusMatch =
        !type || type === "All"
          ? true
          : u.status.toLowerCase() === type.toLowerCase();
      return roleMatch && statusMatch;
    });
  }, [normalized, option, type]);

  // Selection state tied to the filtered list
  const [selected, setSelected] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  // Reset selection when data changes
  useEffect(() => {
    setSelected(Array(filteredUsers.length).fill(false));
    setSelectAll(false);
  }, [filteredUsers]);

  // Notify parent of selection changes
  useEffect(() => {
    if (onSelectionChange) {
      const selectedIds = filteredUsers
        .filter((_, idx) => selected[idx])
        .map((u) => u.key);
      onSelectionChange(selectedIds);
    }
  }, [selected, filteredUsers, onSelectionChange]);

  const toggleRow = (index) => {
    const next = [...selected];
    next[index] = !next[index];
    setSelected(next);
    setSelectAll(next.every(Boolean));
  };

  const toggleAll = (checked) => {
    setSelectAll(checked);
    setSelected(Array(filteredUsers.length).fill(checked));
  };

  const headers = [
    <input
      key="selectAll"
      type="checkbox"
      checked={selectAll}
      className="accent-primaryYellow focus:ring-2 focus:ring-black"
      onChange={(e) => toggleAll(e.target.checked)}
    />,
    "Full Name",
    "Email",
    "Role",
    "Status",
    "Actions",
  ];

  return (
    <Table headers={headers}>
      {filteredUsers.length === 0 ? (
        <tr>
          <td className="px-4 py-3 text-center text-gray-500" colSpan={6}>
            No users to display.
          </td>
        </tr>
      ) : (
        filteredUsers.map((item, index) => (
          <tr
            key={item.key}
            className="bg-yellow-100 text-gray-700 rounded-lg shadow-sm transition"
          >
            <td className="px-4 py-3 text-center">
              <input
                type="checkbox"
                checked={selected[index] || false}
                onChange={() => toggleRow(index)}
                className="accent-primaryYellow focus:ring-2 focus:ring-black"
              />
            </td>

            <td className="px-4 py-3 text-center font-medium">{item.name}</td>
            <td className="px-4 py-3 text-center">{item.email}</td>
            <td className="px-4 py-3 text-center">{item.role}</td>

            <td
              className={`px-4 py-3 text-center font-medium ${
                item.status === "Active"
                  ? "text-green-600"
                  : "text-red-500"
              }`}
            >
              {item.status}
            </td>

            <td className="px-4 py-3 text-center">
              <div className="flex flex-row gap-3 justify-center">
                <Link
                  to={`/${role}/users/view-users`}
                  state={{ user: item.raw }}
                  className="flex items-center gap-2 bg-primaryYellow text-black px-4 py-2 rounded-lg hover:opacity-90"
                >
                  <FaRegEye />
                  <span>View</span>
                </Link>

                <Link
                  to={`/${role}/users/edit-users`}
                  state={{ user: item.raw }}
                  className="flex items-center gap-2 bg-yellow-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-yellow-200"
                >
                  <FiEdit />
                  <span>Edit</span>
                </Link>
              </div>
            </td>
          </tr>
        ))
      )}
    </Table>
  );
}
