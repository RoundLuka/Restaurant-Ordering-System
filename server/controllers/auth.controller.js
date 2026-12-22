const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { randomInt } = require('crypto');
const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const sendVerificationEmail = require("../utils/email");

const createToken = (user) => {
    const payload = {
        id: user._id,
        username: user.username,
        email: user.email
    };

    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE,
    })
};

const sendToken = (res, user) => {
    const token = createToken(user);
    const isProduction = process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'prod';
    res.cookie('authToken', token, {
        maxAge: process.env.EXPIRE_TIME * 1000 * 3600 * 24,
        sameSite: 'lax',
        httpOnly: true,
        secure: isProduction
    })
}

const createVerificationCode = () => String(randomInt(100000, 1000000));

const setVerificationCode = async (user) => {
    const code = createVerificationCode();
    user.verificationCode = await bcrypt.hash(code, 10);
    user.verificationCodeExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    try {
        await sendVerificationEmail(user.email, code);
    } catch (err) {
        console.log(err.message)
        throw new AppError(503, "Couldn't send the verification code. Please try again.");
    }
}

const register = catchAsync(async (req, res, next) => {
    const {username, email, password} = req.body;

    if (typeof username !== 'string' || typeof email !== 'string' || typeof password !== 'string' ||
        !username.trim() || !email.trim() || !password) {
        return next(new AppError(400, "Username, email and password are required"));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const account = await User.findOne({email: normalizedEmail});

    if (account) {
        if (!account.isVerified && await bcrypt.compare(password, account.password)) {
            return res.status(200).json({
                status: 'success',
                message: 'Check your email for the verification code or request a new code.'
            })
        }

        return next(new AppError(400, 'Account with same email exists'))
    }

    const newUser = await User.create({
        username: username.trim(),
        email: normalizedEmail,
        password: await bcrypt.hash(password, 10)
    });

    await setVerificationCode(newUser);

    res.status(201).json({
        status: 'success',
        message: 'Account created. Check your email for a verification code.',
    })
});

const login = catchAsync(async (req, res, next) => {
    const {email, password} = req.body;

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
        return next(new AppError(400, "Email and password are required"));
    }

    const user = await User.findOne({email: email.trim().toLowerCase()});

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return next(new AppError(401, 'Email or password is incorrect'))
    }

    if (!user.isVerified) {
        return next(new AppError(403, 'Verify your email before logging in'))
    }

    sendToken(res, user);
    user.password = undefined;

    res.status(200).json({
        status: 'success',
        message: 'Authorization successful!',
        user
    })
});

const verify = catchAsync(async (req, res, next) => {
    const {email, code} = req.body;

    if (typeof email !== 'string' || typeof code !== 'string' || !/^\d{6}$/.test(code.trim())) {
        return next(new AppError(400, "Email and verification code are required"));
    }

    const user = await User.findOne({email: email.trim().toLowerCase()})
        .select('+verificationCode +verificationCodeExpires');

    if (user?.isVerified) {
        return res.status(200).json({
            status: 'success',
            message: 'Email is already verified. You can now log in.'
        })
    }

    if (!user || !user.verificationCode || !user.verificationCodeExpires || user.verificationCodeExpires <= new Date()) {
        return next(new AppError(400, "Verification code is invalid or expired"));
    }

    if (!(await bcrypt.compare(String(code).trim(), user.verificationCode))) {
        return next(new AppError(400, "Verification code is incorrect"));
    }

    const result = await User.updateOne({
        _id: user._id,
        isVerified: false,
        verificationCode: user.verificationCode,
        verificationCodeExpires: {$gt: new Date()}
    }, {
        $set: {isVerified: true},
        $unset: {verificationCode: '', verificationCodeExpires: ''}
    });

    if (!result.modifiedCount) {
        const verifiedUser = await User.findById(user._id);
        if (!verifiedUser?.isVerified) {
            return next(new AppError(400, "Verification code is invalid or expired"));
        }
    }

    res.status(200).json({
        status: 'success',
        message: 'Email verified successfully. You can now log in.'
    })
});

const resendVerification = catchAsync(async (req, res, next) => {
    const {email} = req.body;

    if (typeof email !== 'string' || !email.trim()) {
        return next(new AppError(400, "Email is required"));
    }

    const user = await User.findOne({email: email.trim().toLowerCase()});

    if (!user) {
        return next(new AppError(404, "Account with this email doesn't exist"));
    }

    if (user.isVerified) {
        return next(new AppError(400, "This email is already verified"));
    }

    await setVerificationCode(user);

    res.status(200).json({
        status: 'success',
        message: 'A new verification code has been sent.'
    })
});

const getCurrentUser = catchAsync(async (req, res, next) => {
    const user = req.user;
    user.password = undefined;

    res.status(200).json({
        status: 'success',
        user
    })
});

const getSocketToken = catchAsync(async (req, res) => {
    const payload = {
        id: req.userId,
        purpose: 'socket'
    };

    const tokenOptions = {
        expiresIn: '1h'
    };

    const token = jwt.sign(
        payload,
        process.env.JWT_SECRET,
        tokenOptions
    );

    res.status(200).json({
        status: 'success',
        token
    });
});

const logout = (req, res) => {
    res.clearCookie('authToken', {
        sameSite: 'lax',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'prod'
    })

    res.status(200).json({
        status: 'success',
        message: 'Logged out'
    })
}

module.exports = {
    register,
    signup: register,
    login,
    verify,
    resendVerification,
    getCurrentUser,
    getSocketToken,
    logout
}
