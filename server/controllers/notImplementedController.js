export function notImplemented(request, response) {
  response.status(501).json({
    success: false,
    error: `${request.method} ${request.originalUrl} is not implemented yet`,
  });
}
