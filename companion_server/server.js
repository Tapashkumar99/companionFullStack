const express = require('express');
const cors = require('cors');
const dbConnection = require('./utils/db');
const newsRoute = require('./routes/newsRoute');
const googleRoute = require('./routes/googleLoginRoute');
const cookieParser = require('cookie-parser');
const userRoute = require('./routes/userRoute');
const adminRoute = require('./routes/adminRoute');
const Redis = require('ioredis');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();
const path = require('path');
const noAutRoute = require('./routes/noAuthRoute');
const { WebSocket } = require('ws');

const app = express();
const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGO_URI;

const corsOptions = {
    origin: ['https://admin.companion.com.co', 'https://companion.com.co', 'https://home.companion.com.co', 'https://www.companion.com.co', 'http://localhost:3000'], // Allow only this origin
    methods: 'GET,POST,PUT,DELETE',
    allowedHeaders: 'Content-Type,Authorization',
    credentials: true // If you need to send cookies with requests
};

// Redis configuration
const redis = new Redis({
    host: '3.7.191.16',
    port: 6379,
    password: 'companionDeveloper@99'
});

// HTTP server and Socket.IO setup
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });
// const io = new Server(server);

// Middleware
app.use(cors(corsOptions)); // Enable CORS for all routes
app.options('*', cors(corsOptions));
app.use(cookieParser());
app.use(express.json()); // Parse JSON bodies

// Middleware to serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Define route for .well-known directory
app.use('/.well-known', express.static(path.join(__dirname, 'public', '.well-known')));

// Online users object
let onlineUsers = {};

// Set view engine
app.set('view engine', 'ejs');

// WebSocket connection handling
wss.on('connection', (ws) => {
    console.log('A new client connected!');

    // Send a message to the client
    ws.send('Welcome to the WebSocket server!');

    // Handle messages received from the client
    ws.on('message', (message) => {
        console.log(`Received: ${message}`);

        // Broadcast the message to all connected clients
        wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(`Broadcast: ${message}`);
            }
        });
    });

    // Handle client disconnection
    ws.on('close', () => {
        console.log('Client disconnected');
    });
});

// Centralized route handling
const setupRoutes = (routePaths) => {
    routePaths.forEach((routePath) => {
        app.use(routePath.path, (req, res, next) => {
            req.io = wss;
            req.onlineUsers = onlineUsers;
            req.redisCon = redis;
            next();
        }, routePath.route);
    });
};

// Routes setup
setupRoutes([
    { path: '/admin', route: newsRoute },
    { path: '/admin', route: adminRoute },
    { path: '/admin', route: googleRoute },
    { path: '/admin', route: noAutRoute },
    { path: '/public', route: newsRoute },
    { path: '/public', route: userRoute },
]);

// MongoDB Connection and Server Start
const dbConnect = dbConnection(mongoUri);
if (dbConnect) {
    server.listen(port, () => {
        console.log(`Server running on port: ${port}`);
    });
} else {
    console.error('Failed to connect to the database.');
}