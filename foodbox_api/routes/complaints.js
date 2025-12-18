const express = require('express');
const router = express.Router();
const db = require('../db'); // Make sure your DB connection is set up here.

// CREATE a new complaint
//http://localhost:4000/complaints/createcomplaint
router.post('/createcomplaint', async (req, res) => {
  try {
    const {subject, message, mobile, name, email ,user_id} = req.body;

    if ( !message || !mobile || !name || !email) {
      return res.status(400).json({ error: 'All fields are required.' });
    }


    const query = `
      INSERT INTO complaints ( user_id, subject, message, status, isactive, mobile, name, email)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const response = await db.promise().query(query, [
      user_id,
      subject,
      message,
      'Pending',
      1,
      mobile,
      name,
      email,
    ]);

    res.status(201).json({ message: 'Complaint created successfully'});
  } catch (err) {
    res.status(400).json(err);
  }
});

// READ all complaints
//http://localhost:4000/complaints/getcomplaints
router.get('/getcomplaints', async (req, res) => {
  try {
    const [rows] = await db.promise().query('SELECT * FROM complaints where isactive = 1');
    res.status(200).json(rows);
  } catch (err) {
    res.status(400).json(err);
  }
});

// READ a single complaint by ID
//http://localhost:4000/complaints/getcomplaint/:id
router.get('/getcomplaint/:id', async (req, res) => {
  try {
    const id = req.params.id;  // Use id from the params
    const [rows] = await db.promise().query('SELECT * FROM complaints WHERE cid = ? AND isactive = 1', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'No complaints found for the provided id' });
    }
    res.status(200).json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  }
});


// UPDATE a complaint by ID
router.put('/updatecomplaint/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const query = `
      UPDATE complaints
      SET status = ?
      WHERE cid = ?
    `;

    const [result] = await db.promise().query(query, [status, id]);

    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'Complaint not found' });
    } else {
      res.status(200).json({ message: 'Complaint status updated successfully' });
    }
  } catch (err) {
    res.status(400).json(err);
  }
});



// DELETE a complaint by ID
// http://localhost:4000/complaints/deletecomplaint/:id
router.put('/deletecomplaint/:id', async (req, res) => {
  try {
    const id = req.params.id;

    const [result] = await db.promise().query(' UPDATE complaints SET isactive = 0 WHERE cid = ?', [id]);

    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'Complaint not found' });
    } else {
      res.status(200).json({ message: 'Complaint deleted successfully' });
    }
  } catch (err) {
    res.status(400).json(err);
  }
});

module.exports = router;
