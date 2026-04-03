import React, { useState } from "react";
import { 
  Package, 
  Search, 
  Truck, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  AlertCircle,
  Calendar,
  User,
  ExternalLink
} from "lucide-react";
import api from "../../config/axios_config";
import { toast } from "react-hot-toast";

const TrackOrder = () => {
    const [orderNumber, setOrderNumber] = useState("");
    const [email, setEmail] = useState("");
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleTrack = async (e) => {
        e.preventDefault();
        setLoading(true);
        setOrder(null);
        
        // Remove leading # if present and trim spaces
        const sanitizedNum = orderNumber.trim().replace(/^#/, '').trim();
        console.log(">>> Frontend Sending Track Request:", { original: orderNumber, sanitized: sanitizedNum });

        try {
            const res = await api.get(`/api/public/orders/track/${sanitizedNum}`);
            console.log("<<< Frontend Received Track Response:", res.data);
            if (res.data.success) {
                setOrder(res.data.data);
                toast.success("Order status retrieved!");
            }
        } catch (error) {
            console.error("!!! Track Request Failed:", error.response?.data || error.message);
            // Generic toast handled by axios interceptor
        } finally {
            setLoading(false);
        }
    };

    const statusSteps = [
        { id: 'pending', label: 'Order Placed', icon: Clock, color: 'text-orange-500', bg: 'bg-orange-50' },
        { id: 'processing', label: 'Processing', icon: Package, color: 'text-blue-500', bg: 'bg-blue-50' },
        { id: 'shipped', label: 'On the Way', icon: Truck, color: 'text-purple-500', bg: 'bg-purple-50' },
        { id: 'delivered', label: 'Delivered', icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50' }
    ];

    const currentStepIndex = statusSteps.findIndex(s => s.id === order?.status);

    return (
        <div className="min-h-screen bg-[#FDFDFF] dark:bg-gray-950 font-sans pb-20 pt-12 md:pt-24">
            <div className="max-w-3xl mx-auto px-4">
                
                <div className="text-center mb-12">
                    <div className="inline-flex p-3 rounded-2xl bg-primary/10 text-primary mb-4">
                        <Truck className="w-8 h-8" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tight mb-3">Track Your Order</h1>
                    <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">Enter your details below to see your order status in real-time.</p>
                </div>

                {/* Track Form */}
                <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-[2rem] p-8 shadow-sm mb-12">
                    <form onSubmit={handleTrack} className="space-y-6">
                        <div className="grid grid-cols-1 gap-5">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Order Number</label>
                                <div className="relative group">
                                    <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                    <input 
                                        required
                                        type="text"
                                        placeholder="e.g. ORD-2024-XXXX"
                                        value={orderNumber}
                                        onChange={(e) => setOrderNumber(e.target.value)}
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-950 border-transparent focus:bg-white dark:focus:bg-gray-900 border focus:border-primary rounded-2xl outline-none transition-all text-sm font-bold"
                                    />
                                </div>
                            </div>
                        </div>
                        <button 
                            disabled={loading}
                            className="w-full bg-primary hover:brightness-110 active:scale-[0.98] disabled:opacity-50 text-white font-black py-5 rounded-2xl transition-all shadow-xl shadow-primary/20 uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3"
                        >
                            {loading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : 'Track Order Now'}
                        </button>
                    </form>
                </div>

                {/* Order Details */}
                {order && (
                    <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-[2rem] overflow-hidden shadow-sm">
                            
                            {/* Status Header */}
                            <div className="p-8 border-b border-gray-100 dark:border-gray-800 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50/50 dark:bg-slate-900/50">
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-1">Status Updates</p>
                                    <h3 className="text-2xl font-black text-gray-900 dark:text-white capitalize tracking-tight flex items-center gap-3">
                                        {order.status}
                                        <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${
                                            order.status === 'delivered' ? 'bg-success' : 'bg-primary'
                                        }`}></div>
                                    </h3>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-1">Order Date</p>
                                    <p className="text-sm font-black text-gray-900 dark:text-white">{new Date(order.created_at).toLocaleDateString('en-US', { dateStyle: 'long' })}</p>
                                </div>
                            </div>

                            {/* Tracking Progress */}
                            <div className="p-8 md:p-12">
                                <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-8 md:gap-0">
                                    {/* Line Background */}
                                    <div className="absolute left-6 md:left-0 top-0 bottom-0 md:top-1/2 md:-translate-y-1/2 w-0.5 md:w-full md:h-0.5 bg-gray-100 dark:bg-gray-800 -z-0">
                                        <div 
                                            className="h-full md:h-full bg-primary transition-all duration-1000"
                                            style={{ 
                                                height: window.innerWidth < 768 ? `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` : '2px',
                                                width: window.innerWidth >= 768 ? `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` : '2px'
                                            }}
                                        ></div>
                                    </div>

                                    {statusSteps.map((step, idx) => {
                                        const Icon = step.icon;
                                        const isActive = currentStepIndex >= idx;
                                        return (
                                            <div key={idx} className="relative z-10 flex md:flex-col items-center gap-4 md:gap-3 group">
                                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                                                    isActive ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-110' : 'bg-white dark:bg-gray-800 text-gray-300 border border-gray-100 dark:border-gray-700'
                                                }`}>
                                                    <Icon className="w-5 h-5" />
                                                </div>
                                                <div className="text-left md:text-center">
                                                    <p className={`text-[10px] font-black uppercase tracking-widest transition-colors ${
                                                        isActive ? 'text-gray-900 dark:text-white' : 'text-gray-400'
                                                    }`}>{step.label}</p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Shipping Details Grid */}
                            <div className="p-8 border-t border-gray-100 dark:border-gray-800 grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    <div className="flex gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-gray-400">
                                            <MapPin className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Shipping To</p>
                                            <p className="text-sm font-bold text-gray-900 dark:text-white">{order.shipping_full_name}</p>
                                            <p className="text-xs text-gray-500">{order.shipping_city}, {order.shipping_state}</p>
                                        </div>
                                    </div>

                                    {order.tracking_number && (
                                        <div className="flex gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                                <Truck className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Courier Service</p>
                                                <p className="text-sm font-bold text-gray-900 dark:text-white">{order.courier_name}</p>
                                                <p className="text-xs text-primary font-black uppercase tracking-widest">#{order.tracking_number}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-6">
                                    <div className="flex gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-gray-400">
                                            <Calendar className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Estimated Delivery</p>
                                            <p className="text-sm font-bold text-gray-900 dark:text-white">
                                                {order.estimated_delivery_date ? new Date(order.estimated_delivery_date).toLocaleDateString('en-US', { dateStyle: 'long' }) : 'Processing...'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                                        <div className="flex items-center gap-2 text-primary mb-1">
                                            <AlertCircle className="w-3.5 h-3.5" />
                                            <p className="text-[10px] font-black uppercase tracking-widest">Need Help?</p>
                                        </div>
                                        <p className="text-[10px] text-gray-500 leading-relaxed font-medium">Contact support if you have questions regarding your delivery progress.</p>
                                    </div>
                                </div>
                            </div>

                            {/* Order Items Summary */}
                            {order.items && order.items.length > 0 && (
                                <div className="p-8 border-t border-gray-100 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-900/20">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 px-1">Items In Possession</p>
                                    <div className="space-y-4">
                                        {order.items.map((item, idx) => (
                                            <div key={idx} className="flex items-center justify-between p-4 bg-white dark:bg-gray-950 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-gray-800 flex items-center justify-center text-gray-400 font-bold border border-slate-100 dark:border-gray-700">
                                                        {idx + 1}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-tight">{item.product_name}</p>
                                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Quantity: {item.quantity}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm font-black text-primary">रू {parseFloat(item.subtotal).toLocaleString()}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-8 pt-8 border-t border-dashed border-gray-200 dark:border-gray-800 flex justify-between items-center text-gray-900 dark:text-white">
                                        <span className="text-[10px] font-black uppercase tracking-widest">Total Amount</span>
                                        <span className="text-2xl font-black text-primary leading-none">रू {parseFloat(order.total_amount).toLocaleString()}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TrackOrder;
