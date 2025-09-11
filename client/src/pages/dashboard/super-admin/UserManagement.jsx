// import React, { useEffect, useMemo, useState } from "react";
// import DashboardCard from "../../../components/DashboardCard";
// import { LuUsers } from "react-icons/lu";
// import { GiFarmTractor } from "react-icons/gi";
// import { FaUserLock } from "react-icons/fa";
// import AdminVerTable from "../../../components/super-admin/tables/AdminVerTable";
// import UserTable from "../../../components/UserTable";
// import { DatePicker } from "@mui/x-date-pickers";
// import { listUsers /*, bulkVerify */ } from "../../../api/user";

// const USER_TABS = ["All", "Admin", "Farmer", "Buyer"];
// const ADMIN_VER_TABS = ["Pending", "Approved", "Rejected"];

// export default function UserManagement() {
//   const [selectedUserOption, setSelectedUserOption] = useState("Admin");
//   const [selectedAdminOption, setSelectedAdminOption] = useState("Pending");
//   const [dateFilter, setDateFilter] = useState(null);

//   // data state
//   const [users, setUsers] = useState([]);
//   const [loadingUsers, setLoadingUsers] = useState(true);
//   const [errorUsers, setErrorUsers] = useState(null);

//   // fetch users on mount
//   useEffect(() => {
//     (async () => {
//       setLoadingUsers(true);
//       setErrorUsers(null);
//       try {
//         const items = await listUsers();

//         // normalize fields so UserTable can consume them easily
//         const normalized = (items || []).map((u) => ({
//           firstName: u.first_name ?? u.firstName ?? "",
//           lastName: u.last_name ?? u.lastName ?? "",
//           email: u.email ?? "",
//           role:
//             (u.role_name ?? u.role ?? "").toString().replace(/^\s+|\s+$/g, "") || "User",
//           status:
//             u.status ??
//             (u.is_active === true ? "Active" : u.is_active === false ? "Inactive" : "Inactive"),
//           created_at: u.created_at ?? null,
//         }));

//         setUsers(normalized);
//       } catch (e) {
//         setErrorUsers(e.message || "listUsers failed");
//       } finally {
//         setLoadingUsers(false);
//       }
//     })();
//   }, []);

//   // KPI counts
//   const { adminCount, farmerCount, buyerCount } = useMemo(() => {
//     const byRoleActive = (r) =>
//       users.filter(
//         (u) => u.role.toLowerCase() === r && u.status.toLowerCase() === "active"
//       ).length;
//     return {
//       adminCount: byRoleActive("admin"),
//       farmerCount: byRoleActive("farmer"),
//       buyerCount: byRoleActive("buyer"),
//     };
//   }, [users]);

//   // rows for UserTable based on current tab + (optional) date filter
//   const rowsForTable = useMemo(() => {
//     return users.filter((u) => {
//       const roleMatch =
//         selectedUserOption === "All"
//           ? true
//           : u.role.toLowerCase() === selectedUserOption.toLowerCase();

//       // optional created_at day match
//       let dateMatch = true;
//       if (dateFilter && u.created_at) {
//         const d = new Date(u.created_at);
//         const a = new Date(dateFilter);
//         dateMatch =
//           d.getFullYear() === a.getFullYear() &&
//           d.getMonth() === a.getMonth() &&
//           d.getDate() === a.getDate();
//       }
//       return roleMatch && dateMatch;
//     });
//   }, [users, selectedUserOption, dateFilter]);

//   // (optional) bulk approve/reject handlers
//   // const handleApprove = async () => { ... }
//   // const handleReject = async () => { ... }

