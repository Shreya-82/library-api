const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const Book = require("./models/book.model");

const app = express();

// Middleware
app.use(express.json());

// Home Route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Library API is running successfully"
  });
});

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

/* =========================================
   POST /books
   Add a new book
========================================= */
app.post("/books", async (req, res, next) => {
  try {
    const data = { ...req.body };

    if (data.availableCopies === undefined || data.availableCopies === null) {
      data.availableCopies = data.totalCopies;
    }

    if (data.availableCopies > data.totalCopies) {
      return res.status(400).json({
        error: "Available copies cannot be greater than total copies"
      });
    }

    if (data.availableCopies === 0) {
      data.status = "Checked Out";
    } else {
      data.status = "Available";
    }

    const book = await Book.create(data);

    res.status(201).json({
      message: "Book added successfully",
      book
    });
  } catch (error) {
    next(error);
  }
});

/* =========================================
   GET /books
   Get all books
========================================= */
app.get("/books", async (req, res, next) => {
  try {
    const books = await Book.find();

    res.status(200).json({
      count: books.length,
      books
    });
  } catch (error) {
    next(error);
  }
});

/* =========================================
   GET /books/search?title=xyz&author=abc
   Search books by title or author
========================================= */
app.get("/books/search", async (req, res, next) => {
  try {
    const title =
      typeof req.query.title === "string" ? req.query.title.trim() : "";
    const author =
      typeof req.query.author === "string" ? req.query.author.trim() : "";

    if (!title && !author) {
      return res.status(400).json({
        error: "Provide title or author to search"
      });
    }

    let filter = {};

    if (title) {
      filter.title = {
        $regex: title,
        $options: "i"
      };
    }

    if (author) {
      filter.author = {
        $regex: author,
        $options: "i"
      };
    }

    const books = await Book.find(filter);

    res.status(200).json({
      count: books.length,
      books
    });
  } catch (error) {
    next(error);
  }
});

/* =========================================
   GET /books/:id
   Get book by ID
========================================= */
app.get("/books/:id", async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        error: "Book not found"
      });
    }

    res.status(200).json(book);
  } catch (error) {
    next(error);
  }
});

/* =========================================
   PUT /books/:id
   Update book details
========================================= */
app.put("/books/:id", async (req, res, next) => {
  try {
    const existingBook = await Book.findById(req.params.id);

    if (!existingBook) {
      return res.status(404).json({
        error: "Book not found"
      });
    }

    const updatedData = { ...req.body };

    const finalTotalCopies =
      updatedData.totalCopies !== undefined
        ? updatedData.totalCopies
        : existingBook.totalCopies;

    const finalAvailableCopies =
      updatedData.availableCopies !== undefined
        ? updatedData.availableCopies
        : existingBook.availableCopies;

    if (finalAvailableCopies > finalTotalCopies) {
      return res.status(400).json({
        error: "Available copies cannot be greater than total copies"
      });
    }

    if (finalAvailableCopies === 0) {
      updatedData.status = "Checked Out";
    } else {
      updatedData.status = "Available";
    }

    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      updatedData,
      {
        new: true,
        runValidators: true
      }
    );

    res.status(200).json({
      message: "Book updated successfully",
      updatedBook
    });
  } catch (error) {
    next(error);
  }
});

/* =========================================
   DELETE /books/:id
   Delete book
========================================= */
app.delete("/books/:id", async (req, res, next) => {
  try {
    const deletedBook = await Book.findByIdAndDelete(req.params.id);

    if (!deletedBook) {
      return res.status(404).json({
        error: "Book not found"
      });
    }

    res.status(200).json({
      message: "Book deleted successfully"
    });
  } catch (error) {
    next(error);
  }
});

/* =========================================
   Error Handling Middleware
========================================= */
app.use((err, req, res, next) => {
  console.error(err);

  if (err.name === "ValidationError") {
    return res.status(400).json({
      error: err.message
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      error: "Invalid ID format"
    });
  }

  if (err.code === 11000) {
    return res.status(400).json({
      error: "Duplicate ISBN. ISBN must be unique"
    });
  }

  if (err.message === "Available copies cannot be greater than total copies") {
    return res.status(400).json({
      error: err.message
    });
  }

  res.status(500).json({
    error: "Server Error"
  });
});

// Start Server
app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});