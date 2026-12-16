const Food = require("../models/food.model");
const catchAsync = require("../utils/catchAsync")

const displayMenu = catchAsync(async (req, res, next) => {
    const menuItems = await Food.find();
    console.log(menuItems)
    res.status(200).json(menuItems);
});
module.exports = { displayMenu };

const makeOrder = catchAsync(async (req, res, next) => {
    const { items } = req.body;
    
    await Food.create(items)

    res.status(200).json({
        message: "Order placed successfuly"
    })
})