"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import useProduct from "../context/ProductContext";
import useCart from "../context/CartContext";
import useAuth from "../context/AuthContext";
import { formatPrice, getCategories } from "../lib/menu";
import ProductImage from "./ProductImage";

export default function ProductList() {
    const { products, loading } = useProduct();
    const { cart, changeQuantity, clearCart } = useCart();
    const { user } = useAuth();
    const router = useRouter();
    const [category, setCategory] = useState("All");
    const [search, setSearch] = useState("");
    const [ordering, setOrdering] = useState(false);

    const categories = getCategories(products);
    const shownProducts = products.filter((product) => {
        const matchesCategory = category === "All" || (product.category || "Uncategorized") === category;
        return matchesCategory && product.name.toLowerCase().includes(search.trim().toLowerCase());
    });

    const cartProducts = products.filter((product) => cart[product._id] > 0);
    const total = cartProducts.reduce((sum, product) => sum + product.price * cart[product._id], 0);
    const count = cartProducts.reduce((sum, product) => sum + cart[product._id], 0);
    const canOrder = !user || user.role === "Customer";

    async function placeOrder() {
        if (!user) {
            router.push('/login');
            return;
        }

        if (!canOrder || ordering || count === 0) return;

        setOrdering(true);

        try {
            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    items: cartProducts.map((product) => ({
                        productId: product._id,
                        quantity: cart[product._id]
                    }))
                })
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message);
            }

            clearCart();
            toast.success(data.message);
            router.push('/orders');
        } catch (err) {
            toast.error(err.message);
        } finally {
            setOrdering(false);
        }
    }

    return (
        <main className="page-shell menu-page">
            <div className="menu-heading">
                <div>
                    <h1>Menu</h1>
                    <p className="muted">Explore dishes and drinks, then place your order.</p>
                </div>
                <div className="menu-count"><strong>{products.length}</strong><span>Menu items</span></div>
            </div>

            <div className="menu-layout">
                <section className="menu-content">
                    <div className="menu-controls">
                        <label className="search-field">
                            <span aria-hidden="true">⌕</span>
                            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search the menu" aria-label="Search menu" />
                        </label>
                        <div className="category-filters" aria-label="Food categories">
                            {["All", ...categories].map((item) => (
                                <button type="button" key={item} className={category === item ? "category active" : "category"} onClick={() => setCategory(item)}>
                                    {item}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="section-heading">
                        <h2>{category === "All" ? "All items" : category}</h2>
                        <span className="muted">{shownProducts.length} items</span>
                    </div>

                    {loading ? <div className="empty-state">Loading menu...</div> : shownProducts.length === 0 ? (
                        <div className="empty-state">No items match your search.</div>
                    ) : (
                        <div className="product-grid">
                            {shownProducts.map((product) => (
                                <article className="product-card" key={product._id}>
                                    <Link href={`/products/${product._id}`} className="product-photo-link">
                                        <ProductImage product={product} className="product-photo" />
                                    </Link>
                                    <div className="product-body">
                                        <p className="product-category">{product.category || "Uncategorized"}</p>
                                        <Link href={`/products/${product._id}`}><h3>{product.name}</h3></Link>
                                        <div className="product-footer">
                                            <strong>{formatPrice(product.price)}</strong>
                                            {canOrder && <button className="add-button" onClick={() => changeQuantity(product._id, 1)} disabled={product.inStock === false} aria-label={`Add ${product.name} to cart`}>
                                                {product.inStock === false ? "Sold out" : cart[product._id] > 0 ? `+ ${cart[product._id]}` : "+ Add"}
                                            </button>}
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                {canOrder && <aside className="cart-panel panel" id="your-order">
                    <div className="section-heading">
                        <h2>Your order</h2>
                        <span className="count-badge">{count}</span>
                    </div>
                    {cartProducts.length === 0 ? (
                        <div className="cart-empty">Your cart is empty.<br /><span>Add something from the menu.</span></div>
                    ) : (
                        <div className="cart-items">
                            {cartProducts.map((product) => (
                                <div className="cart-item" key={product._id}>
                                    <div className="cart-item-name">
                                        <strong>{product.name}</strong>
                                        <span>{formatPrice(product.price * cart[product._id])}</span>
                                    </div>
                                    <div className="quantity-controls">
                                        <button onClick={() => changeQuantity(product._id, -1)} aria-label={`Remove one ${product.name}`}>−</button>
                                        <input type="number" min="1" step="1" value={cart[product._id]} aria-label={`Quantity of ${product.name}`} onChange={(e) => {const quantity = Number(e.target.value); if (Number.isInteger(quantity) && quantity > 0) changeQuantity(product._id, quantity - cart[product._id])}} />
                                        <button onClick={() => changeQuantity(product._id, 1)} aria-label={`Add one ${product.name}`} disabled={product.inStock === false}>+</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    <div className="cart-total"><span>Total</span><strong>{formatPrice(total)}</strong></div>
                    <button className="btn btn-primary w-full" disabled={!count || ordering || cartProducts.some((product) => product.inStock === false)} onClick={placeOrder}>
                        {ordering ? "Placing order..." : user ? "Place order" : "Log in to order"}
                    </button>
                    {count > 0 && <button className="text-button" onClick={clearCart}>Clear cart</button>}
                    <p className="cart-note">Orders are confirmed by restaurant staff.</p>
                </aside>}
            </div>
            {canOrder && count > 0 && <a className="mobile-cart-link" href="#your-order">View cart · {count} items <strong>{formatPrice(total)}</strong></a>}
        </main>
    )
}
