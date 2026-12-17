import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";

const app = express();
const PORT = 3000;

// req.user object type declaration
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
      };
    }
  }
}

// Mock authentication middleware
const mockAuth = (req: Request, res: Response, next: NextFunction) => {
  // check for user_id in header
  const userId = req.headers["x-user-id"] || `anonymous`;

  // attach user object into request
  req.user = {
    id: userId as string,
  };

  next();
};

const limiter = rateLimit({
  limit: 3,
  windowMs: 10 * 1000,
  message: "Too many requests, please try again later",
  standardHeaders: true, // defaults to false
  legacyHeaders: false, // defaults to true
  // keyGenerator is a function that accepts the Express's request and response objects
  keyGenerator: (req, _) => {
    return ipKeyGenerator(req.user!.id);
  },
});

app.get("/api/data", mockAuth, limiter, (req, res) => {
  res.json({
    timestamp: new Date().toLocaleTimeString(),
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
