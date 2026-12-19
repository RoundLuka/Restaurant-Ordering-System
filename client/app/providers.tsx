"use client";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthContextProvider } from "../context/AuthContext";
import { ProductContextProvider } from "../context/ProductContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthContextProvider>
      <ProductContextProvider>
        {children}
        <ToastContainer />
      </ProductContextProvider>
    </AuthContextProvider>
  );
}
