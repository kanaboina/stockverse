import { clerkClient, getAuth } from "@clerk/express";
import User from "../models/User.js";

const protect = async (req, res, next) => {
  const auth = getAuth(req);
  const userId = auth?.userId;

  if (!userId) {
    const hdr = req.headers?.authorization;
    console.warn(
      "[auth] Missing Clerk auth",
      req.method,
      req.originalUrl,
      "| hasAuthHeader=",
      Boolean(hdr),
      "| authHeaderPrefix=",
      typeof hdr === "string" ? hdr.slice(0, 20) : null
    );
    return res.status(401).json({ message: "Not authorized" });
  }

  // Attach (or auto-provision) Mongo user for the Clerk identity.
  let user = await User.findOne({ clerkUserId: userId });
  if (!user) {
    const clerkUser = await clerkClient.users.getUser(userId);
    const primaryEmail = clerkUser.emailAddresses?.find((e) => e.id === clerkUser.primaryEmailAddressId)
      ?.emailAddress;
    const nameFromClerk =
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
      clerkUser.username ||
      primaryEmail?.split("@")?.[0] ||
      "Trader";

    // If email already exists (legacy users), link it.
    user = await User.findOne({ email: primaryEmail?.toLowerCase() });
    if (user) {
      user.clerkUserId = userId;
      if (!user.name) user.name = nameFromClerk;
      if (!user.avatar && clerkUser.imageUrl) user.avatar = clerkUser.imageUrl;
      await user.save();
    } else {
      user = await User.create({
        clerkUserId: userId,
        name: nameFromClerk,
        email: (primaryEmail || `${userId}@clerk.local`).toLowerCase(),
        avatar: clerkUser.imageUrl || "",
        achievements: [
          {
            id: "welcome",
            title: "Welcome to StockVerse!",
            description: "Created your account",
            icon: "🎉",
          },
        ],
        xp: 50,
        level: 1,
      });
    }
  }

  req.user = user;
  next();
};

export default protect;