"use client";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthContextProvider } from "../context/AuthContext";
import { ProductContextProvider } from "../context/ProductContext";
import { CartContextProvider } from "../context/CartContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthContextProvider>
      <ProductContextProvider>
        <CartContextProvider>
          {children}
          <ToastContainer position="bottom-right" />
        </CartContextProvider>
      </ProductContextProvider>
    </AuthContextProvider>
  );
}
