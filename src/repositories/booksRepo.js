const fs = require("fs/promises");
const path = require("path");

const BOOKS_FILE = path.join(process.cwd(), "data", "books.json");

async function readBooks() {
  const text = await fs.readFile(BOOKS_FILE, "utf8");
  const data = JSON.parse(text || "[]");
  if (!Array.isArray(data)) throw new Error("books.json must be an array");
  return data;
}

async function writeBooks(books) {
  const text = JSON.stringify(books, null, 2);

  const tmp = `${BOOKS_FILE}.tmp`;
  await fs.writeFile(tmp, text, "utf8");
  await fs.rename(tmp, BOOKS_FILE);
}

module.exports = { readBooks, writeBooks };