//   return (
//     <div className="grid grid-cols-3 gap-6">
//       {/* KPI cards */}
//       <DashboardCard
//         title="Total Active Admin Users"
//         icon={<FaUserLock className="text-6xl text-primaryYellow" />}
//         data={adminCount}
//       />
//       <DashboardCard
//         title="Total Active Farmer Users"
//         icon={<GiFarmTractor className="text-6xl text-primaryYellow" />}
//         data={farmerCount}
//       />
//       <DashboardCard
//         title="Total Active Buyer Users"
//         icon={<LuUsers className="text-6xl text-primaryYellow" />}
//         data={buyerCount}
//       />

//       {/* Toolbar: role tabs + date filter */}
//       <div className="col-span-3 flex items-center justify-between">
//         <div className="flex gap-3">
//           {USER_TABS.map((lbl) => (
//             <button
//               key={lbl}
//               type="button"
//               onClick={() => setSelectedUserOption(lbl)}
//               className={`px-4 py-2 rounded-xl border transition
//                 ${
//                   selectedUserOption === lbl
//                     ? "border-primaryYellow bg-yellow-50 text-primaryYellow"
//                     : "border-gray-300 text-gray-600 hover:border-primaryYellow hover:text-primaryYellow"
//                 }`}
//             >
//               {lbl}
//             </button>
//           ))}
//         </div>

//         <DatePicker
//           label="Filter by Date"
//           value={dateFilter}
//           onChange={(v) => setDateFilter(v)}
//           slotProps={{ textField: { size: "small", sx: { width: 220 } } }}
//         />
//       </div>

//       {/* Users table */}
//       <div className="col-span-3 p-6 rounded-lg border border-gray-200 shadow-lg">
//         {loadingUsers ? (
//           <p className="text-gray-500">Loading users…</p>
//         ) : errorUsers ? (
//           <p className="text-red-600">Error: {errorUsers}</p>
//         ) : (
//           <UserTable role="super-admin" rows={rowsForTable} />
//         )}
//       </div>

//       {/* Admin Verification toolbar */}
//       <div className="col-span-3 flex items-center justify-between">
//         <div>
//           <h1 className="font-bold text-primaryYellow text-2xl mb-3">
//             Admin Verification
//           </h1>
//           <div className="flex gap-3">
//             {ADMIN_VER_TABS.map((lbl) => (
//               <button
//                 key={lbl}
//                 type="button"
//                 onClick={() => setSelectedAdminOption(lbl)}
//                 className={`px-4 py-2 rounded-xl border transition
//                   ${
//                     selectedAdminOption === lbl
//                       ? "border-primaryYellow bg-yellow-50 text-primaryYellow"
//                       : "border-gray-300 text-gray-600 hover:border-primaryYellow hover:text-primaryYellow"
//                   }`}
//               >
//                 {lbl}
//               </button>
//             ))}
//           </div>
//         </div>

//         <div className="flex gap-4">
//           <button
//             type="button"
//             onClick={() => alert("Approve clicked (wire up bulkVerify here)")}
//             className="bg-primaryYellow text-white font-medium rounded-lg px-5 py-2 hover:opacity-90"
//           >
//             Approve
//           </button>
//           <button
//             type="button"
//             onClick={() => alert("Reject clicked (wire up bulkVerify here)")}
//             className="bg-gray-500 text-white font-medium rounded-lg px-5 py-2 hover:opacity-90"
//           >
//             Reject
//           </button>
//         </div>
//       </div>

//       {/* Admin Verification table (still static demo data) */}
//       <div className="col-span-3 p-6 rounded-lg border border-gray-200 shadow-lg">
//         <AdminVerTable option={selectedAdminOption} />
//       </div>
//     </div>
//   );
// }


import React, { useEffect, useMemo, useState } from "react";
import DashboardCard from "../../../components/DashboardCard";
import { LuUsers } from "react-icons/lu";
import { GiFarmTractor } from "react-icons/gi";
import { FaUserLock } from "react-icons/fa";
import AdminVerTable from "../../../components/super-admin/tables/AdminVerTable";
import UserTable from "../../../components/UserTable";
import { DatePicker } from "@mui/x-date-pickers";
import { listUsers /* suspendUsers */ } from "../../../api/user";

