"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import useAuth from "../../context/AuthContext";
import { formatPrice } from "../../lib/menu";

const statusStyle = {
    "Awaiting Approval": "bg-amber-50 text-amber-800 ring-amber-200",
    Pending: "bg-sky-50 text-sky-800 ring-sky-200",
    Completed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    Rejected: "bg-rose-50 text-rose-800 ring-rose-200"
};

export default function OrdersPage() {
    const {user, authLoading} = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!user || user.role !== "Customer") return;
        let active = true;

        async function getOrders() {
            try {
                const response = await fetch("/api/orders", {credentials: "include"});
                const data = await response.json();
                if (!response.ok) throw new Error(data.message || "Couldn't load your orders");
                if (active) {
                    setOrders(data.orders || []);
                    setError("");
                }
            } catch (err) {
                if (active) setError(err instanceof Error ? err.message : "Couldn't load your orders");
            } finally {
                if (active) setLoading(false);
            }
        }

        getOrders();
        const timer = setInterval(getOrders, 15000);
        return () => { active = false; clearInterval(timer); };
    }, [user]);

    if (authLoading) return <main className="mx-auto w-full max-w-6xl px-4 py-14 text-sm text-stone-500 sm:px-6">Loading your account…</main>;
    if (!user) return <main className="mx-auto max-w-3xl px-4 py-20 text-center"><div className="rounded-3xl border border-stone-200 bg-white p-10"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-800">Order history</p><h1 className="mt-3 text-3xl font-semibold tracking-tight text-stone-900">Your orders, all in one place.</h1><p className="mt-3 text-sm text-stone-500">Log in to see order details and follow each status.</p><Link href="/login" className="mt-6 inline-flex rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white">Log in</Link></div></main>;
    if (user.role !== "Customer") return <main className="mx-auto max-w-3xl px-4 py-20 text-center"><Link href="/employee" className="rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white">Open staff order panel</Link></main>;

    return (
        <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-9 sm:px-6 lg:px-8">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                <div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-800">Your account</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">Order history</h1><p className="mt-2 text-sm text-stone-500">Your past and current orders, with live status updates.</p></div>
                <div className="flex gap-2"><Link href="/support" className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-emerald-700 hover:text-emerald-800">Get support</Link><Link href="/" className="rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900">Browse menu</Link></div>
            </div>

            {loading ? <div className="grid gap-4 md:grid-cols-2"><div className="h-64 animate-pulse rounded-3xl bg-stone-100" /><div className="h-64 animate-pulse rounded-3xl bg-stone-100" /></div> : error ? <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">{error}</div> : orders.length === 0 ? <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center"><span className="mx-auto grid size-14 place-items-center rounded-2xl bg-stone-50 text-2xl text-stone-400">▤</span><h2 className="mt-4 text-lg font-semibold text-stone-900">No orders just yet</h2><p className="mt-1 text-sm text-stone-500">When you place an order, it will show up here.</p><Link href="/" className="mt-5 inline-flex rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white">Explore the menu</Link></div> : (
                <div className="grid gap-4 md:grid-cols-2">
                    {orders.map((order) => <article key={order._id} className="flex flex-col rounded-3xl border border-stone-200 bg-white p-5 shadow-[0_14px_44px_-38px_rgba(25,39,30,0.32)] sm:p-6">
                        <div className="flex items-start justify-between gap-3"><div><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-400">Order</p><h2 className="mt-1 text-lg font-semibold tracking-tight text-stone-900">#{order._id.slice(-6).toUpperCase()}</h2></div><span className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${statusStyle[order.status] || "bg-stone-50 text-stone-700 ring-stone-200"}`}>{order.status === "Pending" ? "Accepted" : order.status}</span></div>
                        <p className="mt-2 text-xs text-stone-400">Placed {new Date(order.createdAt).toLocaleString([], {dateStyle: "medium", timeStyle: "short"})}</p>
                        <div className="my-5 divide-y divide-stone-100 border-y border-stone-100">{order.items.map((item, index) => <div key={`${order._id}-${index}`} className="flex items-start justify-between gap-4 py-3 text-sm"><span className="text-stone-600"><span className="mr-2 inline-flex min-w-7 justify-center rounded-md bg-stone-50 px-1.5 py-0.5 text-xs font-semibold text-stone-500">{item.quantity}×</span>{item.name}</span><span className="shrink-0 font-medium text-stone-800">{formatPrice(item.unitPrice * item.quantity)}</span></div>)}</div>
                        <div className="mt-auto flex items-center justify-between gap-3"><span className="text-sm font-medium text-stone-500">Total</span><strong className="text-lg font-semibold text-emerald-800">{formatPrice(order.total)}</strong></div>
                    </article>)}
                </div>
            )}
        </main>
    );
}
