import express from "express";
import { ThrottlingRoutes } from "./throttling/throttling_routes.js";
import { limiter } from "./utils/limiter.js";

export const app = express();
const PORT = 3000;

app.get("/api/data", limiter, (req, res) => {
  res.json({
    timestamp: new Date().toLocaleTimeString(),
  });
});

app.use("/api/throttling", ThrottlingRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
