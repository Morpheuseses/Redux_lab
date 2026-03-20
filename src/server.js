const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// отдаем готовую сборку
app.use(express.static(path.join(__dirname, "dist")));

// пример API
//app.get("/api/value", (req, res) => {
//  res.json({ value: 123 });
//});

// главная страница
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server started: http://localhost:${PORT}`);
});
