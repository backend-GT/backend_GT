import { v4 as uuidv4 } from 'uuid';

export const traceIdMiddleware = (req, res, next) => {
  const traceId = req.get('X-Trace-Id') || uuidv4();
  res.locals.traceId = traceId;
  res.set('X-Trace-Id', traceId);
  console.log(`[TRACE:${traceId}] ${req.method} ${req.path}`);
  next();
};

