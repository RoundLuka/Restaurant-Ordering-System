"use client"

import useProduct from '@/context/ProductContext'

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");

type FoodProduct = {
    _id: string;
    name: string;
    category?: string;
    price: number;
    icon: string;
};

const Products = () => {
    const { products: productList } = useProduct();
    const products: FoodProduct[] = productList;

    return (
        <div>
            {products.map((product) => {
                return (
                    <div key={product._id}>
                        <h3>{product.name}</h3>
                        {product.category && <p>Category: {product.category}</p>}
                        <p>price: {product.price}$</p>
                        <img src={`${API_URL}/uploads/products/products/${product.icon}`} alt={product.name} />
                        <button>Order</button>
                    </div>
                )
            })}
        </div>
    )
}

export default Products
