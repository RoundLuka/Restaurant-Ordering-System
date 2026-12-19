const express = require("express");
const { createProduct, getProducts, getProduct, deleteProduct, updateProduct } = require("../controllers/product.controller");
const protect = require("../middleware/protect.middleware");
const upload = require("../utils/image");

const productRouter = express.Router();


productRouter.post("/", protect, upload.single('icon'), createProduct)
productRouter.get("/", getProducts)
productRouter.get("/:id", getProduct)
productRouter.delete("/:id", protect, deleteProduct)
productRouter.put("/:id", protect, updateProduct)

module.exports = productRouter;