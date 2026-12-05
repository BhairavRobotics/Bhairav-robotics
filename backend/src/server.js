import "dotenv/config";
import express from "express";
import cors from "cors";
import dns from "node:dns";
import path from "node:path";
import { fileURLToPath } from "node:url";

import applicationRoutes from "./routes/applicationRoutes.js";
import errorHandler from "./middleware/errorHandler.js";

dns.setDefaultResultOrder("ipv4first");

const app = express();
const PORT = process.env.PORT || 3001;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDist = path.resolve(__dirname, "../../frontend/dist");

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", applicationRoutes);

// Keep unknown API requests from returning the React page.
app.use("/api", (req, res) => {
  res.status(404).json({ message: "API route not found" });
});

// Serve the production React build.
app.use(express.static(frontendDist));

// Support React Router pages, including browser refresh.
app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(frontendDist, "index.html"));
});

app.use(errorHandler);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server listening on port ${PORT}`);
});
