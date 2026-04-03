import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import api, { API_URL } from "../../config/axios_config";
import { 
  ArrowLeft, 
  ShoppingBag, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  CreditCard, 
  CheckCircle2, 
  ChevronRight,
  ShieldCheck,
  Truck,
  Building2,
  PhoneCall
} from "lucide-react";
import { toast } from "react-hot-toast";
import LoadingScreen from "../../components/LoadingScreen";

const Checkout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [checkingAuth, setCheckingAuth] = useState(true);
    const [user, setUser] = useState(null);
    const [items, setItems] = useState(location.state?.items || []);
    
    const [formData, setFormData] = useState({
        shipping_full_name: "",
        shipping_phone: "",
        shipping_secondary_phone: "",
        shipping_email: "",
        shipping_address_line1: "",
        shipping_city: "",
        shipping_state: "",
        payment_method: "cod"
    });

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const res = await api.get("/api/auth/check/general");
                if (res.data.success && res.data.auth) {
                    setUser(res.data.userData);
                    setFormData(prev => ({
                        ...prev,
                        shipping_full_name: res.data.userData.username || "",
                        shipping_email: res.data.userData.email || ""
                    }));
                }
            } catch (error) {
                // Guest mode
            } finally {
                setCheckingAuth(false);
            }
        };
        checkAuth();
        
        if (!location.state?.items && items.length === 0) {
            toast.error("No items in checkout");
            navigate("/");
        }
    }, [location.state, navigate]);

    if (checkingAuth) return <LoadingScreen />;

    const subtotal = items.reduce((acc, item) => acc + (item.price * (item.quantity || 1)), 0);
    const shippingCharge = 100;
    const total = subtotal + shippingCharge;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const checkoutData = {
                ...formData,
                items: items.map(item => ({
                    product_id: item.product_id,
                    quantity: item.quantity || 1
                }))
            };

            const endpoint = user ? "/api/auth/orders/checkout" : "/api/public/orders/checkout";
            const res = await api.post(endpoint, checkoutData);

            if (res.data.success) {
                toast.success("Order placed successfully!");
                navigate(`/`, { replace: true }); // Maybe redirect to a success page later
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FDFDFF] dark:bg-gray-950 font-sans pb-20">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-950/80 backdrop-blur-xl border-b border-gray-100 dark:border-gray-800">
                <div className="max-w-7xl mx-auto px-4 h-16 md:h-20 flex items-center justify-between">
                    <button 
                        onClick={() => navigate(-1)}
                        className="p-2 -ml-2 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-full transition-colors group"
                    >
                        <ArrowLeft className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors" />
                    </button>
                    <div className="flex items-center gap-2">
                        <ShoppingBag className="w-5 h-5 text-primary" />
                        <span className="text-sm font-black tracking-widest uppercase text-gray-900 dark:text-white">Secure Checkout</span>
                    </div>
                    <div className="w-9"></div> {/* Spacer */}
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 pt-8 md:pt-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
                    
                    {/* Left: Form */}
                    <div className="lg:col-span-7 space-y-10">
                        <form id="checkout-form" onSubmit={handleSubmit} className="space-y-12">
                            
                            {/* Step 1: Contact Info */}
                            <section className="space-y-6">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                        <User className="w-5 h-5" />
                                    </div>
                                    <h2 className="text-xl md:text-2xl font-black text-gray-900 dark:text-white tracking-tight">Personal Details</h2>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                                        <div className="relative group">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                            <input 
                                                required
                                                type="text"
                                                name="shipping_full_name"
                                                value={formData.shipping_full_name}
                                                onChange={handleChange}
                                                placeholder="John Doe"
                                                className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all text-sm font-medium"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                                        <div className="relative group">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                            <input 
                                                required
                                                type="email"
                                                name="shipping_email"
                                                value={formData.shipping_email}
                                                onChange={handleChange}
                                                placeholder="john@example.com"
                                                className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all text-sm font-medium"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Primary Phone</label>
                                        <div className="relative group">
                                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                            <input 
                                                required
                                                type="tel"
                                                name="shipping_phone"
                                                value={formData.shipping_phone}
                                                onChange={handleChange}
                                                placeholder="98XXXXXXXX"
                                                className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all text-sm font-medium"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Secondary Phone</label>
                                        <div className="relative group">
                                            <PhoneCall className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                            <input 
                                                type="tel"
                                                name="shipping_secondary_phone"
                                                value={formData.shipping_secondary_phone}
                                                onChange={handleChange}
                                                placeholder="98XXXXXXXX (Optional)"
                                                className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all text-sm font-medium"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Step 2: Shipping Address */}
                            <section className="space-y-6">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-10 h-10 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary dark:text-gray-300">
                                        <MapPin className="w-5 h-5" />
                                    </div>
                                    <h2 className="text-xl md:text-2xl font-black text-gray-900 dark:text-white tracking-tight">Delivery Address</h2>
                                </div>

                                <div className="space-y-5">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Street Address</label>
                                        <div className="relative group">
                                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                            <input 
                                                required
                                                type="text"
                                                name="shipping_address_line1"
                                                value={formData.shipping_address_line1}
                                                onChange={handleChange}
                                                placeholder="House No, Street Name"
                                                className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all text-sm font-medium"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">City</label>
                                            <div className="relative group">
                                                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                                <input 
                                                    required
                                                    type="text"
                                                    name="shipping_city"
                                                    value={formData.shipping_city}
                                                    onChange={handleChange}
                                                    placeholder="Kathmandu"
                                                    className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all text-sm font-medium"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">State / Province</label>
                                            <div className="relative group">
                                                < Truck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                                <input 
                                                    required
                                                    type="text"
                                                    name="shipping_state"
                                                    value={formData.shipping_state}
                                                    onChange={handleChange}
                                                    placeholder="Bagmati"
                                                    className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all text-sm font-medium"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Step 3: Payment Method */}
                            <section className="space-y-6 pb-4">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-10 h-10 rounded-2xl bg-success/10 flex items-center justify-center text-success">
                                        <CreditCard className="w-5 h-5" />
                                    </div>
                                    <h2 className="text-xl md:text-2xl font-black text-gray-900 dark:text-white tracking-tight">Payment Method</h2>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <button 
                                        type="button"
                                        onClick={() => setFormData({...formData, payment_method: 'cod'})}
                                        className={`p-6 rounded-2xl border-2 text-left transition-all ${
                                            formData.payment_method === 'cod' 
                                            ? 'border-primary bg-primary/5 ring-4 ring-primary/10' 
                                            : 'border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-gray-200'
                                        }`}
                                    >
                                        <div className="flex justify-between items-start mb-4">
                                            <div className={`p-3 rounded-xl ${formData.payment_method === 'cod' ? 'bg-primary text-white' : 'bg-gray-50 dark:bg-gray-800 text-gray-400'}`}>
                                                <Truck className="w-5 h-5" />
                                            </div>
                                            {formData.payment_method === 'cod' && <CheckCircle2 className="w-5 h-5 text-primary" />}
                                        </div>
                                        <p className="font-black text-sm text-gray-900 dark:text-white mb-1">Cash on Delivery</p>
                                        <p className="text-[10px] text-gray-500 font-medium">Pay when you receive the items</p>
                                    </button>

                                    <div className="p-6 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-800 flex flex-col items-center justify-center opacity-70">
                                        <CreditCard className="w-6 h-6 text-gray-300 mb-2" />
                                        <p className="font-bold text-[10px] text-gray-400 uppercase tracking-widest">Other methods coming soon</p>
                                    </div>
                                </div>
                            </section>
                        </form>
                    </div>

                    {/* Right: Order Summary */}
                    <div className="lg:col-span-1 border-l border-gray-100 dark:border-gray-800 hidden lg:block"></div>
                    <div className="lg:col-span-4 space-y-8">
                        <div className="sticky top-32 space-y-8">
                            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-[2rem] p-8 shadow-sm">
                                <h3 className="text-lg font-black text-gray-900 dark:text-white mb-8 flex items-center gap-3">
                                    <ShoppingBag className="w-5 h-5 text-primary" />
                                    Order Summary
                                </h3>

                                <div className="space-y-6 mb-8">
                                    {items.map((item, idx) => (
                                        <div key={idx} className="flex gap-4">
                                            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 flex-shrink-0">
                                                <img 
                                                    src={item.image?.includes('googleusercontent.com') ? item.image : `${API_URL}${item.image}`} 
                                                    alt={item.name} 
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0 py-1">
                                                <p className="text-xs font-bold text-gray-900 dark:text-white truncate mb-1 uppercase tracking-tight">{item.name}</p>
                                                <div className="flex justify-between items-center">
                                                    <p className="text-[10px] font-bold text-gray-400">QTY: {item.quantity || 1}</p>
                                                    <p className="text-xs font-black text-primary">रू {parseFloat(item.price * (item.quantity || 1)).toLocaleString()}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="space-y-4 pt-6 border-t border-gray-100 dark:border-gray-800">
                                    <div className="flex justify-between text-xs font-bold text-gray-500">
                                        <span>Subtotal</span>
                                        <span className="text-gray-900 dark:text-white">रू {subtotal.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between text-xs font-bold text-gray-500">
                                        <span>Shipping</span>
                                        <span className="text-gray-900 dark:text-white">रू {shippingCharge.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
                                        <span className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-widest">Total</span>
                                        <span className="text-lg font-extrabold text-primary">रू {total.toLocaleString()}</span>
                                    </div>
                                </div>

                                <button 
                                    form="checkout-form"
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-primary hover:brightness-110 active:scale-95 disabled:opacity-50 text-white font-black py-5 rounded-2xl mt-8 transition-all shadow-xl shadow-primary/20 uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3"
                                >
                                    {loading ? (
                                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                    ) : (
                                        <>
                                            <ShieldCheck className="w-5 h-5" />
                                            Complete Order
                                        </>
                                    )}
                                </button>

                                <div className="mt-6 flex items-center justify-center gap-2 text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                                    <ShieldCheck className="w-3 h-3" />
                                    Secure SSL encrypted checkout
                                </div>
                            </div>

                            {/* Trust badges */}
                            <div className="grid grid-cols-2 gap-4 px-2">
                                <div className="flex flex-col items-center text-center p-4">
                                    <Truck className="w-5 h-5 text-gray-400 mb-2" />
                                    <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Fast Delivery</p>
                                </div>
                                <div className="flex flex-col items-center text-center p-4">
                                    <ShieldCheck className="w-5 h-5 text-gray-400 mb-2" />
                                    <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Buyer Protection</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Checkout;
