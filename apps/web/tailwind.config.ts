import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        // BAZ brand colors from the prototype
        green: {
          DEFAULT: "#157347",
          dark: "#0E5334"
        },
        yellow: {
          DEFAULT: "#F5C518"
        },
        red: {
          DEFAULT: "#D62828"
        },
        cream: {
          DEFAULT: "#FBF7F1"
        },
        ink: {
          DEFAULT: "#12241A"
        }
      },
      fontFamily: {
        sans: ["var(--font-manrope)", "system-ui", "sans-serif"],
        ethio: ["var(--font-noto-ethiopic)", "system-ui", "sans-serif"]
      },
      borderRadius: {
        "radius-sm": "10px",
        "radius-md": "16px",
        "radius-lg": "22px",
        "radius-xl": "28px"
      },
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem"
      }
    }
  },
  plugins: []
};

export default config;
