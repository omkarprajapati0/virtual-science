import User from "../models/User.js";

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function listUsers(request, response) {
  const users = await User.find().select("name email role createdAt").lean();
  response.json({ success: true, data: users.map(publicUser) });
}
