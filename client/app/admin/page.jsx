"use client";

import { useEffect, useState } from "react";
import useAuth from "../../context/AuthContext";
import useProduct from "../../context/ProductContext";
import ProductImage from "../../components/ProductImage";
import { categoryOrder, formatPrice, getCategories } from "../../lib/menu";

const emptyStatistics = {
    totalIncome: 0,
    customerCount: 0,
    orderCount: 0,
    statusCounts: {
        "Awaiting Approval": 0,
        Pending: 0,
        Completed: 0,
        Rejected: 0
    },
    daily: []
};

function RevenueChart({ daily }) {
    let highestIncome = 1;
    const chartHeight = 132;

    for (const day of daily) {
        if (day.income > highestIncome) {
            highestIncome = day.income;
        }
    }

    return (
        <div className="mt-5">
            {daily.length === 0 ? (
                <div className="grid h-48 place-items-center rounded-2xl bg-stone-50 text-sm text-stone-500">
                    Revenue for the last seven days will appear here.
                </div>
            ) : (
                <svg
                    viewBox="0 0 700 205"
                    role="img"
                    aria-label="Completed order income for the last seven days"
                    className="h-auto w-full overflow-visible"
                >
                    <line
                        x1="20"
                        y1="166"
                        x2="680"
                        y2="166"
                        className="stroke-stone-200"
                        strokeWidth="1"
                    />

                    {daily.map((day, index) => {
                        let barHeight = 3;

                        if (day.income > 0) {
                            barHeight = Math.max(5, day.income / highestIncome * chartHeight);
                        }

                        const xPosition = 48 + index * 93;
                        const yPosition = 165 - barHeight;
                        const chartDate = new Date(`${day.date}T12:00:00Z`);
                        const dateLabel = chartDate.toLocaleDateString([], {
                            weekday: "short"
                        });
                        const fullDate = chartDate.toLocaleDateString([], {
                            weekday: "long",
                            month: "short",
                            day: "numeric"
                        });

                        return (
                            <g key={day.date}>
                                <title>
                                    {fullDate}: {formatPrice(day.income)}
                                </title>

                                <rect
                                    x={xPosition}
                                    y={yPosition}
                                    width="46"
                                    height={barHeight}
                                    rx="8"
                                    className={day.income > 0 ? "fill-emerald-700" : "fill-stone-200"}
                                />

                                <text
                                    x={xPosition + 23}
                                    y="188"
                                    textAnchor="middle"
                                    className="fill-stone-400 text-[10px]"
                                >
                                    {dateLabel}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            )}
        </div>
    );
}

function OrderStatusChart({ statusCounts }) {
    const statuses = [
        {
            label: "Awaiting approval",
            value: statusCounts["Awaiting Approval"] || 0,
            color: "bg-amber-500"
        },
        {
            label: "Accepted",
            value: statusCounts.Pending || 0,
            color: "bg-sky-600"
        },
        {
            label: "Completed",
            value: statusCounts.Completed || 0,
            color: "bg-emerald-700"
        },
        {
            label: "Rejected",
            value: statusCounts.Rejected || 0,
            color: "bg-rose-500"
        }
    ];

    let totalOrders = 0;

    for (const status of statuses) {
        totalOrders += status.value;
    }

    return (
        <div className="mt-5 space-y-4">
            {statuses.map((status) => {
                let percent = 0;

                if (totalOrders > 0) {
                    percent = status.value / totalOrders * 100;
                }

                return (
                    <div key={status.label}>
                        <div className="mb-1.5 flex items-center justify-between gap-4 text-xs">
                            <span className="font-medium text-stone-600">
                                {status.label}
                            </span>

                            <span className="tabular-nums text-stone-500">
                                {status.value}
                            </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                            <div
                                className={`h-full rounded-full ${status.color}`}
                                style={{ width: `${percent}%` }}
                            />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

export default function AdminPage() {
    const { user, authLoading } = useAuth();
    const { products, loading, createProduct, deleteProduct, updateProduct } = useProduct();
    const [editing, setEditing] = useState(null);
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [statistics, setStatistics] = useState(emptyStatistics);
    const [statisticsLoading, setStatisticsLoading] = useState(true);
    const [statisticsError, setStatisticsError] = useState("");

    useEffect(() => {
        if (!user || user.role !== "Admin") {
            return;
        }

        let active = true;

        async function getStatistics() {
            try {
                const response = await fetch("/api/orders/statistics", {
                    credentials: "include"
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Couldn't load restaurant statistics");
                }

                if (active) {
                    setStatistics({
                        ...emptyStatistics,
                        ...data.statistics
                    });

                    setStatisticsError("");
                }
            } catch (error) {
                if (active) {
                    const message = error instanceof Error
                        ? error.message
                        : "Couldn't load restaurant statistics";

                    setStatisticsError(message);
                }
            } finally {
                if (active) {
                    setStatisticsLoading(false);
                }
            }
        }

        getStatistics();

        return () => {
            active = false;
        };
    }, [user]);

    const categories = [...new Set([...categoryOrder, ...getCategories(products)])];
    const filteredProducts = products.filter((product) => {
        const matchesCategory = selectedCategory === "All" || (product.category || "Uncategorized") === selectedCategory;
        return matchesCategory && product.name.toLowerCase().includes(search.toLowerCase());
    });

    async function saveProduct(e) {
        e.preventDefault();
        if (saving) return;

        const form = e.currentTarget;
        const fields = new FormData(form);
        const data = {
            name: fields.get("name"),
            description: fields.get("description"),
            category: fields.get("category"),
            stock: fields.get("inStock") ? 1 : 0,
            inStock: Boolean(fields.get("inStock")),
            price: Number(fields.get("price")),
            icon: editing ? editing.icon : fields.get("icon")
        }

        setSaving(true);
        try {
            const success = editing ? await updateProduct(editing._id, data) : await createProduct(data);
            if (success) {
                form.reset();
                setEditing(null);
                setShowForm(false);
            }
        } finally {
            setSaving(false);
        }
    }

    async function removeProduct(product) {
        if (deleting) return;
        if (!window.confirm(`Remove ${product.name} from the menu?`)) return;

        setDeleting(product._id);
        try {
            await deleteProduct(product._id);
        } finally {
            setDeleting(null);
        }
    }

    if (authLoading) return <main className="page-shell empty-state">Loading your account...</main>;
    if (!user || user.role !== "Admin") return <main className="page-shell empty-state">Administrator access is required.</main>;

    return (
        <main className="page-shell dashboard-page">
            <div className="menu-heading">
                <div><h1>Manage menu</h1><p className="muted">Add, edit and remove dishes from the restaurant menu.</p></div>
                <button className="btn btn-primary" onClick={() => {setEditing(null); setShowForm(true)}}>+ Add item</button>
            </div>

            <section className="mb-6 space-y-4" aria-label="Restaurant statistics">
                {statisticsError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                        {statisticsError}
                    </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <article className="rounded-2xl border border-stone-200 bg-white p-5">
                        <p className="text-sm font-medium text-stone-500">
                            Total income
                        </p>
                        <strong className="mt-2 block text-2xl font-semibold tracking-tight text-stone-900">
                            {statisticsLoading ? "…" : formatPrice(statistics.totalIncome)}
                        </strong>
                        <p className="mt-2 text-xs text-stone-400">
                            Completed orders
                        </p>
                    </article>

                    <article className="rounded-2xl border border-stone-200 bg-white p-5">
                        <p className="text-sm font-medium text-stone-500">
                            Customers
                        </p>
                        <strong className="mt-2 block text-2xl font-semibold tracking-tight text-stone-900">
                            {statisticsLoading ? "…" : statistics.customerCount.toLocaleString()}
                        </strong>
                        <p className="mt-2 text-xs text-stone-400">
                            Customer accounts
                        </p>
                    </article>

                    <article className="rounded-2xl border border-stone-200 bg-white p-5">
                        <p className="text-sm font-medium text-stone-500">
                            Orders
                        </p>
                        <strong className="mt-2 block text-2xl font-semibold tracking-tight text-stone-900">
                            {statisticsLoading ? "…" : statistics.orderCount.toLocaleString()}
                        </strong>
                        <p className="mt-2 text-xs text-stone-400">
                            All time
                        </p>
                    </article>

                    <article className="rounded-2xl border border-stone-200 bg-white p-5">
                        <p className="text-sm font-medium text-stone-500">
                            Completed orders
                        </p>
                        <strong className="mt-2 block text-2xl font-semibold tracking-tight text-stone-900">
                            {statisticsLoading ? "…" : statistics.statusCounts.Completed.toLocaleString()}
                        </strong>
                        <p className="mt-2 text-xs text-stone-400">
                            Marked complete by staff
                        </p>
                    </article>
                </div>

                <div className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
                    <article className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-semibold tracking-tight text-stone-900">
                                    Income trend
                                </h2>

                                <p className="mt-1 text-sm text-stone-500">
                                    Completed order income for the last seven days
                                </p>
                            </div>

                            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                                Weekly
                            </span>
                        </div>

                        {statisticsLoading ? (
                            <div className="mt-5 h-48 animate-pulse rounded-2xl bg-stone-50" />
                        ) : (
                            <RevenueChart daily={statistics.daily} />
                        )}

                        <div className="mt-1 flex items-center gap-2 text-xs text-stone-400">
                            <span className="size-2 rounded-full bg-emerald-700" />
                            Daily completed revenue
                        </div>
                    </article>

                    <article className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
                        <div>
                            <h2 className="text-lg font-semibold tracking-tight text-stone-900">
                                Order status
                            </h2>

                            <p className="mt-1 text-sm text-stone-500">
                                All time order breakdown
                            </p>
                        </div>

                        {statisticsLoading ? (
                            <div className="mt-5 h-40 animate-pulse rounded-2xl bg-stone-50" />
                        ) : (
                            <OrderStatusChart statusCounts={statistics.statusCounts} />
                        )}

                        <p className="mt-5 border-t border-stone-100 pt-4 text-xs text-stone-400">
                            Revenue counts orders marked completed by staff.
                        </p>
                    </article>
                </div>
            </section>

            <div className="stats-grid">
                <div className="panel stat"><span>Menu items</span><strong>{products.length}</strong></div>
                <div className="panel stat"><span>Categories</span><strong>{getCategories(products).length}</strong></div>
                <div className="panel stat"><span>Available</span><strong>{products.filter((product) => product.inStock !== false).length}</strong></div>
            </div>

            {showForm && <section className="panel admin-form-panel">
                <div className="section-heading"><h2>{editing ? "Edit menu item" : "New menu item"}</h2><button className="text-button" onClick={() => {setShowForm(false); setEditing(null)}}>Close</button></div>
                <form key={editing?._id || "new"} onSubmit={saveProduct} className="admin-form">
                    <label>Item name<input className="field" name="name" defaultValue={editing?.name} required /></label>
                    <label>Category<select className="field" name="category" defaultValue={editing?.category || categories[0]}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
                    <label>Price (GEL)<input className="field" type="number" name="price" min="0" step="0.01" defaultValue={editing?.price} required /></label>
                    {!editing && <label>Menu photo<input className="field" type="file" name="icon" accept="image/*" required /></label>}
                    <label className="wide-field">Description<textarea className="field" name="description" rows="2" defaultValue={editing?.description} /></label>
                    <label className="checkbox-label"><input type="checkbox" name="inStock" defaultChecked={editing?.inStock !== false} /> Available to order</label>
                    <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save item"}</button>
                </form>
            </section>}

            <section className="panel admin-list">
                <div className="admin-tools">
                    <label className="search-field"><span aria-hidden="true">⌕</span><input placeholder="Search items" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search items" /></label>
                    <select className="field" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} aria-label="Filter by category"><option value="All">All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select>
                </div>
                {loading ? <div className="empty-state">Loading menu...</div> : filteredProducts.length === 0 ? <div className="empty-state">No items found.</div> : (
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead><tr><th>Item</th><th>Category</th><th>Price</th><th>Availability</th><th>Actions</th></tr></thead>
                            <tbody>{filteredProducts.map((product) => (
                                <tr key={product._id}>
                                    <td><div className="admin-item"><ProductImage product={product} className="admin-thumbnail" /><strong>{product.name}</strong></div></td>
                                    <td>{product.category || "Uncategorized"}</td>
                                    <td>{formatPrice(product.price)}</td>
                                    <td><span className={`status-badge ${product.inStock === false ? "rejected" : "completed"}`}>{product.inStock === false ? "Unavailable" : "Available"}</span></td>
                                    <td><div className="row-actions"><button className="btn btn-secondary btn-small" onClick={() => {setEditing(product); setShowForm(true); window.scrollTo({top: 0, behavior: "smooth"})}}>Edit</button><button className="btn btn-danger btn-small" disabled={deleting === product._id} onClick={() => removeProduct(product)}>Delete</button></div></td>
                                </tr>
                            ))}</tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    )
}
