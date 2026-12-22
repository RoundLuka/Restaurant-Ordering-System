"use client";

import Link from 'next/link'
import useAuth from "../context/AuthContext";
import useCart from "../context/CartContext";

const Navbar = () => {
    const { user, logout, authLoading } = useAuth();
    const { cart } = useCart();
    const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);

    return (
        <nav className="sticky top-0 z-20 w-full border-b border-[#e6e5df] bg-[#fffefa]">
            <div className="mx-auto flex min-h-[72px] w-full items-center justify-between gap-5 px-4 py-3 sm:px-6 lg:px-10">
                <Link href="/" className="flex shrink-0 items-center gap-2.5 font-semibold tracking-tight text-[#222a24]">
                    <span className="grid size-10 place-items-center rounded-xl bg-[#294c3a] text-lg font-bold text-white">R.</span>
                    <span className="hidden sm:inline">Restaurant</span>
                </Link>
                <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2 text-sm font-medium text-[#555f56] sm:gap-x-5">
                    <Link href="/" className="transition hover:text-[#294c3a]">Menu</Link>
                    {user ? (
                        <>
                            {user.role === "Customer" && <>
                                <Link href="/orders" className="transition hover:text-[#294c3a]">My orders</Link>
                                <Link href="/support" className="transition hover:text-[#294c3a]">Support</Link>
                            </>}
                            {(user.role === "Employee" || user.role === "Admin") && <>
                                <Link href="/employee" className="transition hover:text-[#294c3a]">Orders</Link>
                                <Link href="/employee/support" className="transition hover:text-[#294c3a]">Support inbox</Link>
                            </>}
                            {user.role === "Admin" && <Link href="/admin" className="transition hover:text-[#294c3a]">Admin panel</Link>}
                            <button className="rounded-lg px-2 py-2 text-[#757b72] transition hover:bg-[#f1f4ef] hover:text-[#294c3a]" onClick={logout}>Log out</button>
                        </>
                    ) : !authLoading && (
                        <>
                            <Link href="/register" className="transition hover:text-[#294c3a]">Register</Link>
                            <Link href="/login" className="transition hover:text-[#294c3a]">Log in</Link>
                        </>
                    )}
                    {(!user || user.role === "Customer") && <Link href="/#your-order" className="inline-flex items-center gap-2 rounded-xl border border-[#dce4dc] bg-[#f1f5ef] px-3.5 py-2.5 text-[#294c3a] transition hover:bg-[#e7eee7]">Cart <span className="grid min-w-6 place-items-center rounded-full bg-[#294c3a] px-1.5 py-0.5 text-xs font-semibold text-white">{count}</span></Link>}
                </div>
            </div>
        </nav>
    )
}

export default Navbar;
