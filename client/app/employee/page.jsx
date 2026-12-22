"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import useAuth from "../../context/AuthContext";
import { formatPrice } from "../../lib/menu";

export default function EmployeePage() {
    const { user, authLoading } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(null);
    const [filter, setFilter] = useState("All");

    useEffect(() => {
        if (!user || (user.role !== "Employee" && user.role !== "Admin")) {
            return;
        }

        let active = true;

        async function getOrders() {
            try {
                const response = await fetch('/api/orders', {
                    credentials: "include"
                });
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message);
                }

                if (active) {
                    setOrders(data.orders);
                }
            } catch (err) {
                if (active) {
                    toast.error(err instanceof Error ? err.message : "Couldn't load orders");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        getOrders();
        const timer = setInterval(getOrders, 10000);

        return () => {
            active = false;
            clearInterval(timer);
        };
    }, [user]);

    async function updateStatus(id, status) {
        if (updating) return;
        setUpdating(id);

        try {
            const response = await fetch(`/api/orders/${id}/status`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({ status })
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setOrders((previousOrders) =>
                previousOrders.map((order) => order._id === id ? {...order, ...data.order, customer: order.customer} : order)
            );
            toast.success(data.message);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Couldn't update order");
        } finally {
            setUpdating(null);
        }
    }

    if (authLoading) return <main className="page-shell empty-state">Loading your account...</main>;

    if (!user) {
        return <main className="page-shell empty-state">Please log in to access the employee panel.</main>;
    }

    if (user.role !== "Employee" && user.role !== "Admin") {
        return <main className="page-shell empty-state">Employee access is required to view orders.</main>;
    }

    const filteredOrders = orders.filter((order) => filter === "All" || order.status === filter);

    return (
        <main className="page-shell dashboard-page">
            <div className="menu-heading"><div><h1>Restaurant orders</h1><p className="muted">Accept new orders and update their status.</p></div><span className="staff-user">{user.username} · {user.role}</span></div>
            <div className="stats-grid">
                <div className="panel stat"><span>Awaiting approval</span><strong>{orders.filter((order) => order.status === "Awaiting Approval").length}</strong></div>
                <div className="panel stat"><span>Accepted</span><strong>{orders.filter((order) => order.status === "Pending").length}</strong></div>
                <div className="panel stat"><span>Completed</span><strong>{orders.filter((order) => order.status === "Completed").length}</strong></div>
            </div>
            <div className="category-filters">{["All", "Awaiting Approval", "Pending", "Completed", "Rejected"].map((status) => <button className={filter === status ? "category active" : "category"} key={status} onClick={() => setFilter(status)}>{status === "Pending" ? "Accepted" : status}</button>)}</div>
            {loading ? (
                <div className="empty-state">Loading orders...</div>
            ) : filteredOrders.length === 0 ? (
                <div className="empty-state">No orders found.</div>
            ) : (
                <div className="orders-grid">{filteredOrders.map((order) => (
                    <article className="panel order-card" key={order._id}>
                        <div className="section-heading"><h2>Order #{order._id.slice(-6).toUpperCase()}</h2><span className={`status-badge ${order.status.toLowerCase().replaceAll(' ', '-')}`}>{order.status === "Pending" ? "Accepted" : order.status}</span></div>
                        <p className="muted order-date">{order.customer?.username || order.customer} · {new Date(order.createdAt).toLocaleString()}</p>
                        {order.items.map((item, index) => (
                            <div className="order-line" key={`${order._id}-${index}`}><span>{item.quantity} × {item.name}</span><strong>{formatPrice(item.unitPrice * item.quantity)}</strong></div>
                        ))}
                        <div className="cart-total"><span>Total</span><strong>{formatPrice(order.total)}</strong></div>

                        {order.status === "Awaiting Approval" && (
                            <div className="order-actions">
                                <button className="btn btn-primary" disabled={Boolean(updating)} onClick={() => updateStatus(order._id, "Pending")}>
                                    Accept
                                </button>
                                <button className="btn btn-danger" disabled={Boolean(updating)} onClick={() => updateStatus(order._id, "Rejected")}>
                                    Reject
                                </button>
                            </div>
                        )}
                        {order.status === "Pending" && (
                            <button className="btn btn-primary" disabled={Boolean(updating)} onClick={() => updateStatus(order._id, "Completed")}>
                                Mark completed
                            </button>
                        )}
                    </article>
                ))}</div>
            )}
        </main>
    );
}
