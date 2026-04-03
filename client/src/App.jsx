import { useEffect } from "react";
import {
  Routes,
  Route,
  useLocation,
  Navigate,
  useOutletContext,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import "./App.css";

// Auth Pages
import Login from "./pages/auth/login";
import Register from "./pages/auth/register";
import ResetPassword from "./pages/auth/reset_password";
import LandingPage from "./pages/home/homepage";
import SupportPage from "./pages/home/support";
import SubscriptionPayment from "./pages/home/subscriptions_payment";
import ProfilePage from "./pages/home/profile_page";
import ProductDetails from "./pages/home/ProductDetails";
import Checkout from "./pages/home/checkout";
import TrackOrder from "./pages/home/TrackOrder";
import RedirectPage from "./pages/home/RedirectPage";
import NotFound from "./pages/error/NotFound";
import AccountStatus from "./pages/home/AccountStatus";

// Admin Dashboard Pages
import AdminDashboard from "./pages/dashboard/admin/admindashboard";
import AdminSettings from "./pages/dashboard/admin/settings";
import UserControl from "./pages/dashboard/admin/usercontrol";
import PlanControl from "./pages/dashboard/admin/plancontrol";
import BannerControl from "./pages/dashboard/admin/BannerControl";
import Marketing from "./pages/dashboard/admin/Marketing";

// Client Dashboard Pages
import ClientDashboard from "./pages/dashboard/client/clientdashboard";
import ClientSettings from "./pages/dashboard/client/settings";
import AffiliateProducts from "./pages/dashboard/client/products";
import Analytics from "./pages/dashboard/client/analytics";
import AffiliateLinks from "./pages/dashboard/client/affiliate_links";
import Orders from "./pages/dashboard/client/Orders";
import MySubscription from "./pages/dashboard/client/MySubscription";

// Shared Pages
import Notifications from "./pages/dashboard/notifications";
import Messages from "./pages/dashboard/Messages";

// Placeholders for upcoming pages
import {
  Chat,
} from "./pages/dashboard/Placeholders";

// Layout
import DashboardLayout from "./components/dashboard/DashboardLayout";

// Protected Route Wrapper
import {
  Protected_User,
  Protected_Admin,
  AdminOnly,
  ClientOnly,
  Public_Route,
} from "./utils/auth_check";

// Role-based Index Redirect (Decides where to send the user after /dashboard)
const RoleBasedRedirect = () => {
  const user = useOutletContext();
  if (!user) return <Navigate to="/login" replace />;
  
  if (user.role === "admin") return <Navigate to="/dashboard/admin" replace />;
  return <Navigate to="/dashboard/client" replace />;
};

function App() {
  const location = useLocation();

  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
        }
      });
    }, observerOptions);

    const targets = document.querySelectorAll(
      ".animate-on-scroll, .fade-in-viewport, .scale-in-viewport",
    );
    targets.forEach((target) => observer.observe(target));

    return () => observer.disconnect();
  }, [location.pathname]); // Re-run when route changes

  return (
    <>
      <Toaster
        position="top-center"
        reverseOrder={false}
        toastOptions={{
          style: {
            borderRadius: "1.5rem",
            fontWeight: "700",
            fontSize: "0.8rem",
            letterSpacing: "0.05em",
          },
        }}
      />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />

        <Route element={<Public_Route />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>
        <Route path="/support" element={<SupportPage />} />
        <Route path="/profile/:slug" element={<ProfilePage />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/track-order" element={<TrackOrder />} />
        <Route path="/l/:token" element={<RedirectPage />} />
        <Route path="/account-status" element={<AccountStatus />} />

        {/* Protected Dashboard Routes */}
        <Route element={<Protected_User />}>
          <Route path="/payment" element={<SubscriptionPayment />} />

          <Route path="/dashboard" element={<DashboardLayout />}>
            {/* Page responsible for checking role and redirecting to admin or client dashboards */}
            <Route index element={<RoleBasedRedirect />} />

            {/* Shared Dashboard Sub-modules */}
            <Route path="notifications" element={<Notifications />} />
            <Route path="chat" element={<Messages />} />
            <Route path="track-my-order" element={<TrackOrder />} />

            {/* Client-Specific Modules */}
            <Route element={<ClientOnly />}>
              <Route path="client" element={<ClientDashboard />} />
              <Route path="client/settings" element={<ClientSettings />} />
              <Route path="products" element={<AffiliateProducts />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="affiliate/links" element={<AffiliateLinks />} />
              <Route path="orders" element={<Orders />} />
              <Route path="client/subscription" element={<MySubscription />} />
            </Route>

            {/* Admin-Specific Modules */}
            <Route element={<AdminOnly />}>
              <Route path="admin" element={<AdminDashboard />} />
              <Route path="admin/settings" element={<AdminSettings />} />
              <Route path="admin/users" element={<UserControl />} />
              <Route path="admin/plans" element={<PlanControl />} />
              <Route path="admin/ads&banner" element={<BannerControl />} />
              <Route path="admin/marketing" element={<Marketing />} />
            </Route>
          </Route>
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
