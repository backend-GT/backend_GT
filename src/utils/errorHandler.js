export function errorResponse(res, err, code = 400) {
  return res.status(code).json({
    success: false,
    message: err.message || err
  });
}