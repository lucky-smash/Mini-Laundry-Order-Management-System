import Order from "../models/Order.js";
import { GARMENT_PRICING, ORDER_STATUSES } from "../constants/pricing.js";
import {
  createMemoryOrder,
  getMemoryDashboard,
  listMemoryOrders,
  updateMemoryOrderStatus
} from "../store/memoryOrders.js";

const isMemoryMode = (req) => req.app?.locals?.storageMode === "memory";

const generateOrderId = () => {
  const timestampPart = Date.now().toString().slice(-6);
  const randomPart = Math.floor(Math.random() * 900 + 100);
  return `ORD-${timestampPart}${randomPart}`;
};

const mapGarmentsWithPricing = (garments = []) => {
  return garments.map((item) => {
    const garmentType = item.garmentType?.trim();
    const quantity = Number(item.quantity);
    const configuredPrice = GARMENT_PRICING[garmentType];

    if (!garmentType || !Number.isFinite(quantity) || quantity <= 0) {
      throw new Error("Each garment must include valid garmentType and quantity");
    }
    if (!configuredPrice) {
      throw new Error(`Unsupported garment type: ${garmentType}`);
    }

    return {
      garmentType,
      quantity,
      unitPrice: configuredPrice,
      lineTotal: configuredPrice * quantity
    };
  });
};

export const createOrder = async (req, res) => {
  try {
    const { customerName, phoneNumber, garments, estimatedDeliveryDate } = req.body;

    if (!customerName || !phoneNumber) {
      return res.status(400).json({ message: "customerName and phoneNumber are required" });
    }

    const pricedGarments = mapGarmentsWithPricing(garments);
    const totalBillAmount = pricedGarments.reduce((acc, item) => acc + item.lineTotal, 0);

    const baseOrder = {
      orderId: generateOrderId(),
      customerName: customerName.trim(),
      phoneNumber: phoneNumber.trim(),
      garments: pricedGarments,
      totalBillAmount,
      estimatedDeliveryDate: estimatedDeliveryDate || null
    };

    const order = isMemoryMode(req) ? createMemoryOrder({ ...baseOrder, status: "RECEIVED" }) : await Order.create(baseOrder);

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getOrders = async (req, res) => {
  try {
    const { status, search } = req.query;
    if (isMemoryMode(req)) {
      if (status && !ORDER_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Invalid status filter" });
      }
      const data = listMemoryOrders({ status: status || "", search: search || "" });
      return res.json(data);
    }

    const query = {};

    if (status) {
      if (!ORDER_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Invalid status filter" });
      }
      query.status = status;
    }

    if (search) {
      query.$or = [
        { customerName: { $regex: search, $options: "i" } },
        { phoneNumber: { $regex: search, $options: "i" } }
      ];
    }

    const orders = await Order.find(query).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    if (isMemoryMode(req)) {
      const updated = updateMemoryOrderStatus({ id: req.params.id, status });
      if (!updated) return res.status(404).json({ message: "Order not found" });
      return res.json(updated);
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getDashboardStats = async (_req, res) => {
  try {
    if (_req.app?.locals?.storageMode === "memory") {
      const mem = getMemoryDashboard();
      return res.json({
        totalOrders: mem.totalOrders,
        totalRevenue: mem.totalRevenue,
        ordersPerStatus: {
          RECEIVED: mem.ordersPerStatus.RECEIVED || 0,
          PROCESSING: mem.ordersPerStatus.PROCESSING || 0,
          READY: mem.ordersPerStatus.READY || 0,
          DELIVERED: mem.ordersPerStatus.DELIVERED || 0
        },
        garmentPricing: GARMENT_PRICING
      });
    }

    const [stats] = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: "$totalBillAmount" },
          received: {
            $sum: { $cond: [{ $eq: ["$status", "RECEIVED"] }, 1, 0] }
          },
          processing: {
            $sum: { $cond: [{ $eq: ["$status", "PROCESSING"] }, 1, 0] }
          },
          ready: {
            $sum: { $cond: [{ $eq: ["$status", "READY"] }, 1, 0] }
          },
          delivered: {
            $sum: { $cond: [{ $eq: ["$status", "DELIVERED"] }, 1, 0] }
          }
        }
      }
    ]);

    res.json({
      totalOrders: stats?.totalOrders || 0,
      totalRevenue: stats?.totalRevenue || 0,
      ordersPerStatus: {
        RECEIVED: stats?.received || 0,
        PROCESSING: stats?.processing || 0,
        READY: stats?.ready || 0,
        DELIVERED: stats?.delivered || 0
      },
      garmentPricing: GARMENT_PRICING
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
