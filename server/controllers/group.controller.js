
// utils
const Group = require("../models/group.model");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

const createGroup = catchAsync(async (req, res, next) => {
    const {title} = req.body;
    console.log(req.user)
    const newGroup = await Group.create({title, founder: req.user._id, members: [req.user._id]})

    res.status(200).json({
        status: "success",
        message: "Group created succesfully!",
        group: newGroup
    })
});

const deleteGroup = catchAsync(async (req, res, next) => {
    const { id } = req.params;

    const group = await Group.findById(id);

    if(!group) {
        return next(new AppError(404, "Group with specified id doesn't exist!"))
    };

    await Group.findByIdAndDelete(id);

    res.status(200).json({
        status: "success",
        message: "Group deleted succesfully!",
    })
});

const joinGroup = catchAsync(async (req, res, next) => {
    const { id } = req.params;

    const group = await Group.findById(id);

    if(!group) {
        return next(new AppError(404, "Group with specified id doesn't exist!"))
    };

    if(group.members.some((memberId) => memberId.equals(req.user._id))) {
        return next(new AppError(400, "You've already joined this group!"))
    }

    group.members.push(req.user._id);
    await group.save();

    res.status(200).json({
        status: "success",
        message: "You joined the group succesfully!",
        group
    })
});

const getUserGroups = catchAsync(async (req, res, next) => {
    const groups = await Group.find({members: req.user._id});

    res.status(200).json({
        status: 'success',
        message: 'Retrived groups you are in succesfully!',
        groups
    })
})

module.exports = {
    createGroup,
    deleteGroup,
    joinGroup,
    getUserGroups
}