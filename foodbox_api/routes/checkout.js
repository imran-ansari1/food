const express = require("express");
const route = express.Router();
const db = require("../db");
const CryptoJS = require("crypto-js");

const SECRET_KEY = process.env.SECRET_KEY;

route.post("/checkout", async (req, res) => {
  const encryptedData = req.body.data;
  if (!encryptedData || typeof encryptedData !== "string") {
    return res.status(401).json({
      status: "error",
      message: "Unauthorized: Encrypted data is required.",
    });
  }

  let decryptedText, decryptedData;
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
    decryptedText = bytes.toString(CryptoJS.enc.Utf8);

    if (!decryptedText) {
      return res.status(401).json({
        status: "error",
        message: "Unauthorized: Failed to decrypt data.",
      });
    }
    decryptedData = JSON.parse(decryptedText);
  } catch (error) {
    return res.status(401).json({
      status: "error",
      message: "Unauthorized: Invalid or malformed encrypted payload.",
    });
  }

  const {
    cartItems,
    userId,
    promoCode,
    totalOriginalPrice,
    totalDishDiscount,
    promoDiscountApplied,
    payableAmount,
    customer_note,
    isDirectCheckout
  } = decryptedData;
  if (!cartItems?.length || !userId) {
    return res.status(400).json({
      status: "error",
      message: "Missing cartItems or userId",
    });
  }

  const order_id = Math.floor(Math.random() * 1e10).toString();
  const now = new Date();
  const indiaTime = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
  );
  const order_date = indiaTime.toISOString().slice(0, 10);
  const order_time = now.toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
  });

  try {
    // Insert into orders table - CORRECTED PARAMETER ORDER
    const orderQuery = `
      INSERT INTO orders (
        order_id, order_date, order_time, userid,
        totalOriginalPrice, totalDishDiscount, promoCode, customer_note,
        coupondiscount, payableAmount
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await db.promise().query(orderQuery, [
      order_id,
      order_date,
      order_time,
      userId,
      totalOriginalPrice,
      totalDishDiscount,
      promoCode || null, // Handle empty promo code
      customer_note || null, // Now in correct position
      promoDiscountApplied || 0, // coupondiscount
      payableAmount
    ]);

    // Insert into order_details
    const orderDetailsData = cartItems.map((item) => [
      order_id,
      item.restaurant_id,
      item.menu_id,
      item.price,
      item.discounted_price,
      item.quantity,
      item.discount,
    ]);
    const detailsQuery = `
      INSERT INTO order_details (
        order_id, restaurant_id, menu_id,
        price, discounted_price, quantity,
        discount_percentage
      ) VALUES ?
    `;
    await db.promise().query(detailsQuery, [orderDetailsData]);

    // Clear cart after successful order if it is not a direct checkout
    if(!isDirectCheckout){
      await db.promise().query("DELETE FROM cart WHERE userid = ?", [userId]);
    }
    
    res.json({
      status: "success",
      order_id,
      message: "Order placed successfully!",
    });
  } catch (err) {
    console.error("Checkout error:", err);
    res.status(500).json({
      status: "error",
      message: "Checkout failed",
      error: err.message,
    });
  }
});

module.exports = route;
