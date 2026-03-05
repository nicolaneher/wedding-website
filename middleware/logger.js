const { createLogger, format, transports, error } = require('winston');

require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

const logger = createLogger({
    levels: {
        error: 0,
        warn: 1,
        info: 2,
        http: 3,
        debug: 4
    },
    level: isProduction ? 'info' : 'debug',
    format: format.combine(
        format.timestamp(),
        format.errors({stack: true}),
        format.json(),
        format.prettyPrint()
    ),
    transports: [
        new transports.File({
            filename: 'logs/error.log',
            level: 'warn'
        }),
        new transports.File({
            filename: 'logs/app.log',
            level: 'info'
        }),
        new transports.File({
            filename: 'logs/all.log',
            format: format.combine(
                format.timestamp(),
                format.errors({stack: true}),
                format.json(),
            )
        })
    ]
});

if(!isProduction) {
    logger.add(
        new transports.Console({
            format: format.combine(
                format.colorize(),
                format.simple()
            ),
            level: 'info'
        })
    )
}

module.exports = { logger };