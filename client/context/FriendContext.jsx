"use client";

import { createContext, useContext, useState } from "react";

const friendContext = createContext();

const useFriend = () => useContext(friendContext);

// 1. Backend controller
// 2. Backend routers
// 3. Context
// 4. Using in component

const API_URL = 'http://localhost:3000/api/friends'

export const FriendContextProvider = ({children}) => {
    const [friends, setFriends] = useState([]);

    return (
        <friendContext.Provider value={{}}>
            {children}
        </friendContext.Provider>
    )
}