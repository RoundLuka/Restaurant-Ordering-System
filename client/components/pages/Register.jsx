"use client";

import useAuth from "../../context/AuthContext";
import { useRouter } from "next/navigation";

const Register = () => {
    const { register } = useAuth();
    // const router = useRouter();

    function handleRegister (e) {
        e.preventDefault();

        const data = {
            username: e.target.username.value,
            email: e.target.email.value,
            password: e.target.password.value,
            // profIcon: e.target.profIcon.files[0]
        }
        register(data)
        e.target.reset()
        // router.push('/')
    }
    //<input type="file" name="profIcon" required /> <br />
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