"use client";

import useAuth from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import { useState } from "react";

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
                router.push('/')
            }
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <form onSubmit={handleLogin}>
            <input type="email" name="email" placeholder="Email" required /> <br />
            <input type="password" name="password" placeholder="Password" required /> <br />
            <button type="submit" disabled={isSubmitting}>{isSubmitting ? "Logging in..." : "Login"}</button>
        </form>
    )
}
