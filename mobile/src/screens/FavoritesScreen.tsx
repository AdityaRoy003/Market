import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, Dimensions, ActivityIndicator } from 'react-native';
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { useFocusEffect } from '@react-navigation/native';
import { useFavorites } from '../context/FavoritesContext';

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = (width - 48) / 2;

export default function FavoritesScreen({ navigation }: any) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { refreshFavoritesCount } = useFavorites();

    const fetchFavorites = async () => {
        try {
            const token = await SecureStore.getItemAsync('userToken');
            const response = await axios.get('http://10.0.2.2:3000/favorites', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setProducts(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchFavorites();
            refreshFavoritesCount();
        }, [])
    );

    const renderItem = ({ item }: any) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
        >
            <Image source={{ uri: item.image }} style={styles.image} />
            <View style={styles.info}>
                <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.price}>${item.price}</Text>
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#4f46e5" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {products.length === 0 ? (
                <View style={styles.centered}>
                    <Text style={styles.emptyText}>No favorites yet</Text>
                </View>
            ) : (
                <FlatList
                    data={products}
                    renderItem={renderItem}
                    keyExtractor={(item: any) => item.id.toString()}
                    numColumns={2}
                    contentContainerStyle={styles.list}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f9f9f9' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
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
    image: { width: '100%', height: 150, backgroundColor: '#eee' },
    info: { padding: 12 },
    title: { fontSize: 14, fontWeight: '600', color: '#333' },
    price: { fontSize: 16, fontWeight: 'bold', color: '#4f46e5', marginTop: 4 },
    emptyText: { fontSize: 16, color: '#64748b' }
});
