const express = require("express");
const router = express.Router();
const db = require("../db");

// 🔹 POST  //http://localhost:4000/cart/addtocart
router.post("/addtocart", async (req, res) => {
  const { userid, menu_id, quantity = 1, forceClear = false } = req.body;

  if (!userid || !menu_id) {
    return res.status(400).json({ error: "userid and menu_id are required" });
  }

  try {
    const [menuRows] = await db
      .promise()
      .query("SELECT restaurant_id FROM menu WHERE menu_id = ?", [menu_id]);

    if (menuRows.length === 0) {
      return res.status(404).json({ error: "Menu item not found" });
    }
    const restaurant_id = menuRows[0].restaurant_id;
    const [existingCart] = await db
      .promise()
      .query("SELECT DISTINCT restaurant_id FROM cart WHERE userid = ? AND isactive = 1", [userid]);
    if (
      existingCart.length > 0 &&
      existingCart[0].restaurant_id !== restaurant_id
    ) {
      if (!forceClear) {
        return res.status(409).json({
          message: "Cart has items from a different restaurant.",
          requireConfirmation: true,
        });
      }

      await db
        .promise()
        .query("DELETE FROM cart WHERE userid = ?", [userid]);
    }

    const [existingItem] = await db
      .promise()
      .query(
        "SELECT * FROM cart WHERE userid = ? AND menu_id = ? AND isactive = 1",
        [userid, menu_id]
      );

    if (existingItem.length > 0) {
      const newQty = existingItem[0].quantity + quantity;
      await db
        .promise()
        .query("UPDATE cart SET quantity = ? WHERE cart_id = ?", [
          newQty,
          existingItem[0].cart_id,
        ]);
      return res.json({
        message: "Cart updated",
        cart_id: existingItem[0].cart_id,
      });
    }

    const [insertResult] = await db
      .promise()
      .query(
        "INSERT INTO cart (userid, restaurant_id, menu_id, quantity) VALUES (?, ?, ?, ?)",
        [userid, restaurant_id, menu_id, quantity]
      );

    res.json({ message: "Added to cart", cart_id: insertResult.insertId });
  } catch (err) {
    res.status(500).json({ error: "DB error", details: err });
  }
});

// 🔹 GET  //http://localhost:4000/cart/getallcartitems
router.get("/getallcartitems", async (req, res) => {
  try {
    const [rows] = await db.promise().query("SELECT * FROM cart");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Database error", details: err });
  }
});

// 🔹 GET  //http://localhost:4000/cart/byuser/:userid
router.get("/byuser/:userid", async (req, res) => {
  const { userid } = req.params;

  try {
    const [rows] = await db
      .promise()
      .query("SELECT * FROM cart WHERE userid = ? AND isactive = 1", [userid]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Database error", details: err });
  }
});

// 🔹 GET  //http://localhost:4000/cart/detailedcart/1319724672
router.get("/detailedcart/:userid", async (req, res) => {
  const { userid } = req.params;

  try {
    const [rows] = await db.promise().query(
      `SELECT 
          c.cart_id,
          c.userid,
          c.menu_id,
          c.quantity,
          c.isactive,
          c.created_on,
          c.updated_on,
          m.dish_name,
          m.dish_img,
          m.price,
          m.discount,
          m.discounted_price,
          m.description,
          m.category,
          m.preparation_time,
          m.is_veg,
          m.restaurant_id
        FROM cart c
        JOIN menu m ON c.menu_id = m.menu_id
        WHERE c.userid = ? AND c.isactive = 1`,
      [userid]
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Database error", details: err });
  }
});

// 🔹 PUT  //http://localhost:4000/cart/:cart_id
router.put("/:cart_id", async (req, res) => {
  const { cart_id } = req.params;
  const { quantity } = req.body;

  if (quantity == null) {
    return res.status(400).json({ error: "Quantity is required" });
  }

  try {
    const [result] = await db
      .promise()
      .query("UPDATE cart SET quantity = ? WHERE cart_id = ?", [
        quantity,
        cart_id,
      ]);
    res.json({ message: "Cart updated", result });
  } catch (err) {
    res.status(500).json({ error: "Database error", details: err });
  }
});

// 🔹 DELETE  //http://localhost:4000/cart/clear-cart/:userid
router.delete("/clear-cart/:userid", async (req, res) => {
  const { userid, menu_id } = req.params;

  if (!userid) {
    return res.status(400).json({ error: "Missing userid" });
  }

  try {
    const [result] = await db
      .promise()
      .query("DELETE FROM cart WHERE userid = ?", [userid]);
    res.json({ message: "Cart item removed", result });
  } catch (err) {
    res.status(500).json({ error: "Database error", details: err });
  }
});


// 🔹 DELETE  //http://localhost:4000/cart/:cart_id
router.delete("/:cart_id", async (req, res) => {
  const { cart_id } = req.params;

  if (!cart_id) {
    return res.status(400).json({ error: "Missing userid or cart_id" });
  }

  try {
    const [result] = await db
      .promise()
      .query("DELETE FROM cart WHERE cart_id = ? ", [cart_id]);
    res.json({ message: "Cart item removed", result });
  } catch (err) {
    res.status(500).json({ error: "Database error", details: err });
  }
});

module.exports = router;
