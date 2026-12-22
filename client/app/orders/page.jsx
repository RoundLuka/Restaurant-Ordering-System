"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import useAuth from "../../context/AuthContext";
import { formatPrice } from "../../lib/menu";

export default function OrdersPage() {
    const { user, authLoading } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!user || user.role !== "Customer") return;
        let active = true;

        async function getOrders() {
            try {
                const response = await fetch('/api/orders', {credentials: 'include'});
                const data = await response.json();
                if (!response.ok) throw new Error(data.message);

                if (active) {
                    setOrders(data.orders);
                    setError("");
                }
            } catch (err) {
                if (active) setError(err.message);
            } finally {
                if (active) setLoading(false);
            }
        }

        getOrders();
        const timer = setInterval(getOrders, 15000);
        return () => {
            active = false;
            clearInterval(timer);
        }
    }, [user]);

    if (authLoading) return <main className="page-shell empty-state">Loading your account...</main>;
    if (!user) return <main className="page-shell empty-state">Please <Link href="/login">log in</Link> to see your orders.</main>;
    if (user.role !== "Customer") return <main className="page-shell empty-state"><Link href="/employee">View the staff order panel</Link></main>;

    return (
        <main className="page-shell orders-page">
            <div className="menu-heading">
                <div><h1>My orders</h1><p className="muted">Follow the status of your restaurant orders.</p></div>
                <Link href="/" className="btn btn-primary">Browse menu</Link>
            </div>
            {loading ? <div className="empty-state">Loading orders...</div> : error ? <div className="empty-state">{error}</div> : orders.length === 0 ? <div className="empty-state">You haven&apos;t placed an order yet.</div> : (
                <div className="orders-grid">
                    {orders.map((order) => (
                        <article className="panel order-card" key={order._id}>
                            <div className="section-heading"><h2>Order #{order._id.slice(-6).toUpperCase()}</h2><span className={`status-badge ${order.status.toLowerCase().replaceAll(' ', '-')}`}>{order.status === "Pending" ? "Accepted" : order.status}</span></div>
                            <p className="muted order-date">{new Date(order.createdAt).toLocaleString()}</p>
                            {order.items.map((item, index) => <div className="order-line" key={index}><span>{item.quantity} × {item.name}</span><strong>{formatPrice(item.unitPrice * item.quantity)}</strong></div>)}
                            <div className="cart-total"><span>Total</span><strong>{formatPrice(order.total)}</strong></div>
                        </article>
                    ))}
                </div>
            )}
        </main>
    )
}
