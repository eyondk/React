import React, { useEffect, useRef, useState } from "react";
import DiscountTable from "../../../components/admin/tables/DiscountTable";
import Modal from "react-modal";
import { IoFilterOutline } from "react-icons/io5";

// MUI Date Picker
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";

// API (ensure these names match your discount.ts exports)
import {
  createDiscountAndApply,
  fetchEligibleProductsForDiscount,
  updateDiscount,
  archiveDiscount,

} from "../../../api/discounts";

// // Accessibility for react-modal
// if (typeof document !== "undefined") {
//   Modal.setAppElement("#root"); // adjust if your app root differs
// }

const modalStyle = {
  content: {
    top: "50%",
    left: "50%",
    right: "auto",
    bottom: "auto",
    transform: "translate(-50%, -50%)",
    borderRadius: 20,
    maxHeight: "100vh",
    width: "45vw",
    overflow: "visible",
  },
  overlay: { backgroundColor: "rgba(0, 0, 0, 0.8)", zIndex: 1000 },
};

export default function DiscountManagement() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [step, setStep] = useState(1); // 1 = form, 2 = product picker
  const [btnType, setBtnType] = useState(""); // "", "Add New", "Edit"
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedRow, setSelectedRow] = useState(null);

  // Step 1 form state
  const [form, setForm] = useState({
    disc_code: "",
    disc_value: "",
    disc_method: "", // "fixed" | "percentage"
    min_qty: "",
    min_ord_total: "",
    max_uses: "",
    valid_from: null, // dayjs | null
    valid_until: null,
    is_active: true,
  });

  // Step 2 product selection
  const [q, setQ] = useState("");
  const [onlyUnlinked, setOnlyUnlinked] = useState(true);
  const [limitE, setLimitE] = useState(20);
  const [offsetE, setOffsetE] = useState(0);
  const [totalE, setTotalE] = useState(0);
  const [hasMoreE, setHasMoreE] = useState(false);
  const [statusFilter, setStatusFilter] = useState("unlinked"); // 'unlinked' | 'linked' | 'all'
  const [requireMeetsMinQty, setRequireMeetsMinQty] = useState(true);
  const [requireFixedCovers, setRequireFixedCovers] = useState(true); // only relevant when method='fixed'

  
  const [productRows, setProductRows] = useState([]);
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [prodLoading, setProdLoading] = useState(false);
  const [prodErr, setProdErr] = useState(null);

  const [discountPayload, setDiscountPayload] = useState(null);

  const handleChange = (key, val) => setForm((f) => ({ ...f, [key]: val }));
  const isoOrUndef = (v) => (v && dayjs.isDayjs(v) ? v.toDate().toISOString() : undefined);

  // Debounced search
  const [searchTerm, setSearchTerm] = useState(q);
  useEffect(() => {
    const t = setTimeout(() => setSearchTerm(q), 250);
    return () => clearTimeout(t);
  }, [q]);

  // master checkbox indeterminate
  const masterRef = useRef(null);
  useEffect(() => {
    if (!masterRef.current) return;
    masterRef.current.indeterminate =
      selectedProductIds.length > 0 && selectedProductIds.length < productRows.length;
  }, [selectedProductIds, productRows.length]);

  const peso = (v) => (v == null || Number.isNaN(Number(v)) ? "—" : `₱${Number(v).toLocaleString()}`);

  // Openers
  const openAddModal = () => {
    setForm({
      disc_code: "",
      disc_value: "",
      disc_method: "",
      min_qty: "",
      min_ord_total: "",
      max_uses: "",
      valid_from: null,
      valid_until: null,
      is_active: true,
    });
    setSelectedRow(null);
    setBtnType("Add New");
    setDiscountPayload(null);
    setStep(1);
    setIsModalOpen(true);
  };

  const openEditModal = (rowArg) => {
    const row = rowArg || selectedRow;
    if (!row) return;
    setSelectedRow(row);
    setForm({
      disc_code: row.disc_code ?? "",
      disc_value: String(row.disc_value ?? ""),
      disc_method: row.disc_method ?? "",
      min_qty: String(row.min_qty ?? ""),
      min_ord_total: row.min_ord_total ?? "",
      max_uses: row.max_uses ?? "",
      valid_from: row.valid_from ? dayjs(row.valid_from) : null,
      valid_until: row.valid_until ? dayjs(row.valid_until) : null,
      is_active: !!row.is_active,
    });
    setDiscountPayload({
      disc_code: row.disc_code,
      disc_method: row.disc_method,
      disc_value: row.disc_value,
      min_qty: row.min_qty,
      min_ord_total: row.min_ord_total,
      max_uses: row.max_uses,
      valid_from: row.valid_from,
      valid_until: row.valid_until,
      is_active: row.is_active,
    });
    setBtnType("Edit");
    setStep(1);
    setIsModalOpen(true);
  };

  // Step 1 -> Step 2
  const handleNextStep = () => {
    if (!form.disc_code.trim()) return alert("Code is required");
    if (!form.disc_method) return alert("Discount method is required");
    if (!["fixed", "percentage"].includes(form.disc_method))
      return alert("Method must be 'fixed' or 'percentage'");
    if (form.disc_value === "" || isNaN(Number(form.disc_value)))
      return alert("Discount value must be a number");
    if (form.disc_method === "percentage") {
      const pct = Number(form.disc_value);
      if (pct <= 0 || pct > 100) return alert("Percentage must be between 1 and 100");
    }
    if (form.min_qty === "" || isNaN(Number(form.min_qty)))
      return alert("Minimum quantity must be a number");
    if (form.valid_from && form.valid_until && dayjs(form.valid_until).isBefore(dayjs(form.valid_from))) {
      return alert("End date can’t be before start date");
    }

    const payload = {
      disc_code: form.disc_code.trim(),
      disc_method: form.disc_method,
      disc_value: Number(form.disc_value),
      min_qty: Number(form.min_qty),
      min_ord_total: form.min_ord_total !== "" ? Number(form.min_ord_total) : undefined,
      max_uses: form.max_uses !== "" ? Number(form.max_uses) : undefined,
      valid_from: isoOrUndef(form.valid_from),
      valid_until: isoOrUndef(form.valid_until),
      is_active: !!form.is_active,
    };

    setDiscountPayload(payload);
    setSelectedProductIds([]);
    setOffsetE(0);
    setStep(2);
  };

  // Step 2 load
