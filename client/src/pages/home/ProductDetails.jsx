import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api, { API_URL } from "../../config/axios_config";
import {
  ArrowLeft,
  ChevronRight,
  ShoppingBag,
  Shield,
  Clock,
  ExternalLink,
  ChevronLeft,
  Store,
  Check,
} from "lucide-react";
import LoadingScreen from "../../components/LoadingScreen";
import { toast } from "react-hot-toast";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/api/public/product/${id}`);
        if (res.data.success) {
          setProduct(res.data.data);
        }
      } catch (error) {
        toast.error("Product not found");
        navigate("/");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  if (loading) return <LoadingScreen />;
  if (!product) return null;

  const discountAmount = product.discount ? (product.price * product.discount) / 100 : 0;
  const finalPrice = product.price - discountAmount;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 md:pt-24 pb-20">
        
        {/* Navigation Breadcrumb */}
        <nav className="flex items-center gap-3 mb-6 md:mb-10 text-[9px] md:text-[10px] uppercase tracking-[0.2em] font-bold text-gray-400 overflow-x-auto whitespace-nowrap scrollbar-none pb-2">
          <Link to="/" className="hover:text-primary transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3 flex-shrink-0" />
          <Link to={`/profile/${product.user_slug}`} className="hover:text-primary transition-colors">Storefront</Link>
          <ChevronRight className="w-3 h-3 flex-shrink-0" />
          <span className="text-secondary dark:text-white truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 lg:gap-20 items-start">
          
          {/* Left: Gallery */}
          <div className="space-y-4 md:space-y-6">
            <div className="relative aspect-square rounded-2xl md:rounded-3xl overflow-hidden bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
              <img
                src={product.images[activeImage]?.includes('googleusercontent.com') 
                  ? product.images[activeImage] 
                  : `${API_URL}${product.images[activeImage]}`}
                className="w-full h-full object-cover animate-fade-in"
                alt={product.name}
              />
              {product.discount > 0 && (
                <div className="absolute top-4 left-4 md:top-6 md:left-6 px-3 py-1.5 md:px-4 md:py-2 bg-primary text-white text-[9px] md:text-[10px] font-bold rounded-full uppercase tracking-widest shadow-lg">
                  {product.discount}% OFF
                </div>
              )}
            </div>
            
            {/* Thumbnails */}
            {product.images?.length > 1 && (
              <div className="flex gap-3 md:gap-4 overflow-x-auto pb-2 scrollbar-none">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`min-w-[4rem] md:min-w-[5rem] w-16 h-16 md:w-20 md:h-20 rounded-xl md:rounded-2xl overflow-hidden border-2 transition-all ${
                      activeImage === idx ? 'border-primary ring-2 ring-primary/20 scale-95' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={`${API_URL}${img}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info */}
          <div className="flex flex-col h-full pt-4 md:pt-0">
            <div className="pb-6 md:pb-8 border-b border-gray-100 dark:border-gray-800">
              <Link to={`/profile/${product.user_slug}`} className="inline-flex items-center gap-2 mb-4 group">
                <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                  <Store className="w-4 h-4 md:w-5 md:h-5" />
                </div>
                <div>
                  <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Storefront</p>
                  <p className="text-xs md:text-sm font-bold text-secondary dark:text-white group-hover:text-primary transition-colors">{product.username}</p>
                </div>
              </Link>
              
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-900 dark:text-white leading-tight mb-4 capitalize tracking-tight">
                {product.name}
              </h1>
              
              <div className="flex items-center gap-3 md:gap-4 flex-wrap">
                <div className="text-2xl md:text-3xl font-black text-primary">
                  रु {parseFloat(finalPrice).toLocaleString()}
                </div>
                {product.discount > 0 && (
                  <div className="text-base md:text-lg font-bold text-gray-400 line-through">
                    रु {parseFloat(product.price).toLocaleString()}
                  </div>
                )}
                <div className={`px-2.5 py-1 text-[9px] md:text-[10px] font-bold uppercase tracking-widest rounded-full ${
                  product.stock > 0 ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
                }`}>
                  {product.stock > 0 ? `In Stock (${product.stock})` : 'Sold Out'}
                </div>
              </div>
            </div>

            <div className="py-6 md:py-8 space-y-4 md:space-y-6 flex-1">
              <div>
                <h4 className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-2 md:mb-3">Product Description</h4>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm md:text-base">
                  {product.description || "Sophisticated crafting and attention to detail define this high-quality item. Experience excellence with our curated collection."}
                </p>
              </div>
            </div>

            <div className="pt-6 md:pt-8 space-y-3 md:space-y-4">
              <button 
                disabled={product.stock <= 0}
                onClick={() => navigate('/checkout', { state: { items: [{ product_id: product.product_id, quantity: 1, name: product.name, price: finalPrice, image: product.images[0] }] } })}
                className={`w-full py-4 md:py-5 rounded-xl md:rounded-2xl flex items-center justify-center gap-3 text-white font-black text-[11px] md:text-xs uppercase tracking-[0.2em] shadow-xl md:shadow-2xl transition-all active:scale-95 ${
                  product.stock > 0 
                  ? 'bg-primary hover:brightness-110' 
                  : 'bg-gray-200 dark:bg-gray-800 cursor-not-allowed opacity-50'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                {product.stock > 0 ? 'Connect to Buy' : 'Out of Stock'}
              </button>
              
              <button 
                onClick={() => navigate(`/profile/${product.user_slug}`)}
                className="w-full py-4 md:py-5 rounded-xl md:rounded-2xl bg-white dark:bg-gray-900 border-2 border-slate-100 dark:border-gray-800 text-secondary dark:text-white font-black text-[11px] md:text-xs uppercase tracking-[0.2em] hover:bg-slate-50 transition-all flex items-center justify-center gap-3"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Storefront
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
