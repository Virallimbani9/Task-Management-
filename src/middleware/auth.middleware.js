const jwt = require("jsonwebtoken");
const logger = require("../utils/logger");

module.exports = (req, res, next) => {
  try {
    const authHeader = req.header("Authorization");
    const token = authHeader?.split(" ")[1];

    if (!token) {
      logger.warn({
        message: "Authentication failed - no token provided",
        path: req.path,
        method: req.method,
        ip: req.ip
      });
      
      return res.status(401).json({ 
        success: false,
        message: "Access Denied" 
      });
    }

    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    
    next();
  } catch (error) {
    logger.error({
      message: "Authentication failed - unexpected error",
      path: req.path,
      method: req.method,
      ip: req.ip,
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ 
      success: false,
      message: "Authentication Failed"
    });
  }
};