"use client";

import Link from 'next/link'
import useAuth from "../context/AuthContext";
import useCart from "../context/CartContext";

const Navbar = () => {
    const { user, logout, authLoading } = useAuth();
    const { cart } = useCart();
    const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);

    return (
        <nav className="site-nav">
            <div className="nav-inner">
                <Link href='/' className="brand"><span className="brand-mark">R.</span><span>Restaurant</span></Link>
                <div className="nav-links">
                <Link href='/'>Menu</Link>

                { user ? (
                    <>
                        {user.role === "Customer" && (
                            <>
                                <Link href='/orders'>My orders</Link>
                                <Link href='/support'>Support</Link>
                            </>
                        )}
                        {(user.role === "Employee" || user.role === "Admin") && (
                            <>
                                <Link href='/employee'>Employee panel</Link>
                                <Link href='/employee/support'>Support inbox</Link>
                            </>
                        )}
                        {user.role === "Admin" && <Link href='/admin'>Admin panel</Link>}
                        <button className="nav-logout" onClick={logout}>Log out</button>
                    </>
                ) : !authLoading && (
                    <>
                        <Link href='/register'>Register</Link>
                        <Link href='/login'>Log in</Link>
                    </>
                )}
                {(!user || user.role === "Customer") && <Link href='/#your-order' className="nav-cart">Cart <span>{count}</span></Link>}
                </div>
            </div>
        </nav>
    )
}

export default Navbar;
