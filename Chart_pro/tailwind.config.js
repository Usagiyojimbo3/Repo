module.exports = {
  content: ["./src/**/*.{html,js,ts,jsx,tsx}"],
  corePlugins: { preflight: true },
  theme: {
    extend: {
      colors: {
        "sunrisetext-grey": "var(--sunrisetext-grey)",
        "system-grey": "var(--system-grey)",
      },
      fontFamily: { "s-button": "var(--s-button-font-family)" },
      boxShadow: { "small-drop": "var(--small-drop)" },
    },
  },
  plugins: [],
};
