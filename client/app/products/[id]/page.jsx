"use client";

import { Suspense, use } from "react";
import useProduct from "../../../context/ProductContext";
import API_URL from "../../../lib/api";

function ProductPageContent({ params }) {
    const { id } = use(params);
    const { products, loading } = useProduct();
    const product = products.find((prod) => String(prod._id) === id);

    if (loading) {
        return <p>Loading product...</p>
    }

    if (!product) {
        return <p>Product not found.</p>
    }

    return (
        <div>
            <h2>{product.name}</h2>
            {product.category && <p>Category: {product.category}</p>}
            {product.inStock !== undefined && (
                <p>{product.inStock ? "In stock" : "Out of stock"}</p>
            )}
            <p>Price: ${product.price}</p>
            <img src={`${API_URL}/uploads/products/products/${product.icon}`} alt={product.name} />
            <button>Buy</button>
        </div>
    )
}

export default function ProductPage({ params }) {
    return (
        <Suspense fallback={<p>Loading product...</p>}>
            <ProductPageContent params={params} />
        </Suspense>
    )
}
