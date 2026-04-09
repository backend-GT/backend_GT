import { errorResponse } from "./errorHandler.js";

export const successResponse = (res, data, message = "Success") => {
  res.status(200).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
    traceId: res.locals.traceId
  });
};

export const createdResponse = (res, data, message = "Created") => {
  res.status(201).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
    traceId: res.locals.traceId
  });
};

export const badRequest = (res, message = "Bad Request") => {
  res.status(400).json({
    success: false,
    message,
    timestamp: new Date().toISOString(),
    traceId: res.locals.traceId
  });
};

export const notFound = (res, message = "Not Found") => {
  res.status(404).json({
    success: false,
    message,
    timestamp: new Date().toISOString(),
    traceId: res.locals.traceId
  });
};

