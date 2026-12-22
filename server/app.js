
// Modules
const express = require('express');
const http = require('http');
const cors = require('cors');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const morgan = require('morgan');
const path = require("path");

// loading env variables into process obj
dotenv.config();

// config
const connectDB = require('./config/db');
const globalErrorHandler = require('./middleware/error.middleware');

// importing routers
const userRouter = require('./routers/user.router');
const messageRouter = require('./routers/message.router');
const User = require('./models/user.model');
const productRouter = require('./routers/product.router')
const orderRouter = require('./routers/order.router')

// Initializing app
const app = express();

const config = {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true
}

const server = http.createServer(app);
const io = new Server(server, { cors: config });
app.set('io', io);

io.use(async (client, next) => {
    try {
        const socketToken = client.handshake.auth?.token;
        const cookie = client.handshake.headers.cookie || '';
        const cookieToken = cookie.split('; ')
            .find((item) => item.startsWith('authToken='))
            ?.slice('authToken='.length);
        const authToken = socketToken || cookieToken;

        if (!authToken) return next(new Error('Authentication required'));

        const payload = jwt.verify(decodeURIComponent(authToken), process.env.JWT_SECRET);
        if (socketToken && payload.purpose !== 'socket') {
            return next(new Error('Invalid socket token'));
        }
        const user = await User.findById(payload.id);

        if (!user) return next(new Error('Authentication required'));

        client.user = user;
        next();
    } catch (err) {
        next(new Error('Authentication required'));
    }
});

io.on('connection', (client) => {
    client.on('support:join', async (customerId, callback) => {
        try {
            let threadId = client.user._id;

            if (client.user.role !== 'Customer') {
                if (!customerId || !mongoose.Types.ObjectId.isValid(customerId)) {
                    if (callback) callback({ status: 'fail', message: 'A valid customer ID is required' });
                    return;
                }

                const customer = await User.findById(customerId);
                if (!customer || customer.role !== 'Customer') {
                    if (callback) callback({ status: 'fail', message: 'Customer not found' });
                    return;
                }

                threadId = customer._id;
            } else if (customerId && customerId !== client.user.id) {
                if (callback) callback({ status: 'fail', message: 'You can only join your own support chat' });
                return;
            }

            client.join(`support:${threadId}`);
            if (callback) callback({ status: 'success' });
        } catch (err) {
            if (callback) callback({ status: 'fail', message: 'Could not join support chat' });
        }
    });

    client.on('disconnect', () => {
        console.log(`Socket disconnected: ${client.id}`);
    });
});

// Middlewares
app.use(express.json())
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(cors(config))
app.use(express.urlencoded({extended: true}))
app.use(cookieParser(config));
app.use(morgan('dev'));

// Routers
app.use('/api/auth', userRouter);
app.use('/api/message', messageRouter);
app.use("/api/food", productRouter)
app.use("/api/orders", orderRouter)

app.get('/health', (req, res) => {
    res.status(200).json({status: 'success'});
});

app.use(globalErrorHandler);

const startServer = async () => {
    try {
        await connectDB();
        server.listen(process.env.PORT || 3000, () => {
            console.log("Server is running")
        });
    } catch (err) {
        console.error("Server couldn't connect to the database", err.message);
        process.exit(1);
    }
};

startServer();