const USER_TABS = ["All", "Admin", "Farmer", "Buyer"];
const ADMIN_VER_TABS = ["Pending", "Approved", "Rejected"];

export default function UserManagement() {
  const [selectedUserOption, setSelectedUserOption] = useState("Admin");
  const [selectedAdminOption, setSelectedAdminOption] = useState("Pending");
  const [dateFilter, setDateFilter] = useState(null);

  // selections coming from the table
  const [selectedIds, setSelectedIds] = useState([]);

  // data state
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [errorUsers, setErrorUsers] = useState(null);

  // fetch users on mount
  useEffect(() => {
    (async () => {
      setLoadingUsers(true);
      setErrorUsers(null);
      try {
        const items = await listUsers();

        // normalize fields so UserTable can consume them easily
        const normalized = (items || []).map((u) => {
          const role =
            (u.role_name ?? u.role ?? "").toString().trim() || "User";
          const status =
            u.status ??
            (u.is_active === true
              ? "Active"
              : u.is_active === false
              ? "Inactive"
              : "Inactive");

          return {
            // IMPORTANT: provide an id for selection
            id: u.user_uuid ?? u.id ?? u.email ?? crypto.randomUUID(),
            firstName: u.first_name ?? u.firstName ?? "",
            lastName: u.last_name ?? u.lastName ?? "",
            email: u.email ?? "",
            role,
            status,
            created_at: u.created_at ?? null,
          };
        });

        setUsers(normalized);
      } catch (e) {
        setErrorUsers(e.message || "listUsers failed");
      } finally {
        setLoadingUsers(false);
      }
    })();
  }, []);

  // KPI counts
  const { adminCount, farmerCount, buyerCount } = useMemo(() => {
    const byRoleActive = (r) =>
      users.filter(
        (u) => u.role.toLowerCase() === r && u.status.toLowerCase() === "active"
      ).length;
    return {
      adminCount: byRoleActive("admin"),
      farmerCount: byRoleActive("farmer"),
      buyerCount: byRoleActive("buyer"),
    };
  }, [users]);

  // rows for UserTable based on current tab + (optional) date filter
  const rowsForTable = useMemo(() => {
    return users.filter((u) => {
      const roleMatch =
        selectedUserOption === "All"
          ? true
          : u.role.toLowerCase() === selectedUserOption.toLowerCase();

      // optional created_at day match
      let dateMatch = true;
      if (dateFilter && u.created_at) {
        const d = new Date(u.created_at);
        const a = new Date(dateFilter);
        dateMatch =
          d.getFullYear() === a.getFullYear() &&
          d.getMonth() === a.getMonth() &&
          d.getDate() === a.getDate();
      }
      return roleMatch && dateMatch;
    });
  }, [users, selectedUserOption, dateFilter]);

  // === Toolbar actions ===
  const handleAddUser = () => {
    alert("Add User clicked");
  };

  const handleSuspendSelected = async () => {
    // TODO: call your API here, e.g. await suspendUsers({ ids: selectedIds })
    alert(`Suspend ${selectedIds.length} user(s): ${selectedIds.join(", ")}`);
    // After success, you may want to refresh the list or update their status to "Inactive"
  };

  const handleSuspendAll = async () => {
    const allIds = rowsForTable.map((r) => r.id);
    if (allIds.length === 0) {
      alert("No users in the current view to suspend.");
      return;
    }
    // TODO: call your API here, e.g. await suspendUsers({ ids: allIds })
    alert(`Suspend ALL in view (${allIds.length}): ${allIds.join(", ")}`);
  };

  return (
    <div className="grid grid-cols-3 gap-6">
      {/* KPI cards */}
      <DashboardCard
        title="Total Active Admin Users"
        icon={<FaUserLock className="text-6xl text-primaryYellow" />}
        data={adminCount}
      />
      <DashboardCard
        title="Total Active Farmer Users"
        icon={<GiFarmTractor className="text-6xl text-primaryYellow" />}
        data={farmerCount}
      />
      <DashboardCard
        title="Total Active Buyer Users"
        icon={<LuUsers className="text-6xl text-primaryYellow" />}
        data={buyerCount}
      />

      {/* Toolbar: role tabs + date filter + action button(s) */}
      <div className="col-span-3 flex items-center justify-between">
        <div className="flex gap-3">
          {USER_TABS.map((lbl) => (
            <button
              key={lbl}
              type="button"
              onClick={() => setSelectedUserOption(lbl)}
              className={`px-4 py-2 rounded-xl border transition
                ${
                  selectedUserOption === lbl
                    ? "border-primaryYellow bg-yellow-50 text-primaryYellow"
                    : "border-gray-300 text-gray-600 hover:border-primaryYellow hover:text-primaryYellow"
                }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <DatePicker
            label="Filter by Date"
            value={dateFilter}
            onChange={(v) => setDateFilter(v)}
            slotProps={{ textField: { size: "small", sx: { width: 220 } } }}
          />

          {/* When there are selections -> show Suspend buttons; else -> Add User */}
         {selectedIds.length > 0 ? (
  <div className="flex items-center gap-2">
    <button
      type="button"
      onClick={handleSuspendSelected}
      className="bg-[#C3B17A] text-black font-medium rounded-lg px-5 py-2 hover:opacity-90"
    >
      Suspend ({selectedIds.length})
    </button>
    <button
      type="button"
      onClick={handleSuspendAll}
      className="bg-[#C3B17A] text-black font-medium rounded-lg px-5 py-2 hover:opacity-90"
    >
      Suspend All
    </button>
  </div>
) : (
  <button
    type="button"
    onClick={handleAddUser}
    className="bg-black text-[#FEC619] font-medium rounded-lg px-5 py-2 hover:opacity-90"
  >
    Add User
  </button>
)}
        </div>
      </div>

      {/* Users table */}
      <div className="col-span-3 p-6 rounded-lg border border-gray-200 shadow-lg">
        {loadingUsers ? (
          <p className="text-gray-500">Loading users…</p>
        ) : errorUsers ? (
          <p className="text-red-600">Error: {errorUsers}</p>
        ) : (
          <UserTable
            role="super-admin"
            rows={rowsForTable}
            onSelectionChange={setSelectedIds} // <-- important
          />
        )}
      </div>

      {/* Admin Verification toolbar */}
      <div className="col-span-3 flex items-center justify-between">
        <div>
          <h1 className="font-bold text-primaryYellow text-2xl mb-3">
            Admin Verification
          </h1>
          <div className="flex gap-3">
            {ADMIN_VER_TABS.map((lbl) => (
              <button
                key={lbl}
                type="button"
                onClick={() => setSelectedAdminOption(lbl)}
                className={`px-4 py-2 rounded-xl border transition
                  ${
                    selectedAdminOption === lbl
                      ? "border-primaryYellow bg-yellow-50 text-primaryYellow"
                      : "border-gray-300 text-gray-600 hover:border-primaryYellow hover:text-primaryYellow"
                  }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => alert("Approve clicked (wire up bulkVerify here)")}
            className="bg-primaryYellow text-white font-medium rounded-lg px-5 py-2 hover:opacity-90"
          >
            Approve
          </button>
          <button
            type="button"
            onClick={() => alert("Reject clicked (wire up bulkVerify here)")}
            className="bg-gray-500 text-white font-medium rounded-lg px-5 py-2 hover:opacity-90"
          >
            Reject
          </button>
        </div>
      </div>

      {/* Admin Verification table */}
      <div className="col-span-3 p-6 rounded-lg border border-gray-200 shadow-lg">
        <AdminVerTable option={selectedAdminOption} />
      </div>
    </div>
  );
}
