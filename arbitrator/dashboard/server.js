const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname)));

app.get("/status", (req, res) => {
  try {
    const data = fs.readFileSync("/data/state.json");
    res.json(JSON.parse(data));
  } catch {
    res.json({ message: "No data yet" });
  }
});

app.listen(PORT, () => {
  console.log(`Green Dashboard running on port ${PORT}`);
});