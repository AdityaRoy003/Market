import { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import axios from 'axios';
import { ChevronLeft, Heart, ShoppingCart, Star } from 'lucide-react-native';
import * as SecureStore from 'expo-secure-store';
import { useFavorites } from '../context/FavoritesContext';

const ProductDetailScreen = ({ route, navigation }: any) => {
    const { productId } = route.params;
    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isFavorite, setIsFavorite] = useState(false);
    const { refreshFavoritesCount } = useFavorites();

    useEffect(() => {
        fetchProduct();
        checkIfFavorite();
    }, []);

    const fetchProduct = async () => {
        try {
            const response = await axios.get(`http://10.0.2.2:3000/products/${productId}`);
            setProduct(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const checkIfFavorite = async () => {
        try {
            const token = await SecureStore.getItemAsync('userToken');
            if (!token) return;
            const response = await axios.get('http://10.0.2.2:3000/favorites', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const favorites = response.data;
            setIsFavorite(favorites.some((f: any) => f.id === productId));
        } catch (error) {
            console.error(error);
        }
    };

    const toggleFavorite = async () => {
        try {
            const token = await SecureStore.getItemAsync('userToken');
            if (!token) {
                Alert.alert('Please Login', 'You need to be logged in to favorite products');
                return;
            }
            const response = await axios.post(`http://10.0.2.2:3000/favorites/${productId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsFavorite(response.data.isFavorite);
            refreshFavoritesCount();
        } catch (error) {
            console.error(error);
        }
    };

    if (loading || !product) return <View style={styles.centered}><Text>Loading...</Text></View>;

    return (
        <View style={styles.container}>
            <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
                <View style={styles.imageContainer}>
                    <Image source={{ uri: product.image }} style={styles.image} />
                    <SafeAreaView style={styles.headerButtons}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
                            <ChevronLeft size={24} color="#1a1a1a" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.iconButton} onPress={toggleFavorite}>
                            <Heart size={24} color={isFavorite ? "#ef4444" : "#1a1a1a"} fill={isFavorite ? "#ef4444" : "transparent"} />
                        </TouchableOpacity>
                    </SafeAreaView>
                </View>

                <View style={styles.detailsContainer}>
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>New Arrival</Text>
                    </View>

                    <View style={styles.titleRow}>
                        <Text style={styles.title}>{product.title}</Text>
                        <Text style={styles.price}>${product.price}</Text>
                    </View>

                    <View style={styles.ratingRow}>
                        <Star size={16} color="#fbbf24" fill="#fbbf24" />
                        <Text style={styles.ratingText}>4.8 (128 Reviews)</Text>
                    </View>

                    <Text style={styles.description}>{product.description}</Text>

                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.cartButton} activeOpacity={0.8}>
                            <ShoppingCart size={20} stroke="#fff" />
                            <Text style={styles.cartButtonText}>Add to Cart</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    imageContainer: { width: '100%', height: 400, position: 'relative' },
    image: { width: '100%', height: '100%', resizeMode: 'cover' },
    headerButtons: {
        position: 'absolute',
        top: 20,
        left: 20,
        right: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        zIndex: 10
    },
    iconButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3
    },
    detailsContainer: {
        flex: 1,
        backgroundColor: '#fff',
        marginTop: -30,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
        paddingBottom: 40
    },
    badge: {
        backgroundColor: '#eef2ff',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 8,
        alignSelf: 'flex-start',
        marginBottom: 16
    },
    badgeText: { color: '#4f46e5', fontWeight: 'bold', fontSize: 12 },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12
    },
    title: { fontSize: 24, fontWeight: 'bold', color: '#1a1a1a', flex: 1, marginRight: 10 },
    price: { fontSize: 24, fontWeight: '900', color: '#4f46e5' },
    ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    ratingText: { marginLeft: 6, color: '#64748b', fontSize: 14, fontWeight: '500' },
    description: { fontSize: 16, color: '#475569', lineHeight: 24, marginBottom: 32 },
    footer: { marginTop: 'auto' },
    cartButton: {
        backgroundColor: '#4f46e5',
        borderRadius: 20,
        padding: 20,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        shadowColor: '#4f46e5',
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 5
    },
    cartButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});

export default ProductDetailScreen;
