const express = require('express');
const axios = require('axios');
const books = require("./booksdb.js");
const { isValid, users } = require("./auth_users.js");
const public_users = express.Router();

const CATALOG_URL = "http://localhost:5000/catalog";

// Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }
  if (isValid(username)) {
    return res.status(409).json({ message: "User already exists" });
  }
  users.push({ username, password });
  return res.status(201).json({ message: "User successfully registered" });
});

// Internal catalog endpoint used by the Axios requests below
public_users.get("/catalog", (req, res) => res.status(200).json(books));

// Task 10: Get all books using Axios and async/await
public_users.get("/", async (req, res) => {
  try {
    const response = await axios.get(CATALOG_URL);
    return res.status(200).json(response.data);
  } catch (error) {
    return res.status(500).json({ message: "Unable to retrieve books" });
  }
});

// Task 11: Get a book by ISBN using Axios
public_users.get("/isbn/:isbn", async (req, res) => {
  try {
    const response = await axios.get(CATALOG_URL);
    const book = response.data[req.params.isbn];
    return book
      ? res.status(200).json(book)
      : res.status(404).json({ message: "Book not found" });
  } catch (error) {
    return res.status(500).json({ message: "Unable to retrieve book" });
  }
});

// Task 12: Get books by author using Axios
public_users.get("/author/:author", async (req, res) => {
  try {
    const response = await axios.get(CATALOG_URL);
    const author = decodeURIComponent(req.params.author).toLowerCase();
    const result = Object.values(response.data).filter(
      book => book.author.toLowerCase() === author
    );
    return result.length
      ? res.status(200).json(result)
      : res.status(404).json({ message: "No books found for this author" });
  } catch (error) {
    return res.status(500).json({ message: "Unable to retrieve books" });
  }
});

// Task 13: Get books by title using Axios
public_users.get("/title/:title", async (req, res) => {
  try {
    const response = await axios.get(CATALOG_URL);
    const title = decodeURIComponent(req.params.title).toLowerCase();
    const result = Object.values(response.data).filter(
      book => book.title.toLowerCase() === title
    );
    return result.length
      ? res.status(200).json(result)
      : res.status(404).json({ message: "No books found for this title" });
  } catch (error) {
    return res.status(500).json({ message: "Unable to retrieve books" });
  }
});

// Get reviews for a book
public_users.get("/review/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });
  return res.status(200).json(book.reviews || {});
});

module.exports.general = public_users;
