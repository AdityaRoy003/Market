import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useSearchParams } from 'react-router-dom';
import { Heart, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { useFavorites } from '../context/FavoritesContext';

interface Product {
    id: number;
    title: string;
    price: number;
    image: string;
    description: string;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const Home = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchParams] = useSearchParams();
    const [favorites, setFavorites] = useState<number[]>([]);
    const { refreshFavoritesCount } = useFavorites();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const search = searchParams.get('search') || '';
                const response = await axios.get(`${API_URL}/products?search=${search}`);
                setProducts(response.data.products);
            } catch (error) {
                console.error('Error fetching products:', error);
            } finally {
                setLoading(false);
            }
        };

        const fetchFavorites = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const response = await axios.get(`${API_URL}/favorites`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setFavorites(response.data.map((fav: any) => fav.id));
                } catch (error) {
                    console.error('Error fetching favorites:', error);
                }
            }
        };

        fetchProducts();
        fetchFavorites();
    }, [searchParams]);

    const toggleFavorite = async (productId: number, e: React.MouseEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        if (!token) return alert('Please login to favorite products');

        try {
            await axios.post(`${API_URL}/favorites/${productId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setFavorites(prev =>
                prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
            );
            refreshFavoritesCount();
        } catch (error) {
            console.error('Error highlighting favorite:', error);
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center min-h-[60vh]">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <header className="mb-12 text-center">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-4"
                >
                    Discover Unique <span className="text-secondary">Products</span>
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-gray-500 max-w-2xl mx-auto"
                >
                    Curated marketplace with handpicked items just for you. Quality guaranteed.
                </motion.p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {products.map((product, index) => (
                    <motion.div
                        key={product.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-700 hover-lift"
                    >
                        <Link to={`/product/${product.id}`} className="block relative aspect-[4/5] overflow-hidden">
                            <img
                                src={product.image}
                                alt={product.title}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            />
                            <div className="absolute top-4 right-4">
                                <button
                                    onClick={(e) => toggleFavorite(product.id, e)}
                                    className={`p-2 rounded-full backdrop-blur-md transition-all ${favorites.includes(product.id)
                                        ? 'bg-red-500 text-white scale-110 shadow-lg'
                                        : 'bg-white/70 text-gray-600 hover:bg-white hover:text-red-500 shadow-sm'
                                        }`}
                                >
                                    <Heart className={`h-5 w-5 ${favorites.includes(product.id) ? 'fill-current' : ''}`} />
                                </button>
                            </div>
                            <div className="absolute bottom-0 left-0 w-full p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-gradient-to-t from-black/60 to-transparent">
                                <span className="text-white text-sm font-medium">Quick View</span>
                            </div>
                        </Link>

                        <div className="p-5">
                            <div className="flex justify-between items-start mb-2">
                                <Link to={`/product/${product.id}`}>
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1 group-hover:text-indigo-600 transition-colors">
                                        {product.title}
                                    </h3>
                                </Link>
                                <span className="text-xl font-black text-indigo-600">
                                    ${product.price}
                                </span>
                            </div>
                            <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 mb-4">
                                {product.description}
                            </p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {products.length === 0 && (
                <div className="text-center py-20 animate-fade-in">
                    <Search className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-medium text-gray-900">No products found</h3>
                    <p className="text-gray-500 mt-2">Try adjusting your search query.</p>
                </div>
            )}
        </div>
    );
};

export default Home;
