import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  ShoppingBag, 
  Package, 
  Search, 
  Filter, 
  ChevronRight, 
  MoreVertical, 
  Clock, 
  Truck, 
  CheckCircle2, 
  XCircle,
  Eye,
  Settings,
  ArrowRight,
  TrendingUp,
  CreditCard,
  User,
  Ban,
  X,
  MapPin,
  Phone,
  Mail,
  Calendar,
  ShieldCheck,
  Globe
} from "lucide-react";
import api, { API_URL } from "../../../config/axios_config";
import { toast } from "react-hot-toast";
import LoadingScreen from "../../../components/LoadingScreen";
import { sanitizeInput, useDebounce } from "../../../utils/sanitize";

const Modal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl border border-white/20 animate-in zoom-in-95 duration-300">
                <div className="px-8 py-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
                    <h3 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-widest">{title}</h3>
                    <button onClick={onClose} className="p-2 hover:bg-white dark:hover:bg-gray-800 rounded-full transition-colors">
                        <X className="w-5 h-5 text-gray-400" />
                    </button>
                </div>
                <div className="p-8 max-h-[80vh] overflow-y-auto custom-scrollbar">
                    {children}
                </div>
            </div>
        </div>
    );
};

const Orders = () => {
    const [activeTab, setActiveTab] = useState("sales"); // 'sales' for vendor, 'purchases' for buyer
    const [loading, setLoading] = useState(true);
    const [orders, setOrders] = useState([]);
    const [pagination, setPagination] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    const debouncedSearch = useDebounce(searchTerm, 500);

    // Selected Order for Details/Update
    const [selectedOrderId, setSelectedOrderId] = useState(null);
    const [orderDetails, setOrderDetails] = useState(null);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    
    // Status update form
    const [statusForm, setStatusForm] = useState({
        status: "",
        tracking_number: "",
        courier_name: "",
        estimated_delivery_date: ""
    });

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const endpoint = activeTab === "sales" ? "/api/auth/vendor/orders" : "/api/auth/orders/my-orders";
            const res = await api.get(`${endpoint}?page=${currentPage}&status=${statusFilter}&search=${debouncedSearch}`);
            if (res.data.success) {
                setOrders(res.data.data);
                setPagination(res.data.pagination);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [activeTab, currentPage, statusFilter, debouncedSearch]);

    const handleViewDetails = async (orderId) => {
        setSelectedOrderId(orderId);
        setIsDetailsModalOpen(true);
        setOrderDetails(null);
        try {
            const res = await api.get(`/api/auth/orders/${orderId}`);
            if (res.data.success) {
                setOrderDetails(res.data.data);
            }
        } catch (error) {
            setIsDetailsModalOpen(false);
        }
    };

    const handleOpenUpdate = (order) => {
        setSelectedOrderId(order.order_id);
        setStatusForm({
            status: order.status,
            tracking_number: order.tracking_number || "",
            courier_name: order.courier_name || "",
            estimated_delivery_date: order.estimated_delivery_date ? order.estimated_delivery_date.split('T')[0] : ""
        });
        setIsUpdateModalOpen(true);
    };

    const handleStatusUpdateSubmit = async (e) => {
        e.preventDefault();
        setIsUpdating(true);
        try {
            const res = await api.patch(`/api/auth/vendor/orders/${selectedOrderId}`, statusForm);
            if (res.data.success) {
                toast.success("Order updated and notification sent!");
                setIsUpdateModalOpen(false);
                fetchOrders();
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.error || "Failed to update order");
        } finally {
            setIsUpdating(false);
        }
    };

    const statusColors = {
        pending: "bg-orange-100 text-orange-600 border-orange-200",
        processing: "bg-blue-100 text-blue-600 border-blue-200",
        shipped: "bg-purple-100 text-purple-600 border-purple-200",
        delivered: "bg-green-100 text-green-600 border-green-200",
        cancelled: "bg-red-100 text-red-600 border-red-200",
        refunded: "bg-gray-100 text-gray-600 border-gray-200"
    };

    const statusIcons = {
        pending: Clock,
        processing: Package,
        shipped: Truck,
        delivered: CheckCircle2,
        cancelled: XCircle,
        refunded: Ban
    };

    return (
        <div className="space-y-8 pb-20 px-4 md:px-0">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-secondary dark:text-white tracking-tight mb-2">Order Management</h1>
                    <p className="text-xs text-muted font-bold uppercase tracking-[0.2em]">Manage your sales and purchases seamlessly</p>
                </div>
                
                <div className="flex bg-slate-100/50 dark:bg-slate-900/50 p-1.5 rounded-2xl border border-slate-200/50 dark:border-border-dark shadow-inner">
                    <button 
                        onClick={() => { setActiveTab("sales"); setCurrentPage(1); }}
                        className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            activeTab === "sales" ? "bg-white dark:bg-gray-800 text-primary shadow-sm" : "text-gray-400 hover:text-gray-600"
                        }`}
                    >
                        Received Sales
                    </button>
                    <button 
                        onClick={() => { setActiveTab("purchases"); setCurrentPage(1); }}
                        className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            activeTab === "purchases" ? "bg-white dark:bg-gray-800 text-primary shadow-sm" : "text-gray-400 hover:text-gray-600"
                        }`}
                    >
                        My Purchases
                    </button>
                </div>
            </div>

            {/* Quick Stats (Only for Sales) */}
            {activeTab === "sales" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Sales', value: 'रू ' + orders.reduce((acc, o) => acc + parseFloat(o.total_amount), 0).toLocaleString(), icon: TrendingUp, color: 'text-success bg-success/10' },
                        { label: 'Active', value: orders.filter(o => o.status === 'pending' || o.status === 'processing').length, icon: Package, color: 'text-primary bg-primary/10' },
                        { label: 'Completed', value: orders.filter(o => o.status === 'delivered').length, icon: CheckCircle2, color: 'text-blue-500 bg-blue-500/10' },
                        { label: 'Customers', value: [...new Set(orders.map(o => o.shipping_email))].length, icon: User, color: 'text-purple-500 bg-purple-500/10' }
                    ].map((stat, idx) => (
                        <div key={idx} className="bg-white dark:bg-card-dark p-6 rounded-[2rem] border border-slate-100 dark:border-border-dark shadow-soft">
                            <div className={`w-10 h-10 rounded-2xl ${stat.color} flex items-center justify-center mb-4`}>
                                <stat.icon className="w-5 h-5" />
                            </div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{stat.label}</p>
                            <p className="text-xl font-black text-secondary dark:text-white">{stat.value}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Filters */}
            <div className="bg-white dark:bg-card-dark p-4 rounded-[2rem] border border-slate-100 dark:border-border-dark shadow-soft flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 group w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                    <input 
                        type="text" 
                        placeholder="Search by Order # or Name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(sanitizeInput(e.target.value))}
                        className="w-full pl-12 pr-4 py-3 bg-gray-50/50 dark:bg-slate-900/50 border-transparent focus:bg-white dark:focus:bg-gray-800 border-2 focus:border-primary/20 rounded-2xl outline-none transition-all text-[11px] font-bold"
                    />
                </div>
                <div className="flex gap-4 w-full md:w-auto">
                    <select 
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="flex-1 md:w-48 pl-4 pr-10 py-3 bg-gray-50/50 dark:bg-slate-900/50 border-transparent focus:bg-white dark:focus:bg-gray-800 border-2 focus:border-primary/20 rounded-2xl outline-none transition-all text-[11px] font-bold appearance-none cursor-pointer"
                    >
                        <option value="all">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>
            </div>

            {/* Orders Table */}
            <div className="bg-white dark:bg-card-dark rounded-[2.5rem] border border-slate-100 dark:border-border-dark shadow-soft overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-border-dark">
                                <th className="px-8 py-6 text-[10px] font-black text-muted uppercase tracking-[0.2em]">Order Info</th>
                                <th className="px-8 py-6 text-[10px] font-black text-muted uppercase tracking-[0.2em]">{activeTab === 'sales' ? 'Customer' : 'Vendor'}</th>
                                <th className="px-8 py-6 text-[10px] font-black text-muted uppercase tracking-[0.2em]">Amount</th>
                                <th className="px-8 py-6 text-[10px] font-black text-muted uppercase tracking-[0.2em]">Status</th>
                                <th className="px-8 py-6 text-[10px] font-black text-muted uppercase tracking-[0.2em]">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-border-dark">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-8 py-24 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest animate-pulse">Fetching orders...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : orders.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-8 py-32 text-center text-gray-400">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-16 h-16 rounded-[2rem] bg-gray-50 dark:bg-gray-800 flex items-center justify-center">
                                                <ShoppingBag className="w-8 h-8 opacity-20" />
                                            </div>
                                            <p className="text-[10px] font-black uppercase tracking-widest">No matching orders found</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                orders.map((order) => {
                                    const StatusIcon = statusIcons[order.status] || Clock;
                                    return (
                                        <tr key={order.order_id} className="group hover:bg-slate-50/40 dark:hover:bg-slate-900/40 transition-colors">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-2xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500">
                                                        <Package className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <p className="text-[11px] font-black text-secondary dark:text-white uppercase tracking-tight mb-0.5">#{order.order_number}</p>
                                                        <p className="text-[9px] font-bold text-gray-400">{new Date(order.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-gray-800 flex items-center justify-center text-gray-500">
                                                        <User className="w-4 h-4" />
                                                    </div>
                                                    <div className="max-w-[120px]">
                                                        <p className="text-[11px] font-black text-secondary dark:text-white uppercase tracking-tight mb-0.5 truncate">{order.shipping_full_name}</p>
                                                        <p className="text-[9px] font-bold text-gray-400 truncate">{order.shipping_city}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <p className="text-[11px] font-black text-primary uppercase">रू {parseFloat(order.total_amount).toLocaleString()}</p>
                                                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-1 opacity-70">{order.payment_method}</p>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className={`px-3 py-1.5 rounded-xl border-2 inline-flex items-center gap-2 group-hover:shadow-md transition-all ${statusColors[order.status]}`}>
                                                    <StatusIcon className="w-3.5 h-3.5" />
                                                    <span className="text-[9px] font-black uppercase tracking-widest">{order.status}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex gap-2">
                                                    <button 
                                                        onClick={() => handleViewDetails(order.order_id)}
                                                        className="p-3 rounded-xl bg-slate-50 dark:bg-gray-800 text-gray-400 hover:text-primary hover:bg-white dark:hover:bg-gray-700 transition-all border border-transparent hover:border-slate-100 shadow-sm"
                                                        title="View Details"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </button>
                                                    {activeTab === 'sales' && (
                                                        <button 
                                                            onClick={() => handleOpenUpdate(order)}
                                                            className="p-3 rounded-xl bg-primary/5 text-primary hover:bg-primary hover:text-white transition-all border border-primary/10 shadow-sm"
                                                            title="Update Status"
                                                        >
                                                            <Settings className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                    <div className="px-8 py-8 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between border-t border-slate-100 dark:border-border-dark">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                            Page {pagination.page} of {pagination.totalPages}
                        </p>
                        <div className="flex gap-3">
                            <button 
                                disabled={pagination.page === 1}
                                onClick={() => setCurrentPage(prev => prev - 1)}
                                className="px-6 py-2.5 rounded-xl bg-white dark:bg-gray-800 border-2 border-slate-200 dark:border-border-dark transition-all disabled:opacity-30 disabled:cursor-not-allowed text-[10px] font-black uppercase tracking-widest active:scale-95"
                            >
                                Previous
                            </button>
                            <button 
                                disabled={pagination.page === pagination.totalPages}
                                onClick={() => setCurrentPage(prev => prev + 1)}
                                className="px-6 py-2.5 rounded-xl bg-primary text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 active:scale-95"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* View Details Modal */}
            <Modal isOpen={isDetailsModalOpen} onClose={() => setIsDetailsModalOpen(false)} title="Order Particulars">
                {orderDetails && orderDetails.order ? (
                    <div className="space-y-8 animate-in fade-in duration-500">
                        {/* Status Ribbon */}
                        <div className={`p-6 rounded-3xl border-2 flex items-center justify-between ${statusColors[orderDetails.order.status]}`}>
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-2xl bg-white/50 backdrop-blur-md shadow-sm">
                                    {(() => {
                                        const StatusIcon = statusIcons[orderDetails.order.status] || Clock;
                                        return <StatusIcon className="w-6 h-6" />;
                                    })()}
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase font-black tracking-widest opacity-70">Current State</p>
                                    <h4 className="text-xl font-black uppercase tracking-tight">{orderDetails.order.status}</h4>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] uppercase font-black tracking-widest opacity-70 mb-1">Order Date</p>
                                <p className="text-sm font-black text-gray-900 dark:text-white">{new Date(orderDetails.order.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                            </div>
                        </div>

                        {/* Customer & Shipping Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-slate-50 dark:bg-gray-800/50 p-6 rounded-[2rem] border border-slate-100 dark:border-gray-800">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                    <User className="w-3.5 h-3.5" /> Customer Identity
                                </p>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="font-bold text-gray-400">Full Name</span>
                                        <span className="font-black text-gray-900 dark:text-white uppercase">{orderDetails.order.shipping_full_name}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="font-bold text-gray-400">Email</span>
                                        <span className="font-black text-gray-900 dark:text-white lowercase">{orderDetails.order.shipping_email}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="font-bold text-gray-400">Contact</span>
                                        <span className="font-black text-gray-900 dark:text-white">{orderDetails.order.shipping_phone}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-50 dark:bg-gray-800/50 p-6 rounded-[2rem] border border-slate-100 dark:border-gray-800">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                    <MapPin className="w-3.5 h-3.5" /> Delivery Coordinates
                                </p>
                                <div className="space-y-2">
                                    <p className="text-sm font-black text-gray-900 dark:text-white uppercase leading-tight italic">{orderDetails.order.shipping_address_line1}</p>
                                    <div className="flex gap-2">
                                        <span className="px-3 py-1 bg-white dark:bg-gray-800 rounded-lg text-[9px] font-black uppercase text-gray-500 border border-slate-100 dark:border-gray-700">{orderDetails.order.shipping_city}</span>
                                        <span className="px-3 py-1 bg-white dark:bg-gray-800 rounded-lg text-[9px] font-black uppercase text-gray-500 border border-slate-100 dark:border-gray-700">{orderDetails.order.shipping_state}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Order Items Table */}
                        <div className="border border-slate-100 dark:border-gray-800 rounded-[2rem] overflow-hidden">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-gray-800">
                                        <th className="px-6 py-4 font-black uppercase tracking-widest text-gray-400">Product Info</th>
                                        <th className="px-6 py-4 font-black uppercase tracking-widest text-gray-400 text-center">QTY</th>
                                        <th className="px-6 py-4 font-black uppercase tracking-widest text-gray-400 text-right">Price</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                                    {orderDetails.items.map((item, idx) => (
                                        <tr key={idx}>
                                            <td className="px-6 py-4 font-black text-gray-900 dark:text-white uppercase tracking-tight">{item.product_name}</td>
                                            <td className="px-6 py-4 text-center font-bold text-gray-500">x{item.quantity}</td>
                                            <td className="px-6 py-4 text-right font-black text-primary">रू {parseFloat(item.subtotal).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="bg-slate-50/50 dark:bg-slate-900/50">
                                    <tr>
                                        <td colSpan="2" className="px-6 py-3 font-bold text-gray-400 text-right uppercase tracking-widest">Delivery Charge</td>
                                        <td className="px-6 py-3 text-right font-black text-gray-900 dark:text-white">रू {parseFloat(orderDetails.order.shipping_charge).toLocaleString()}</td>
                                    </tr>
                                    <tr className="border-t border-slate-100 dark:border-gray-800">
                                        <td colSpan="2" className="px-6 py-5 font-black text-secondary dark:text-white text-right uppercase tracking-[0.2em] text-sm">Grand Total</td>
                                        <td className="px-6 py-5 text-right font-black text-2xl text-primary leading-none">रू {parseFloat(orderDetails.order.total_amount).toLocaleString()}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center py-20 gap-4">
                        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest animate-pulse">Retriving Order Archive...</p>
                    </div>
                )}
            </Modal>

            {/* Update Status Modal */}
            <Modal isOpen={isUpdateModalOpen} onClose={() => setIsUpdateModalOpen(false)} title="Modify Status Flow">
                <form onSubmit={handleStatusUpdateSubmit} className="space-y-8">
                    <div className="grid grid-cols-1 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Lifecycle Status</label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((st) => (
                                    <button 
                                        key={st}
                                        type="button"
                                        onClick={() => setStatusForm({...statusForm, status: st})}
                                        className={`px-4 py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest border-2 transition-all ${
                                            statusForm.status === st 
                                            ? 'border-primary bg-primary/5 text-primary ring-4 ring-primary/5' 
                                            : 'border-slate-50 dark:border-gray-800 text-gray-400'
                                        }`}
                                    >
                                        {st}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {statusForm.status === 'shipped' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-in slide-in-from-top-4 duration-500">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Courier Partner (Optional)</label>
                                    <input 
                                        type="text" 
                                        value={statusForm.courier_name}
                                        onChange={(e) => setStatusForm({...statusForm, courier_name: e.target.value})}
                                        placeholder="e.g. DHL, Fedex"
                                        className="w-full px-5 py-4 bg-gray-50/50 dark:bg-gray-950/50 border-2 border-transparent focus:border-primary/20 focus:bg-white dark:focus:bg-gray-900 rounded-2xl outline-none transition-all text-xs font-bold"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Tracking ID (Optional)</label>
                                    <input 
                                        type="text" 
                                        value={statusForm.tracking_number}
                                        onChange={(e) => setStatusForm({...statusForm, tracking_number: e.target.value})}
                                        placeholder="Leave empty for auto-gen"
                                        className="w-full px-5 py-4 bg-gray-50/50 dark:bg-gray-950/50 border-2 border-transparent focus:border-primary/20 focus:bg-white dark:focus:bg-gray-900 rounded-2xl outline-none transition-all text-xs font-bold"
                                    />
                                </div>
                            </div>
                        )}

                        {(statusForm.status === 'shipped' || statusForm.status === 'processing') && (
                            <div className="space-y-2 animate-in slide-in-from-top-4 duration-500">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Estimated Delivery Date</label>
                                <input 
                                    type="date"
                                    value={statusForm.estimated_delivery_date}
                                    onChange={(e) => setStatusForm({...statusForm, estimated_delivery_date: e.target.value})}
                                    className="w-full px-5 py-4 bg-gray-50/50 dark:bg-gray-950/50 border-2 border-transparent focus:border-primary/20 focus:bg-white dark:focus:bg-gray-900 rounded-2xl outline-none transition-all text-xs font-bold"
                                />
                            </div>
                        )}
                    </div>

                    <button 
                        type="submit"
                        disabled={isUpdating}
                        className="w-full bg-primary hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-white font-black py-5 rounded-[1.5rem] transition-all shadow-2xl shadow-primary/30 uppercase tracking-[0.2em] text-[11px] flex items-center justify-center gap-3"
                    >
                        {isUpdating ? (
                            <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                        ) : (
                            <ShieldCheck className="w-5 h-5" />
                        )}
                        {isUpdating ? "Synchronizing..." : "Execute Status Sync"}
                    </button>
                    <p className="text-[9px] text-center font-bold text-gray-400 uppercase tracking-widest flex items-center justify-center gap-2">
                        <Mail className="w-3 h-3" /> Automatic email notification will be dispatched to customer
                    </p>
                </form>
            </Modal>
        </div>
    );
};

export default Orders;
