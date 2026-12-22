"use client";

import { Suspense, use, useState } from "react";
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
    const [quantity, setQuantity] = useState(1);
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
                        <>
                            <label className="amount-field">Quantity<input className="field" type="number" min="1" max="99" step="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} /></label>
                            <div className="detail-actions">
                                <button className="btn btn-primary" disabled={product.inStock === false || !Number.isInteger(Number(quantity)) || Number(quantity) < 1 || Number(quantity) > 99} onClick={() => changeQuantity(product._id, Number(quantity))}>Add to cart · {formatPrice(product.price * Number(quantity))}</button>
                                <Link href="/#your-order" className="btn btn-secondary">View cart{cart[product._id] ? ` (${cart[product._id]})` : ""}</Link>
                            </div>
                        </>
                    )}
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
