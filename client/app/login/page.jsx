"use client";

import useAuth from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
    const { login } = useAuth();
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleLogin (e) {
        e.preventDefault();
        if (isSubmitting) return;

        const data = {
            email: e.target.email.value,
            password: e.target.password.value
        }
        setIsSubmitting(true)

        try {
            const user = await login(data)
            if (user) {
                if (user.role === "Admin") router.push('/admin')
                else if (user.role === "Employee") router.push('/employee')
                else router.push('/')
            }
        } finally {
            setIsSubmitting(false)
        }
    }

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
