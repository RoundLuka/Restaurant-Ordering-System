"use client";

import { useState } from "react";

export default function ProductImage({ product, className = "" }) {
    const [failed, setFailed] = useState(false);
    const icon = product.icon;

    if (!icon || failed) {
        return <div className={`food-placeholder ${className}`}>No photo</div>
    }

    const src = /^https?:\/\//i.test(icon) || icon.startsWith("/") ? icon : `/uploads/products/products/${icon}`;

    return <img className={className} src={src} alt={product.name} loading="lazy" onError={() => setFailed(true)} />
}
