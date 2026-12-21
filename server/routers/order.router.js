const express = require("express");
const { createOrder, getOrders, updateOrderStatus } = require("../controllers/order.controller");
const protect = require("../middleware/protect.middleware");
const checkEmployee = require("../middleware/staff.middleware");

const orderRouter = express.Router();

orderRouter.use(protect);
orderRouter.post("/", createOrder);
orderRouter.get("/", getOrders);
orderRouter.patch("/:id/status", checkEmployee, updateOrderStatus);

module.exports = orderRouter;