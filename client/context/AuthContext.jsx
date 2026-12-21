"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";

const AuthContext = createContext();

const useAuth = () => useContext(AuthContext)

export default useAuth;

const API_URL = 'http://localhost:3000/api/auth'

export function AuthContextProvider({children}) {
    const [user, setUser] = useState(null);

    useEffect(() => {
        setUser(JSON.parse(localStorage.getItem("user")) || null)
    }, [])

    useEffect(() => {
        if(!null) {
            localStorage.setItem("user", JSON.stringify(user))
        }
    }, [user])

    const register = async (cred) => {
        try {
            const formData = new FormData();
            formData.append('username', cred.username);
            formData.append('email', cred.email); 
            formData.append('password', cred.password);
            // formData.append('pfps', cred.profIcon)

            const response = await fetch(API_URL + '/register', {
                method: 'POST',
                body: formData
            })

            const data = await response.json()
            if(!response.ok) {
                throw new Error(data.message)
            }

            toast.success(data.message)
            setUser(data.newUser)

        } catch (err) {
            toast.error(err)
        }
    }

    const login = async (cred) => {
        try {
            const response = await fetch(API_URL + '/login', {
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
            setUser(data.foundUser)

        } catch (err) {
            toast.error(err)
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
