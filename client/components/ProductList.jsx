"use client";

import Link from "next/link";
import useProduct from "../context/ProductContext";
import API_URL from "../lib/api";

const ProductList = ({ title }) => {
    const { products } = useProduct();

    return (
        <>
            {title && <h1>{title}</h1>}
            <div>
                {products.map((product) => (
                    <div key={product._id}>
                        <h3>Name: {product.name}</h3>
                        {product.category && <p>Category: {product.category}</p>}
                        {product.inStock !== undefined && (
                            <p>In stock: {product.inStock ? "Yes" : "No"}</p>
                        )}
                        <p>Price: ${product.price}</p>
                        <img src={`${API_URL}/uploads/products/products/${product.icon}`} alt={product.name} width="150" />
                        <Link href={`/products/${product._id}`}>View more</Link>
                        <hr />
                    </div>
                ))}
            </div>
        </>
    )
}

export default ProductList;
