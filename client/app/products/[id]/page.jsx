"use client";

import { Suspense, use } from "react";
import Link from "next/link";
import useProduct from "../../../context/ProductContext";
import useCart from "../../../context/CartContext";
import useAuth from "../../../context/AuthContext";
import ProductImage from "../../../components/ProductImage";
import { formatPrice } from "../../../lib/menu";

function ProductPageContent({ params }) {
    const { id } = use(params);
    const { products, loading } = useProduct();
    const { changeQuantity, cart } = useCart();
    const { user } = useAuth();
    const product = products.find((prod) => String(prod._id) === id);

    if (loading) {
        return <main className="page-shell empty-state">Loading product...</main>
    }

    if (!product) {
        return <main className="page-shell empty-state">Product not found. <Link href="/">Back to menu</Link></main>
    }

    return (
        <main className="page-shell">
            <Link className="muted" href="/">← Back to menu</Link>
            <article className="detail-card panel">
                <ProductImage product={product} className="detail-image" />
                <div className="detail-body">
                    {product.category && <p className="product-category">{product.category}</p>}
                    <h1>{product.name}</h1>
                    <p className="detail-price">{formatPrice(product.price)}</p>
                    <p className="muted">{product.inStock === false ? "Currently unavailable" : "Available to order"}</p>
                    {(!user || user.role === "Customer") && (
                        <button className="btn btn-primary" disabled={product.inStock === false} onClick={() => changeQuantity(product._id, 1)}>{cart[product._id] ? `Add more (${cart[product._id]} in cart)` : "Add to cart"}</button>
                    )}
                    <Link href="/#your-order" className="btn btn-secondary">View cart</Link>
                </div>
            </article>
        </main>
    )
}

export default function ProductPage({ params }) {
    return (
        <Suspense fallback={<p>Loading product...</p>}>
            <ProductPageContent params={params} />
        </Suspense>
    )
}
