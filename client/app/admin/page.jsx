"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import useAuth from "../../context/AuthContext";
import useProduct from "../../context/ProductContext";
import { categoryOrder, formatPrice, getCategories } from "../../lib/menu";

const blankStatistics = {
    totalIncome: 0,
    customerCount: 0,
    orderCount: 0,
    statusCounts: {"Awaiting Approval": 0, Pending: 0, Completed: 0, Rejected: 0},
    daily: []
};

function MenuPhoto({product}) {
    const [failed, setFailed] = useState(false);
    const icon = product.icon;
    const src = /^https?:\/\//i.test(icon || "") || icon?.startsWith("/") ? icon : `/uploads/products/products/${icon}`;
    return icon && !failed
        ? <Image src={src} alt="" width={48} height={48} unoptimized onError={() => setFailed(true)} className="size-12 shrink-0 rounded-xl object-cover" />
        : <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-stone-100 text-[10px] font-medium text-stone-400">No photo</span>;
}

function RevenueChart({daily}) {
    const highest = Math.max(...daily.map((day) => day.income), 1);
    const chartHeight = 132;

    return (
        <div className="mt-5">
            {daily.length ? <svg viewBox="0 0 700 205" role="img" aria-label="Completed order income for the last seven days" className="h-auto w-full overflow-visible">
                <line x1="20" y1="166" x2="680" y2="166" className="stroke-stone-200" strokeWidth="1" />
                {daily.map((day, index) => {
                    const height = day.income ? Math.max(5, day.income / highest * chartHeight) : 3;
                    const x = 48 + index * 93;
                    const y = 165 - height;
                    const date = new Date(`${day.date}T12:00:00Z`);
                    return <g key={day.date}>
                        <title>{`${date.toLocaleDateString([], {weekday: "long", month: "short", day: "numeric"})}: ${formatPrice(day.income)}`}</title>
                        <rect x={x} y={y} width="46" height={height} rx="8" className={day.income ? "fill-emerald-700" : "fill-stone-200"} />
                        <text x={x + 23} y="188" textAnchor="middle" className="fill-stone-400 text-[10px]">{date.toLocaleDateString([], {weekday: "short"})}</text>
                    </g>;
                })}
            </svg> : <div className="grid h-48 place-items-center rounded-2xl bg-stone-50 text-sm text-stone-500">Revenue for the last seven days will appear here.</div>}
        </div>
    );
}

function OrderStatusChart({counts}) {
    const items = [
        {label: "Awaiting approval", value: counts["Awaiting Approval"] || 0, color: "bg-amber-500"},
        {label: "Accepted", value: counts.Pending || 0, color: "bg-sky-600"},
        {label: "Completed", value: counts.Completed || 0, color: "bg-emerald-700"},
        {label: "Rejected", value: counts.Rejected || 0, color: "bg-rose-500"}
    ];
    const total = items.reduce((sum, item) => sum + item.value, 0);

    return <div className="mt-5 space-y-4">{items.map((item) => <div key={item.label}>
        <div className="mb-1.5 flex items-center justify-between gap-4 text-xs"><span className="font-medium text-stone-600">{item.label}</span><span className="tabular-nums text-stone-500">{item.value}</span></div>
        <div className="h-2 overflow-hidden rounded-full bg-stone-100"><div className={`h-full rounded-full ${item.color} transition-[width] duration-500`} style={{width: `${total ? item.value / total * 100 : 0}%`}} /></div>
    </div>)}</div>;
}

