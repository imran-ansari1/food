const express = require("express");
const router = express.Router();
const db = require("../db");

// 🔹POST  //http://localhost:4000/favorite/addtofavorite
router.post("/addtofavorite", async (req, res) => {
  const { userid, menu_id } = req.body;

  if (!userid || !menu_id) {
    return res.status(400).json({ error: "userid and menu_id are required" });
  }

  try {
    const [result] = await db
      .promise()
      .query("INSERT INTO favorites (userid, menu_id) VALUES (?, ?)", [
        userid,
        menu_id,
      ]);
    res.json({ message: "Added to favorites", fid: result.insertId });
  } catch (err) {
    res.status(500).json({ error: "DB error", details: err });
  }
});

// 🔹GET  //http://localhost:4000/favorite/getallfavorites
router.get("/getallfavorites", async (req, res) => {
  try {
    const [rows] = await db.promise().query("SELECT * FROM favorites");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Database error", details: err });
  }
});

// 🔹GET  //http://localhost:4000/favorite/byuser/:userid
router.get("/byuser/:userid", async (req, res) => {
  const { userid } = req.params;

  try {
    const [rows] = await db
      .promise()
      .query("SELECT * FROM favorites WHERE userid = ? AND isactive = 1", [
        userid,
      ]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Database error", details: err });
  }
});

// 🔹PUT  //http://localhost:4000/favorite/favorite_id
router.put("/:favorite_id", async (req, res) => {
  const { favorite_id } = req.params;
  const { menu_id } = req.body;

  try {
    const [result] = await db
      .promise()
      .query("UPDATE favorites SET menu_id = ? WHERE favorite_id = ?", [
        menu_id,
        favorite_id,
      ]);
    res.json({ message: "Favorite updated", result });
  } catch (err) {
    res.status(500).json({ error: "Database error", details: err });
  }
});

// 🔹DELETE  //http://localhost:4000/favorite/addtofavorite
router.delete("/:userid/:menu_id", async (req, res) => {
  const { userid, menu_id } = req.params;

  if (!userid || !menu_id) {
    return res.status(400).json({ error: "Missing userid or menu_id" });
  }

  try {
    const [result] = await db
      .promise()
      .query("DELETE FROM favorites WHERE menu_id = ? AND userid = ?", [
        menu_id,
        userid,
      ]);

    res.json({ message: "Favorite removed", result });
  } catch (err) {
    res.status(500).json({ error: "Database error", details: err });
  }
});

module.exports = router;
