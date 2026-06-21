import pino from 'pino';
import { config } from '../config';

function createLogger(): pino.Logger {
  if (config.NODE_ENV !== 'production') {
    return pino({
      level: config.LOG_LEVEL,
      transport: { target: 'pino-pretty', options: { colorize: true } },
    });
  }
  return pino({ level: config.LOG_LEVEL });
}

export const logger = createLogger();
