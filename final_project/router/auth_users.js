const express = require("express");
const jwt = require("jsonwebtoken");
const books = require("./booksdb.js");
const regd_users = express.Router();

const users = [];
const JWT_SECRET = "bookshop_secret_key";

const isValid = (username) => users.some(user => user.username === username);
const authenticatedUser = (username, password) =>
  users.some(user => user.username === username && user.password === password);

regd_users.post("/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password || !authenticatedUser(username, password)) {
    return res.status(401).json({ message: "Invalid username or password" });
  }
  const accessToken = jwt.sign({ username }, JWT_SECRET, { expiresIn: "1h" });
  req.session.authorization = { accessToken, username };
  return res.status(200).json({ message: "User successfully logged in", accessToken });
});

regd_users.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });
  const username = req.session.authorization.username;
  const review = req.body && req.body.review;
  if (typeof review !== "string" || !review.trim()) {
    return res.status(400).json({ message: "Review is required" });
  }
  book.reviews[username] = review.trim();
  return res.status(200).json({ message: "Review successfully added", reviews: book.reviews });
});

// Delete the logged-in user's review for a book
regd_users.delete("/auth/review/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });
  const username = req.session.authorization.username;
  if (!book.reviews || !book.reviews[username]) {
    return res.status(404).json({ message: "Review not found" });
  }
  delete book.reviews[username];
  return res.status(200).json({ message: "Review successfully deleted", reviews: book.reviews });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.authenticatedUser = authenticatedUser;
module.exports.users = users;
module.exports.JWT_SECRET = JWT_SECRET;
