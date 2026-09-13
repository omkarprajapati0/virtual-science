export function notFoundHandler(request, response) {
  response.status(404).json({
    success: false,
    error: `Route not found: ${request.method} ${request.originalUrl}`,
  });
}

export function errorHandler(error, request, response, next) {
  const suppliedStatus = error.statusCode ?? error.status;
  const statusCode =
    Number.isInteger(suppliedStatus) && suppliedStatus >= 400 && suppliedStatus <= 599
      ? suppliedStatus
      : error.code === 11000
        ? 409
        : error.name === "ValidationError"
          ? 400
          : 500;
  const message = statusCode === 500 ? "Internal server error" : error.message;

  if (statusCode === 500) console.error(error);

  response.status(statusCode).json({
    success: false,
    error: message,
  });
}
