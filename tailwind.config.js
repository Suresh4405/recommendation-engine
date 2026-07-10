/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#14181F",
        paper: "#FDFDFC",
        muted: "#6B7280",
        line: "#E7E5E0",
        accent: {
          DEFAULT: "#2952FF",
          hover: "#1E3FD1",
        },
        coral: {
          DEFAULT: "#E8543D",
          light: "#FDECE9",
        },
        success: {
          DEFAULT: "#1F9D68",
          light: "#E7F6EF",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      borderRadius: {
        card: "14px",
      },
    },
  },
  plugins: [],
};
