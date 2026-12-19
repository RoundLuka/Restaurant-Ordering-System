"use client";

import Link from 'next/link'
import useAuth from "../context/AuthContext";

const Navbar = () => {
    const { user } = useAuth();

    return (
        <nav>
            <ul>
                <li><Link href='/'>Home</Link></li>
                
                { user ? (
                    <>
                        <li><Link href='/admin'>Admin</Link></li>
                    </>
                ) : (
                    <>
                        <li><Link href='/register'>Register</Link></li>
                        <li><Link href='/login'>Login</Link></li>
                    </>
                )}
            </ul>
        </nav>
    )
}

export default Navbar;