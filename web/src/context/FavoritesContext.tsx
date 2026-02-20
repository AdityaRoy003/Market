import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

interface FavoritesContextType {
    favoritesCount: number;
    refreshFavoritesCount: () => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [favoritesCount, setFavoritesCount] = useState(0);

    const refreshFavoritesCount = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setFavoritesCount(0);
            return;
        }
        try {
            const response = await axios.get(`${API_URL}/favorites`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setFavoritesCount(response.data.length);
        } catch (error) {
            console.error('Error fetching favorites count:', error);
        }
    }, []);

    useEffect(() => {
        refreshFavoritesCount();

        // Listener for storage changes (e.g. login/logout in other tabs)
        window.addEventListener('storage', refreshFavoritesCount);
        return () => window.removeEventListener('storage', refreshFavoritesCount);
    }, [refreshFavoritesCount]);

    return (
        <FavoritesContext.Provider value={{ favoritesCount, refreshFavoritesCount }}>
            {children}
        </FavoritesContext.Provider>
    );
};

export const useFavorites = () => {
    const context = useContext(FavoritesContext);
    if (context === undefined) {
        throw new Error('useFavorites must be used within a FavoritesProvider');
    }
    return context;
};
