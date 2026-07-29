

// // lib/logger.ts
// import winston from 'winston'

// const logFormat = winston.format.combine(
//   winston.format.colorize(),
//   winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
//   winston.format.printf(
//     ({ timestamp, level, message }) => `[${timestamp}] ${level}: ${message}`
//   )
// )

// const logger = winston.createLogger({
//   level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
//   transports: [
//     new winston.transports.Console({
//       format: logFormat,
//     }),
//   ],
// })

// export default logger

export const logger = (message: string) => {
    if (process.env.NODE_ENV === 'development') {
        console.log(message)
        return;
    }
    console.log(message)
}

