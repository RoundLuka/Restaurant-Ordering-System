"use client";

import useAuth from "../../context/AuthContext";
import { useRouter } from "next/navigation";

const Login = () => {
    const { login } = useAuth();
    const router = useRouter();

    async function handleLogin (e) {
        e.preventDefault();

        const data = {
            email: e.target.email.value,
            password: e.target.password.value
        }
        const user = await login(data)
        if (user) {
            e.target.reset()
            router.push('/')
        }
    }

    return (
        <form onSubmit={handleLogin}>
            <input type="email" name="email" placeholder="Email" required /> <br />
            <input type="password" name="password" placeholder="Password" required /> <br />
            <button type="Submit">Login</button>
        </form>
    )
}

export default Login;