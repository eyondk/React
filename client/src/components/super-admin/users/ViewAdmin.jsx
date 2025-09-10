import { FaUserCircle } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";

function ViewAdmin() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const user = state?.user;

  if (!user) return <p>No user data provided</p>;

  const labelCls = "block text-sm font-semibold text-gray-400";
  const inputCls =
    "w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 shadow-sm focus:outline-none";
  const notProvided = (v) => (v ? v : "Not provided");

  return (
    <div className="w-full">
      {/* Profile Card - flush left & responsive wider */}
      <div className="mt-10 ml-0 w-full max-w-8xl rounded-2xl border border-gray-200 bg-white px-12 pt-10 pb-12 shadow-lg">
        {/* Profile header row */}
        <div className="flex items-center gap-6">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt="avatar"
              className="h-28 w-28 rounded-full object-cover"
            />
          ) : (
            <FaUserCircle className="h-28 w-28 text-gray-400" />
          )}
          <div>
            <p className="text-2xl font-semibold text-primaryYellow">
              {user.name || "Admin FullName"}
            </p>
            <p className="text-base text-gray-500">
              {user.username ? `@${user.username}` : "@username"}
            </p>
          </div>
        </div>

        {/* Fields */}
        <div className="mt-10 space-y-8">
          {/* Row 1 */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className={labelCls}>
                E-mail
              </label>
              <input
                id="email"
                type="text"
                value={notProvided(user.email)}
                readOnly
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="sex" className={labelCls}>
                Sex
              </label>
              <input
                id="sex"
                type="text"
                value={notProvided(user.sex)}
                readOnly
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="phone" className={labelCls}>
                Phone Number
              </label>
              <input
                id="phone"
                type="text"
                value={notProvided(user.phone)}
                readOnly
                className={inputCls}
              />
            </div>
          </div>

          {/* Address full width */}
          <div className="flex flex-col gap-2">
            <label htmlFor="address" className={labelCls}>
              Address
            </label>
            <textarea
              id="address"
              rows={1}
              value={notProvided(user.address)}
              readOnly
              className={`${inputCls} resize-none`}
            />
          </div>
        </div>
      </div>

      {/* Back button OUTSIDE the card, centered */}
      <div className="mt-8 flex justify-center">
        <button
          onClick={() => navigate("/super-admin/users")}
          className="rounded-xl bg-primaryYellow px-14 py-3 text-lg font-bold text-white shadow-sm hover:opacity-90"
        >
          Back
        </button>
      </div>
    </div>
  );
}

export default ViewAdmin;
