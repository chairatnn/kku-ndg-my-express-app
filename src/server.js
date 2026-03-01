const express = require("express");
const booksRouter = require("./routes/books");
const { AppError } = require("./services/booksService");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));
app.use("/books", booksRouter);

app.use((req, res) => {
  res.status(404).json({ ok: false, error: "NOT_FOUND" });
});

app.use((err, req, res, next) => {
  console.error(err);
  if (err instanceof AppError) {
    return res.status(err.status).json({
      ok: false,
      error: err.code,
      message: err.message
    });
  }
  res.status(500).json({ ok: false, error: "INTERNAL_SERVER_ERROR" });
});

// server.js (ตอนท้ายก่อน listen)
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({
    ok: false,
    code: err.code || "INTERNAL_ERROR",
    message: err.message
  });
});


app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});