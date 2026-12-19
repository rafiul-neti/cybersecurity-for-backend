import { Router } from "express";
import { slowDown } from "express-slow-down";

const router = Router();

const throttle = slowDown({
  windowMs: 10 * 1000,
  delayAfter: 2,
  delayMs: () => 5000,
});

router.get(`/`, throttle, (_, res) => {
  res.json({
    timestamp: new Date().toLocaleTimeString(),
  });
});

export const ThrottlingRoutes = router;
