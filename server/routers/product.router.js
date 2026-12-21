const express = require("express");
const { createProduct, getProducts, getProduct, deleteProduct, updateProduct } = require("../controllers/product.controller");
const protect = require("../middleware/protect.middleware");
const upload = require("../utils/image");
const checkAdmin = require("../middleware/admin.middleware");

const productRouter = express.Router();


productRouter.post("/", protect, checkAdmin, upload.single('products'), createProduct)
productRouter.get("/", protect, getProducts)
productRouter.get("/:id", protect, getProduct)
productRouter.delete("/:id", protect, checkAdmin, deleteProduct)
productRouter.put("/:id", protect, checkAdmin, updateProduct)

module.exports = productRouter;