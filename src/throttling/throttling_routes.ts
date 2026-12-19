import { Router } from "express";
import { slowDown } from "express-slow-down";
import { limiter } from "../utils/limiter.js";

const router = Router();

const throttle = slowDown({
  windowMs: 10 * 1000,
  delayAfter: 3,
  delayMs: (hits) => {
    console.log(hits);
    // return hits * hits * 1000; // exponential delay
    return (
      (hits - 3) ** 2 * 1000
    ); /* req 4: 1 sec, req 5: 4 sec, req 6: 9 sec after arrival and so on*/
  },
});

// throttled endpoint with rate limiter
router.get(`/`, throttle, limiter, (_, res) => {
  res.json({
    timestamp: new Date().toLocaleTimeString(),
  });
});

export const ThrottlingRoutes = router;
