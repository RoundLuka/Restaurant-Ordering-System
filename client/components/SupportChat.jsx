"use client";

import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { toast } from "react-toastify";
import API_URL from "../lib/api";
import SupportIcon from "./SupportIcon";

function getId(value) {
    if (value && typeof value === "object") {
        return value._id;
    }

    return value;
}

function sortMessages(messages) {
    const sortedMessages = [...messages];

    sortedMessages.sort((firstMessage, secondMessage) => {
        return new Date(firstMessage.createdAt) - new Date(secondMessage.createdAt);
    });

    return sortedMessages;
}

function addMessage(currentMessages, newMessage) {
    const messageIndex = currentMessages.findIndex((message) => {
        return message._id === newMessage._id;
    });

    if (messageIndex === -1) {
        const messagesWithNewMessage = [...currentMessages, newMessage];
        return sortMessages(messagesWithNewMessage);
    }

    const updatedMessages = [...currentMessages];

    updatedMessages[messageIndex] = {
        ...updatedMessages[messageIndex],
        ...newMessage
    };

    return sortMessages(updatedMessages);
}

function getSenderName(message, user, staff) {
    let sender = null;

    if (typeof message.sender === "object") {
        sender = message.sender;
    }

    const isMyMessage = String(getId(message.sender)) === String(user?._id);

    if (isMyMessage && staff) {
        return "You · Staff";
    }

    if (isMyMessage) {
        return "You";
    }

    if (staff && sender?.username) {
        return sender.username;
    }

    if (sender?.role === "Employee" || sender?.role === "Admin") {
        return "Restaurant staff";
    }

    if (sender?.username) {
        return sender.username;
    }

    return "Customer";
}

