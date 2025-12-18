const express = require("express");
const multer = require("multer");
const path = require("path");
const db = require("../db");
const router = express.Router();
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/profile/");
  },
  filename: (req, file, cb) => {
    cb(null, file.fieldname + "-" + Date.now() + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowedFileTypes = /jpeg|jpg|png/;
  const mimetype = allowedFileTypes.test(file.mimetype);
  const extname = allowedFileTypes.test(path.extname(file.originalname).toLowerCase());

  if (mimetype && extname) {
    return cb(null, true);
  }
  cb(new Error("File upload only supports the following types: jpeg, jpg, png."));
};

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter,
}).single("profilePicture");

// http://localhost:4000/users/deleteUser
router.put("/upload-profile/:userid", (req, res) => {
  const userid = req.params.userid;

  upload(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ message: err.message });
    } else if (err) {
      return res.status(400).json({ message: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded!" });
    }
    if (!userid) {
      return res.status(400).json({ message: "Userid is missing!" });
    }

    try {
      const file_path = `uploads/profile/${req.file.filename}`;

      const query = `UPDATE users SET profile_url = ? WHERE userid = ?;`;
      const [result] = await db.promise().query(query, [file_path, userid]);

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "User not found!" });
      }

      res.status(200).json({
        message: "Profile Updated Successfully.",
        imageUrl: file_path, 
      });
    } catch (err) {
      res.status(500).json({ message: "Internal server error." });
    }
  });
});

module.exports = router;
