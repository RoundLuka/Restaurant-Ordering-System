"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import useAuth from "../../../context/AuthContext";
import SupportChat from "../../../components/SupportChat";
import SupportIcon from "../../../components/SupportIcon";

export default function EmployeeSupportPage() {
    const { user, authLoading } = useAuth();
    const [threads, setThreads] = useState([]);
    const [selectedId, setSelectedId] = useState("");
    const [loading, setLoading] = useState(true);

    const loadThreads = useCallback(async (showErrors = true) => {
        try {
            const response = await fetch("/api/message/threads", {
                credentials: "include"
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Couldn't load support conversations");
            }

            const conversationThreads = data.threads || [];

            setThreads(conversationThreads);

            setSelectedId((currentId) => {
                if (currentId) {
                    return currentId;
                }

                if (conversationThreads.length > 0) {
                    return conversationThreads[0].customer?._id || "";
                }

                return "";
            });
        } catch (error) {
            if (showErrors) {
                const message = error instanceof Error
                    ? error.message
                    : "Couldn't load support conversations";

                toast.error(message);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!user || (user.role !== "Employee" && user.role !== "Admin")) {
            return;
        }

        const initialLoad = setTimeout(() => {
            loadThreads();
        }, 0);

        const refreshTimer = setInterval(() => {
            loadThreads(false);
        }, 12000);

        return () => {
            clearTimeout(initialLoad);
            clearInterval(refreshTimer);
        };
    }, [user, loadThreads]);

    if (authLoading) {
        return (
            <main className="mx-auto w-full max-w-7xl px-4 py-12 text-sm text-stone-500 sm:px-6">
                Loading your account…
            </main>
        );
    }

    if (!user || (user.role !== "Employee" && user.role !== "Admin")) {
        return (
            <main className="mx-auto max-w-3xl px-4 py-20 text-center">
                <div className="rounded-3xl border border-stone-200 bg-white p-10">
                    <h1 className="text-2xl font-semibold text-stone-900">
                        Employee access required
                    </h1>

                    <Link
                        href="/login"
                        className="mt-5 inline-flex rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white"
                    >
                        Log in
                    </Link>
                </div>
            </main>
        );
    }

    const selectedThread = threads.find((thread) => {
        return thread.customer?._id === selectedId;
    });

    return (
        <main className="mx-auto w-full max-w-7xl px-4 pb-14 pt-8 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-800">
                        Staff workspace
                    </p>

                    <h1 className="mt-2 text-3xl font-semibold tracking-tight text-stone-900">
                        Support inbox
                    </h1>

                    <p className="mt-1 text-sm text-stone-500">
                        Reply to customer messages as the restaurant team.
                    </p>
                </div>

                <Link
                    href="/employee"
                    className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-emerald-700 hover:text-emerald-800"
                >
                    Back to orders
                </Link>
            </div>

            <div className="grid items-start gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
                <aside className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-[0_16px_55px_-38px_rgba(25,39,30,0.3)]">
                    <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
                        <div>
                            <h2 className="font-semibold text-stone-900">
                                Conversations
                            </h2>

                            <p className="mt-0.5 text-xs text-stone-500">
                                {threads.length} {threads.length === 1 ? "customer" : "customers"}
                            </p>
                        </div>

                        <button
                            onClick={() => loadThreads()}
                            aria-label="Refresh conversations"
                            className="grid size-9 place-items-center rounded-xl border border-stone-200 text-stone-500 transition hover:bg-stone-50 hover:text-emerald-800"
                        >
                            ↻
                        </button>
                    </div>

                    <div className="max-h-[620px] overflow-y-auto p-2">
                        {loading && (
                            <p className="p-5 text-sm text-stone-500">
                                Loading conversations…
                            </p>
                        )}

                        {!loading && threads.length === 0 && (
                            <div className="px-4 py-10 text-center">
                                <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-stone-50 text-xl text-stone-400">
                                    <SupportIcon className="size-6" />
                                </span>

                                <p className="mt-3 text-sm font-medium text-stone-700">
                                    No messages yet
                                </p>

                                <p className="mt-1 text-xs leading-5 text-stone-500">
                                    Customer conversations will appear here.
                                </p>
                            </div>
                        )}

                        {!loading && threads.map((thread) => {
                            const customer = thread.customer;
                            const isSelected = customer?._id === selectedId;
                            const customerName = customer?.username || "Customer";
                            const initial = customerName.slice(0, 1).toUpperCase();
                            let lastMessageDate = "";

                            if (thread.lastMessage?.createdAt) {
                                lastMessageDate = new Date(thread.lastMessage.createdAt).toLocaleDateString([], {
                                    month: "short",
                                    day: "numeric"
                                });
                            }

                            return (
                                <button
                                    key={customer?._id}
                                    onClick={() => setSelectedId(customer?._id || "")}
                                    className={`mb-1 flex w-full gap-3 rounded-2xl p-3 text-left transition ${isSelected ? "bg-emerald-50 ring-1 ring-emerald-100" : "hover:bg-stone-50"}`}
                                >
                                    <span
                                        className={`grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold ${isSelected ? "bg-emerald-800 text-white" : "bg-stone-100 text-stone-600"}`}
                                    >
                                        {initial}
                                    </span>

                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-center justify-between gap-2">
                                            <span className="truncate text-sm font-semibold text-stone-800">
                                                {customerName}
                                            </span>

                                            <time className="shrink-0 text-[10px] text-stone-400">
                                                {lastMessageDate}
                                            </time>
                                        </span>

                                        <span className="mt-1 block truncate text-xs text-stone-500">
                                            {thread.lastMessage?.content}
                                        </span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </aside>

                <div className="min-w-0">
                    {selectedThread ? (
                        <SupportChat
                            key={selectedId}
                            customerId={selectedId}
                            customerName={selectedThread.customer?.username || "Customer"}
                            user={user}
                            staff
                        />
                    ) : (
                        <div className="grid min-h-[560px] place-items-center rounded-3xl border border-dashed border-stone-300 bg-white/70 px-6 text-center">
                            <div>
                                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-50 text-2xl text-emerald-800">
                                    <SupportIcon className="size-7" />
                                </span>

                                <h2 className="mt-4 text-lg font-semibold text-stone-900">
                                    Choose a conversation
                                </h2>

                                <p className="mt-1 text-sm text-stone-500">
                                    Select a customer to read and reply to their messages.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
