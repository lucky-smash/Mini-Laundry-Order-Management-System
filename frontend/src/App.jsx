import { useEffect, useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const STATUS_OPTIONS = ["RECEIVED", "PROCESSING", "READY", "DELIVERED"];

const emptyGarment = { garmentType: "Shirt", quantity: 1 };

const formatCurrency = (value) => {
  const n = Number(value || 0);
  return n.toLocaleString(undefined, { style: "currency", currency: "USD" });
};

const statusStyles = {
  RECEIVED: "bg-sky-50 text-sky-700 ring-sky-200",
  PROCESSING: "bg-amber-50 text-amber-700 ring-amber-200",
  READY: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  DELIVERED: "bg-slate-50 text-slate-700 ring-slate-200"
};

function Card({ title, subtitle, children, right, className = "", contentClassName = "" }) {
  return (
    <section
      className={[
        "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5",
        className
      ].join(" ")}
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-slate-900 sm:text-base">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-1 text-sm leading-snug text-slate-500">{subtitle}</p>
          ) : null}
        </div>
        {right ? <div>{right}</div> : null}
      </div>
      <div className={contentClassName}>{children}</div>
    </section>
  );
}

function FieldLabel({ children }) {
  return <span className="text-sm font-medium text-slate-700">{children}</span>;
}

