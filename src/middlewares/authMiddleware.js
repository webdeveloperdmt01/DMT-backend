const jwt = require("jsonwebtoken");

exports.authMiddleware = (roles = []) => {
  return (req, res, next) => {
    const token = req.cookies?.token;
    if (!token) return res.status(401).send("Unauthorized");

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (roles.length && !roles.includes(decoded.role)) {
        return res.status(403).send("Forbidden");
      }
      req.user = decoded;
      next();
    } catch (err) {
      return res.status(401).send("Invalid token");
    }
  };
};
