const express = require("express");
const booksService = require("../services/booksService");

const router = express.Router();

// 🔴 จุดที่ต้องแก้: ต้องเพิ่ม deleteBook เข้าไปใน Destructuring
const { patchBook, deleteBook } = require("../services/booksService");

router.get("/", async (req, res) => {
  const books = await booksService.listBooks();
  res.json({ ok: true, data: books });
});

router.get("/:id", async (req, res) => {
  const book = await booksService.getBookById(req.params.id);
  res.json({ ok: true, data: book });
});

router.post("/", async (req, res) => {
  const book = await booksService.createBook(req.body);
  res.status(201).json({ ok: true, data: book });
});

// ข้อที่ 1) PATCH /books/:id แก้ไขเฉพาะบาง field (title/author)
router.patch("/:id", async (req, res) => {
  // ส่ง id และ body (payload) เข้าไปที่ service
  const updatedBook = await booksService.patchBook(req.params.id, req.body);
  res.json({ ok: true, data: updatedBook });
});

router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    await deleteBook(id);
    // ส่ง Status 204 เมื่อลบสำเร็จ (204 จะไม่มี Body ส่งกลับไป)
    res.status(204).send(); 
  } catch (err) {
    next(err);
  }
});

module.exports = router;