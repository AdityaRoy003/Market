import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

interface FavoritesContextType {
    favoritesCount: number;
    refreshFavoritesCount: () => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [favoritesCount, setFavoritesCount] = useState(0);

    const refreshFavoritesCount = useCallback(async () => {
        try {
            const token = await SecureStore.getItemAsync('userToken');
            if (!token) {
                setFavoritesCount(0);
                return;
            }
            const response = await axios.get('http://10.0.2.2:3000/favorites', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setFavoritesCount(response.data.length);
        } catch (error) {
            console.error('Error fetching favorites count (mobile):', error);
        }
    }, []);

    useEffect(() => {
        refreshFavoritesCount();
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
