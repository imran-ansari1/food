const express = require("express");
const router = express.Router();
const db = require("../db");
const path = require("path");
const multer = require("multer");
const fs = require("fs");
const sendEmail = require("./sendmail");
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/logo");
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + ext);
  },
});
const upload = multer({ storage });

// http://localhost:4000/restaurant/add-restaurant
router.post("/add-restaurant", upload.single("logo"), async (req, res) => {
  const {
    restaurant_id, restaurant_name, address_id, contact_number, email, cuisine_type,
    opening_days, opening_time, closing_time, website, restaurant_type,
    description
  } = req.body;

  const logo = req.file ? req.file.path : "uploads/logo/defaultlogo.png";

  try {
    const [result] = await db.promise().query(`
      INSERT INTO restaurants (
        restaurant_id, restaurant_name, address_id, contact_number, email, cuisine_type,
        opening_days, opening_time, closing_time, website, restaurant_type,
        description, logo, isactive
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      restaurant_id, restaurant_name, address_id, contact_number, email, cuisine_type,
      opening_days, opening_time, closing_time, website, restaurant_type,
      description, logo, 1 // default to active
    ]);

    const subject = "Thank You for Registering on Foodbox!";
    const html = `
      <div style="font-family: Arial, sans-serif; color: #333; line-height:1.6; max-width:600px; margin:auto; padding:20px; background:#f9f9f9; border-radius:8px;">
        <h2 style="color:#1a73e8; text-align:center;">Welcome to Foodbox!</h2>
        <p>Hi ${restaurant_name},</p>
        <p>Thank you for registering with us. Your profile is now under review, and we’ll notify you as soon as it’s approved.</p>
        <p>If you have any questions, feel free to reach out at <a href="mailto:Foodbox@gmail.com">Foodbox@gmail.com</a>.</p>
        <p style="margin-top:20px;">Best regards,<br/>The Foodbox Team</p>
      </div>
    `;

    await sendEmail(email, subject, html);

    // 4) Respond
    res.status(201).json({
      message: "Restaurant created and welcome email triggered.",
      restaurant_id
    });

  } catch (err) {
    console.error("create-restaurant error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});


// http://localhost:4000/restaurant/restaurants
router.get("/restaurants", async (req, res) => {
  try {
    const [rows] = await db.promise().query("SELECT * FROM restaurants WHERE isactive !=0  ORDER BY created_at ASC");
    const withLogo = rows.map(r => {
      let logoPath = r.logo ? r.logo : "uploads/logo/defaultlogo.png";
      if (!fs.existsSync(logoPath)) {
        logoPath = "uploads/logo/defaultlogo.png";
      }
      return { ...r, logo: logoPath };
    });
    res.status(200).json(withLogo);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// http://localhost:4000/restaurant/restaurant/:id
router.get("/restaurant/:id", async (req, res) => {
  try {
    const [rows] = await db.promise().query("SELECT * FROM restaurants WHERE restaurant_id = ?", [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Restaurant not found" });
    }
    const restaurant = rows[0];
    let logoPath = restaurant.logo ? restaurant.logo : "uploads/logo/defaultlogo.png";
    if (!fs.existsSync(logoPath)) {
      logoPath = "uploads/logo/defaultlogo.png";
    }
    restaurant.logo = logoPath;
    res.status(200).json(restaurant);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// http://localhost:4000/restaurant/restaurant/:id
router.put("/restaurant/:id", upload.single("logo"), async (req, res) => {
  const {
    restaurant_name, address_id, contact_number, email, cuisine_type,
    opening_days, opening_time, closing_time, website, restaurant_type,
    description
  } = req.body;

  try {
    // 1. Get existing restaurant to access old logo path
    const [existing] = await db.promise().query("SELECT logo FROM restaurants WHERE restaurant_id = ?", [req.params.id]);

    if (existing.length === 0) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    let oldLogo = existing[0].logo;
    let newLogo = oldLogo; // default to old

    // 2. If new file uploaded, create a new filename and delete old logo
    if (req.file) {
      const ext = path.extname(req.file.originalname);
      const randomSuffix = Math.floor(10000 + Math.random() * 90000); // 5-digit random
      const newFileName = `restaurant_${req.params.id}_${randomSuffix}${ext}`;
      const newPath = path.join("uploads/logo", newFileName);

      fs.renameSync(req.file.path, newPath); // Rename uploaded file
      newLogo = newPath;

      // Delete old logo if not default
      if (oldLogo && oldLogo !== "uploads/logo/defaultlogo.png" && fs.existsSync(oldLogo)) {
        fs.unlinkSync(oldLogo);
      }
    }

    // 3. Update database
    const [upd] = await db.promise().query(`
      UPDATE restaurants SET 
        restaurant_name = ?, address_id = ?, contact_number = ?, 
        email = ?, cuisine_type = ?, opening_days = ?, opening_time = ?, 
        closing_time = ?, website = ?, restaurant_type = ?, 
        description = ?, logo = ?
      WHERE restaurant_id = ?
    `, [
      restaurant_name, address_id, contact_number, email, cuisine_type,
      opening_days, opening_time, closing_time, website, restaurant_type,
      description, newLogo, req.params.id
    ]);

    if (upd.affectedRows === 0) {
      return res.status(404).json({ message: "Restaurant not found on update" });
    }

    // 4. Send “thank you” email
    const subject = "Thank You for Registering on Foodbox!";
    const html = `
      <div style="font-family: Arial, sans-serif; color: #333; line-height:1.6; max-width:600px; margin:auto; padding:20px; background:#f9f9f9; border-radius:8px;">
        <h2 style="color:#1a73e8; text-align:center;">Profile Update Received</h2>
        <p>Hi ${existing.restaurant_name},</p>
        <p>Thanks for updating your profile! It’s back with us and under review. We’ll let you know once it’s approved.</p>
        <p style="margin-top:20px;">— The Foodbox Team</p>
      </div>
    `;
    await sendEmail(email, subject, html);
    return res.status(200).json({
      message: "Restaurant updated and registration email triggered."
    });

  } catch (err) {
    console.error("🔥 update-restaurant error:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

// http://localhost:4000/restaurant/restaurant/:id
router.delete("/restaurant/:id", async (req, res) => {
  try {
    const [result] = await db.promise().query(`
      DELETE FROM restaurants WHERE restaurant_id = ?`, [req.params.id]);
    res.status(200).json({ message: "Restaurant deleted (soft)" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});
// http://localhost:4000/restaurant/restaurantlist
router.get("/restaurantlist", async (req, res) => {
  try {
    const query = `
      SELECT 
        r.restaurant_id,
        r.restaurant_name,
        r.address_id AS restaurant_address_id,
        r.contact_number,
        r.email AS restaurant_email,
        r.cuisine_type,
        r.Opening_days,
        r.opening_time,
        r.closing_time,
        r.website,
        r.restaurant_type,
        r.description,
        r.logo,
        r.isactive,

        u.userid,
        u.name AS user_name,
        u.email AS user_email,
        u.mobile,
        u.profile_url,

        vu.venue_users_id,
        vu.venue_id AS venue_users_venue_id,
        vu.venue_description,

        v.venue_id,
        v.venue_name,
        v.type AS venue_type,
        c.city_id,
        c.cityname,
        c.statename,
        c.country,
        COALESCE(AVG(rr.rating), 0) AS average_rating,
        COUNT(rr.rating) AS total_ratings
      FROM restaurants r
      LEFT JOIN users u ON u.restaurant_id = r.restaurant_id
      LEFT JOIN venue_users vu ON vu.userid = u.userid
      LEFT JOIN venue v ON v.venue_id = vu.venue_id
      LEFT JOIN cities c ON c.city_id = v.city_id
      LEFT JOIN restaurant_ratings rr ON rr.restaurant_id = r.restaurant_id
      WHERE r.isactive = 1
      GROUP BY 
      r.restaurant_id, r.restaurant_name, r.address_id, r.contact_number, r.email,
      r.cuisine_type, r.Opening_days, r.opening_time, r.closing_time, r.website,
      r.restaurant_type, r.description, r.logo, r.isactive, r.created_at,
      u.userid, u.name, u.email, u.mobile, u.profile_url,
      vu.venue_users_id, vu.venue_id, vu.venue_description,
      v.venue_id, v.venue_name, v.type,
      c.city_id, c.cityname, c.statename, c.country
      ORDER BY r.created_at ASC
    `;

    const [rows] = await db.promise().query(query);
    const withLogo = rows.map(r => {
      let logoPath = r.logo ? r.logo : "uploads/logo/defaultlogo.png";
      if (!fs.existsSync(logoPath)) {
        logoPath = "uploads/logo/defaultlogo.png";
      }
      return { ...r, logo: logoPath };
    });
    res.status(200).json(withLogo);
  } catch (err) {
    console.error("Error fetching restaurant full info:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// http://localhost:4000/restaurant/restaurantdetails/:id
router.get("/restaurantdetails/:restaurant_id", async (req, res) => {
  const { restaurant_id } = req.params;

  try {
    const query = `
      SELECT 
        r.restaurant_id,
        r.restaurant_name,
        r.address_id AS restaurant_address_id,
        r.isactive,
        r.contact_number,
        r.email AS restaurant_email,
        r.cuisine_type,
        r.Opening_days,
        r.opening_time,
        r.closing_time,
        r.website,
        r.restaurant_type,
        r.description,
        r.logo,
        r.created_at,

        u.userid,
        u.name AS user_name,
        u.email AS user_email,
        u.gender,
        u.mobile,
        u.profile_url,

        vu.venue_users_id,
        vu.venue_id AS venue_users_venue_id,
        vu.venue_description,

        v.venue_id,
        v.venue_name,
        v.type AS venue_type,

        a.*,

        c.city_id,
        c.cityname,
        c.statename,
        c.country

      FROM restaurants r
      LEFT JOIN users u ON u.restaurant_id = r.restaurant_id
      LEFT JOIN venue_users vu ON vu.userid = u.userid
      LEFT JOIN venue v ON v.venue_id = vu.venue_id
      LEFT JOIN address a ON a.address_id = v.address_id
      LEFT JOIN cities c ON c.city_id = a.city_id

      WHERE r.restaurant_id = ?
      LIMIT 1
    `;

    const [rows] = await db.promise().query(query, [restaurant_id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    const restaurant = rows[0];
    let logoPath = restaurant.logo ? restaurant.logo : "uploads/logo/defaultlogo.png";
    if (!fs.existsSync(logoPath)) {
      logoPath = "uploads/logo/defaultlogo.png";
    }
    restaurant.logo = logoPath;
    res.status(200).json(restaurant);
  } catch (err) {
    console.error("Error fetching restaurant detail:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put('/activate/:id', async (req, res) => {
  try {

    if (!req.params.id) {
      return res.status(400).json({ message: "Request restaurant_id not found." });
    }
    const response = await db.promise().query('UPDATE restaurants SET isactive = 1 WHERE restaurant_id = ?', [req.params.id]);
    if (response[0].affectedRows === 0) return res.status(404).json({ message: "Restaurant not found or already activated." });
    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

router.put('/deactivate/:id', async (req, res) => {
  try {

    if (!req.params.id) {
      return res.status(400).json({ message: "Request restaurant_id not found." });
    }
    const response = await db.promise().query('UPDATE restaurants SET isactive = 2 WHERE restaurant_id = ?', [req.params.id]);
    if (response[0].affectedRows === 0) return res.status(404).json({ message: "Restaurant not found or already deactivated." });
    res.status(200).json({ success: true });
  } catch (err) {

    res.status(500).json({ error: 'Database error' });
  }
});

// http://localhost:4000/restaurant/status/:id - PUT
router.put("/status/:id", async (req, res) => {
  const { status } = req.body;

  if (!['online', 'offline'].includes(status)) {
    return res.status(400).json({ message: "Status must be 'online' or 'offline'" });
  }

  try {
    const [result] = await db
      .promise()
      .query("UPDATE restaurants SET status = ? WHERE restaurant_id = ?", [
        status,
        req.params.id,
      ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    res.status(200).json({ message: `Restaurant status updated to ${status}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err });
  }
});


