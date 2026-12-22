"use client";

import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

export default function useCart() {
    return useContext(CartContext);
}

export function CartContextProvider({ children }) {
    const [cart, setCart] = useState({});
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        try {
            setCart(JSON.parse(localStorage.getItem("restaurantCart")) || {});
        } catch (err) {
            setCart({});
        }
        setLoaded(true);
    }, []);

    useEffect(() => {
        if (loaded) {
            localStorage.setItem("restaurantCart", JSON.stringify(cart));
        }
    }, [cart, loaded]);

    function changeQuantity(id, amount) {
        setCart((previous) => {
            const updated = {...previous};
            const quantity = (updated[id] || 0) + amount;

            if (quantity <= 0) {
                delete updated[id];
            } else {
                updated[id] = quantity;
            }

            return updated;
        });
    }

    function clearCart() {
        setCart({});
    }

    return (
        <CartContext.Provider value={{cart, changeQuantity, clearCart}}>
            {children}
        </CartContext.Provider>
    )
}
