"use client";

import useAuth from "../../context/AuthContext";

const Register = () => {
    const { register } = useAuth();

    async function handleRegister (e) {
        e.preventDefault();

        const data = {
            username: e.target.username.value,
            email: e.target.email.value,
            password: e.target.password.value,
        }
        const user = await register(data)
        if (user) {
            e.target.reset()
        }
    }
    return (
        <form onSubmit={handleRegister}>
            <input type="text" name="username" placeholder="Username" required /> <br />
            <input type="email" name="email" placeholder="Email" required /> <br />
            <input type="password" name="password" placeholder="Password" required /> <br />
            
            <button type="Submit">Register</button>
        </form>
    )
}

export default Register;