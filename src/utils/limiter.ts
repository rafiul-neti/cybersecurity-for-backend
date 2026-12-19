import { rateLimit } from "express-rate-limit";

export const limiter = rateLimit({
  limit: 7,
  windowMs: 30 * 1000,
  message: "Too many requests, please try again later",
  standardHeaders: true, // defaults to false
  legacyHeaders: false, // defaults to true
});