export default function SupportChat({ customerId, user, staff = false, customerName = "Restaurant support" }) {
    const [messages, setMessages] = useState([]);
    const [draft, setDraft] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [connected, setConnected] = useState(false);
    const endOfMessages = useRef(null);

    useEffect(() => {
        if (!customerId) {
            return;
        }

        let active = true;

        async function loadMessages() {
            try {
                const url = `/api/message?customerId=${encodeURIComponent(customerId)}`;
                const response = await fetch(url, {
                    credentials: "include"
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Couldn't load this conversation");
                }

                if (active) {
                    setMessages((previousMessages) => {
                        const mergedMessages = [...(data.messages || [])];

                        previousMessages.forEach((message) => {
                            const messageIndex = mergedMessages.findIndex((loadedMessage) => {
                                return loadedMessage._id === message._id;
                            });

                            if (messageIndex === -1) {
                                mergedMessages.push(message);
                            } else {
                                mergedMessages[messageIndex] = {
                                    ...mergedMessages[messageIndex],
                                    ...message
                                };
                            }
                        });

                        return sortMessages(mergedMessages);
                    });
                }
            } catch (error) {
                if (active) {
                    let message = "Couldn't load this conversation";

                    if (error instanceof Error) {
                        message = error.message;
                    }

                    toast.error(message);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadMessages();

        return () => {
            active = false;
        };
    }, [customerId]);

    useEffect(() => {
        if (!customerId || !user) {
            return;
        }

        let active = true;
        let socket;

        async function connectToSupport() {
            try {
                const response = await fetch("/api/auth/socket-token", {
                    credentials: "include"
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Couldn't connect to support");
                }

                if (!active) {
                    return;
                }

                socket = io(API_URL, {
                    auth: {
                        token: data.token
                    },
                    reconnection: true
                });

                socket.on("connect", () => {
                    setConnected(true);

                    const threadId = staff ? customerId : undefined;

                    socket.emit("support:join", threadId, (result) => {
                        if (result?.status !== "success") {
                            setConnected(false);
                        }
                    });
                });

                socket.on("disconnect", () => {
                    setConnected(false);
                });

                socket.on("connect_error", () => {
                    setConnected(false);
                });

                socket.on("support:message", (message) => {
                    const messageCustomerId = getId(message.customer);

                    if (String(messageCustomerId) !== String(customerId)) {
                        return;
                    }

                    setMessages((previousMessages) => {
                        return addMessage(previousMessages, message);
                    });
                });

                socket.on("support:message-deleted", (messageId) => {
                    setMessages((previousMessages) => {
                        return previousMessages.filter((message) => message._id !== messageId);
                    });
                });
            } catch {
                if (active) {
                    setConnected(false);
                }
            }
        }

        connectToSupport();

        return () => {
            active = false;

            if (socket) {
                socket.disconnect();
            }
        };
    }, [customerId, staff, user]);

    useEffect(() => {
        if (endOfMessages.current) {
            endOfMessages.current.scrollIntoView({
                behavior: "smooth",
                block: "end"
            });
        }
    }, [messages]);

    async function sendMessage(event) {
        event.preventDefault();

        const messageContent = draft.trim();

        if (!messageContent || sending) {
            return;
        }

        setSending(true);

        try {
            const requestBody = {
                message: messageContent
            };

            if (staff) {
                requestBody.customerId = customerId;
            }

            const response = await fetch("/api/message", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify(requestBody)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Couldn't send your message");
            }

            setMessages((previousMessages) => {
                return addMessage(previousMessages, data.data);
            });

            setDraft("");
        } catch (error) {
            let message = "Couldn't send your message";

            if (error instanceof Error) {
                message = error.message;
            }

            toast.error(message);
        } finally {
            setSending(false);
        }
    }

    return (
        <section className="flex min-h-[560px] flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-[0_16px_55px_-38px_rgba(25,39,30,0.3)]">
            <header className="flex items-center justify-between gap-4 border-b border-stone-100 px-5 py-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-lg text-emerald-800">
                        <SupportIcon className="size-6" />
                    </span>

                    <div className="min-w-0">
                        <h2 className="truncate text-base font-semibold tracking-tight text-stone-900">
                            {customerName}
                        </h2>

                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-500">
                            <span className={`size-2 rounded-full ${connected ? "bg-emerald-500" : "bg-stone-300"}`} />
                            {connected ? "Live support" : "Messages are still delivered"}
                        </p>
                    </div>
                </div>

                <span className="hidden rounded-full bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-500 sm:inline">
                    Replies from our team
                </span>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto bg-[#fcfcfa] px-4 py-5 sm:px-6">
                {loading && (
                    <div className="grid min-h-72 place-items-center text-sm text-stone-500">
                        Loading conversation…
                    </div>
                )}

                {!loading && messages.length === 0 && (
                    <div className="grid min-h-72 content-center justify-items-center px-4 text-center">
                        <span className="mb-3 grid size-14 place-items-center rounded-2xl bg-emerald-50 text-2xl text-emerald-800">
                            <SupportIcon className="size-7" />
                        </span>

                        <h3 className="text-base font-semibold text-stone-900">
                            How can we help?
                        </h3>

                        <p className="mt-1 max-w-sm text-sm leading-6 text-stone-500">
                            Send our team a message about your order or anything else.
                            A staff member will reply here.
                        </p>
                    </div>
                )}

                {messages.map((message) => {
                    const senderId = getId(message.sender);
                    const isMyMessage = String(senderId) === String(user?._id);
                    const senderName = getSenderName(message, user, staff);

                    return (
                        <div
                            key={message._id}
                            className={`flex ${isMyMessage ? "justify-end" : "justify-start"}`}
                        >
                            <div
                                className={`flex max-w-[86%] flex-col sm:max-w-[72%] ${isMyMessage ? "items-end" : "items-start"}`}
                            >
                                <p className="mb-1 px-1 text-[11px] font-medium text-stone-400">
                                    {senderName}
                                </p>

                                <div
                                    className={`rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${isMyMessage ? "rounded-br-md bg-emerald-800 text-white" : "rounded-bl-md border border-stone-100 bg-white text-stone-700"}`}
                                >
                                    <p className="whitespace-pre-wrap break-words">
                                        {message.content}
                                    </p>
                                </div>

                                <time className="mt-1 px-1 text-[10px] text-stone-400">
                                    {new Date(message.createdAt).toLocaleString([], {
                                        dateStyle: "medium",
                                        timeStyle: "short"
                                    })}
                                </time>
                            </div>
                        </div>
                    );
                })}

                <div ref={endOfMessages} />
            </div>

            <form onSubmit={sendMessage} className="border-t border-stone-100 bg-white p-4 sm:px-5">
                <div className="flex items-end gap-2 rounded-2xl border border-stone-200 bg-stone-50 p-2 transition focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/10">
                    <textarea
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        maxLength={2000}
                        rows={1}
                        aria-label="Write a message"
                        placeholder="Write a message…"
                        className="max-h-32 min-h-11 flex-1 resize-y bg-transparent px-2 py-2 text-sm text-stone-800 outline-none placeholder:text-stone-400"
                    />

                    <button
                        type="submit"
                        disabled={!draft.trim() || sending}
                        className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-emerald-800 px-4 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {sending ? "Sending…" : "Send"}
                        {!sending && <span aria-hidden="true">↗</span>}
                    </button>
                </div>

                <p className="mt-2 px-1 text-[11px] text-stone-400">
                    Please don’t include payment card details or passwords.
                </p>
            </form>
        </section>
    );
}
