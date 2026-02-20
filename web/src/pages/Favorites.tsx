import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';

interface Product {
    id: number;
    title: string;
    description: string;
    price: number;
    image: string;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const Favorites = () => {
    const [favorites, setFavorites] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const { refreshFavoritesCount } = useFavorites();

    useEffect(() => {
        fetchFavorites();
    }, []);

    const fetchFavorites = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setLoading(false);
            return;
        }
        try {
            const res = await axios.get(`${API_URL}/favorites`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setFavorites(res.data);
        } catch (error) {
            console.error('Error fetching favorites:', error);
        } finally {
            setLoading(false);
        }
    };

    const removeFavorite = async (e: React.MouseEvent, productId: number) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        if (!token) return;
        try {
            await axios.post(`${API_URL}/favorites/${productId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setFavorites(favorites.filter(p => p.id !== productId));
            refreshFavoritesCount();
        } catch (error) {
            console.error('Error removing favorite:', error);
        }
    };

    if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-slate-800 mb-8">My Favorites</h1>

            {favorites.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-slate-500 mb-4">You haven't added any favorites yet.</p>
                    <Link to="/" className="text-primary font-medium hover:underline">Browse Products</Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {favorites.map((product) => (
                        <Link to={`/product/${product.id}`} key={product.id} className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-slate-100 relative top-0 hover:-top-1">
                            <div className="aspect-[4/3] overflow-hidden bg-slate-100 relative">
                                <img src={product.image} alt={product.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                <button
                                    onClick={(e) => removeFavorite(e, product.id)}
                                    className="absolute top-3 right-3 p-2 rounded-full bg-white/80 backdrop-blur-sm shadow-sm hover:bg-white transition-colors"
                                >
                                    <Heart className="h-5 w-5 fill-red-500 text-red-500" />
                                </button>
                            </div>
                            <div className="p-4">
                                <h2 className="text-lg font-semibold text-slate-800 mb-1 truncate">{product.title}</h2>
                                <div className="flex items-center justify-between mt-4">
                                    <span className="text-xl font-bold text-primary">${product.price}</span>
                                    <span className="text-xs text-slate-400 font-medium">View Details</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Favorites;
