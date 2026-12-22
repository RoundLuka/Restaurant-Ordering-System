"use client";

import { useContext, createContext, useState, useEffect } from "react";
import { toast } from "react-toastify";

const ProductContext = createContext();

const useProduct = () => useContext(ProductContext);

export default useProduct;

const FOOD_URL = "/api/food";

export function ProductContextProvider({children}) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getAllProducts()
    }, [])
    
    const createProduct = async (prodInfo) => {
        const formData = new FormData();

        formData.append('name', prodInfo.name);
        formData.append('description', prodInfo.description);
        formData.append('stock', prodInfo.stock);
        formData.append('category', prodInfo.category || "");
        formData.append('inStock', String(prodInfo.inStock));
        formData.append('price', prodInfo.price)
        formData.append('products', prodInfo.icon)

        try {
            const response = await fetch(FOOD_URL, {
                method: 'POST',
                credentials: "include",
                body: formData
            })

            const data = await response.json()

            if(!response.ok) {
                throw new Error(data.message)
            }
            toast.success(data.message)
            setProducts((prev) => [...prev, data.newProduct])
            return true
        } catch(err) {
            toast.error(err.message)
            return false
        }
    }

    const getAllProducts = async () => {
        try {
            const response = await fetch(FOOD_URL);
            
            const data = await  response.json();
            
            if(!response.ok) {
                throw new Error(data.message)
            }
            setProducts(data.allProducts)
            
        } catch (err) {
            toast.error(err.message)
        } finally {
            setLoading(false)
        }
    }
    
    const getProduct = async (id) => {
        try {
            const response = await fetch(`${FOOD_URL}/${id}`);
            
            const data = await  response.json();
            
            if(!response.ok) {
                throw new Error(data.message)
            }
            toast.success(data.message)
            setProducts((prev) => [...prev, data.foundProduct])
            
        } catch (err) {
            toast.error(err.message)
        } finally {
            setLoading(false)
        }
    }

    const deleteProduct = async(id) => {
        try {
            const response = await fetch(`${FOOD_URL}/${id}`, {
                method: 'DELETE',
                credentials: "include",
            });
            
            if(!response.ok) {
                const data = await response.json().catch(() => null)
                throw new Error(data?.message || "Product couldn't be deleted")
            }

            const filteredProducts = products.filter((prod) => prod._id !== id)
            setProducts(filteredProducts)
            toast.success("Product deleted")
            return true
        } catch(err) {
            toast.error(err.message)
            return false
        }
    }

    const updateProduct = async (id, prodInfo) => {
        try {
            const response = await fetch(`${FOOD_URL}/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": 'application/json'
                },
                credentials: "include",
                body: JSON.stringify(prodInfo)
            })

            const data = await response.json();

            if(!response.ok) {
                throw new Error(data.message)
            }
            toast.success("Product updated successfully")
            await getAllProducts()
            return true

        } catch(err) {
            toast.error(err.message)
            return false
        }
    }

    return (
        <ProductContext.Provider value={{products, loading, createProduct, getProduct, deleteProduct, updateProduct}}>
            {children}
        </ProductContext.Provider>
    )
}
