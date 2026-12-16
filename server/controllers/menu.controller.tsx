import Food from "../models/food.model"
import catchAsync from "../utils/catchAsync"

const displayMenu = catchAsync(async (req, res, next) => {
    const menuItems = await Food.find();
    res.status(200).json(menuItems)
})

module.exports = { displayMenu }