router.get("/:restaurantId/sales", async (req, res) => {
  const { restaurantId } = req.params;
  const { period, start, end } = req.query;



  if (!period) {
    return res.status(400).json({ error: "Period is required (monthly, yearly, overall, custom)" });
  }

  if (period === "custom" && (!start || !end)) {
    return res.status(400).json({ error: "Start and end dates are required for custom period" });
  }

  try {
    // Validate restaurant ID and active status
    const [restaurantCheck] = await db.promise().query(
      "SELECT restaurant_id FROM restaurants WHERE restaurant_id = ? AND isactive = 1",
      [restaurantId]
    );

    if (restaurantCheck.length === 0) {
      return res.status(404).json({ error: "Restaurant not found or inactive" });
    }

    // Build dynamic date filter based on period
    let dateFilter = "";
    const params = [restaurantId];

    if (period === "custom") {
      dateFilter = "AND o.order_date BETWEEN ? AND ?";
      params.push(start, end);
    }

    const [orders] = await db.promise().query(
      `
    SELECT 
      o.order_id,
      o.order_date,
      o.payableAmount
    FROM orders o
    WHERE EXISTS (
      SELECT 1 FROM order_details od
      WHERE od.order_id = o.order_id AND od.restaurant_id = ?
    )
    AND o.order_status IN ('Completed')
    ${dateFilter}
  `,
      params
    );



    if (orders.length === 0) {
      return res.json({
        summary: {
          totalRevenue: 0,
          totalOrders: 0,
          averageOrderValue: 0
        },
        chartData: [],
        dataSource: "database"
      });
    }

    // Group orders based on period
    const chartMap = new Map();
    let totalRevenue = 0;
    let totalOrders = 0;

    orders.forEach(order => {
      const revenue = order.payableAmount || 0;
      let label = "";

      const orderDate = new Date(order.order_date);

      switch (period) {
        case "monthly":
          label = orderDate.toLocaleString("default", { month: "short", year: "numeric" }); // e.g., "Jul 2025"
          break;
        case "yearly":
          label = orderDate.getFullYear().toString(); // e.g., "2025"
          break;
        case "custom":
          label = orderDate.toISOString().split("T")[0]; // e.g., "2025-07-25"
          break;
        case "overall":
          label = "Overall";
          break;
      }

      if (!chartMap.has(label)) {
        chartMap.set(label, { revenue: 0, orders: 0 });
      }

      const entry = chartMap.get(label);
      entry.revenue += revenue;
      entry.orders += 1;
      chartMap.set(label, entry);

      totalRevenue += revenue;
      totalOrders += 1;
    });

    let chartData = Array.from(chartMap.entries()).map(([name, { revenue, orders }]) => ({
      name,
      revenue: parseFloat(revenue.toFixed(2)),
      orders
    }));

    // Sort by date if custom
    if (period === "custom") {
      chartData.sort((a, b) => new Date(a.name).getTime() - new Date(b.name).getTime());
    }

    const averageOrderValue = totalOrders > 0
      ? parseFloat((totalRevenue / totalOrders).toFixed(2))
      : 0;

    res.json({
      summary: {
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        totalOrders,
        averageOrderValue
      },
      chartData,
      dataSource: "database"
    });

  } catch (err) {
    console.error("Error generating sales data:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// http://localhost:4000/restaurant/:id/statsandreport?granularity=monthly&from=2020-01-01&to=2025-08-01
router.get("/:id/statsandreport", async (req, res) => {
  const { id } = req.params;
  const { granularity, from, to } = req.query;
  if (!id) {
    return res.status(400).json({ error: "Please provide id" });
  }
  if (!granularity || !from || !to) {
    return res.status(400).json({ error: "Please provide granularity, from and to" });
  }
  try {
    function getGroupBy(granularity) {
      switch (granularity) {
        case "daily":
          return "DATE(order_date)";
        case "weekly":
          return "YEAR(order_date), WEEK(order_date)";
        case "monthly":
          return "DATE_FORMAT(order_date, '%Y-%m')";
        case "yearly":
          return "YEAR(order_date)";
        default:
          return "DATE(order_date)";
      }
    }

    const groupBy = getGroupBy(granularity);

    const salesData = await db.promise().query(`
          SELECT 
          ${groupBy} AS label, SUM(o.payableAmount) AS value
          FROM
          orders o
          JOIN
          (SELECT DISTINCT
          order_id
          FROM
            order_details
          WHERE
            restaurant_id = ?) od ON o.order_id = od.order_id
          WHERE
          o.order_date BETWEEN ? AND ?
          GROUP BY ${groupBy}
          ORDER BY o.order_date ASC;
        `, [id, from, to]);

    const paymentData = await db.promise().query(`
          SELECT
          SUM(o.payment_online) AS total_online,
          SUM(o.payment_cash) AS total_cash
          FROM
          orders o
          WHERE
          o.order_id IN (
          SELECT DISTINCT od.order_id
          FROM order_details od
          WHERE od.restaurant_id = ?
          )
          AND o.order_date BETWEEN ? AND ?
        `, [id, from, to]);

    const categoryRevenue = await db.promise().query(`
          SELECT 
          m.category AS category, 
          SUM(d.discounted_price) AS amount
          FROM 
          order_details d
          JOIN 
          menu m ON d.menu_id = m.menu_id
          JOIN 
          orders o ON d.order_id = o.order_id
          WHERE 
          d.restaurant_id = ?                  
          AND o.order_date BETWEEN ? AND ?     
          GROUP BY 
          m.category;

            `, [id, from, to]);

    const orderOverTime = await db.promise().query(`
          SELECT 
          ${groupBy} AS Date, 
          COUNT(DISTINCT o.order_id) AS totalOrders
          FROM 
          orders o
          WHERE 
          o.order_id IN (
          SELECT DISTINCT d.order_id
          FROM order_details d
          WHERE d.restaurant_id = ?
          )
          AND o.order_date BETWEEN ? AND ?
        GROUP BY 
        ${groupBy};
        `, [id, from, to]);

    const orderStatus = await db.promise().query(`
          SELECT 
          o.order_status AS Orderstatus, 
          COUNT(DISTINCT o.order_id) AS value
          FROM 
          orders o
          WHERE 
          o.order_id IN (
          SELECT DISTINCT d.order_id
          FROM order_details d
          WHERE d.restaurant_id = ?
          )
          AND o.order_date BETWEEN ? AND ?
          GROUP BY 
          o.order_status;
        `, [id, from, to]);

    const peakHours = await db.promise().query(`
          SELECT
          DAYNAME(o.order_date) AS day_of_week,
          HOUR(STR_TO_DATE(o.order_time, '%h:%i:%s %p')) AS hour_of_day,
          COUNT(DISTINCT o.order_id) AS order_count
          FROM
          orders o
          WHERE
          o.order_id IN (
          SELECT DISTINCT d.order_id
          FROM order_details d
          WHERE d.restaurant_id = ?
            )
          AND o.order_date BETWEEN ? AND ?
          GROUP BY
          day_of_week, hour_of_day
          ORDER BY
          FIELD(day_of_week, 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'),
          hour_of_day;

        `, [id, from, to]);

    const menuData = await db.promise().query(`
            SELECT 
            m.dish_name AS menuName,
            COUNT(d.order_id) AS totalOrders
            FROM
            order_details d
            JOIN
            menu m ON m.menu_id = d.menu_id
            JOIN
            orders o ON o.order_id = d.order_id
            WHERE
            o.order_date BETWEEN ? AND ?
            GROUP BY d.menu_id
            ORDER BY totalOrders DESC
        `, [from, to]);

    res.status(200).json({
      salesData: salesData[0],
      paymentData: paymentData[0],
      categoryRevenue: categoryRevenue[0],
      orderOverTime: orderOverTime[0],
      orderStatus: orderStatus[0],
      peakHours: peakHours[0],
      menuData: menuData[0]
    })
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// http://localhost:4000/restaurant/restaurant_status/:id - GET
router.get("/restaurant_status/:id", async (req, res) => {
  try {
    const [rows] = await db
      .promise()
      .query(
        "SELECT opening_time, closing_time, manual_status FROM restaurants WHERE restaurant_id = ?",
        [req.params.id]
      );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    const { opening_time, closing_time, manual_status } = rows[0];

    // Manual override takes priority
    if (manual_status) {
      return res.status(200).json({ status: manual_status });
    }

    const getMinutes = (timeStr) => {
      const [time, modifier] = timeStr.split(" ");
      let [hours, minutes] = time.split(":").map(Number);
      if (modifier === "PM" && hours < 12) hours += 12;
      if (modifier === "AM" && hours === 12) hours = 0;
      return hours * 60 + minutes;
    };

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const open = getMinutes(opening_time);
    const close = getMinutes(closing_time);

    let isOpen;
    if (open < close) {
      isOpen = currentMinutes >= open && currentMinutes < close;
    } else {
      isOpen = currentMinutes >= open || currentMinutes < close;
    }

    res.status(200).json({ status: isOpen ? "online" : "offline" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err });
  }
});

// http://localhost:4000/restaurant/manual_status/:id - PUT
router.put("/manual_status/:id", async (req, res) => {
  const { status } = req.body;

  if (!['online', 'offline', null].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  try {
    await db
      .promise()
      .query("UPDATE restaurants SET manual_status = ? WHERE restaurant_id = ?", [
        status, req.params.id,
      ]);

    res.status(200).json({ message: `Manual status set to ${status}` });
  } catch (err) {
    console.error("Failed to update manual status:", err);
    res.status(500).json({ message: "Server error", error: err });
  }
});

// http://localhost:4000/restaurant/:res_id/rating/:userid
router.post("/:res_id/rating/:userid", async (req, res) => {
  const { res_id, userid } = req.params;
  const { rating } = req.body;

  if (rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Rating must be between 1 and 5" });
  }

  if (!res_id || !userid || !rating) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const [result] = await db
      .promise()
      .query(
        ` INSERT INTO restaurant_ratings (userid, restaurant_id, rating)
          VALUES (?, ?, ?)
          ON DUPLICATE KEY UPDATE
          rating = VALUES(rating),
          created_at = CURRENT_TIMESTAMP;`,
        [ userid, res_id, rating]
      );

    res.status(201).json({ message: "Rating added successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err });
  }
})

// http://localhost:4000/restaurant/:res_id/getratingbyuser/:userid
router.get("/:res_id/getratingbyuser/:userid", async (req, res) => {
  const { res_id, userid } = req.params;

  if (!res_id || !userid) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const [result] = await db
      .promise()
      .query(
        `SELECT rating as rating
        FROM restaurant_ratings
        WHERE restaurant_id = ? AND userid = ?`,
        [res_id, userid]
      );

    res.status(200).json({
      rating: result[0].rating
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err });
  }
})

// http://localhost:4000/restaurant/:res_id/ratings
router.get("/:res_id/ratings", async (req, res) => {
  const { res_id } = req.params;
  try {
    const [average] = await db
      .promise()
      .query(
        `SELECT ROUND(AVG(rating), 1) AS average_rating
        FROM restaurant_ratings
        WHERE restaurant_id = ?`,
        [res_id]
      );

      const [ratings] = await db
      .promise()
      .query(
        `
        SELECT rating as rating, COUNT(*) as count
        FROM restaurant_ratings
        WHERE restaurant_id = ?
        GROUP BY rating
        `,
        [res_id]
      )
    res.status(200).json({
      average_rating: average[0].average_rating,
      ratings: ratings
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err });
  }
})

// http://localhost:4000/restaurant/:res_id/average_rating
router.get("/:res_id/average_rating", async (req, res) => {
  const { res_id } = req.params;

  if (!res_id) {
    return res.status(400).json({ message: "All fields are required" });
  }
  try {
    const [result] = await db
      .promise()
      .query(
        ` SELECT ROUND(AVG(rating), 1) AS average_rating
        FROM restaurant_ratings
        WHERE restaurant_id = ?`,
        [res_id]
      );
    res.status(200).json(result[0]);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err });
  }
})

// http://localhost:4000/restaurant/:res_id/rating/:userid
router.post("/:res_id/review/:userid", async (req, res) => {
  const { res_id, userid } = req.params;
  const { review } = req.body;

  if (!res_id || !userid || !review) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const [result] = await db
      .promise()
      .query(
        ` INSERT INTO restaurant_ratings (userid, restaurant_id, review)
          VALUES (?, ?, ?)
          ON DUPLICATE KEY UPDATE
          review = VALUES(review),
          created_at = CURRENT_TIMESTAMP;`,
        [ userid, res_id, review]
      );

    res.status(201).json({ message: "Review added successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err });
  }
})

// http://localhost:4000/restaurant/:res_id/reviews
router.get("/:res_id/reviews", async (req, res) => {
  const { res_id } = req.params;
  if (!res_id) {
    return res.status(400).json({ message: "All fields are required" });
  }
  try {
    const [reviews] = await db
      .promise()
      .query(
        `SELECT userid, rating, review, created_at
        FROM restaurant_ratings
        WHERE restaurant_id = ? and review != ''`,
        [res_id]
      );
    res.status(200).json({
      reviews: reviews
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err });
  }
})
module.exports = router;
