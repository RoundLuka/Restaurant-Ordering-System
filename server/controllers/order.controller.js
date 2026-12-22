const mongoose = require("mongoose");
const Order = require("../models/orders.model");
const Product = require("../models/product.model");
const User = require("../models/user.model");

const createOrder = async (req, res, next) => {
    try {
        const { items } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                status: "fail",
                message: "An order must contain at least one item"
            });
        }

        const orderItems = [];

        for (const item of items) {
            if (
                !item ||
                !mongoose.isValidObjectId(item.productId) ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1
            ) {
                return res.status(400).json({
                    status: "fail",
                    message: "Each item needs a product ID and a positive quantity"
                });
            }

            const product = await Product.findById(item.productId);

            if (!product) {
                return res.status(404).json({
                    status: "fail",
                    message: "A product in this order could not be found"
                });
            }

            if (product.inStock === false) {
                return res.status(400).json({
                    status: "fail",
                    message: `${product.name} is not available`
                });
            }

            orderItems.push({
                product: product._id,
                name: product.name,
                quantity: item.quantity,
                unitPrice: product.price
            });
        }

        const total = orderItems.reduce(
            (sum, item) => sum + item.quantity * item.unitPrice,
            0
        );

        const order = await Order.create({
            customer: req.userId,
            items: orderItems,
            total
        });

        res.status(201).json({
            status: "success",
            message: "Order placed successfully",
            order
        });
    } catch (err) {
        next(err);
    }
};

const getOrders = async (req, res, next) => {
    try {
        let orders;

        if (req.user.role === "Employee" || req.user.role === "Admin") {
            orders = await Order.find().populate("customer", "username email").sort({ createdAt: -1 });
        } else {
            orders = await Order.find({ customer: req.userId }).populate("customer", "username email").sort({ createdAt: -1 });
        }

        res.status(200).json({
            status: "success",
            message: "Orders retrieved successfully",
            orders
        });
    } catch (err) {
        next(err);
    }
};

const updateOrderStatus = async (req, res, next) => {
    try {
        const orderId = req.params.id;
        const { status } = req.body;

        if (!mongoose.isValidObjectId(orderId)) {
            return res.status(400).json({
                status: "fail",
                message: "Invalid order ID"
            });
        }

        if (!["Pending", "Rejected", "Completed"].includes(status)) {
            return res.status(400).json({
                status: "fail",
                message: "Choose Pending, Rejected or Completed"
            });
        }

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                status: "fail",
                message: "Order not found"
            });
        }

        const canAcceptOrReject = order.status === "Awaiting Approval" &&
            (status === "Pending" || status === "Rejected");
        const canComplete = order.status === "Pending" && status === "Completed";

        if (!canAcceptOrReject && !canComplete) {
            return res.status(400).json({
                status: "fail",
                message: `Order cannot be changed from ${order.status} to ${status}`
            });
        }

        order.status = status;
        await order.save();

        res.status(200).json({
            status: "success",
            message: "Order status updated successfully",
            order
        });
    } catch (err) {
        next(err);
    }
};

const getAdminStatistics = async (req, res, next) => {
    try {
        const startDate = new Date();

        startDate.setUTCHours(0, 0, 0, 0);
        startDate.setUTCDate(startDate.getUTCDate() - 6);

        const [customerCount, orderCount, completedIncome, statusRows, dailyRows] = await Promise.all([
            User.countDocuments({
                role: 'Customer'
            }),
            Order.countDocuments(),
            Order.aggregate([
                {
                    $match: {
                        status: 'Completed'
                    }
                },
                {
                    $group: {
                        _id: null,
                        total: {
                            $sum: '$total'
                        }
                    }
                }
            ]),
            Order.aggregate([
                {
                    $group: {
                        _id: '$status',
                        count: {
                            $sum: 1
                        }
                    }
                }
            ]),
            Order.aggregate([
                {
                    $match: {
                        createdAt: {
                            $gte: startDate
                        }
                    }
                },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: '%Y-%m-%d',
                                date: '$createdAt',
                                timezone: 'UTC'
                            }
                        },
                        orders: {
                            $sum: 1
                        },
                        income: {
                            $sum: {
                                $cond: [
                                    {
                                        $eq: ['$status', 'Completed']
                                    },
                                    '$total',
                                    0
                                ]
                            }
                        }
                    }
                },
                {
                    $sort: {
                        _id: 1
                    }
                }
            ])
        ]);

        const statusCounts = {
            'Awaiting Approval': 0,
            Pending: 0,
            Completed: 0,
            Rejected: 0
        };

        for (const row of statusRows) {
            statusCounts[row._id] = row.count;
        }

        const daily = [];

        for (let index = 0; index < 7; index += 1) {
            const date = new Date(startDate);

            date.setUTCDate(startDate.getUTCDate() + index);

            const key = date.toISOString().slice(0, 10);
            let row;

            for (const dailyRow of dailyRows) {
                if (dailyRow._id === key) {
                    row = dailyRow;
                    break;
                }
            }

            daily.push({
                date: key,
                orders: row?.orders || 0,
                income: row?.income || 0
            });
        }

        res.status(200).json({
            status: 'success',
            statistics: {
                totalIncome: completedIncome[0]?.total || 0,
                customerCount,
                orderCount,
                statusCounts,
                daily
            }
        });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    createOrder,
    getOrders,
    updateOrderStatus,
    getAdminStatistics
};
