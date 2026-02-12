import index from "./index.html";
import { serve } from "bun";

const server = serve({
  port: 5173,
  routes: {
    "/*": index,
  },
  development: process.env.NODE_ENV !== "production",
});

console.log(`🚀 Server running at ${server.url}`);
