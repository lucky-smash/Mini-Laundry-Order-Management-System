import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import orderRoutes from "./routes/orderRoutes.js";
import { GARMENT_PRICING, ORDER_STATUSES } from "./constants/pricing.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.locals.storageMode = "mongo";

app.get("/", (_req, res) => {
  res.json({ message: "Laundry API is running" });
});

app.get("/api/meta", (_req, res) => {
  res.json({ garmentPricing: GARMENT_PRICING, orderStatuses: ORDER_STATUSES });
});

app.use("/api/orders", orderRoutes);

connectDB().then(({ mode }) => {
  app.locals.storageMode = mode;
  app.listen(PORT, () => {
    console.log(`Server started on port ${PORT} (storage: ${mode})`);
  });
});