export default function AdminPage() {
    const {user, authLoading} = useAuth();
    const {products, loading, createProduct, deleteProduct, updateProduct} = useProduct();
    const [statistics, setStatistics] = useState(blankStatistics);
    const [statisticsLoading, setStatisticsLoading] = useState(true);
    const [statisticsError, setStatisticsError] = useState("");
    const [editing, setEditing] = useState(null);
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(null);
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        if (!user || user.role !== "Admin") return;
        let active = true;

        async function loadStatistics() {
            try {
                const response = await fetch("/api/orders/statistics", {credentials: "include"});
                const data = await response.json();
                if (!response.ok) throw new Error(data.message || "Couldn't load restaurant statistics");
                if (active) {
                    setStatistics({...blankStatistics, ...data.statistics});
                    setStatisticsError("");
                }
            } catch (error) {
                if (active) setStatisticsError(error instanceof Error ? error.message : "Couldn't load restaurant statistics");
            } finally {
                if (active) setStatisticsLoading(false);
            }
        }

        loadStatistics();
        return () => { active = false; };
    }, [user]);

    const categories = [...new Set([...categoryOrder, ...getCategories(products)])];
    const filteredProducts = products.filter((product) => {
        const matchesCategory = selectedCategory === "All" || (product.category || "Uncategorized") === selectedCategory;
        return matchesCategory && product.name.toLowerCase().includes(search.toLowerCase());
    });

    async function saveProduct(event) {
        event.preventDefault();
        if (saving) return;
        const form = event.currentTarget;
        const fields = new FormData(form);
        const data = {
            name: fields.get("name"),
            description: fields.get("description"),
            category: fields.get("category"),
            stock: fields.get("inStock") ? 1 : 0,
            inStock: Boolean(fields.get("inStock")),
            price: Number(fields.get("price")),
            icon: editing ? editing.icon : fields.get("icon")
        };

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
        if (deleting || !window.confirm(`Remove ${product.name} from the menu?`)) return;
        setDeleting(product._id);
        try { await deleteProduct(product._id); }
        finally { setDeleting(null); }
    }

    if (authLoading) return <main className="mx-auto w-full max-w-7xl px-4 py-14 text-sm text-stone-500 sm:px-6">Loading your account…</main>;
    if (!user || user.role !== "Admin") return <main className="mx-auto max-w-3xl px-4 py-20 text-center"><div className="rounded-3xl border border-stone-200 bg-white p-10"><h1 className="text-2xl font-semibold text-stone-900">Administrator access required</h1><Link href="/" className="mt-5 inline-flex rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white">Back to menu</Link></div></main>;

    const availableItems = products.filter((product) => product.inStock !== false).length;
    const cards = [
        {label: "Total income", value: statisticsLoading ? "…" : formatPrice(statistics.totalIncome), note: "From completed orders", icon: "↗", accent: "bg-emerald-50 text-emerald-800"},
        {label: "Customers", value: statisticsLoading ? "…" : statistics.customerCount.toLocaleString(), note: "Customer accounts", icon: "♙", accent: "bg-sky-50 text-sky-800"},
        {label: "Orders", value: statisticsLoading ? "…" : statistics.orderCount.toLocaleString(), note: "All time", icon: "▤", accent: "bg-amber-50 text-amber-800"},
        {label: "Menu items", value: loading ? "…" : products.length.toLocaleString(), note: `${availableItems} currently available`, icon: "✳", accent: "bg-violet-50 text-violet-800"}
    ];

    return (
        <main className="mx-auto w-full max-w-7xl space-y-7 px-4 pb-16 pt-8 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-800">Restaurant overview</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">Admin dashboard</h1><p className="mt-2 text-sm text-stone-500">Sales, customers and menu performance in one place.</p></div>
                <div className="flex flex-wrap gap-2"><Link href="/employee" className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-emerald-700 hover:text-emerald-800">Manage orders</Link><Link href="/employee/support" className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-emerald-700 hover:text-emerald-800">Support inbox</Link></div>
            </div>

            <section aria-label="Restaurant statistics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map((card) => <article key={card.label} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-[0_14px_44px_-38px_rgba(25,39,30,0.32)]">
                    <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-stone-500">{card.label}</p><p className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">{card.value}</p></div><span className={`grid size-10 place-items-center rounded-xl text-lg ${card.accent}`}>{card.icon}</span></div>
                    <p className="mt-3 text-xs text-stone-400">{card.note}</p>
                </article>)}
            </section>

            {statisticsError && <div role="status" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{statisticsError}</div>}

            <section className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
                <article className="rounded-3xl border border-stone-200 bg-white p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-semibold tracking-tight text-stone-900">Income trend</h2><p className="mt-1 text-sm text-stone-500">Completed order income over the last 7 days</p></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">Weekly</span></div>
                    {statisticsLoading ? <div className="mt-5 h-48 animate-pulse rounded-2xl bg-stone-50" /> : <RevenueChart daily={statistics.daily} />}
                    <div className="mt-1 flex items-center gap-2 text-xs text-stone-400"><span className="size-2 rounded-full bg-emerald-700" />Daily completed revenue</div>
                </article>
                <article className="rounded-3xl border border-stone-200 bg-white p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3"><div><h2 className="text-lg font-semibold tracking-tight text-stone-900">Order status</h2><p className="mt-1 text-sm text-stone-500">All time order breakdown</p></div><span className="grid size-9 place-items-center rounded-xl bg-stone-50 text-stone-500">▥</span></div>
                    {statisticsLoading ? <div className="mt-6 h-40 animate-pulse rounded-2xl bg-stone-50" /> : <OrderStatusChart counts={statistics.statusCounts} />}
                    <p className="mt-5 border-t border-stone-100 pt-4 text-xs text-stone-400">Revenue counts orders marked completed by staff.</p>
                </article>
            </section>

            <section className="overflow-hidden rounded-3xl border border-stone-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 p-5 sm:px-6">
                    <div><h2 className="text-lg font-semibold tracking-tight text-stone-900">Menu management</h2><p className="mt-1 text-sm text-stone-500">Add, edit and remove dishes from the restaurant menu.</p></div>
                    <button onClick={() => {setEditing(null); setShowForm(true)}} className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"><span className="text-lg leading-none">+</span> Add menu item</button>
                </div>

                {showForm && <div className="border-b border-stone-100 bg-stone-50/70 p-5 sm:p-6">
                    <div className="mb-4 flex items-center justify-between gap-3"><div><h3 className="font-semibold text-stone-900">{editing ? "Edit menu item" : "New menu item"}</h3><p className="mt-1 text-xs text-stone-500">Update the details customers see on the menu.</p></div><button onClick={() => {setShowForm(false); setEditing(null)}} className="rounded-lg px-2 py-1 text-sm font-medium text-stone-500 hover:bg-white hover:text-stone-800">Close</button></div>
                    <form key={editing?._id || "new"} onSubmit={saveProduct} className="grid gap-4 sm:grid-cols-2">
                        <label className="grid gap-1.5 text-sm font-medium text-stone-700">Item name<input className="min-h-11 rounded-xl border border-stone-200 bg-white px-3 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10" name="name" defaultValue={editing?.name} required /></label>
                        <label className="grid gap-1.5 text-sm font-medium text-stone-700">Category<select className="min-h-11 rounded-xl border border-stone-200 bg-white px-3 text-sm outline-none transition focus:border-emerald-700" name="category" defaultValue={editing?.category || categories[0]}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
                        <label className="grid gap-1.5 text-sm font-medium text-stone-700">Price (GEL)<input className="min-h-11 rounded-xl border border-stone-200 bg-white px-3 text-sm outline-none transition focus:border-emerald-700" type="number" name="price" min="0" step="0.01" defaultValue={editing?.price} required /></label>
                        {!editing && <label className="grid gap-1.5 text-sm font-medium text-stone-700">Menu photo<input className="min-h-11 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1 file:font-semibold file:text-emerald-800" type="file" name="icon" accept="image/*" required /></label>}
                        <label className="grid gap-1.5 text-sm font-medium text-stone-700 sm:col-span-2">Description<textarea className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-700" name="description" rows="2" defaultValue={editing?.description} /></label>
                        <label className="flex items-center gap-2 text-sm font-medium text-stone-700"><input className="size-4 accent-emerald-800" type="checkbox" name="inStock" defaultChecked={editing?.inStock !== false} />Available to order</label>
                        <div className="flex justify-end"><button type="submit" disabled={saving} className="rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:opacity-50">{saving ? "Saving…" : "Save item"}</button></div>
                    </form>
                </div>}

                <div className="grid gap-3 border-b border-stone-100 p-4 sm:grid-cols-[minmax(220px,1fr)_220px] sm:p-5">
                    <label className="flex min-h-11 items-center gap-2 rounded-xl border border-stone-200 px-3 text-stone-400 focus-within:border-emerald-700"><span className="text-lg">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search menu items" aria-label="Search menu items" className="w-full bg-transparent text-sm text-stone-800 outline-none placeholder:text-stone-400" /></label>
                    <select value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)} aria-label="Filter by category" className="min-h-11 rounded-xl border border-stone-200 bg-white px-3 text-sm text-stone-700 outline-none focus:border-emerald-700"><option value="All">All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select>
                </div>

                {loading ? <div className="p-10 text-center text-sm text-stone-500">Loading menu…</div> : filteredProducts.length === 0 ? <div className="p-12 text-center"><p className="font-medium text-stone-700">No menu items found</p><p className="mt-1 text-sm text-stone-500">Try another search or add a dish.</p></div> : <>
                    <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-400"><tr><th className="px-6 py-3 font-semibold">Item</th><th className="px-4 py-3 font-semibold">Category</th><th className="px-4 py-3 font-semibold">Price</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-6 py-3 text-right font-semibold">Actions</th></tr></thead><tbody className="divide-y divide-stone-100">{filteredProducts.map((product) => <tr key={product._id} className="transition hover:bg-stone-50/60"><td className="px-6 py-3"><div className="flex items-center gap-3"><MenuPhoto product={product} /><span className="font-semibold text-stone-800">{product.name}</span></div></td><td className="px-4 py-3 text-stone-500">{product.category || "Uncategorized"}</td><td className="px-4 py-3 font-medium text-stone-700">{formatPrice(product.price)}</td><td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${product.inStock === false ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-800"}`}>{product.inStock === false ? "Unavailable" : "Available"}</span></td><td className="px-6 py-3"><div className="flex justify-end gap-2"><button onClick={() => {setEditing(product); setShowForm(true); window.scrollTo({top: 0, behavior: "smooth"})}} className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-600 transition hover:border-emerald-700 hover:text-emerald-800">Edit</button><button disabled={deleting === product._id} onClick={() => removeProduct(product)} className="rounded-lg border border-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50">{deleting === product._id ? "Removing…" : "Delete"}</button></div></td></tr>)}</tbody></table></div>
                    <div className="divide-y divide-stone-100 md:hidden">{filteredProducts.map((product) => <article key={product._id} className="flex items-center gap-3 p-4"><MenuPhoto product={product} /><div className="min-w-0 flex-1"><h3 className="truncate text-sm font-semibold text-stone-800">{product.name}</h3><p className="mt-1 text-xs text-stone-500">{product.category || "Uncategorized"} · {formatPrice(product.price)}</p></div><div className="flex flex-col gap-1.5"><button onClick={() => {setEditing(product); setShowForm(true); window.scrollTo({top: 0, behavior: "smooth"})}} className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-semibold text-stone-600">Edit</button><button disabled={deleting === product._id} onClick={() => removeProduct(product)} className="rounded-lg border border-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700 disabled:opacity-50">Delete</button></div></article>)}</div>
                </>}
            </section>
        </main>
    );
}
