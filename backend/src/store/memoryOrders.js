import { randomUUID } from "crypto";

let orders = [];

export const resetMemoryOrders = () => {
  orders = [];
};

export const createMemoryOrder = (data) => {
  const now = new Date();
  const order = {
    _id: randomUUID(),
    ...data,
    createdAt: now,
    updatedAt: now
  };
  orders.unshift(order);
  return order;
};

export const listMemoryOrders = ({ status, search }) => {
  const normalizedSearch = (search || "").toString().trim().toLowerCase();

  return orders.filter((o) => {
    if (status && o.status !== status) return false;
    if (!normalizedSearch) return true;

    return (
      o.customerName.toLowerCase().includes(normalizedSearch) ||
      o.phoneNumber.toLowerCase().includes(normalizedSearch)
    );
  });
};

export const updateMemoryOrderStatus = ({ id, status }) => {
  const idx = orders.findIndex((o) => o._id === id);
  if (idx === -1) return null;
  orders[idx] = { ...orders[idx], status, updatedAt: new Date() };
  return orders[idx];
};

export const getMemoryDashboard = () => {
  const ordersPerStatus = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalBillAmount || 0), 0);

  return {
    totalOrders: orders.length,
    totalRevenue,
    ordersPerStatus
  };
};
