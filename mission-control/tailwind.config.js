/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Light mode
        background: "#F4F5F7",
        card: "#FFFFFF",
        primary: "#1A1A2E",
        secondary: "#6B7280",
        accent: "#4F46E5",
        gold: "#D4AF37",
        'green-status': "#22C55E",
        // Dark mode rich palette
        'dark-bg': "#0D0D14",
        'dark-surface': "#12121E",
        'dark-card': "#1A1A2E",
        'dark-border': "#2A2A45",
        'dark-muted': "#8B8FA8",
        'dark-accent': "#6366F1",
        'indigo-vivid': "#4F46E5",
        'purple-vivid': "#7C3AED",
        'violet-glow': "#8B5CF6",
      },
      fontFamily: {
        mission: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.12), 0 2px 4px rgba(0,0,0,0.06)',
        'dark-card': '0 1px 3px rgba(0,0,0,0.4)',
        'dark-card-hover': '0 4px 16px rgba(79,70,229,0.15)',
      }
    },
  },
  plugins: [],
}
