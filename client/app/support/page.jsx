"use client";

import Link from "next/link";
import useAuth from "../../context/AuthContext";
import SupportChat from "../../components/SupportChat";

export default function SupportPage() {
    const { user, authLoading } = useAuth();

    if (authLoading) {
        return (
            <main className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6">
                <div className="animate-pulse rounded-3xl bg-stone-100 p-10 text-sm text-stone-500">
                    Loading support…
                </div>
            </main>
        );
    }

    if (!user) {
        return (
            <main className="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
                <div className="rounded-3xl border border-stone-200 bg-white p-10">
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-800">
                        Customer care
                    </p>

                    <h1 className="mt-3 text-3xl font-semibold tracking-tight text-stone-900">
                        Talk to our team
                    </h1>

                    <p className="mx-auto mt-3 max-w-md text-stone-500">
                        Sign in to start a private support conversation about your order.
                    </p>

                    <Link
                        href="/login"
                        className="mt-7 inline-flex rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900"
                    >
                        Log in to continue
                    </Link>
                </div>
            </main>
        );
    }

    if (user.role !== "Customer") {
        return (
            <main className="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
                <div className="rounded-3xl border border-stone-200 bg-white p-10">
                    <h1 className="text-2xl font-semibold text-stone-900">
                        Staff support inbox
                    </h1>

                    <p className="mt-2 text-stone-500">
                        Open the inbox to reply to customer conversations.
                    </p>

                    <Link
                        href="/employee/support"
                        className="mt-6 inline-flex rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white"
                    >
                        Open support inbox
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-9 sm:px-6 lg:px-8">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-800">
                        Customer care
                    </p>

                    <h1 className="mt-2 text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
                        We’re here to help.
                    </h1>

                    <p className="mt-2 max-w-xl text-sm leading-6 text-stone-500">
                        Message our team and get a reply right here. Your conversation stays private to your account.
                    </p>
                </div>

                <Link
                    href="/orders"
                    className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-emerald-700 hover:text-emerald-800"
                >
                    View my orders
                </Link>
            </div>

            <SupportChat
                customerId={user._id}
                user={user}
            />
        </main>
    );
}
