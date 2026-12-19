import express from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { ThrottlingRoutes } from "./throttling/throttling_routes.js";
import { getUserTier } from "./utils.js";

export const app = express();
const PORT = 3000;

const limiter = rateLimit({
  limit: (req) => {
    const tier = getUserTier(req.headers[`x-api-key`] as string);
    return tier === "enterprise" ? 10 : tier === "pro" ? 5 : 3;
  },
  windowMs: 10 * 1000,
  message: "Too many requests, please try again later",
  standardHeaders: true, // defaults to false
  legacyHeaders: false, // defaults to true
  // keyGenerator is a function that accepts the Express's request and response objects
  keyGenerator: (req, _) => {
    return ipKeyGenerator(req.headers[`x-api-key`] as string);
  },
});

app.get("/api/data", limiter, (req, res) => {
  res.json({
    timestamp: new Date().toLocaleTimeString(),
  });
});

app.use("/api/throttling", ThrottlingRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
