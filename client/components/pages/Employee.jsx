"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import useAuth from "../../context/AuthContext";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");

const Employee = () => {
    const { user, logout } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || (user.role !== "Employee" && user.role !== "Admin")) {
            return;
        }

        let active = true;

        async function getOrders() {
            try {
                const response = await fetch(`${API_URL}/api/orders`, {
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

        return () => {
            active = false;
        };
    }, [user]);

    async function updateStatus(id, status) {
        try {
            const response = await fetch(`${API_URL}/api/orders/${id}/status`, {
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
                previousOrders.map((order) => order._id === id ? data.order : order)
            );
            toast.success(data.message);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Couldn't update order");
        }
    }

    if (!user) {
        return <p>Please log in to access the employee panel.</p>;
    }

    if (user.role !== "Employee" && user.role !== "Admin") {
        return <p>Employee access is required to view orders.</p>;
    }

    return (
        <>
            <h1>Employee Panel</h1>
            <p>Username: {user.username}</p>
            <p>Email: {user.email}</p>
            <button onClick={logout}>Logout</button>

            <h2>Orders</h2>
            {loading ? (
                <p>Loading orders...</p>
            ) : orders.length === 0 ? (
                <p>No orders yet.</p>
            ) : (
                orders.map((order) => (
                    <div key={order._id}>
                        <h3>Order: {order._id}</h3>
                        <p>Customer: {order.customer?.username || order.customer}</p>
                        <p>Status: {order.status}</p>
                        {order.items.map((item, index) => (
                            <p key={`${order._id}-${index}`}>
                                {item.name} x {item.quantity} - ${item.unitPrice}
                            </p>
                        ))}
                        <p>Total: ${order.total}</p>

                        {order.status === "Awaiting Approval" && (
                            <>
                                <button onClick={() => updateStatus(order._id, "Pending")}>
                                    Accept
                                </button>
                                <button onClick={() => updateStatus(order._id, "Rejected")}>
                                    Reject
                                </button>
                            </>
                        )}
                        {order.status === "Pending" && (
                            <button onClick={() => updateStatus(order._id, "Completed")}>
                                Mark completed
                            </button>
                        )}
                        <hr />
                    </div>
                ))
            )}
        </>
    );
};

export default Employee;
