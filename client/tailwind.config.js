/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "primary": "#4F46E5",
        "primary-hover": "#4338CA",
        "primary-light": "#E0E7FF",
        "secondary": "#1E293B",
        "accent": "#F59E0B",
        "background-light": "#F8FAFC",
        "background-dark": "#0B0F1A",
        "card-light": "#FFFFFF",
        "card-dark": "#161E2E",
        "text-light": "#334155",
        "text-dark": "#F1F5F9",
        "border-light": "#E2E8F0",
        "border-dark": "#1F2937",
        "muted": "#64748B",
        "success": "#10B981",
        "danger": "#EF4444",
        "warning": "#F59E0B",
        "info": "#3B82F6",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Outfit", "sans-serif"],
      },
      fontSize: {
        'xxs': '0.625rem', // 10px
        'xs': '0.75rem',    // 12px
        'sm': '0.8125rem', // 13px
        'base': '0.875rem',  // 14px
        'lg': '1rem',       // 16px
        'xl': '1.125rem',   // 18px
        '2xl': '1.25rem',   // 20px
        '3xl': '1.5rem',    // 24px
      },
      borderRadius: {
        "md": "0.375rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        "sm": "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
        "soft": "0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)",
        "premium": "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-out forwards",
        "slide-up": "slideUp 0.4s ease-out forwards",
        "bar-1": "bar-grow 1s ease-in-out infinite",
        "bar-2": "bar-grow 1s ease-in-out 0.1s infinite",
        "bar-3": "bar-grow 1s ease-in-out 0.2s infinite",
        "bar-4": "bar-grow 1s ease-in-out 0.3s infinite",
        "bar-5": "bar-grow 1s ease-in-out 0.4s infinite",
        "bar-6": "bar-grow 1s ease-in-out 0.5s infinite",
      },
      keyframes: {
        "bar-grow": {
          "0%, 100%": { height: "20%" },
          "50%": { height: "100%" },
        },
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 }
        },
        slideUp: {
          "0%": { transform: "translateY(10px)", opacity: 0 },
          "100%": { transform: "translateY(0)", opacity: 1 }
        },
      },
    },
  },
  plugins: [],
}

