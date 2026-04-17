const express = require("express");
const cors = require("cors");
const multer = require("multer");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

/* =========================
   🔥 MONGODB CONNECTION
========================= */
mongoose.connect("mongodb://127.0.0.1:27017/notesApp");

mongoose.connection.on("connected", () => {
  console.log("MongoDB Connected ✅");
});

/* =========================
   👤 USER MODEL
========================= */
const User = mongoose.model("User", {
  email: String,
  password: String,
});

/* =========================
   📁 FILE MODEL
========================= */
const File = mongoose.model("File", {
  filename: String,
});

/* =========================
   📁 STATIC FOLDER
========================= */
app.use("/uploads", express.static("uploads"));

/* =========================
   📤 MULTER SETUP
========================= */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

/* =========================
   🧾 SIGNUP API
========================= */
app.post("/signup", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = new User({ email, password });
    await user.save();

    res.json({ success: true });
  } catch (err) {
    res.json({ success: false });
  }
});

/* =========================
   🔐 LOGIN API
========================= */
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, password });

    if (user) {
      res.json({ success: true });
    } else {
      res.json({ success: false });
    }
  } catch (err) {
    res.json({ success: false });
  }
});

/* =========================
   📤 UPLOAD FILE
========================= */
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const newFile = new File({ filename: req.file.filename });
    await newFile.save();

    res.json({ success: true });
  } catch (err) {
    res.json({ success: false });
  }
});

/* =========================
   📂 GET FILES
========================= */
app.get("/files", async (req, res) => {
  try {
    const files = await File.find();

    res.json({
      success: true,
      files: files.map((f) => f.filename),
    });
  } catch (err) {
    res.json({ success: false });
  }
});

/* =========================
   🗑 DELETE FILE
========================= */
app.delete("/delete/:filename", async (req, res) => {
  try {
    const filename = req.params.filename;

    await File.deleteOne({ filename });

    const filePath = path.join(__dirname, "uploads", filename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.json({ success: true });
  } catch (err) {
    res.json({ success: false });
  }
});

/* =========================
   ▶ START SERVER
========================= */
app.listen(5050, () => {
  console.log("Server running on port 5050 🚀");
});