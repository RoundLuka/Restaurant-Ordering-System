"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";

const AuthContext = createContext();

const useAuth = () => useContext(AuthContext)

export default useAuth;

const AUTH_URL = "/api/auth";

export function AuthContextProvider({children}) {
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    useEffect(() => {
        fetch(AUTH_URL + '/me', {
            credentials: 'include'
        }).then(async (response) => {
            if (response.ok) {
                const data = await response.json()
                setUser(data.user)
            }
        }).catch(() => null).finally(() => setAuthLoading(false))
    }, [])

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
            if(!response.ok || !data) {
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

            const data = await response.json().catch(() => null)
            if(!response.ok || !data) {
                throw new Error(data?.message || "Couldn't verify your email. Please try again.")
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

            const data = await response.json().catch(() => null)
            if(!response.ok || !data) {
                throw new Error(data?.message || "Couldn't resend the verification code")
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

            const data = await response.json().catch(() => null);
            
            if(!response.ok || !data) {
                throw new Error(data?.message || "Couldn't log in. Please try again.")
            }
            toast.success(data.message)
            setUser(data.user)
            return data.user

        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Login failed")
            return null
        }
    }

    const logout = async () => {
        try {
            const response = await fetch(AUTH_URL + '/logout', {
                method: 'POST',
                credentials: 'include'
            })

            if (!response.ok) {
                throw new Error("Couldn't log out")
            }

            setUser(null)
            toast.success("Logged out")
        } catch (err) {
            toast.error(err.message)
        }
    }
    
    return (
        <AuthContext.Provider value={{user, authLoading, register, verify, resendVerification, login, logout}}>
            {children}
        </AuthContext.Provider>
    )
}
