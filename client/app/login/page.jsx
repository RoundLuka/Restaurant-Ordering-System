"use client";

import useAuth from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function LoginPage() {
    const { login, user, authLoading } = useAuth();
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (user) {
            router.replace(user.role === "Admin" ? '/admin' : user.role === "Employee" ? '/employee' : '/');
        }
    }, [user, router]);

    async function handleLogin (e) {
        e.preventDefault();
        if (isSubmitting) return;

        const data = {
            email: e.target.email.value,
            password: e.target.password.value
        }
        setIsSubmitting(true)

        try {
            await login(data)
        } finally {
            setIsSubmitting(false)
        }
    }

    if (authLoading || user) return null;

    return (
        <main className="auth-shell">
            <div className="panel auth-card">
                <h1>Welcome back</h1>
                <p className="muted">Log in to your restaurant account.</p>
                <form onSubmit={handleLogin} className="auth-form">
                    <label>Email<input className="field" type="email" name="email" placeholder="you@example.com" autoComplete="email" required /></label>
                    <label>Password<input className="field" type="password" name="password" placeholder="Your password" autoComplete="current-password" required /></label>
                    <button className="btn btn-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? "Logging in..." : "Log in"}</button>
                </form>
                <p className="auth-link">New here? <Link href="/register">Create an account</Link></p>
            </div>
        </main>
    )
}
