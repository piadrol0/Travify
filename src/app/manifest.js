export default function manifest() {
  return {
    name: "Travify",
    short_name: "Travify",
    description: "Explore the world with Travify.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#143d81",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
