const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true
    },
    author: {
      type: String,
      required: [true, "Author is required"],
      trim: true
    },
    isbn: {
      type: String,
      required: [true, "ISBN is required"],
      unique: true,
      trim: true
    },
    genre: {
      type: String,
      required: [true, "Genre is required"],
      trim: true
    },
    publisher: {
      type: String,
      required: [true, "Publisher is required"],
      trim: true
    },
    publicationYear: {
      type: Number,
      min: [1000, "Enter a valid publication year"],
      max: [3000, "Enter a valid publication year"]
    },
    totalCopies: {
      type: Number,
      required: [true, "Total copies is required"],
      min: [1, "Total copies must be a positive number"]
    },
    availableCopies: {
      type: Number,
      min: [0, "Available copies cannot be negative"]
    },
    shelfLocation: {
      type: String,
      trim: true
    },
    bookType: {
      type: String,
      enum: ["Reference", "Circulating"],
      default: "Circulating"
    },
    status: {
      type: String,
      enum: ["Available", "Checked Out"],
      default: "Available"
    }
  },
  { timestamps: true }
);

bookSchema.pre("save", function (next) {
  if (this.availableCopies === undefined || this.availableCopies === null) {
    this.availableCopies = this.totalCopies;
  }

  if (this.availableCopies > this.totalCopies) {
    return next(new Error("Available copies cannot be greater than total copies"));
  }

  if (this.availableCopies === 0) {
    this.status = "Checked Out";
  } else {
    this.status = "Available";
  }

  next();
});

module.exports = mongoose.model("Book", bookSchema);