import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import logo from "/icon_logo.png";

const Footer = ({ scrollToSection }) => {
  return (
    <footer className="bg-white dark:bg-card-dark border-t border-border-light dark:border-border-dark py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          {/* Company Info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <img
                  src={logo}
                  alt="Logo"
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
              <span className="text-sm font-bold text-secondary dark:text-white uppercase tracking-tight font-display">
                Affiliate Nepal
              </span>
            </Link>
            <p className="text-xs text-muted leading-relaxed max-w-xs">
              Empowering Nepali creators to build successful affiliate
              businesses with simple, powerful tools.
            </p>
            <div className="flex items-center gap-2 text-[10px] font-bold text-primary uppercase tracking-widest">
              <MapPin className="w-3.5 h-3.5" />
              <span>Made in Nepal 🇳🇵</span>
            </div>
          </div>

          {[
            {
              title: "Product",
              links: [
                { label: "Features", onClick: () => scrollToSection("features") },
                { label: "Pricing", onClick: () => scrollToSection("pricing") },
                { label: "Login", to: "/login" },
                { label: "Sign Up", to: "/register" },
              ]
            },
            {
              title: "Company",
              links: [
                { label: "About Us", to: "/about" },
                { label: "Contact", to: "/contact" },
                { label: "Blog", to: "/blog" },
              ]
            },
            {
              title: "Legal",
              links: [
                { label: "Privacy Policy", to: "/privacy" },
                { label: "Terms of Service", to: "/terms" },
                { label: "Cookie Policy", to: "/cookies" },
              ]
            }
          ].map((col, i) => (
            <div key={i}>
              <h4 className="text-xxs font-bold text-secondary dark:text-white uppercase tracking-[2px] mb-5">
                {col.title}
              </h4>
              <ul className="space-y-3">
                {col.links.map((link, j) => (
                  <li key={j}>
                    {link.to ? (
                      <Link to={link.to} className="text-muted hover:text-primary transition-colors text-xs font-medium">
                        {link.label}
                      </Link>
                    ) : (
                      <button onClick={link.onClick} className="text-muted hover:text-primary transition-colors text-xs font-medium">
                        {link.label}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-border-light dark:border-border-dark flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[10px] text-muted font-bold uppercase tracking-wider">
            © 2026 Affiliate Nepal. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            {["facebook", "instagram", "twitter"].map((social, i) => (
              <a
                key={i}
                href={`https://${social}.com`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted hover:text-primary transition-colors"
                aria-label={social}
              >
                {social === "facebook" && <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>}
                {social === "instagram" && <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" /></svg>}
                {social === "twitter" && <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" /></svg>}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
