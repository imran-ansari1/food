const express = require('express');
const router = express.Router();
const app = express()
app.use(express.json())
const db = require('../db');
const verifyJwtAdmin = require("../verifyJwtAdmin");


//http://localhost:4000/feedback/createFeedback
router.post('/createFeedback', async (req, res) => {
    const { userid, message, rating } = req.body;

    if (!userid || !message || !rating) {
        return res.status(400).json({ error: 'All fields (userid, message, rating, isActive) are required and valid' });
    }

    const sql = 'INSERT INTO feedbacks (userid, message, rating, isActive) VALUES (?, ?, ?, ?)';
    const values = [userid, message, rating, 1];

    try {
        const [result] = await db.promise().query(sql, values);
        res.status(201).json({ 
            message: 'Feedback created successfully', 
            feedbackId: result.insertId 
        });
    } catch (err) {
        console.error('Error inserting feedback:', err);
        res.status(500).json({ error: 'Failed to create feedback' });
    }
});

//http://localhost:4000/feedback/getFeedbacks
router.get('/getfeedbacks', async (req, res) => {
    try {const query = `
            SELECT 
                f.fId,
                f.userid,
                u.name ,
                u.email,
                u.mobile,
                f.rating,
                f.message,
                f.isActive
            FROM 
                feedbacks f
            JOIN 
                users u ON f.userid = u.userid
            WHERE 
                f.isActive = 1;
        `;
    
     const [rows] = await db.promise().query(query);
     res.status(200).json(rows);
   } catch (err) {
     console.error('Error fetching feedbacks:', err);
     res.status(400).json(err);
   }
});

module.exports = router;