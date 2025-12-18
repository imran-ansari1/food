const express = require('express');
const router = express.Router();
const app = express();
app.use(express.json());
const db = require('../db'); 
const verifyJwtAdmin = require('../verifyJwtAdmin');

// http://localhost:4000/contact/createcontact
router.post('/createcontact', async (req, res) => {
  try {
    const contactid = parseInt(Math.random() * 10000000000)
    const { name, email, mobile, subject, message, userid } = req.body;
    const query = `
    INSERT INTO contact (contactid, name, email, mobile, subject, message, userid, isactive)
    VALUES (?, ?, ?, ?, ?, ?, ? , ?)
  `;

    const [response] = await db.promise().query(query, [
      contactid,
      name,
      email,
      mobile,
      subject,
      message,
      userid,
      2
    ]);
    res.status(201).json({
      success: true,
      message: "Contact created successfully",
      contactId: contactid,
      data: response,
    });
  } catch (err) {
    res.status(400).json(err);
  }
});


// READ all contacts
// http://localhost:4000/contact/getcontacts
router.get('/getcontacts', async (req, res) => {
  try {
    const [rows] = await db.promise().query('SELECT * FROM contact where isactive in(1,2)');
    res.status(200).json(rows);
  } catch (err) {
    res.status(400).json(err);
  }
});

// READ a single contact by ID
// http://localhost:4000/contact/getcontact/:id
router.get('/getcontact/:id', async (req, res) => {
  try {
    const contactId = req.params.id;
    const [rows] = await db.promise().query('SELECT * FROM contact WHERE contactid = ?', [contactId]);

    if (rows.length === 0) {
      res.status(404).json({ message: 'Contact not found' });
    } else {
      res.status(200).json(rows[0]);
    }
  } catch (err) {
    res.status(400).json(err);
  }
});

// UPDATE a contact by ID
// http://localhost:4000/contact/updatecontact/:id
router.put('/updatecontact/:id', verifyJwtAdmin, async (req, res) => {
  try {
    const contactId = req.params.id;
    const { name, email, mobile, subject, message, isactive, userid } = req.body;

    const query = `
      UPDATE contact SET name = ?, email = ?, mobile = ?, subject = ?, message = ?, isactive = ?, userid = ?
      WHERE contactid = ?
    `;

    const [result] = await db.promise().query(query, [name, email, mobile, subject, message, isactive, userid, contactId]);

    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'Contact not found' });
    } else {
      res.status(200).json({ message: 'Contact updated successfully' });
    }
  } catch (err) {
    res.status(400).json(err);
  }
});

// DELETE a contact by ID
// http://localhost:4000/contact/deletecontact/:id
router.delete('/deletecontact/:id', verifyJwtAdmin,  async (req, res) => {
  try {
    const contactId = req.params.id;

    const [result] = await db.promise().query('UPDATE contact SET isactive = 0 WHERE contactid = ? ', [contactId]);

    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'Contact not found' });
    } else {
      res.status(200).json({ message: 'Contact deleted successfully' });
    }
  } catch (err) {
    res.status(400).json(err);
  }
});



// Toggle pending/received status
// http://localhost:4000/contact/toggleisactive/:contactid
router.put('/toggleisactive/:contactid', async (req, res) => {
  const contactid = req.params.contactid; // Correct parameter extraction
  const isactive = req.body.isactive;

  const query = `UPDATE contact SET isactive = ? WHERE contactid = ?`;
  db.query(query, [isactive, contactid], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Database error" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Contact not found" });
    }

    res.status(200).json({ message: "Status updated successfully" });
  });
});

module.exports = router;
