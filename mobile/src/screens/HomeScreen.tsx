import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, Dimensions, ActivityIndicator } from 'react-native';
import axios from 'axios';
import { Heart } from 'lucide-react-native';
import * as SecureStore from 'expo-secure-store';
import { useFocusEffect } from '@react-navigation/native';
import { useFavorites } from '../context/FavoritesContext';

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = (width - 48) / 2;

const HomeScreen = ({ navigation }: any) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [favorites, setFavorites] = useState<number[]>([]);
    const { refreshFavoritesCount } = useFavorites();

    useEffect(() => {
        fetchProducts();
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchFavorites();
        }, [])
    );

    const fetchProducts = async () => {
        try {
            const response = await axios.get('http://10.0.2.2:3000/products');
            setProducts(response.data.products);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchFavorites = async () => {
        try {
            const token = await SecureStore.getItemAsync('userToken');
            if (!token) return;
            const response = await axios.get('http://10.0.2.2:3000/favorites', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setFavorites(response.data.map((f: any) => f.id));
        } catch (error) {
            console.error(error);
        }
    };

    const toggleFavorite = async (productId: number) => {
        try {
            const token = await SecureStore.getItemAsync('userToken');
            if (!token) return;
            const response = await axios.post(`http://10.0.2.2:3000/favorites/${productId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.isFavorite) {
                setFavorites([...favorites, productId]);
            } else {
                setFavorites(favorites.filter(id => id !== productId));
            }
            refreshFavoritesCount();
        } catch (error) {
            console.error(error);
        }
    };

    const renderItem = ({ item }: any) => {
        const isFavorite = favorites.includes(item.id);
        return (
            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.7}
                onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
            >
                <View style={styles.imageContainer}>
                    <Image source={{ uri: item.image }} style={styles.image} />
                    <TouchableOpacity
                        style={styles.favoriteButton}
                        onPress={() => toggleFavorite(item.id)}
                    >
                        <Heart
                            size={18}
                            color={isFavorite ? "#ef4444" : "#1a1a1a"}
                            fill={isFavorite ? "#ef4444" : "rgba(255,255,255,0.8)"}
                        />
                    </TouchableOpacity>
                </View>
                <View style={styles.info}>
                    <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                    <Text style={styles.price}>${item.price}</Text>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>MarketPlace</Text>
            </View>
            <FlatList
                data={products}
                renderItem={renderItem}
                keyExtractor={(item: any) => item.id.toString()}
                numColumns={2}
                contentContainerStyle={styles.list}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f9f9f9' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { padding: 20, paddingTop: 60, backgroundColor: '#fff', gap: 16 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#1a1a1a' },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f1f5f9',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        gap: 8
    },
    searchInput: { flex: 1, fontSize: 16, color: '#1e293b' },
    list: { padding: 16 },
    card: {
        width: COLUMN_WIDTH,
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 16,
        marginHorizontal: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        overflow: 'hidden'
    },
    imageContainer: { position: 'relative' },
    image: { width: '100%', height: 150, backgroundColor: '#eee' },
    favoriteButton: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: 'rgba(255,255,255,0.9)',
        padding: 6,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2
    },
    info: { padding: 12 },
    title: { fontSize: 14, fontWeight: '600', color: '#333' },
    price: { fontSize: 16, fontWeight: 'bold', color: '#4f46e5', marginTop: 4 }
});

export default HomeScreen;
