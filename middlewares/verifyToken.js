import jwt from "jsonwebtoken";

// Vérifie le token et garde son contenu (id et role) dans req.user
function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Token required",
      });
    }
    const token = authHeader.split(" ")[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    })
  }
}

// À utiliser APRÈS verifyToken
function verifyAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Access forbidden",
    });
  }
  next();
}

// À utiliser APRÈS verifyToken
function verifyCustomer(req, res, next) {
  if (req.user.role !== "customer") {
    return res.status(403).json({
      message: "Access forbidden",
    });
  }
  next();
}

export { verifyToken, verifyAdmin, verifyCustomer };
