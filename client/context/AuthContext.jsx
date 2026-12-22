"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import API_URL from "../lib/api";

const AuthContext = createContext();

const useAuth = () => useContext(AuthContext)

export default useAuth;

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

            const data = await response.json().catch(() => null)
            if(!response.ok) {
                throw new Error(data?.message || "Couldn't register. Please try again.")
            }

            toast.success(data.message)
            return true

        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Registration failed")
            return null
        }
    }

    const verify = async (cred) => {
        try {
            const response = await fetch(AUTH_URL + '/verify', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(cred)
            })

            const data = await response.json()
            if(!response.ok) {
                throw new Error(data.message)
            }

            toast.success(data.message)
            return true

        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Verification failed")
            return null
        }
    }

    const resendVerification = async (email) => {
        try {
            const response = await fetch(AUTH_URL + '/resend-verification', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({email})
            })

            const data = await response.json()
            if(!response.ok) {
                throw new Error(data.message)
            }

            toast.success(data.message)
            return true

        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Couldn't resend code")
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
        <AuthContext.Provider value={{user, register, verify, resendVerification, login, logout}}>
            {children}
        </AuthContext.Provider>
    )
}
