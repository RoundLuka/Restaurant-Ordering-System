"use client"

import useProduct from '@/context/ProductContext'
import React from 'react'

const products = () => {
    const {products} = useProduct();
    return (
        <div>
            {products.map((product, indx) => {
                return (
                    <div>
                        <h3>{product.name}</h3>
                        <p>category: {product.category}</p>
                        <p>price: {product.price}$</p>
                        <img src={`http://localhost:8000/uploads/products/${product.icon}`} />
                        <button>Order</button>
                    </div>
                )
            })}
        </div>
    )
}

export default products