function App() {
  const [meta, setMeta] = useState({ garmentPricing: {}, orderStatuses: STATUS_OPTIONS });
  const [orders, setOrders] = useState([]);
  const [dashboard, setDashboard] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    ordersPerStatus: {}
  });

  const [filters, setFilters] = useState({ status: "", search: "" });
  const [form, setForm] = useState({
    customerName: "",
    phoneNumber: "",
    estimatedDeliveryDate: "",
    garments: [emptyGarment]
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [messageType, setMessageType] = useState("info"); // info | error

  const projectedTotal = useMemo(() => {
    return form.garments.reduce((sum, g) => {
      const price = meta.garmentPricing[g.garmentType] || 0;
      return sum + price * Number(g.quantity || 0);
    }, 0);
  }, [form.garments, meta.garmentPricing]);

  const loadMeta = async () => {
    const response = await fetch(`${API_BASE}/api/meta`);
    const data = await response.json();
    setMeta(data);
  };

  const loadOrders = async () => {
    const params = new URLSearchParams();
    if (filters.status) params.set("status", filters.status);
    if (filters.search) params.set("search", filters.search);

    const response = await fetch(`${API_BASE}/api/orders?${params.toString()}`);
    const data = await response.json();
    setOrders(data);
  };

  const loadDashboard = async () => {
    const response = await fetch(`${API_BASE}/api/orders/dashboard`);
    const data = await response.json();
    setDashboard(data);
  };

  const refreshData = async () => {
    await Promise.all([loadOrders(), loadDashboard()]);
  };

  useEffect(() => {
    loadMeta().catch(() => {
      setMessageType("error");
      setMessage("Failed to load configuration.");
    });
  }, []);

  useEffect(() => {
    refreshData().catch(() => {
      setMessageType("error");
      setMessage("Failed to load order data.");
    });
  }, [filters.status, filters.search]);

  const updateGarment = (idx, key, value) => {
    setForm((prev) => ({
      ...prev,
      garments: prev.garments.map((garment, i) =>
        i === idx ? { ...garment, [key]: key === "quantity" ? Number(value) : value } : garment
      )
    }));
  };

  const addGarment = () => {
    setForm((prev) => ({ ...prev, garments: [...prev.garments, emptyGarment] }));
  };

  const removeGarment = (idx) => {
    setForm((prev) => ({
      ...prev,
      garments: prev.garments.filter((_, i) => i !== idx)
    }));
  };

  const createOrder = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessageType("info");
    setMessage("");
    try {
      const response = await fetch(`${API_BASE}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setMessageType("info");
      setMessage(`Created ${data.orderId} • Bill ${formatCurrency(data.totalBillAmount)}`);
      setForm({
        customerName: "",
        phoneNumber: "",
        estimatedDeliveryDate: "",
        garments: [emptyGarment]
      });
      await refreshData();
    } catch (error) {
      setMessageType("error");
      setMessage(error.message || "Unable to create order.");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(`${API_BASE}/api/orders/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setMessageType("info");
      setMessage(`Updated ${data.orderId} → ${status}`);
      await refreshData();
    } catch (error) {
      setMessageType("error");
      setMessage(error.message || "Status update failed.");
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
              Mini Laundry Order Management
            </h1>
            <p className="mt-1 text-sm leading-snug text-slate-500">
              Create orders, track status, and view revenue at a glance.
            </p>
          </div>
          <a
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-100"
            href={`${API_BASE}/api/meta`}
            target="_blank"
            rel="noreferrer"
          >
            API Health
          </a>
        </div>
      </header>

      <main className="mx-auto grid h-full max-w-6xl flex-1 gap-4 overflow-hidden px-4 py-4 sm:gap-5 sm:px-6 lg:grid-cols-12">
        <div className="h-full overflow-auto pr-2 lg:col-span-4">
          <Card
            title="Dashboard"
            subtitle="Today’s totals (updates automatically)."
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="text-xs font-medium tracking-wide text-slate-500">
                  Total Orders
                </div>
                <div className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                  {dashboard.totalOrders}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="text-xs font-medium tracking-wide text-slate-500">
                  Total Revenue
                </div>
                <div className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                  {formatCurrency(dashboard.totalRevenue)}
                </div>
              </div>

              {meta.orderStatuses?.map((status) => (
                <div
                  key={status}
                  className="rounded-xl border border-slate-200 bg-white p-3"
                >
                  <div className="text-xs font-medium tracking-wide text-slate-500">
                    {status}
                  </div>
                  <div className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                    {dashboard.ordersPerStatus?.[status] || 0}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="mt-5">
            <Card
              title="Create Order"
              subtitle="Prices are auto-filled from the pricing table."
              right={
                <div className="text-right">
                  <div className="text-xs font-medium tracking-wide text-slate-500">
                    Projected total
                  </div>
                  <div className="text-base font-semibold tracking-tight text-slate-900">
                    {formatCurrency(projectedTotal)}
                  </div>
                </div>
              }
            >
              <form onSubmit={createOrder} className="space-y-4">
                <div className="grid gap-3">
                  <label className="grid gap-1">
                    <FieldLabel>Customer name</FieldLabel>
                    <input
                      required
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-slate-300 focus:outline-none focus:ring-4 focus:ring-slate-100"
                      placeholder="e.g., Asha"
                      value={form.customerName}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, customerName: e.target.value }))
                      }
                    />
                  </label>
                  <label className="grid gap-1">
                    <FieldLabel>Phone number</FieldLabel>
                    <input
                      required
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-slate-300 focus:outline-none focus:ring-4 focus:ring-slate-100"
                      placeholder="e.g., 9876543210"
                      value={form.phoneNumber}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, phoneNumber: e.target.value }))
                      }
                    />
                  </label>
                  <label className="grid gap-1">
                    <FieldLabel>Estimated delivery date (optional)</FieldLabel>
                    <input
                      type="date"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm focus:border-slate-300 focus:outline-none focus:ring-4 focus:ring-slate-100"
                      value={form.estimatedDeliveryDate}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          estimatedDeliveryDate: e.target.value
                        }))
                      }
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold tracking-tight text-slate-900">
                      Garments
                    </div>
                    <button
                      type="button"
                      onClick={addGarment}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
                    >
                      Add garment
                    </button>
                  </div>

                  <div className="space-y-2">
                    {form.garments.map((garment, idx) => (
                      <div
                        className="relative grid grid-cols-12 gap-2 rounded-xl border border-slate-200 bg-white p-3 pr-12"
                        key={idx}
                      >
                        <button
                          type="button"
                          onClick={() => removeGarment(idx)}
                          disabled={form.garments.length === 1}
                          className="absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-lg leading-none text-slate-600 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                          aria-label="Remove garment"
                          title={form.garments.length === 1 ? "At least one garment is required" : "Remove garment"}
                        >
                          ×
                        </button>

                        <div className="col-span-12 sm:col-span-8">
                          <FieldLabel>Type</FieldLabel>
                          <select
                            className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm focus:border-slate-300 focus:outline-none focus:ring-4 focus:ring-slate-100"
                            value={garment.garmentType}
                            onChange={(e) =>
                              updateGarment(idx, "garmentType", e.target.value)
                            }
                          >
                            {Object.keys(meta.garmentPricing || {}).map((type) => (
                              <option key={type} value={type}>
                                {type} ({formatCurrency(meta.garmentPricing[type])})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="col-span-12 sm:col-span-4">
                          <FieldLabel>Qty</FieldLabel>
                          <input
                            type="number"
                            min="1"
                            className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm focus:border-slate-300 focus:outline-none focus:ring-4 focus:ring-slate-100"
                            value={garment.quantity}
                            onChange={(e) => updateGarment(idx, "quantity", e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Creating..." : "Create order"}
                </button>
              </form>
            </Card>
          </div>
        </div>

        <div className="flex h-full flex-col overflow-hidden lg:col-span-8">
          {message ? (
            <div
              className={[
                "mb-5 rounded-2xl border p-4 text-sm shadow-sm",
                messageType === "error"
                  ? "border-rose-200 bg-rose-50 text-rose-800"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
              ].join(" ")}
            >
              {message}
            </div>
          ) : null}

          <Card
            className="flex min-h-0 flex-1 flex-col"
            contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
            title="Orders"
            subtitle="Filter by status or search by customer/phone."
            right={
              <div className="text-xs text-slate-500">
                Showing <span className="font-medium text-slate-700">{orders.length}</span>
              </div>
            }
          >
            <div className="mb-4 grid shrink-0 gap-2 sm:grid-cols-3">
              <label className="grid gap-1">
                <FieldLabel>Status</FieldLabel>
                <select
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm focus:border-slate-300 focus:outline-none focus:ring-4 focus:ring-slate-100"
                  value={filters.status}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, status: e.target.value }))
                  }
                >
                  <option value="">All statuses</option>
                  {meta.orderStatuses?.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 sm:col-span-2">
                <FieldLabel>Search</FieldLabel>
                <input
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-slate-300 focus:outline-none focus:ring-4 focus:ring-slate-100"
                  placeholder="Type customer name or phone…"
                  value={filters.search}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, search: e.target.value }))
                  }
                />
              </label>
            </div>

            <div className="min-h-0 flex-1 overflow-auto pr-1">
              {orders.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
                  <div className="text-sm font-semibold text-slate-900">No orders found</div>
                  <div className="mt-1 text-sm text-slate-500">
                    Create a new order or adjust your filters.
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div
                      key={order._id}
                      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="font-semibold tracking-tight text-slate-900">
                              {order.orderId}
                            </div>
                            <span
                              className={[
                                "inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold ring-1 ring-inset",
                                statusStyles[order.status] ||
                                  "bg-slate-50 text-slate-700 ring-slate-200"
                              ].join(" ")}
                            >
                              {order.status}
                            </span>
                          </div>
                          <div className="mt-1 truncate text-sm text-slate-600">
                            {order.customerName} • {order.phoneNumber}
                          </div>
                          <div className="mt-2 text-sm text-slate-700">
                            <span className="font-medium text-slate-900">Items:</span>{" "}
                            {order.garments
                              .map((garment) => `${garment.garmentType} × ${garment.quantity}`)
                              .join(", ")}
                          </div>
                        </div>

                        <div className="flex w-full flex-col gap-2 sm:w-64">
                          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                            <div className="text-xs font-medium text-slate-500">Bill</div>
                            <div className="text-base font-semibold text-slate-900">
                              {formatCurrency(order.totalBillAmount)}
                            </div>
                          </div>
                          <label className="grid gap-1">
                            <FieldLabel>Update status</FieldLabel>
                            <select
                              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm focus:border-slate-300 focus:outline-none focus:ring-4 focus:ring-slate-100"
                              value={order.status}
                              onChange={(e) => updateStatus(order._id, e.target.value)}
                            >
                              {meta.orderStatuses?.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default App;
