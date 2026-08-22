import express from "express";

export const createTestApp = (routePath, router, mockUser = null) => {
  const app = express();
  app.use(express.json());

  // If mockUser is supplied, simulate auth middleware setting req.user
  if (mockUser) {
    app.use((req, res, next) => {
      req.user = mockUser;
      next();
    });
  }

  app.use(routePath, router);

  // Error handling middleware
  app.use((err, req, res, next) => {
    res.status(err.status || 500).json({ message: err.message || "Internal server error" });
  });

  return app;
};
