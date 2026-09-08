export function protectedPreview(request, response) {
  response.json({
    success: true,
    data: { message: "Protected route access granted", user: request.user },
  });
}
