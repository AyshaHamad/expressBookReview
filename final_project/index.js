const express = require("express");
const session = require("express-session");
const jwt = require("jsonwebtoken");
const customer_routes = require("./router/auth_users.js").authenticated;
const genl_routes = require("./router/general.js").general;
const JWT_SECRET = require("./router/auth_users.js").JWT_SECRET;

const app = express();
app.use(express.json());
app.use("/customer", session({
  secret: "fingerprint_customer",
  resave: false,
  saveUninitialized: false
}));

app.use("/customer/auth/*", (req, res, next) => {
  const authorization = req.session.authorization;
  if (!authorization || !authorization.accessToken) {
    return res.status(401).json({ message: "Unauthorized: please log in" });
  }
  try {
    const decoded = jwt.verify(authorization.accessToken, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
});

app.use("/customer", customer_routes);
app.use("/", genl_routes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
