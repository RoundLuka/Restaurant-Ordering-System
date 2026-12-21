"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";

const AuthContext = createContext();

const useAuth = () => useContext(AuthContext)

export default useAuth;

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");
const AUTH_URL = `${API_URL}/api/auth`;

export function AuthContextProvider({children}) {
    const [user, setUser] = useState(null);

    useEffect(() => {
        setUser(JSON.parse(localStorage.getItem("user")) || null)
    }, [])

    useEffect(() => {
        localStorage.setItem("user", JSON.stringify(user))
    }, [user])

    const register = async (cred) => {
        try {
            const response = await fetch(AUTH_URL + '/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify(cred)
            })

            const data = await response.json()
            if(!response.ok) {
                throw new Error(data.message)
            }

            toast.success(data.message)
            return true

        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Registration failed")
            return null
        }
    }

    const login = async (cred) => {
        try {
            const response = await fetch(AUTH_URL + '/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify(cred)
            })

            const data = await response.json();
            
            if(!response.ok) {
                throw new Error(data.message)
            }
            toast.success(data.message)
            setUser(data.user)
            return data.user

        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Login failed")
            return null
        }
    }

    const logout = () => {
        setUser(null)
        localStorage.setItem("user", null)
        toast.success("Logged out")
    }
    
    return (
        <AuthContext.Provider value={{user, register, login, logout}}>
            {children}
        </AuthContext.Provider>
    )
}
