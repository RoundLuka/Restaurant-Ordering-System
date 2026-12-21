// Routes for user router
// 1. Create a product POST /
// 2. Get all products GET / 
// 3. Get specific product GET /:ID
// 4. DELETE /:ID
// 5. PUT /:ID

const fs = require('fs');
const path = require('path');
const Product = require("../models/product.model");

const createProduct = async (req, res, next) => {
    // controller doesn't match protect middleware it should use userobject
    // not just its id since it gives us user's full object
    const userId = req.userId;
    try {
        const { name, description, stock, price } = req.body;

        console.log(name)
        console.log(description)
        console.log(stock)
        console.log(price)

        // if(!name || !description || !stock || !price) {
        //     return res.status(400).json({
        //         status: "fail",
        //         message: "All required information must be provided to add product"
        //     })
        // }

        const newProduct = await Product.create({
            name,
            description,
            stock,
            price,
            icon: req.file.filename,
            managerId: userId
        })

        res.status(200).json({
            status: "success",
            message: "Product added",
            newProduct
        })
    } catch (err) {
        next(err)
    }
}

// Returns all the products from data base
const getProducts = async (req, res, next) => {
    try {
        const allProducts = await Product.find();

        res.status(200).json({
            status: "success",
            message: "Retrived all products!",
            allProducts
        })
    } catch (err) {
        next(err)
    }
}

// Returns one specific product and finds it using id
const getProduct = async (req, res, next) => {
    try {
        const { id } = req.params;

        const foundProduct = await Product.findById(id)

        if(!foundProduct) {
            return res.status(400).json({
                status: "fail",
                message: "Product with specficied id doesn't exist!"
            })
        }

        res.status(200).json({
            status: "success",
            message: "Product successfully retrived",
            foundProduct
        })

    } catch (err) {
        next(err)
    }
}

const deleteProduct = async (req, res, next) => {
    const userId = req.userId;

    try {
        const { id } = req.params;
        
        const foundProduct = await Product.findById(id);

        if (foundProduct) {
            if (foundProduct.managerId !== userId) {
                return res.status(400).json({
                    status: "fail",
                    message: "You aren't permitted to delete this product"
                })
            }
        } else {
            return res.status(404).json({
                status: "fail",
                message: "Product you are trying to delete doesn't exist!"
            })
        }
        fs.unlinkSync(path.join('Images/products', foundProduct.icon));
        await Product.findByIdAndDelete(id)
    

        res.status(204).send()
    } catch (err) {
        next(err)
    }
}

const updateProduct = async (req, res, next) => {
    const  userId = req.userId;

    try {
        const { id } = req.params;
        const { name, description, stock, price, icon } = req.body;

        const found = await Product.findById(id);

        if(found) {
            if (userId !== found.managerId) {
                return res.status(400).json({
                    status: "fail",
                    message: "You aren't permitted to update this product"
                })
            }
        } else {
            return res.status(404).json({
                status: "fail",
                message: "Product you are trying to update doesn't exist!"
            })
        }

        const updatedProduct = await Product.findByIdAndUpdate(id, {name, description, stock, price, icon}, {new: true})

        res.status(200).json({
            status: "success",
            message: "Product updated successfully",
            product: updatedProduct
        })

    } catch (err) {
        next(err)
    }
}

module.exports = { createProduct, getProducts, getProduct, deleteProduct, updateProduct }