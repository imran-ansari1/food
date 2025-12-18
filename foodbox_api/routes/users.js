const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const sendEmail = require('./sendmail');
const router = express.Router();
const db = require("../db");
const verifyJwtAdmin = require("../verifyJwtAdmin");

// http://localhost:4000/users/allusers
router.get("/allusers", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;

    const [countResult] = await db.promise().query(
      "SELECT COUNT(*) as total FROM users WHERE isactive != 0"
    );
    const total = countResult[0].total;
    const totalPages = Math.ceil(total / limit);

    const [users] = await db.promise().query(`
      SELECT userid, username, name, email, mobile, password,restaurant_id, usertype, isactive, created_on
      FROM users 
      WHERE isactive != 0
      ORDER BY created_on DESC
      LIMIT ? OFFSET ?
    `, [limit, offset]);

    res.status(200).json({
      users,
      pagination: {
        currentPage: page,
        totalPages,
        totalUsers: total,
        usersPerPage: limit
      }
    });
  } catch (err) {
    res.status(400).json(err);
  }
});
// http://localhost:4000/users/restaurants
router.get("/restaurants", async (req, res) => {
  try {
    const [rows] = await db.promise().query(`
      SELECT userid, username, name, email, mobile, password, usertype, isactive, restaurant_id, profile_url
      FROM users
      WHERE usertype = 'restaurant'
        AND isactive != 0      
      ORDER BY created_on DESC  
    `);
    res.status(200).json(rows);
  } catch (err) {
    console.error("Error fetching restaurant users:", err);
    res.status(400).json({ error: "Error fetching restaurant users",err });
  }
});


// http://localhost:4000/users/removeuser/:userid
router.delete("/removeuser/:userid", async (req, res) => {
  try {
    const userid = req.params.userid;
    const response = await db.promise().query(`
      UPDATE users SET isactive = 0 WHERE userid = '${userid}'
    `);
    res.status(200).json(response[0]);
  } catch (err) {
    res.status(400).json(err);
  }
});

