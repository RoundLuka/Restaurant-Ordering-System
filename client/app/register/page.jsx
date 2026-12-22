"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import useAuth from "../../context/AuthContext";

export default function RegisterPage() {
    const { register, verify, resendVerification } = useAuth();
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [codeSent, setCodeSent] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleRegister (e) {
        e.preventDefault();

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

        const isVerified = await verify({
            email,
            code: e.target.code.value
        })

        if (isVerified) {
            e.target.reset()
            router.push('/login')
        }
    }

    if (codeSent) {
        return (
            <>
                <h1>Verify your email</h1>
                <p>Enter the code sent to {email}.</p>
                <form onSubmit={handleVerify}>
                    <input type="text" name="code" placeholder="Verification code" inputMode="numeric" required /> <br />
                    <button type="submit">Verify email</button>
                </form>
                <button onClick={() => resendVerification(email)}>Resend code</button>
            </>
        )
    }

    return (
        <form onSubmit={handleRegister}>
            <input type="text" name="username" placeholder="Username" required /> <br />
            <input type="email" name="email" placeholder="Email" required /> <br />
            <input type="password" name="password" placeholder="Password" required /> <br />

            <button type="submit" disabled={isSubmitting}>{isSubmitting ? "Sending verification code..." : "Register"}</button>
        </form>
    )
}
