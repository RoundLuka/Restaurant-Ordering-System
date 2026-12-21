// Modules
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
// Utils
const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

const createToken = (user) => {
    const payload = {
        id: user._id,
        username: user.username,
        email: user.email
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE,
    })
    return token
};

const sendToken = (res, user) => {
    const token = createToken(user);
    res.cookie('authToken', token, {
        maxAge: process.env.EXPIRE_TIME * 1000 * 3600 * 24,
        sameSite: process.env.NODE_ENV === 'prod' ? 'None' : 'Strict',
        httpOnly: process.env.NODE_ENV === 'prod',
        secure: process.env.NODE_ENV === 'prod'
    })
}

const signup = catchAsync(async (req, res, next) => {
    const {username, email, password} = req.body;

    const hashedPassword = await bcrypt.hash(password, 10)

    const account = await User.findOne({email})

    if(account) {
        return next(new AppError(400, 'Account with same email exists'))
    }

    const newUser = await User.create({
        username,
        email,
        password: hashedPassword
    })

    newUser.password = undefined;

    res.status(200).json({
        status: 'success',
        message: 'Account created!',
        user: newUser
    })
});

const login = catchAsync(async (req, res, next) => {
    const {email, password} = req.body;

    const user = await User.findOne({email});

    if(!user) {
        return next(new AppError(404, "Account with such email doesn't exist!"))
    }

    const isCorrect = await bcrypt.compare(password, user.password)

    if(!isCorrect) {
        return next(new AppError(400, 'Password is incorrect!'))
    }

    sendToken(res, user);
    user.password = undefined;

    res.status(200).json({
        status: 'success',
        message: 'Authotization successful!',
        user
    })
});

module.exports = {signup, login}