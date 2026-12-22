const express = require("express");
const { createOrder, getOrders, updateOrderStatus, getAdminStatistics } = require("../controllers/order.controller");
const protect = require("../middleware/protect.middleware");
const checkEmployee = require("../middleware/staff.middleware");
const checkAdmin = require("../middleware/admin.middleware");

const orderRouter = express.Router();

orderRouter.use(protect);
orderRouter.post("/", createOrder);
orderRouter.get("/", getOrders);
orderRouter.get("/statistics", checkAdmin, getAdminStatistics);
orderRouter.patch("/:id/status", checkEmployee, updateOrderStatus);

module.exports = orderRouter;
