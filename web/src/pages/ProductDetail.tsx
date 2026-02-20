import { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, ArrowLeft, Star, ShieldCheck, Truck } from 'lucide-react';
import { motion } from 'framer-motion';
import { useFavorites } from '../context/FavoritesContext';

interface Product {
    id: number;
    title: string;
    description: string;
    price: number;
    image: string;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [isFavorite, setIsFavorite] = useState(false);
    const { refreshFavoritesCount } = useFavorites();

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await axios.get(`${API_URL}/products/${id}`);
                setProduct(response.data);
            } catch (error) {
                console.error('Error fetching product:', error);
            } finally {
                setLoading(false);
            }
        };

        const checkFavorite = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const response = await axios.get(`${API_URL}/favorites`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    const favs = response.data;
                    setIsFavorite(favs.some((f: any) => f.id === Number(id)));
                } catch (error) {
                    console.error('Error checking favorite:', error);
                }
            }
        };

        fetchProduct();
        checkFavorite();
    }, [id]);

    const toggleFavorite = async () => {
        const token = localStorage.getItem('token');
        if (!token) return alert('Please login to favorite products');

        try {
            await axios.post(`${API_URL}/favorites/${id}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsFavorite(!isFavorite);
            refreshFavoritesCount();
        } catch (error) {
            console.error('Error toggling favorite:', error);
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center min-h-[60vh]">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        </div>
    );

    if (!product) return (
        <div className="text-center py-20">
            <h2 className="text-2xl font-bold text-gray-900">Product not found</h2>
            <button onClick={() => navigate('/')} className="mt-4 text-indigo-600 font-medium">Back to Home</button>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center space-x-2 text-gray-600 hover:text-indigo-600 transition-colors mb-8 group"
            >
                <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
                <span className="font-medium">Back to products</span>
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="relative aspect-square rounded-3xl overflow-hidden shadow-2xl group"
                >
                    <img
                        src={product.image}
                        alt={product.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute top-6 right-6">
                        <button
                            onClick={toggleFavorite}
                            className={`p-4 rounded-full backdrop-blur-md shadow-xl transition-all ${isFavorite ? 'bg-red-500 text-white scale-110' : 'bg-white/80 text-gray-600 hover:bg-white hover:text-red-500'
                                }`}
                        >
                            <Heart className={`h-6 w-6 ${isFavorite ? 'fill-current' : ''}`} />
                        </button>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-8"
                >
                    <div>
                        <div className="flex items-center space-x-2 mb-2 text-indigo-600">
                            <Star className="h-5 w-5 fill-current" />
                            <Star className="h-5 w-5 fill-current" />
                            <Star className="h-5 w-5 fill-current" />
                            <Star className="h-5 w-5 fill-current" />
                            <Star className="h-5 w-5 fill-current" />
                            <span className="text-gray-500 text-sm font-medium ml-2">(128 reviews)</span>
                        </div>
                        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white leading-tight">
                            {product.title}
                        </h1>
                        <p className="text-3xl font-black text-indigo-600 mt-4">${product.price}</p>
                    </div>

                    <p className="text-gray-600 dark:text-gray-400 text-lg leading-relaxed">
                        {product.description}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-y border-gray-100 dark:border-gray-800 py-8">
                        <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                            <Truck className="h-6 w-6 text-indigo-500" />
                            <span className="text-sm">Free Express Delivery</span>
                        </div>
                        <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                            <ShieldCheck className="h-6 w-6 text-indigo-500" />
                            <span className="text-sm">2 Year Warranty</span>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                        <button className="flex-1 premium-gradient text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-indigo-200 dark:shadow-none hover:opacity-90 active:scale-95 transition-all flex items-center justify-center space-x-2">
                            <ShoppingCart className="h-5 w-5" />
                            <span>Add to Cart</span>
                        </button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default ProductDetail;
