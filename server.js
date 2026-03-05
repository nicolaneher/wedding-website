const express = require('express');
const fs = require('fs');
const cors = require('cors');
const path = require('path');
const fileupload = require('express-fileupload');
const session = require('express-session');
const db = require('./middleware/dbConnection').db;
const pgSessionStore = require('connect-pg-simple')(session);
const authMiddleware = require('./middleware/auth');
const expressWinston = require('express-winston');
const logger = require('./middleware/logger');
require('dotenv').config();

// const hashPassword = require('./utils/passwordHashing').hashPassword;

// hashPassword('somepassword').then((ret) => {
//     console.log(ret);
// })


const app = express();
const PORT = process.env.PORT || 3000;

app.use(expressWinston.logger({
    winstonInstance: logger.logger,
    level: 'http',
    msg: "HTTP {{req.method}} {{req.url}}",
}));

app.use(express.urlencoded({ extended: true }));
app.use(fileupload({
    useTempFiles: true,
    tempFileDir: '/tmp/',
}));
app.use(express.json());

const sessionStore = new pgSessionStore({
    pgPromise: db,
    tableName: 'express_sessions',
});

app.use(session({
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    secret: process.env.SERVER_SECRET,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7, //7 days
    }
}));

app.use(cors({
    origin: process.env.origin,
    methods: ['GET', 'POST', 'DELETE'],
    credentials: true,
}));

app.use((req, res, next) => {
    // if(req.path === 'hashgen') return next(); //mount to generate new password hashes for additional db user entries
    if(req.path === '/login') return next();
    return authMiddleware(req, res, next);
});

const mediaRedirect = require('./routes/media');
app.use('/media', mediaRedirect);

const indexRoute = require('./routes/index');
app.use('/', indexRoute);

const menuRoute = require('./routes/menu');
app.use('/menu', menuRoute);

const timetableRoute = require('./routes/timetable');
app.use('/timetable', timetableRoute);

const pictureRoute = require('./routes/pictures');
app.use('/pictures', pictureRoute);

const accomodationsRoute = require('./routes/accomodations');
app.use('/accomodations', accomodationsRoute);

const parkingRoute = require('./routes/parking');
app.use('/parking', parkingRoute);

const rsvpRoute = require('./routes/rsvp');
app.use('/rsvp', rsvpRoute);

const responsesRoute = require('./routes/responses');
app.use('/responses', responsesRoute);

const loginRoute = require('./routes/login');
app.use('/login', loginRoute);

const hashgenRoute = require('./routes/hashgen');
app.use('/hashgen', hashgenRoute);

const logoutRoute = require('./routes/logout');
app.use('/logout', logoutRoute);

const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});