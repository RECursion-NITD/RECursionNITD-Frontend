/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#060913",
        surface: "#060913",
        surfaceVariant: "#060913",
        outline: "#58CDFF",
        primary: "#58CDFF",
        onSurface: "#F8FAFC",
        secondary: "#060913",
        accent: "#F8FAFC",
        tertiary: "rgba(88, 205, 255, 0.14)",
        onSecondary: "#F8FAFC",
        onPrimary: "#04111D",
        codeSnippet: "#0D1322",
      },
      borderRadius: {
        classic: "12px",
      },
    },
    screens: {
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
      "900px": "900px",
      "max-900": { max: "899px" },
      "max-570": { max: "570px" },
      "max-400": { max: "400px" },
    },
    fontFamily: {
      head: ["Montserrat", "Roboto", "sans-serif"],
      sub: ["Merriweather", "serif"],
      alt: ["Montserrat", "sans-serif"],
      mulish: ["Mulish", "sans-serif"],
      poppins: ["Poppins", "sans-serif"],
    },
  },
  plugins: [],
};
