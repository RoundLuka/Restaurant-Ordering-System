"use client";

import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { toast } from "react-toastify";
import API_URL from "../lib/api";

function getId(value) {
    return value && typeof value === "object" ? value._id : value;
}

function addMessage(current, incoming) {
    const index = current.findIndex((message) => message._id === incoming._id);
    if (index < 0) return [...current, incoming].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    const updated = [...current];
    updated[index] = {...updated[index], ...incoming};
    return updated;
}

export default function SupportChat({ customerId, user, staff = false, customerName = "Restaurant support" }) {
    const [messages, setMessages] = useState([]);
    const [draft, setDraft] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [connected, setConnected] = useState(false);
    const endOfMessages = useRef(null);

    useEffect(() => {
        if (!customerId) return;
        let active = true;

        async function loadMessages() {
            try {
                const response = await fetch(`/api/message?customerId=${encodeURIComponent(customerId)}`, {credentials: "include"});
                const data = await response.json();
                if (!response.ok) throw new Error(data.message || "Couldn't load this conversation");
                if (active) {
                    setMessages((previous) => {
                        const merged = new Map(data.messages.map((message) => [message._id, message]));
                        previous.forEach((message) => merged.set(message._id, {...merged.get(message._id), ...message}));
                        return [...merged.values()].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                    });
                }
            } catch (error) {
                if (active) toast.error(error instanceof Error ? error.message : "Couldn't load this conversation");
            } finally {
                if (active) setLoading(false);
            }
        }

        loadMessages();
        return () => { active = false; };
    }, [customerId]);

    useEffect(() => {
        if (!customerId || !user) return;
        let active = true;
        let socket;

        async function connect() {
            try {
                const response = await fetch("/api/auth/socket-token", {credentials: "include"});
                const data = await response.json();
                if (!response.ok) throw new Error(data.message || "Couldn't connect to support");
                if (!active) return;

                socket = io(API_URL, {auth: {token: data.token}, reconnection: true});
                socket.on("connect", () => {
                    setConnected(true);
                    socket.emit("support:join", staff ? customerId : undefined, (result) => {
                        if (result?.status !== "success") setConnected(false);
                    });
                });
                socket.on("disconnect", () => setConnected(false));
                socket.on("connect_error", () => setConnected(false));
                socket.on("support:message", (message) => {
                    if (String(getId(message.customer)) !== String(customerId)) return;
                    setMessages((previous) => addMessage(previous, message));
                });
                socket.on("support:message-deleted", (messageId) => {
                    setMessages((previous) => previous.filter((message) => message._id !== messageId));
                });
            } catch {
                if (active) setConnected(false);
            }
        }

        connect();
        return () => {
            active = false;
            socket?.disconnect();
        };
    }, [customerId, staff, user]);

    useEffect(() => {
        endOfMessages.current?.scrollIntoView({behavior: "smooth", block: "end"});
    }, [messages]);

    async function sendMessage(event) {
        event.preventDefault();
        const content = draft.trim();
        if (!content || sending) return;

        setSending(true);
        try {
            const response = await fetch("/api/message", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                credentials: "include",
                body: JSON.stringify({message: content, ...(staff ? {customerId} : {})})
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Couldn't send your message");

            setMessages((previous) => addMessage(previous, data.data));
            setDraft("");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Couldn't send your message");
        } finally {
            setSending(false);
        }
    }

    return (
        <section className="flex min-h-[560px] flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-[0_16px_55px_-38px_rgba(25,39,30,0.3)]">
            <header className="flex items-center justify-between gap-4 border-b border-stone-100 px-5 py-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-lg text-emerald-800">✳</span>
                    <div className="min-w-0">
                        <h2 className="truncate text-base font-semibold tracking-tight text-stone-900">{customerName}</h2>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-500">
                            <span className={`size-2 rounded-full ${connected ? "bg-emerald-500" : "bg-stone-300"}`} />
                            {connected ? "Live support" : "Messages are still delivered"}
                        </p>
                    </div>
                </div>
                <span className="hidden rounded-full bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-500 sm:inline">Replies from our team</span>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto bg-[#fcfcfa] px-4 py-5 sm:px-6">
                {loading ? <div className="grid min-h-72 place-items-center text-sm text-stone-500">Loading conversation…</div> : messages.length === 0 ? (
                    <div className="grid min-h-72 content-center justify-items-center px-4 text-center">
                        <span className="mb-3 grid size-14 place-items-center rounded-2xl bg-emerald-50 text-2xl text-emerald-800">✉</span>
                        <h3 className="text-base font-semibold text-stone-900">How can we help?</h3>
                        <p className="mt-1 max-w-sm text-sm leading-6 text-stone-500">Send our team a message about your order or anything else. A staff member will reply here.</p>
                    </div>
                ) : messages.map((message) => {
                    const mine = String(getId(message.sender)) === String(user?._id);
                    const sender = typeof message.sender === "object" ? message.sender : null;
                    return (
                        <div key={message._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[86%] sm:max-w-[72%] ${mine ? "items-end" : "items-start"} flex flex-col`}>
                                <p className="mb-1 px-1 text-[11px] font-medium text-stone-400">{mine ? (staff ? "You · Staff" : "You") : (staff ? (sender?.username || "Customer") : (sender?.role === "Employee" || sender?.role === "Admin" ? "Restaurant staff" : sender?.username || "Customer"))}</p>
                                <div className={`rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${mine ? "rounded-br-md bg-emerald-800 text-white" : "rounded-bl-md border border-stone-100 bg-white text-stone-700"}`}>
                                    <p className="whitespace-pre-wrap break-words">{message.content}</p>
                                </div>
                                <time className="mt-1 px-1 text-[10px] text-stone-400">{new Date(message.createdAt).toLocaleString([], {dateStyle: "medium", timeStyle: "short"})}</time>
                            </div>
                        </div>
                    );
                })}
                <div ref={endOfMessages} />
            </div>

            <form onSubmit={sendMessage} className="border-t border-stone-100 bg-white p-4 sm:px-5">
                <div className="flex items-end gap-2 rounded-2xl border border-stone-200 bg-stone-50 p-2 transition focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/10">
                    <textarea value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} rows={1} aria-label="Write a message" placeholder="Write a message…" className="max-h-32 min-h-11 flex-1 resize-y bg-transparent px-2 py-2 text-sm text-stone-800 outline-none placeholder:text-stone-400" />
                    <button type="submit" disabled={!draft.trim() || sending} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-emerald-800 px-4 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50">
                        {sending ? "Sending…" : "Send"}
                        {!sending && <span aria-hidden="true">↗</span>}
                    </button>
                </div>
                <p className="mt-2 px-1 text-[11px] text-stone-400">Please don’t include payment card details or passwords.</p>
            </form>
        </section>
    );
}
