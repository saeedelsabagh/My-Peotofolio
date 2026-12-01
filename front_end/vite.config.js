import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const target = env.PORTFOLIO_BACKEND_URL || "http://127.0.0.1:8080";
  const proxy = {
    "^/api(?:/|$)": { target, changeOrigin: true },
    "^/uploads(?:/|$)": { target, changeOrigin: true },
  };

  return { server: { proxy }, preview: { proxy } };
});