// http://localhost:4000/users/deactivateuser/:userid
router.put("/deactivateuser/:userid", async (req, res) => {
  try {
    const userid = req.params.userid;
    // 1. Deactivate the user
    await db.promise().query('UPDATE users SET isactive = 2 WHERE userid = ?', [userid]);

    // 2. Check if user is a restaurant-type and get restaurant_id
    const [userRows] = await db.promise().query('SELECT usertype, restaurant_id FROM users WHERE userid = ?', [userid]);
    if (userRows.length && userRows[0].usertype === 'restaurant' && userRows[0].restaurant_id) {
      // 3. Deactivate the restaurant as well
      await db.promise().query('UPDATE restaurants SET isactive = 0 WHERE restaurant_id = ?', [userRows[0].restaurant_id]);
    }

    res.status(200).json({ message: "User deactivated." });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

// http://localhost:4000/users/adduser
router.post("/adduser", async (req, res) => {
  try {
    const { name, email, password, mobile } = req.body;
    const [existingUsers] = await db.promise().query(
      `SELECT userid, email, mobile, isactive
       FROM users
       WHERE email = ? OR mobile = ?`,
      [email, mobile]
    );

    let emailExists = false;
    let mobileExists = false;
    let deletedUserId = null;

    for (const user of existingUsers) {
      if (user.isactive === 1 || user.isactive === 2) {
        if (user.email === email)   emailExists = true;
        if (user.mobile === mobile) mobileExists = true;
      } else if (user.isactive === 0 && user.email === email) {
        deletedUserId = user.userid;
      }
    }

    if (emailExists && mobileExists) {
      return res.status(400).json({ message: "Both Email and Mobile Number are already registered." });
    } else if (emailExists) {
      return res.status(401).json({ message: "Email already exists." });
    } else if (mobileExists) {
      return res.status(402).json({ message: "Mobile number already exists." });
    }

    let result;
    let action; // for email subject/body

    if (deletedUserId) {
      [result] = await db.promise().query(
        `UPDATE users
         SET name = ?, mobile = ?, password = ?, isactive = 1
         WHERE userid = ?`,
        [name, mobile, password, deletedUserId]
      );
      action = "re-activated";
    } else {
      const userid = Math.floor(Math.random() * 1e10);
      const username =
        name.toLowerCase().replace(/\s+/g, "").slice(0, 5) +
        Math.floor(Math.random() * 1e5);

      [result] = await db.promise().query(
        `INSERT INTO users
         (userid, username, name, email, mobile, password, usertype, isactive)
         VALUES (?, ?, ?, ?, ?, ?, 'user', 1)`,
        [userid, username, name, email, mobile, password]
      );
      action = "registered";
    }

    // Send welcome email (or re-activation notice)
    const subject = action === "registered"
      ? "Welcome to Foodbox!"
      : "Your Foodbox Account Has Been Re-Activated";
    const html = `
      <h1>Hello ${name},</h1>
      <p>Your account has been <strong>${action}</strong> successfully.</p>
      <p>Thank you for choosing Foodbox!</p>
      <hr/>
      <p>If you did not initiate this, please contact our support, reach out at <a href="mailto:Foodbox@gmail.com">Foodbox@gmail.com</a>.</p>
    `;

    // await the sendEmail promise so we can catch errors if needed
    await sendEmail(email, subject, html);

    return res.status(201).json({
      message: `User ${action} successfully.`,
      data: result
    });

  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Duplicate entry detected. Please try another email or mobile." });
    }
    console.error("Registration error:", err);
    res.status(500).json({ message: "Something went wrong", error: err });
  }
});


// http://localhost:4000/users/activateuser/:id
router.put("/activateuser/:id", async (req, res) => {
  try {
    const id = req.params.id;
    await db.promise().query('UPDATE users SET isactive = 1 WHERE userid = ?', [id]);
    const [userRows] = await db.promise().query('SELECT usertype, restaurant_id FROM users WHERE userid = ?', [id]);
    if (userRows.length && userRows[0].usertype === 'restaurant' && userRows[0].restaurant_id) {
      await db.promise().query('UPDATE restaurants SET isactive = 1 WHERE restaurant_id = ?', [userRows[0].restaurant_id]);
    }
    res.status(200).json({ message: "User activated." });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

// http://localhost:4000/users/login
router.post("/login", async (req, res) => {
  const { usernameOrEmail, password } = req.body;
  try {
    const query = `
      SELECT password, userid, username, 
        CASE 
          WHEN usertype = 'restaurant' THEN 'restaurant'
          WHEN usertype = 'admin' THEN 'admin'
          WHEN usertype = 'user' THEN 'user'
          ELSE ''
        END as usertype,
        CASE 
          WHEN usertype = 'restaurant' THEN restaurant_id
          ELSE NULL
        END as restaurant_id
      FROM users 
      WHERE (isactive = 1 OR isactive = 4)
      AND (username = ? OR email = ? OR mobile = ?)
    `;

    const [rows] = await db
      .promise()
      .query(query, [usernameOrEmail, usernameOrEmail, usernameOrEmail]);

    if (rows.length === 0) {
      return res.status(422).json({ message: "User Not Found", loginStatus: false });
    }

    const user = rows[0];
    const isPasswordValid = bcrypt.compareSync(password, user.password) || password === user.password;
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Incorrect Password", loginStatus: false });
    }

    const token = jwt.sign({ username: user.username, usertype: user.usertype }, "foodbox_secret", {
      expiresIn: "30d",
    });

    const response = {
      token,
      userType: user.usertype,
      userId: user.userid,
      loginStatus: true,
    };

    if (user.usertype === "restaurant") {
      response.restaurant_id = user.restaurant_id;
    }

    return res.status(202).json(response);

  } catch (err) {
    return res.status(500).json({ message: "Please try again later.", loginStatus: false });
  }
});
// http://localhost:4000/users/changepassword
router.put("/changepassword", async (req, res) => {
  try {
    const { userid, oldPassword, newPassword } = req.body;

    const [rows] = await db
      .promise()
      .query(`SELECT password FROM users WHERE userid = ?`, [userid]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    const currentPassword = rows[0].password;
    if (currentPassword !== oldPassword) {
      return res.status(400).json({ message: "Password is incorrect." });
    }

    const response = await db.promise().query(`
      UPDATE users SET password = '${newPassword}' WHERE userid = '${userid}'
    `);
    res.status(200).json(response[0]);
  } catch (err) {
    res.status(400).json(err);
  }
});

// http://localhost:4000/users/updateuseremail
router.put("/updateuseremail", async (req, res) => {
  try {
    const { userid, password, newEmail, email } = req.body;
    const [rows] = await db
      .promise()
      .query(`SELECT password, email FROM users WHERE userid = ?`, [userid, email]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }
    const currentEmail = rows[0].email;
    if (currentEmail === newEmail) {
      return res.status(401).json({ message: "Email cannot be the same as the old Email." });
    }
    const currentPassword = rows[0].password;
    if (currentPassword !== password) {
      return res.status(400).json({ message: "Password is incorrect." });
    }
    const response = await db.promise().query(`
      UPDATE users SET email = '${newEmail}' WHERE userid = '${userid}'
    `);
    res.status(200).json(response[0]);
  } catch (err) {
    res.status(400).json(err);
  }
});

// http://localhost:4000/users/updateuserphone
router.put("/updateuserphone", async (req, res) => {
  try {
    const { userid, password, newPhone, mobile } = req.body;
    const [rows] = await db.promise().query(`SELECT password,mobile FROM users WHERE userid = ?`, [userid, mobile]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }
    const currentPhone = rows[0].mobile;
    if (currentPhone === newPhone) {
      return res.status(401).json({ message: "Old phone number is same as new phone number" });
    }
    const currentPassword = rows[0].password;
    if (currentPassword !== password) {
      return res.status(400).json({ message: "Old password is incorrect." });
    }
    const response = await db.promise().query(`
      UPDATE users SET mobile = '${newPhone}' WHERE userid = '${userid}'
    `);
    res.status(200).json(response[0]);
  } catch (err) {
    res.status(400).json(err);
  }
});

// http://localhost:4000/users/updateusers
router.put("/updateusers", async (req, res) => {
  try {
    const { name, email, mobile, password, userid } = req.body;
    const [existingUsers] = await db.promise().query(
      `SELECT userid, email, mobile, isactive FROM users WHERE (email = ? OR mobile = ?) AND userid != ?`,
      [email, mobile, userid]
    );

    let emailExists = false;
    let mobileExists = false;

    existingUsers.forEach(user => {
      if (user.isactive === 1 || user.isactive === 2) {
        if (user.email === email) emailExists = true;
        if (user.mobile === mobile) mobileExists = true;
      }
    });

    if (emailExists && mobileExists) {
      return res.status(400).json({ message: "Both Email and Mobile Number are already registered." });
    } else if (emailExists) {
      return res.status(401).json({ message: "Email already exists." });
    } else if (mobileExists) {
      return res.status(402).json({ message: "Mobile number already exists." });
    }
    const response = await db.promise().query(`
      UPDATE users SET name = '${name}', mobile = '${mobile}',email = '${email}', password = '${password}'
      WHERE userid = '${userid}'
    `);
    res.status(200).json(response[0]);
  } catch (err) {
    res.status(400).json(err);
  }
});

// http://localhost:4000/users/searchuserbyuseridmobile/number
router.get("/searchuserbyuseridmobile/:number", async (req, res) => {
  try {
    const number = req.params.number;
    const [rows] = await db
      .promise()
      .query("SELECT * FROM users WHERE userid = ? OR mobile = ?", [
        number,
        number,
      ]);

    if (rows.length > 0) {
      res.status(200).json(rows);
    } else {
      res.status(404).json({ message: "User not found." });
    }
  } catch (error) {
    res.status(500).json({ message: "Internal server error." });
  }
});

// http://localhost:4000/users/deleteUser
router.delete("/deleteUser", async (req, res) => {
  try {
    const { userData, password } = req.body;

    if (!userData) {
      return res.status(400).json({
        message: "Please provide at least one of email, phone, or username.",
      });
    }

    if (!password) {
      return res
        .status(400)
        .json({ message: "Password is required to delete user." });
    }

    let column;
    if (userData.includes("@")) column = "email";
    else if (/^\d+$/.test(userData)) column = "phone";
    else column = "username";

    const [result] = await db
      .promise()
      .query(
        `UPDATE users SET isActive = 0 WHERE ${column} = ? and password = ?`,
        [userData, password]
      );

    if (result.affectedRows === 1) {
      res.status(200).json({ message: "User deleted successfully." });
    } else {
      res.status(404).json({ message: "User not found." });
    }
  } catch (error) {
    res.status(500).json({ message: "Internal server error." });
  }
});
// http://localhost:4000/users/add-restaurant
router.post("/add-restaurant", async (req, res) => {
  try {
    const { name, email, password, mobile } = req.body;
    const [existingUsers] = await db.promise().query(
      `SELECT userid, email, mobile, isactive FROM users WHERE email = ? OR mobile = ?`,
      [email, mobile]
    );

    let emailExists = false;
    let mobileExists = false;
    let deletedUserId = null;

    existingUsers.forEach(user => {
      if (user.isactive === 2 || user.isactive === 1) {
        if (user.email === email) emailExists = true;
        if (user.mobile === mobile) mobileExists = true;
      } else if (user.isactive === 0 && user.email === email) {
        deletedUserId = user.userid;
      }
    });

    if (emailExists && mobileExists) {
      return res.status(400).json({ message: "Both Email and Mobile Number are already registered." });
    } else if (emailExists) {
      return res.status(401).json({ message: "Email already exists." });
    } else if (mobileExists) {
      return res.status(402).json({ message: "Mobile number already exists." });
    }

    if (deletedUserId) {
      const response = await db.promise().query(
        `UPDATE users SET name = ?, mobile = ?, password = ?, isactive = 1, usertype = 'restaurant' WHERE userid = ?`,
        [name, mobile, password, deletedUserId]
      );
      return res.status(201).json(response[0]);
    }
    const userid = Math.floor(Math.random() * 10000000000);
    const restaurantPart = name
      .toLowerCase()
      .replace(/\s+/g, "")
      .slice(0, 5);
    const randomDigit = Math.floor(Math.random() * 100000);
    const randomPart = Math.random().toString(36).substring(2, 8);
    const username = restaurantPart + randomDigit;
    const restaurant_id = restaurantPart + randomPart
    const response = await db.promise().query(`
      INSERT INTO users (userid, username, name, email, mobile, password,isactive, usertype,restaurant_id)
      VALUES ('${userid}', '${username}', '${name}', '${email}', '${mobile}', '${password}','${4}', '${'restaurant'}' , '${restaurant_id}')
    `);
    res.status(201).json({ data: response[0], username });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ message: "Email already exists Please try with other email" });
    } else {
      res.status(500).json({ message: "Something went wrong", error: err });
    }
  }
});


// http://localhost:4000/users/forget-password
router.post("/forget-password", async (req, res) => {
  const { identifier } = req.body;
  console.log("Password reset requested for:", identifier);

  if (!identifier) {
    return res.status(400).send({ success: false, msg: "Email, Mobile Number, or Username is required" });
  }

  const userQuery = `SELECT userid, name, username, mobile, email FROM users WHERE email = ? OR mobile = ? OR username = ?`;
  const user = await db.promise().query(userQuery, [identifier, identifier, identifier]);
  console.log("User query result:", user[0]);

  if (user[0].length > 0) {
    const userData = user[0][0];
    const password = parseInt(Math.random() * 10000000000);
    const [updateResult] = await db.promise().query(
      `UPDATE users SET password = '${password}' WHERE userid = '${userData.userid}'`
    );
    console.log("Password update result:", updateResult);

    const emailSubject = " Your password has changed";
    const emailText = `
<div style="font-family: Arial, sans-serif; color: #333; line-height: 1.8; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 10px; padding: 20px; background-color: #f9f9f9;">
  <header style="text-align: center; margin-bottom: 20px;">
    <h2 style="color: #1a73e8;">Welcome Back to Foodbox!</h2>
  </header>

  <p><b>Hi ${userData.name},</b></p>

  <p>We’ve reset your password as per your request. Below are your updated account details. Please use these credentials to log in to your Foodbox account and explore amazing job opportunities tailored just for you.</p>

  <div style="background-color: #ffffff; padding: 15px; border: 1px solid #ccc; border-radius: 8px; margin: 20px 0;">
    <p style="margin: 0;"><b>Username:</b> ${userData.username}</p>
    <p style="margin: 0;"><b>New Password:</b> ${password} <span style="color: #999;">(system-generated)</span></p>
    <p style="margin: 0;"><b>Email:</b> ${userData.email}</p>
  </div>

  <p style="color: #d9534f; font-size: 14px; margin-bottom: 20px;">
    <b>Important:</b> For security reasons, we strongly recommend changing this system-generated password immediately after logging in. You can update your password from the <b>Dashboard</b> under the "Settings" section.
  </p>

  <p>
    To log in and start applying for jobs, click the button below:
  </p>

  <div style="text-align: center; margin: 20px 0;">
    <a href="https://www.Foodbox.com/login" style="background-color: #1a73e8; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Log In Now</a>
  </div>

  <p>If you have any questions or need further assistance, feel free to reach out to us using the details below:</p>

  <footer style="background-color: #f1f1f1; padding: 15px; border-top: 1px solid #ddd; border-radius: 0 0 10px 10px; margin-top: 20px;">
    <p style="margin: 0;"><b>Contact:</b> 8757499344, 8757499345</p>
    <p style="margin: 0;"><b>Email:</b> <a href="mailto:Foodbox@gmail.com" style="color: #1a73e8;">Foodbox@gmail.com</a></p>
    <p style="margin: 0;"><b>Website:</b> <a href="https://www.Foodbox.com" style="color: #1a73e8;">www.Foodbox.com</a></p>
  </footer>
</div>`;


    sendEmail(userData.email, emailSubject, emailText);
    return res
      .status(200)
      .send({ success: true, msg: "Password has been sent to your email" });

  } else {
    console.log("User not found for identifier:", identifier);
    return res.status(404).send({ success: false, msg: "User not found" });
  }
});

router.get("/welcomerestaurant/:userid", async (req, res) => {
  const { userid } = req.params;

  if (!userid) {
    return res.status(400).send({ success: false, msg: "User ID is required" });
  }

  const userQuery = `SELECT userid, name, email FROM users WHERE userid = ?`;
  const user = await db.promise().query(userQuery, [userid]);

  if (user[0].length > 0) {
    const userData = user[0][0];

    const emailSubject = "Thank You for Registering – Profile Under Review";
    const emailText = `
<div style="font-family: Arial, sans-serif; color: #333; line-height: 1.8; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 10px; padding: 20px; background-color: #f9f9f9;">
  <header style="text-align: center; margin-bottom: 20px;">
    <h2 style="color: #1a73e8;">Thank You for Registering on Foodbox!</h2>
  </header>

  <p><b>Dear ${userData.name},</b></p>
  <p>We have received your registration request. Our team is currently reviewing your profile to ensure it meets our platform standards. Once your account is verified and approved, you will receive an activation email.</p>

  <div style="background-color: #ffffff; padding: 15px; border: 1px solid #ccc; border-radius: 8px; margin: 20px 0;">
    <p style="margin: 0;">✅ <b>Post job openings</b></p>
    <p style="margin: 0;">✅ <b>Manage applications</b></p>
  </div>

  <p>We appreciate your patience during this process. If you have any questions, feel free to contact us at <a href="mailto:Foodbox@gmail.com" style="color: #1a73e8;">Foodbox@gmail.com</a></p>

  <footer style="background-color: #f1f1f1; padding: 15px; border-top: 1px solid #ddd; border-radius: 0 0 10px 10px; margin-top: 20px; text-align: center;">
    <p style="margin: 0; font-weight: bold;">Best Regards,</p>
    <p style="margin: 0;">Foodbox Team</p>
    <div style="margin-top: 10px;">
      <a href="https://www.Foodbox.com" style="color: #1a73e8; font-weight: bold;">SkillHeap | HashedBit</a>
    </div>
  </footer>
</div>`;

    sendEmail(userData.email, emailSubject, emailText);
    return res.status(200).send({ success: true, msg: "Welcome email has been sent" });
  } else {
    return res.status(404).send({ success: false, msg: "User not found" });
  }
});

module.exports = router;