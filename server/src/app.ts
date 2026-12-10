import express, { type ErrorRequestHandler } from "express";
import authRouter from "./routes/auth.js";
import reviewsRouter from "./routes/reviews.js";
import { requireTrustedProxy } from "./middleware/proxy.js";

export const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(express.json({ limit: "1mb" }));

app.get(["/", "/health", "/api/health"], (_request, response) => {
  response.json({
    status: "ok",
    service: "acamms-lodge-api",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api", requireTrustedProxy);
app.use("/api/auth", authRouter);
app.use("/api/reviews", reviewsRouter);

app.use((_request, response) => {
  response.status(404).json({
    success: false,
    message: "Endpoint not found",
  });
});

const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  console.error("Unhandled API error:", error);
  response.status(500).json({
    success: false,
    message: "An unexpected server error occurred",
  });
};

app.use(errorHandler);
