"use client";

import useProduct from "../../context/ProductContext";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");

const Home = () => {
    const { products } = useProduct();

    return (
        <>
            <h1>Home</h1>
            <div>
                {products.map((prod) => {
                    return (
                        <div key={prod._id}>
                            <h3>Name: {prod.name}</h3>
                            {prod.category && <p>Category: {prod.category}</p>}
                            {prod.inStock !== undefined && (
                                <p>In stock: {prod.inStock ? "Yes" : "No"}</p>
                            )}
                            <p>Price: {prod.price}</p>
                            <img src={`${API_URL}/uploads/products/products/${prod.icon}`} alt={prod.name} width='150' />
                            <hr />
                        </div>
                    )
                })}
            </div>
        </>

    )
}
export default Home;