import express from "express";
import {
  createOrder,
  getDashboardStats,
  getOrders,
  updateOrderStatus
} from "../controllers/orderController.js";

const router = express.Router();

router.route("/").get(getOrders).post(createOrder);
router.route("/dashboard").get(getDashboardStats);
router.route("/:id/status").patch(updateOrderStatus);

export default router;
