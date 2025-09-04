const express = require("express");
const rateLimit = require("express-rate-limit");
const cors = require("cors");
const helmet = require("helmet");

const app = express();
const PORT = 4000;

// ✅ API Key for authentication
const API_KEY = "mysecretkey";

// ✅ Rate limiting (100 requests per 15 minutes)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: "Too many requests, please try again later." },
});

// ✅ CORS (restrict to trusted origin)
app.use(cors({
  origin: "http://localhost:3000", // change if needed
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type", "x-api-key"],
}));

// ✅ Security headers with Helmet
app.use(helmet());

// ✅ Content Security Policy (CSP)
app.use(
  helmet.contentSecurityPolicy({
    useDefaults: true,
    directives: {
      "default-src": ["'self'"],
      "script-src": ["'self'"],
      "object-src": ["'none'"],
      "img-src": ["'self'", "data:"],
      "style-src": ["'self'", "https:"],
    },
  })
);

// ✅ Enforce HTTPS with HSTS
app.use(
  helmet.hsts({
    maxAge: 63072000, // 2 years
    includeSubDomains: true,
    preload: true,
  })
);

// ✅ Apply rate limiting globally
app.use(limiter);

// ✅ API Authentication Middleware
function authenticate(req, res, next) {
  const apiKey = req.headers["x-api-key"];
  if (apiKey && apiKey === API_KEY) {
    next();
  } else {
    res.status(401).json({ error: "Unauthorized" });
  }
}

// ✅ Secure endpoint
app.get("/api/data", authenticate, (req, res) => {
  res.json({ message: "Secure data delivered ✅" });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Secure API running on http://localhost:${PORT}`);
});
