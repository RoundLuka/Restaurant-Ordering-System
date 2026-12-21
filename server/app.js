
// Modules
const express = require('express');
const http = require('http');
const cors = require('cors');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const { Server } = require('socket.io');
const morgan = require('morgan');
const path = require("path");

// loading env variables into process obj
dotenv.config();

// config
const connectDB = require('./config/db');
const globalErrorHandler = require('./middleware/error.middleware');

// importing routers
const userRouter = require('./routers/user.router');
const groupRouter = require('./routers/group.router');
const messageRouter = require('./routers/message.router');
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

io.on('connection', (client) => {
    client.on('join-group', (groupId) => {
        if (groupId) client.join(`group:${groupId}`);
    });

    client.on('message:send', ({ groupId, message }) => {
        if (!groupId || !message) return;
        client.to(`group:${groupId}`).emit('message:received', message);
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
app.use('/api/group', groupRouter);
app.use('/api/message', messageRouter);
app.use("/api/food", productRouter)
app.use("/api/orders", orderRouter)

app.use(globalErrorHandler);

server.listen(process.env.PORT || 3000, () => {
    console.log("Server is running")
    connectDB()
});