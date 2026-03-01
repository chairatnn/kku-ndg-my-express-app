const { readBooks, writeBooks } = require("../repositories/booksRepo");

class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function newId() {
  return `B${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
}

async function listBooks() {
  const books = await readBooks();
  return books;
}

async function getBookById(id) {
  const books = await readBooks();
  const book = books.find((b) => b.id === id);
  if (!book) throw new AppError(404, "NOT_FOUND", "book not found");
  return book;
}

async function createBook(payload) {
  const { title, author } = payload || {};
  if (!title || !author) {
    throw new AppError(400, "BAD_REQUEST", "title and author are required");
  }

  const books = await readBooks(); // ดึงข้อมูลมาก่อนเพื่อเช็ก ID ล่าสุด

  // --- ส่วนที่แก้ไข: สร้าง ID ใหม่แบบรันลำดับ ---
  let nextNum = 1;
  if (books.length > 0) {
    // หา ID ของตัวสุดท้ายใน Array
    const lastBook = books[books.length - 1];
    // ดึงเฉพาะตัวเลขออกมา (ตัด 'B' ออก) แล้วแปลงเป็น Number
    const lastIdNum = parseInt(lastBook.id.replace("B", ""));
    if (!isNaN(lastIdNum)) {
      nextNum = lastIdNum + 1;
    }
  }
  // สร้าง ID รูปแบบ B001, B002 (padStart ช่วยเติมเลข 0)
  const generatedId = `B${String(nextNum).padStart(3, "0")}`;
  // ---------------------------------------

  const now = new Date().toISOString();
  // ใช้ generatedId ที่เราสร้างขึ้นเองแทน newId()
  const book = {
    id: generatedId,
    title,
    author,
    createdAt: now,
    updatedAt: now,
  };

  books.push(book);
  await writeBooks(books);

  return book;
}

/**
 * ฟังก์ชัน patchBook (โจทย์ข้อที่ 1)
 * แก้ไขข้อมูลบางส่วนของหนังสือ
 */
async function patchBook(id, payload) {
  const { title, author } = payload || {};

  // เงื่อนไข: ถ้าไม่ส่งทั้ง title และ author มาเลย → response 400 BAD_REQUEST
  if (!title && !author) {
    throw new AppError(
      400,
      "BAD_REQUEST",
      "title or author is required for update",
    );
  }

  const books = await readBooks();
  const index = books.findIndex((b) => b.id === id);

  // เงื่อนไข: ถ้า id ไม่เจอในไฟล์ → response 404 NOT_FOUND
  if (index === -1) {
    throw new AppError(404, "NOT_FOUND", "book not found");
  }

  // อัปเดตเฉพาะ field ที่ส่งมา (title และ/หรือ author)
  if (title) books[index].title = title;
  if (author) books[index].author = author;

  // อัปเดต updatedAt ทุกครั้งที่แก้ข้อมูล
  books[index].updatedAt = new Date().toISOString();

  // บันทึกข้อมูลกลับลงไฟล์ผ่าน Repository
  await writeBooks(books);

  return books[index];
}

/**
 * ฟังก์ชัน deleteBook (โจทย์ข้อที่ 2)
 * ลบหนังสือออกจากรายการ
 */
async function deleteBook(id) {
  // 1. อ่านข้อมูลทั้งหมดจากไฟล์
  const books = await readBooks();

  // 2. ตรวจสอบว่ามีหนังสือ id นี้อยู่จริงหรือไม่
  const exists = books.find((b) => b.id === id);
  if (!exists) {
    // เงื่อนไข: ถ้า id ไม่เจอ → response 404 NOT_FOUND
    throw new AppError(404, "NOT_FOUND", "book not found");
  }

  // 3. ใช้ filter เพื่อสร้าง Array ใหม่ที่ไม่มีหนังสือ ID นั้นอยู่
  const updatedBooks = books.filter((b) => b.id !== id);

  // 4. บันทึก Array ใหม่กลับลงไฟล์ผ่าน Repository
  await writeBooks(updatedBooks);

  // สำหรับ 204 No Content ในระดับ Service มักจะ return true หรือค่าว่าง
  // เพื่อให้ Controller ทราบว่าทำงานสำเร็จ
  return true;
}

module.exports = {
  AppError,
  listBooks,
  getBookById,
  createBook,
  patchBook,
  deleteBook,
};