useEffect(() => {
  if (!isModalOpen || step !== 2) return;

  let alive = true;
  (async () => {
    setProdLoading(true);
    setProdErr(null);
    try {
      // const data = await fetchEligibleProductsForDiscount ({
      //   // Edit flow: pass the real disc_id to trigger guardrails; Add flow: null
      //   disc_id: btnType === "Edit" && selectedRow?.disc_id ? selectedRow.disc_id : null,
      //   q: searchTerm || undefined,
      //   only_unlinked: onlyUnlinked,
      //   limit: limitE,
      //   offset: offsetE,
      // });
      const data = await fetchEligibleProductsForDiscount({
      disc_id: btnType === "Edit" && selectedRow?.disc_id ? selectedRow.disc_id : null,
      q: searchTerm || undefined,
      // server-side: only unlinked when statusFilter === 'unlinked'; otherwise fetch all
      only_unlinked: statusFilter === "unlinked",
      limit: limitE,
      offset: offsetE,
    });
      if (!alive) return;

      setProductRows(
        (data.items || []).map((p) => ({
          prod_id: p.prod_id,
          prod_name: p.prod_name,
          size_description: p.size_description ?? "-", // ⬅️ use size_description
          prod_unit_price: p.prod_unit_price,
          product_qty: p.product_qty ?? "—",
          prod_status: p.has_discount ? "Has discount" : "—",
        }))
      );

      setTotalE(Number(data.page?.total ?? 0));
      setHasMoreE(Boolean(data.page?.has_more));
    } catch (e) {
      if (alive) setProdErr(e?.message || "Failed to load products");
    } finally {
      if (alive) setProdLoading(false);
    }
  })();

  return () => { alive = false; };
}, [isModalOpen, step, searchTerm, onlyUnlinked, limitE, offsetE, btnType, selectedRow]);


  // selection
  const toggleProduct = (id) =>
    setSelectedProductIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const allSelected = productRows.length > 0 && selectedProductIds.length === productRows.length;
  const toggleAllProducts = () => {
    if (allSelected) setSelectedProductIds([]);
    else setSelectedProductIds(productRows.map((r) => r.prod_id));
  };

  // final submit
  const handleFinalSubmit = async () => {
    const payload = {
      disc_code: form.disc_code.trim(),
      disc_method: form.disc_method,
      disc_value: Number(form.disc_value),
      min_qty: Number(form.min_qty),
      min_ord_total: form.min_ord_total !== "" ? Number(form.min_ord_total) : undefined,
      max_uses: form.max_uses !== "" ? Number(form.max_uses) : undefined,
      valid_from: isoOrUndef(form.valid_from),
      valid_until: isoOrUndef(form.valid_until),
      is_active: !!form.is_active,
      product_ids: selectedProductIds,
      require_unlinked: true,
    };

    try {
      await createDiscountAndApply(payload);
      setIsModalOpen(false);
      setStep(1);
      setSelectedProductIds([]);
      setDiscountPayload(null);
      setRefreshKey((k) => k + 1);
    } catch (e) {
      alert(e.message || "Failed to create/apply discount");
    }
  };

  // archive
  const handleArchive = async (rowArg) => {
    const row = rowArg || selectedRow;
    if (!row) return;
    const ok = window.confirm(
      `Archive discount "${row.disc_code}"?\n\nThis will deactivate it and clamp its end date to now.`
    );
    if (!ok) return;
    try {
      await archiveDiscount({ disc_id: row.disc_id, end_now: true });
      setSelectedRow(null);
      setRefreshKey((k) => k + 1);
    } catch (e) {
      alert(e?.message || "Failed to archive discount");
    }
  };

  const canEdit = !!selectedRow;
  // Only allow edits if discount is NOT linked to any product
  const isEditMode = btnType === "Edit";
  const linkedCount = isEditMode ? Number(selectedRow?.product_count || 0) : 0;
  const editLocked = isEditMode && linkedCount > 0;       // block edits if linked
  const canStrictEdit = isEditMode && linkedCount === 0;  // allow update_discount_strict

  const handleSaveEdit = async () => {
    if (!selectedRow?.disc_id) return;
    // Same validations you already do for Next:
    if (!form.disc_code.trim()) return alert("Code is required");
    if (!form.disc_method) return alert("Discount method is required");
    if (!["fixed", "percentage"].includes(form.disc_method))
      return alert("Method must be 'fixed' or 'percentage'");
    if (form.disc_value === "" || isNaN(Number(form.disc_value)))
      return alert("Discount value must be a number");
    if (form.disc_method === "percentage") {
      const pct = Number(form.disc_value);
      if (pct <= 0 || pct > 100) return alert("Percentage must be between 1 and 100");
    }
    if (form.min_qty === "" || isNaN(Number(form.min_qty)))
      return alert("Minimum quantity must be a number");
    if (form.valid_from && form.valid_until && dayjs(form.valid_until).isBefore(dayjs(form.valid_from))) {
      return alert("End date can’t be before start date");
    }

    try {
      await updateDiscount({
        disc_id: selectedRow.disc_id,
        new_disc_code: form.disc_code.trim(),
        disc_method: form.disc_method,
        disc_value: Number(form.disc_value),
        min_qty: Number(form.min_qty),
        // send optionals only if provided (keep existing nulls):
        min_ord_total: form.min_ord_total !== "" ? Number(form.min_ord_total) : undefined,
        max_uses: form.max_uses !== "" ? Number(form.max_uses) : undefined,
        valid_from: form.valid_from ? form.valid_from.toDate().toISOString() : undefined,
        valid_until: form.valid_until ? form.valid_until.toDate().toISOString() : undefined,
        is_active: !!form.is_active,
      });
      setIsModalOpen(false);
      setRefreshKey((k) => k + 1);
    } catch (e) {
      alert(e?.message || "Failed to update discount");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Header actions */}
      <div className="col-span-2 flex items-center justify-between">
        <div className="flex flex-row items-center gap-3">
          <div
            className="flex items-center cursor-pointer rounded-xl px-5 py-3 transition-colors border-gray-300 border text-lg hover:border-primaryYellow hover:text-primaryYellow hover:font-bold"
            title="Filters"
          >
            <IoFilterOutline />
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={openAddModal} className="font-medium rounded-lg px-5 py-2 border-2">
            Add New Discount
          </button>
          
          {/* Optional quick actions
          <button
            onClick={() => openEditModal()}
            disabled={!canEdit}
            className={`font-medium rounded-lg px-5 py-2 ${
              canEdit ? "bg-primaryYellow text-black" : "bg-gray-200 text-gray-500 cursor-not-allowed"
            }`}
          >
            Edit Selected
          </button>
          <button
            onClick={() => handleArchive()}
            disabled={!canEdit}
            className={`font-medium rounded-lg px-5 py-2 ${
              canEdit ? "border" : "bg-gray-200 text-gray-500 cursor-not-allowed"
            }`}
          >
            Archive Selected
          </button>
          */}
        </div>
      </div>

      {/* Table */}
      <div className="col-span-2 p-6 rounded-lg border border-gray-200 shadow-lg">
        <DiscountTable
          refreshKey={refreshKey}
          selectedId={selectedRow?.disc_id || null}
          onSelect={(row) => setSelectedRow(row)}
          onManageProducts={(row) => {
            setSelectedRow(row);
            setForm({
              disc_code: row.disc_code ?? "",
              disc_value: String(row.disc_value ?? ""),
              disc_method: row.disc_method ?? "",
              min_qty: String(row.min_qty ?? ""),
              min_ord_total: row.min_ord_total ?? "",
              max_uses: row.max_uses ?? "",
              valid_from: row.valid_from ? dayjs(row.valid_from) : null,
              valid_until: row.valid_until ? dayjs(row.valid_until) : null,
              is_active: !!row.is_active,
            });
            setDiscountPayload({
              disc_code: row.disc_code,
              disc_method: row.disc_method,
              disc_value: row.disc_value,
              min_qty: row.min_qty,
              min_ord_total: row.min_ord_total,
              max_uses: row.max_uses,
              valid_from: row.valid_from,
              valid_until: row.valid_until,
              is_active: row.is_active,
            });
            setBtnType("Edit");
            setStep(2);
            setIsModalOpen(true);
          }}
          onEdit={openEditModal}
          onArchive={handleArchive}
        />
      </div>

      {/* Modal: Step 1 or Step 2 */}
      <Modal isOpen={isModalOpen} style={modalStyle}>
        {step === 1 ? (
          /* ---------- STEP 1: DISCOUNT FORM ---------- */
          <div className="flex flex-col px-4 py-2 space-y-4">
            <h1 className="text-primaryYellow text-2xl font-bold text-center">
              {btnType === "Edit" ? "Edit Discount" : "Create Discount"}
            </h1>

            <div className="grid grid-cols-3 gap-3">
              {/* Code & Method */}
              <div className="col-span-3 flex gap-3">
                <div className="flex-1">
                  <label className="mb-2 font-bold text-gray-500">Code</label>
                  <input
                    type="text"
                    placeholder="e.g. FRESHEGG"
                    value={form.disc_code}
                    onChange={(e) => handleChange("disc_code", e.target.value)}
                    className="border rounded-lg p-3 text-gray-800 shadow-md w-full"
                  />
                </div>
                <div className="flex-1">
                  <label className="mb-2 font-bold text-gray-500">Method</label>
                  <select
                    value={form.disc_method}
                    onChange={(e) => handleChange("disc_method", e.target.value)}
                    className="border rounded-lg p-3 text-gray-800 shadow-md w-full"
                  >
                    <option value="" disabled>
                      Select method
                    </option>
                    <option value="fixed">Fixed</option>
                    <option value="percentage">Percentage</option>
                  </select>
                </div>
              </div>

              {/* Discount Value */}
              <div className="col-span-3">
                <label className="mb-2 font-bold text-gray-500">
                  {form.disc_method === "percentage" ? "Percentage (%)" : "Amount (₱)"}
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  placeholder={form.disc_method === "percentage" ? "e.g. 10" : "e.g. 100"}
                  value={form.disc_value}
                  onChange={(e) => handleChange("disc_value", e.target.value)}
                  className="border rounded-lg p-3 text-gray-800 shadow-md w-full"
                />
              </div>

              {/* Min Qty & Max Uses */}
              <div className="col-span-3 flex gap-3">
                <div className="flex-1">
                  <label className="mb-2 font-bold text-gray-500">Min. Quantity</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="e.g. 5"
                    value={form.min_qty}
                    onChange={(e) => handleChange("min_qty", e.target.value)}
                    className="border rounded-lg p-3 text-gray-800 shadow-md w-full"
                  />
                </div>
                <div className="flex-1">
                  <label className="mb-2 font-bold text-gray-500">Max Uses (optional)</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="e.g. 10"
                    value={form.max_uses}
                    onChange={(e) => handleChange("max_uses", e.target.value)}
                    className="border rounded-lg p-3 text-gray-800 shadow-md w-full"
                  />
                </div>
              </div>

              {/* Min Order Total */}
              <div className="col-span-3">
                <label className="mb-2 font-bold text-gray-500">Min. Order Total (₱, optional)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  placeholder="e.g. 1000"
                  value={form.min_ord_total}
                  onChange={(e) => handleChange("min_ord_total", e.target.value)}
                  className="border rounded-lg p-3 text-gray-800 shadow-md w-full"
                />
              </div>

              {/* Dates */}
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <div className="col-span-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-2 font-bold text-gray-500">Valid From</label>
                      <DatePicker
                        value={form.valid_from}
                        onChange={(v) => handleChange("valid_from", v)}
                        format="MM/DD/YYYY"
                        disablePast={btnType !== "Edit"}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            size: "small",
                            placeholder: "MM/DD/YYYY",
                            sx: { width: "100%" },
                          },
                          popper: { sx: { zIndex: 2000 } },
                        }}
                      />
                    </div>

                    <div>
                      <label className="mb-2 font-bold text-gray-500">Valid Until</label>
                      <DatePicker
                        value={form.valid_until}
                        onChange={(v) => handleChange("valid_until", v)}
                        format="MM/DD/YYYY"
                        minDate={form.valid_from || dayjs()}
                        disabled={!form.valid_from}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            size: "small",
                            placeholder: "MM/DD/YYYY",
                            sx: { width: "100%" },
                          },
                          popper: { sx: { zIndex: 2000 } },
                        }}
                      />
                      {form.valid_from &&
                        form.valid_until &&
                        dayjs(form.valid_until).isBefore(dayjs(form.valid_from)) && (
                          <p className="text-red-600 text-sm mt-1">End date can’t be before start date.</p>
                        )}
                    </div>
                  </div>
                </div>
              </LocalizationProvider>
            </div>

            <div className="flex gap-5 mt-5">
              {/* <button onClick={() => setIsModalOpen(false)} className="flex-1 bg-gray-400 text-white rounded-lg px-5 py-2">
                Cancel
              </button>
              <button onClick={handleNextStep} className="flex-1 bg-primaryYellow text-white rounded-lg px-5 py-2">
                Next
              </button> */}
            </div>
             <div className="flex flex-col gap-3 mt-5">
              {isEditMode && (
                <div className={`rounded-lg px-4 py-3 border ${editLocked ? "border-amber-300 bg-amber-50 text-amber-900" : "border-blue-200 bg-blue-50 text-blue-900"}`}>
                  {editLocked ? (
                    <>This discount is linked to <b>{linkedCount}</b> product{linkedCount === 1 ? "" : "s"}. Editing is disabled. Archive it and create a new one to change rules.</>
                  ) : (
                    <>This discount is not linked to any products. You can safely edit its fields.</>
                  )}
                </div>
              )}

              <div className="flex gap-5">
                <button onClick={() => setIsModalOpen(false)} className="flex-1 bg-gray-400 text-white rounded-lg px-5 py-2">
                  {isEditMode ? "Close" : "Cancel"}
                </button>

                {!isEditMode && (
                  <button onClick={handleNextStep} className="flex-1 bg-primaryYellow text-white rounded-lg px-5 py-2">
                    Next
                  </button>
                )}

                {canStrictEdit && (
                  <button onClick={handleSaveEdit} className="flex-1 bg-primaryYellow text-black rounded-lg px-5 py-2">
                    Save changes
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* ---------- STEP 2: PRODUCT PICKER ---------- */
          <div className="flex flex-col px-4 py-2 space-y-4">
            <h1 className="text-primaryYellow text-2xl font-bold text-center">Select Products for Discount</h1>

            {/* Filters */}
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[220px]">
                <label className="text-sm text-gray-600 mb-1 block">Search</label>
                <input
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setOffsetE(0);
                  }}
                  placeholder="Search products…"
                  className="border rounded-md px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              <label className="flex items-center gap-2 text-sm mt-2">
                <input
                  type="checkbox"
                  className="accent-yellow-500"
                  checked={onlyUnlinked}
                  onChange={(e) => {
                    setOnlyUnlinked(e.target.checked);
                    setOffsetE(0);
                  }}
                />
                Only unlinked to any discount
              </label>

              <div className="ml-auto flex items-center gap-2">
                <span className="text-sm text-gray-600">Rows per page</span>
                <select
                  value={limitE}
                  onChange={(e) => {
                    setLimitE(Number(e.target.value));
                    setOffsetE(0);
                  }}
                  className="border rounded-md px-2 py-2 text-sm"
                >
                  {[10, 20, 50, 100].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Table */}
            {prodLoading ? (
              <div className="py-10 text-center">Loading…</div>
            ) : prodErr ? (
              <div className="text-red-600">{prodErr}</div>
            ) : (
              <div className="max-h-[60vh] overflow-auto border rounded-xl">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="p-2 w-10">
                        <input ref={masterRef} type="checkbox" checked={allSelected} onChange={toggleAllProducts} />
                      </th>
                      <th className="p-2 text-left">Product</th>
                      <th className="p-2 text-left">Size</th>
                      <th className="p-2 text-right">Price</th>
                      <th className="p-2 text-right">Stock Qty</th>
                      <th className="p-2 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productRows.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-gray-600">
                          No matching products.
                        </td>
                      </tr>
                    ) : (
                      productRows.map((r) => (
                        <tr key={r.prod_id} className="border-t hover:bg-yellow-50">
                          <td className="p-2">
                            <input
                              type="checkbox"
                              checked={selectedProductIds.includes(r.prod_id)}
                              onChange={() => toggleProduct(r.prod_id)}
                            />
                          </td>
                          <td className="p-2">
                            <div className="font-medium">{r.prod_name}</div>
                            <div className="text-xs text-gray-500">#{r.prod_id}</div>
                          </td>
                          <td className="p-2">{r.size_description}</td>
                          <td className="p-2 text-right">{peso(r.prod_unit_price)}</td>
                          <td className="p-2 text-right">{r.product_qty}</td>
                          <td className="p-2 text-center">{r.prod_status}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">{totalE.toLocaleString()} result{totalE === 1 ? "" : "s"}</div>
              <div className="flex items-center gap-2">
                <button
                  className="px-3 py-2 border rounded-md disabled:opacity-50"
                  disabled={offsetE <= 0}
                  onClick={() => setOffsetE(Math.max(0, offsetE - limitE))}
                >
                  Prev
                </button>
                <button
                  className="px-3 py-2 border rounded-md disabled:opacity-50"
                  disabled={!hasMoreE}
                  onClick={() => setOffsetE(offsetE + limitE)}
                >
                  Next
                </button>
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex items-center justify-between mt-2">
              <div className="text-sm text-gray-600">{selectedProductIds.length} selected</div>
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="px-4 py-2 rounded-lg border">
                  Back
                </button>
                <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg bg-gray-300">
                  Cancel
                </button>
                <button
                  onClick={handleFinalSubmit}
                  className={`px-4 py-2 rounded-lg ${
                    selectedProductIds.length ? "bg-primaryYellow text-black" : "bg-gray-200 text-gray-600"
                  }`}
                  title={selectedProductIds.length ? "Apply discount to selected products" : "Skip assigning now"}
                >
                  {selectedProductIds.length ? `Confirm (${selectedProductIds.length})` : "Skip"}
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

