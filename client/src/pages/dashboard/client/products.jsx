import React, { useState, useEffect } from "react";
import api, { API_URL } from "../../../config/axios_config";
import {
  Plus,
  Search,
  ArrowRight,
  ExternalLink,
  Trash2,
  Edit3,
  ShoppingBag,
  MousePointer2,
  Calendar,
  X,
  Upload,
  Check,
  Filter,
  MoreVertical,
  Link2,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { sanitizeInputStandard } from "../../../utils/sanitize";
import LoadingScreen from "../../../components/LoadingScreen";

const AffiliateProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [activeTab, setActiveTab] = useState("all"); // all, active, inactive
  const [activeCategory, setActiveCategory] = useState("affiliate"); // affiliate, direct

  // Form State
  const [formData, setFormData] = useState({
    product_name: "",
    product_description: "",
    product_link: "",
    product_price: "",
    product_image: null,
    is_active: true,
    stock: 0,
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchMyProducts();
  }, [activeCategory]);

  const fetchMyProducts = async () => {
    setLoading(true);
    try {
      const endpoint = activeCategory === "affiliate" 
        ? "/api/auth/affiliate/my-products" 
        : "/api/auth/products/my-products";
        
      const res = await api.get(endpoint);
      if (res.data.success) {
        const rawData = res.data.data || [];
        // Normalize image_url for direct products
        const normalized = activeCategory === "direct" 
          ? rawData.map(p => ({ ...p, image_url: p.images?.[0] || null }))
          : rawData;
        setProducts(normalized);
      } else {
        setProducts([]);
      }
    } catch (error) {
      toast.error("Failed to load products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setIsEditing(false);
    setCurrentProduct(null);
    setFormData({
      product_name: "",
      product_description: "",
      product_link: "",
      product_price: "",
      product_image: null,
      is_active: true,
      stock: 0,
    });
    setImagePreview(null);
    setShowModal(true);
  };

  const handleOpenEditModal = (product) => {
    setIsEditing(true);
    setCurrentProduct(product);
    setFormData({
      product_name: product.name,
      product_description: product.description || "",
      product_link: product.product_link || "",
      product_price: product.price || "",
      is_active: product.status === "active",
      product_image: null,
      stock: product.stock || 0,
    });
    setImagePreview(product.image_url || null);
    setShowModal(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, product_image: file });
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const data = new FormData();
    data.append("name", sanitizeInputStandard(formData.product_name));
    data.append("description", sanitizeInputStandard(formData.product_description));
    if (activeCategory === "affiliate") {
      data.append("product_link", formData.product_link.trim());
    } else {
      data.append("stock", formData.stock);
    }
    data.append("price", formData.product_price);
    data.append("status", formData.is_active ? "active" : "inactive");
    
    if (formData.product_image !== null) {
      data.append("product_image", formData.product_image);
    }

    try {
      let res;
      const context = activeCategory === "affiliate" ? "product" : "shop";
      const baseEndpoint = activeCategory === "affiliate" ? "/api/auth/affiliate/products" : "/api/auth/products";
      
      if (isEditing) {
        res = await api.patch(
          `${baseEndpoint}/${currentProduct.id || currentProduct.product_id}?context=${context}`,
          data,
          {
            headers: { "Content-Type": "multipart/form-data" },
          },
        );
      } else {
        res = await api.post(`${baseEndpoint}?context=${context}`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      if (res.data.success) {
        toast.success(res.data.message);
        setShowModal(false);
        fetchMyProducts();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (targetId) => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;
    try {
      const baseEndpoint = activeCategory === "affiliate" ? "/api/auth/affiliate/products" : "/api/auth/products";
      const res = await api.delete(`${baseEndpoint}/${targetId}`);
      if (res.data.success) {
        toast.success("Product deleted");
        setProducts((prev) => prev.filter((p) => (p.id || p.product_id) !== targetId));
      }
    } catch (error) {
      toast.error("Failed to delete product");
    }
  };

  // Essential FIX: Use fallback and optional chaining
  const filteredProducts = (products || []).filter((p) => {
    const matchesSearch = (p.name || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesTab =
      activeTab === "all" ||
      (activeTab === "active" && p.status === "active") ||
      (activeTab === "inactive" && p.status === "inactive");
    return matchesSearch && matchesTab;
  });

  if (loading) return <LoadingScreen />;

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-fade-in px-4 md:px-0 pb-20">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-100 dark:border-border-dark">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-xl font-bold tracking-tight text-secondary dark:text-white flex items-center gap-3">
              <ShoppingBag className="w-6 h-6 text-primary" />
              Product Library
            </h1>
            <span className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded font-bold capitalize tracking-[0.1em] border border-primary/20">
              {products.length} Items
            </span>
          </div>
          <p className="text-muted text-[10px] font-bold capitalize tracking-[0.1em]">
            Manage your links, collections, and storefront assets.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex bg-slate-50 dark:bg-slate-800 p-1 rounded-xl border border-slate-100 dark:border-border-dark">
            <button
              onClick={() => setActiveCategory("affiliate")}
              className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${activeCategory === 'affiliate' ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' : 'text-muted'}`}
            >
              Affiliate Links
            </button>
            <button
              onClick={() => setActiveCategory("direct")}
              className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${activeCategory === 'direct' ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' : 'text-muted'}`}
            >
              My Shop
            </button>
          </div>
          <button
            onClick={handleOpenAddModal}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-primary text-white text-[10px] font-bold capitalize tracking-[0.1em] rounded-lg transition-all"
          >
            <Plus className="w-4 h-4" />
            {activeCategory === 'affiliate' ? 'Add New Link' : 'Add New Product'}
          </button>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
        {/* Modern Tabs */}
        <div className="flex items-center bg-white dark:bg-card-dark p-1.5 rounded-lg border border-slate-100 dark:border-border-dark w-full lg:w-auto overflow-x-auto">
          {["all", "active", "inactive"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-lg text-[10px] font-bold capitalize tracking-[0.1em] transition-all whitespace-nowrap ${
                activeTab === tab
                  ? "bg-primary text-white"
                  : "text-muted hover:text-secondary dark:hover:text-white hover:bg-slate-50"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4" />
          <input
            type="text"
            placeholder="Search items by name..."
            className="w-full pl-11 pr-5 py-3.5 bg-white dark:bg-card-dark border border-slate-100 dark:border-border-dark rounded-lg text-xs font-medium outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Grid Content */}
      {filteredProducts.length === 0 ? (
        <div className="py-24 text-center bg-white dark:bg-card-dark rounded-2xl border border-slate-100 dark:border-border-dark shadow-sm">
          <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
            <ShoppingBag className="w-8 h-8 opacity-20" />
          </div>
          <h3 className="text-sm font-bold text-secondary dark:text-white capitalize tracking-[0.1em]">
            No Products Found
          </h3>
          <p className="text-xs text-muted font-medium mt-2 max-w-xs mx-auto px-4">
            Create your first affiliate link to start building your storefront.
          </p>
          <button
            onClick={handleOpenAddModal}
            className="mt-10 px-8 py-3 bg-primary text-white text-[10px] font-bold capitalize tracking-[0.1em] rounded-xl hover:brightness-110 transition-all shadow-sm"
          >
            Launch Builder
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredProducts.map((product) => {
            const productId = product.id || product.product_id;
            return (
            <div
              key={productId}
              className="group flex flex-col bg-white dark:bg-card-dark rounded-2xl overflow-hidden border border-slate-100 dark:border-border-dark hover:shadow-lg transition-all duration-500 relative"
            >
              {/* Image Container */}
              <div className="relative h-60 overflow-hidden bg-slate-50 dark:bg-slate-800">
                {product.image_url ? (
                  <img
                    src={product.image_url.startsWith("http") ? product.image_url : `${API_URL}${product.image_url.startsWith('/') ? product.image_url : '/' + product.image_url}`}
                    className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                    alt={product.name}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-200">
                    <ShoppingBag className="w-12 h-12" />
                  </div>
                )}

                {/* Float Actions */}
                <div className="absolute top-5 right-5 flex gap-2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                  <button
                    onClick={() => handleOpenEditModal(product)}
                    className="p-3 bg-white/90 backdrop-blur-md dark:bg-secondary/90 text-secondary dark:text-white rounded-xl hover:bg-primary hover:text-white transition-all shadow-premium"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(productId)}
                    className="p-3 bg-white/90 backdrop-blur-md dark:bg-secondary/90 text-danger rounded-xl hover:bg-danger hover:text-white transition-all shadow-premium"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Status Badge */}
                {!product.status || product.status !== 'active' ? (
                  <div className="absolute top-5 left-5">
                    <span className="px-3 py-1.5 bg-secondary/80 backdrop-blur-md text-white font-bold text-[8px] rounded-lg uppercase tracking-widest border border-white/10 shadow-lg">
                      Paused
                    </span>
                  </div>
                ) : null}
              </div>

              {/* Info Container */}
              <div className="p-8 flex flex-col flex-1">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest text-muted/50">
                    <Calendar className="w-3 h-3" />{" "}
                    {new Date(product.created_at).toLocaleDateString()}
                  </div>
                  {activeCategory === 'affiliate' && (
                    <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest text-primary">
                      <MousePointer2 className="w-3 h-3" /> {product.clicks || 0}
                    </div>
                  )}
                </div>

                <h3 className="text-sm font-bold text-secondary dark:text-white mb-2 truncate capitalize tracking-tight group-hover:text-primary transition-colors">
                  {product.name}
                </h3>
                <p className="text-[11px] text-muted font-medium mb-8 line-clamp-2 leading-relaxed">
                  {product.description ||
                    "Dynamic content description."}
                </p>

                <div className="mt-auto pt-6 border-t border-slate-50 dark:border-border-dark flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[9px] font-bold text-muted uppercase tracking-widest mb-1">
                      Price
                    </span>
                    <span className="text-lg font-bold text-secondary dark:text-white font-display">
                      {product.price
                        ? `रु ${parseFloat(product.price).toLocaleString()}`
                        : "Free"}
                    </span>
                  </div>
                  {activeCategory === 'affiliate' ? (
                    <a
                      href={product.product_link}
                      target="_blank"
                      rel="noreferrer"
                      className="w-10 h-10 bg-slate-50 dark:bg-slate-800 text-slate-300 hover:text-primary hover:bg-primary/5 transition-all rounded-xl flex items-center justify-center"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <div className="flex flex-col items-end">
                      <span className="text-[9px] font-bold text-muted uppercase tracking-widest mb-1">
                        Stock
                      </span>
                      <span className={`text-xs font-bold ${product.stock > 0 ? 'text-success' : 'text-danger'}`}>
                        {product.stock} Units
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )})}
        </div>
      )}
      {/* Premium Builder Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-secondary/40 backdrop-blur-md animate-fade-in"
            onClick={() => setShowModal(false)}
          ></div>
          <div className="relative w-full max-w-2xl bg-white dark:bg-card-dark rounded-2xl shadow-xl overflow-hidden animate-slide-up">
            <div className="px-10 py-8 border-b border-slate-50 dark:border-border-dark flex items-center justify-between bg-slate-50/20 dark:bg-slate-800/20">
              <div>
                <h2 className="text-xl font-bold text-secondary dark:text-white uppercase tracking-tight">
                  {isEditing ? "Modify Product" : (activeCategory === 'affiliate' ? "New Affiliate Card" : "New Shop Item")}
                </h2>
                <p className="text-xxs font-bold text-muted uppercase tracking-widest mt-1">
                  Configure your {activeCategory === 'affiliate' ? 'storefront asset' : 'shop product'}.
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2.5 bg-white dark:bg-slate-800 text-slate-300 hover:text-secondary rounded-xl transition-all border border-slate-100 dark:border-slate-800 shadow-sm"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={handleSubmit}
              className="p-6 sm:p-10 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Visual Identity Upload */}
                <div className="md:col-span-2">
                  <label className="block text-xxs font-bold text-muted uppercase tracking-[0.2em] mb-4">
                    Product Visual Identity
                  </label>
                  <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8 p-6 sm:p-8 bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-border-dark">
                    <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-xl bg-white dark:bg-slate-900 overflow-hidden border border-slate-100 dark:border-border-dark flex items-center justify-center text-slate-300 relative group shadow-sm shrink-0">
                      {imagePreview ? (
                        <img
                          src={imagePreview.startsWith('data:') || imagePreview.startsWith('http') ? imagePreview : `${API_URL}${imagePreview.startsWith('/') ? imagePreview : '/' + imagePreview}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Upload className="w-6 h-6 sm:w-8 sm:h-8 opacity-20" />
                      )}
                      <label className="absolute inset-0 flex items-center justify-center bg-secondary/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white text-[9px] font-bold uppercase tracking-widest">
                        Replace
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={handleFileChange}
                        />
                      </label>
                    </div>
                    <div className="text-center sm:text-left">
                      <h4 className="text-xs font-bold text-secondary dark:text-white mb-2">
                        High-Resolution Image
                      </h4>
                      <p className="text-[10px] text-muted font-medium leading-relaxed mb-4 max-w-[200px]">
                        JPG or PNG. SQUARE ratio recommended.
                      </p>
                      <label className="inline-block px-5 py-2 bg-white dark:bg-slate-800 text-secondary dark:text-white text-[10px] font-bold uppercase tracking-widest rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 transition-all cursor-pointer shadow-sm">
                        Upload Image
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={handleFileChange}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Primary Fields */}
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-widest">
                    Display Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Product title"
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50/50 dark:bg-slate-800/50 text-xs font-medium border border-transparent focus:border-primary/30 outline-none transition-all"
                    value={formData.product_name}
                    onChange={(e) =>
                      setFormData({ ...formData, product_name: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-widest">
                    Price (NPR)
                  </label>
                  <input
                    type="number"
                    placeholder="Auto-converted"
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50/50 dark:bg-slate-800/50 text-xs font-medium border border-transparent focus:border-primary/30 outline-none transition-all"
                    value={formData.product_price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        product_price: e.target.value,
                      })
                    }
                  />
                </div>

                {activeCategory === 'affiliate' ? (
                  <div className="md:col-span-2 space-y-3">
                    <label className="text-[10px] font-bold text-muted uppercase tracking-widest">
                      Affiliate / Deep Link *
                    </label>
                    <div className="relative">
                      <Link2 className="absolute left-5 top-1/2 -translate-y-1/2 text-primary w-4 h-4" />
                      <input
                        type="url"
                        required
                        placeholder="https://daraz.com.np/products/..."
                        className="w-full pl-12 pr-6 py-4 rounded-2xl bg-slate-50/50 dark:bg-slate-800/50 text-xs font-medium border border-transparent focus:border-primary/30 outline-none transition-all"
                        value={formData.product_link}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            product_link: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-muted uppercase tracking-widest">
                      In-Stock Quantity *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="Units available"
                      className="w-full px-6 py-4 rounded-2xl bg-slate-50/50 dark:bg-slate-800/50 text-xs font-medium border border-transparent focus:border-primary/30 outline-none transition-all"
                      value={formData.stock}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          stock: e.target.value,
                        })
                      }
                    />
                  </div>
                )}

                <div className="md:col-span-2 space-y-3">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-widest">
                    Summary description
                  </label>
                  <textarea
                    rows="3"
                    placeholder="Short summary for your storefront..."
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50/50 dark:bg-slate-800/50 text-xs font-medium border border-transparent focus:border-primary/30 outline-none transition-all resize-none"
                    value={formData.product_description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        product_description: e.target.value,
                      })
                    }
                  ></textarea>
                </div>

                {/* Status Toggle */}
                <div className="md:col-span-2 flex items-center justify-between p-6 bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-border-dark">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${formData.is_active ? "bg-success/10 text-success" : "bg-slate-200 text-slate-400"}`}
                    >
                      <Check className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-secondary dark:text-white uppercase tracking-tight">
                        Active Deployment
                      </h4>
                      <p className="text-[9px] text-muted font-bold uppercase tracking-widest mt-0.5">
                        Visible on your public storefront profile.
                      </p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={formData.is_active}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          is_active: e.target.checked,
                        })
                      }
                    />
                    <div className="w-12 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>

              {/* Form Actions */}
              <div className="pt-6 flex gap-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-4 bg-slate-50 dark:bg-slate-800 text-muted font-bold text-xs uppercase tracking-widest rounded-2xl hover:bg-slate-100 transition-all border border-slate-100 dark:border-border-dark"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-[2] py-4 bg-primary text-white font-bold text-xs uppercase tracking-[0.2em] rounded-2xl shadow-premium hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-3 group"
                >
                  {saving ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  ) : (
                    <>
                      {isEditing ? "Apply Updates" : "Publish to Profile"}
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AffiliateProducts;
