"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import useAuth from "../../context/AuthContext";

export default function RegisterPage() {
    const { register, verify, resendVerification, user, authLoading } = useAuth();
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [codeSent, setCodeSent] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isResending, setIsResending] = useState(false);

    useEffect(() => {
        if (user) {
            router.replace(user.role === "Admin" ? '/admin' : user.role === "Employee" ? '/employee' : '/');
        }
    }, [user, router]);

    async function handleRegister (e) {
        e.preventDefault();
        if (isSubmitting) return;

        const data = {
            username: e.target.username.value,
            email: e.target.email.value,
            password: e.target.password.value,
        }
        setIsSubmitting(true)

        try {
            const user = await register(data)
            if (user) {
                setEmail(data.email)
                setCodeSent(true)
                e.target.reset()
            }
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleVerify (e) {
        e.preventDefault();
        if (isSubmitting || isResending) return;

        setIsSubmitting(true)

        try {
            const isVerified = await verify({
                email,
                code: e.target.code.value
            })

            if (isVerified) {
                router.push('/login')
            }
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleResend () {
        if (isSubmitting || isResending) return;

        setIsResending(true)
        try {
            await resendVerification(email)
        } finally {
            setIsResending(false)
        }
    }

    if (authLoading || user) return null;

    if (codeSent) {
        return (
            <main className="auth-shell">
                <div className="panel auth-card">
                <h1>Verify your email</h1>
                <p className="muted">Enter the six-digit code sent to {email}.</p>
                <form onSubmit={handleVerify} className="auth-form">
                    <label>Verification code<input className="field code-input" type="text" name="code" placeholder="000000" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required /></label>
                    <button className="btn btn-primary" type="submit" disabled={isSubmitting || isResending}>{isSubmitting ? "Verifying..." : "Verify email"}</button>
                </form>
                <button className="text-button" onClick={handleResend} disabled={isSubmitting || isResending}>{isResending ? "Sending code..." : "Resend code"}</button>
                </div>
            </main>
        )
    }

    return (
        <main className="auth-shell">
            <div className="panel auth-card">
                <h1>Create an account</h1>
                <p className="muted">Sign up to order and track your meals.</p>
                <form onSubmit={handleRegister} className="auth-form">
                    <label>Username<input className="field" type="text" name="username" placeholder="Your name" autoComplete="username" required /></label>
                    <label>Email<input className="field" type="email" name="email" placeholder="you@example.com" autoComplete="email" required /></label>
                    <label>Password<input className="field" type="password" name="password" placeholder="Your password" autoComplete="new-password" required /></label>
                    <button className="btn btn-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? "Sending verification code..." : "Create account"}</button>
                </form>
                <p className="auth-link">Already registered? <Link href="/login">Log in</Link></p>
            </div>
        </main>
    )
}
