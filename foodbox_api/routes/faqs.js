const express = require("express");
const router = express.Router();
const db = require("../db");
const app = express();
app.use(express.json());

router.get("/all", async (req, res) => {
  try {
    const { type } = req.query;

    let query =
      "SELECT faq_id, question, answer, type FROM faqs WHERE isactive = 1";
    const values = [];

    if (type) {
      query += " AND type = ?";
      values.push(type);
    }

    const [faqs] = await db.promise().query(query, values);
    res.status(200).json(faqs);
  } catch (error) {
    console.error("Failed to retrieve FAQs:", error);
    res.status(500).json({ error: "Failed to retrieve FAQs" });
  }
});

router.get("/:faq_id", async (req, res) => {
  try {
    const { faq_id } = req.params;
    const query = "SELECT * FROM faqs WHERE faq_id = ? AND isactive = 1";
    const [faq] = await db.promise().query(query, [faq_id]);

    if (faq.length === 0) {
      return res.status(404).json({ message: "FAQ not found" });
    }

    res.status(200).json(faq[0]);
  } catch (error) {
    res.status(500).json({ error: "Failed to retrieve FAQ" });
  }
});

router.get("/", async (req, res) => {
  const { type } = req.query;
  try {
    if (!type) {
      return res
        .status(400)
        .json({ error: "Type query parameter is required" });
    }
    const [rows] = await db.promise().query(
      `SELECT faq_id, question, answer
   FROM faqs
   WHERE isactive = 1 AND (type = ? OR type = 'all')
   ORDER BY created_on`,
      [type]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Unable to fetch FAQs" });
  }
});

router.post("/add", async (req, res) => {
  try {
    const { question, answer, type } = req.body;

    if (!question || !answer || !type) {
      return res
        .status(400)
        .json({ error: "All fields (question, answer, type) are required" });
    }

    const query = "INSERT INTO faqs (question, answer, type) VALUES (?, ?, ?)";
    const [result] = await db.promise().query(query, [question, answer, type]);

    res
      .status(201)
      .json({ message: "FAQ added successfully", faq_id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: "Failed to add FAQ" });
  }
});

router.put("/update/:faq_id", async (req, res) => {
  try {
    const { faq_id } = req.params;
    const { question, answer, type } = req.body;

    const query =
      "UPDATE faqs SET question = ?, answer = ?, type = ? WHERE faq_id = ?";
    const [result] = await db
      .promise()
      .query(query, [question, answer, type, faq_id]);

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ message: "FAQ not found or already inactive" });
    }

    res.status(200).json({ message: "FAQ updated successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to update FAQ" });
  }
});

router.delete("/delete/:faq_id", async (req, res) => {
  try {
    const { faq_id } = req.params;

    const query = "UPDATE faqs SET isactive = 0 WHERE faq_id = ?";
    const [result] = await db.promise().query(query, [faq_id]);

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ message: "FAQ not found or already inactive" });
    }

    res.status(200).json({ message: "FAQ deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete FAQ" });
  }
});

module.exports = router;
