const express = require('express');

const router = express.Router();
const app = express()
app.use(express.json())
const db = require('../db');

//http://localhost:4000/notice/allnotice
router.get('/allnotice', async (req, res) => {
  try {
    const response = await db.promise().query(`SELECT notice_id, job_id, audience,title, description, posted_by, posted_on, expiry_date from notice WHERE isactive=1;`);
    res.status(200).json(response[0]);
  }
  catch (err) {
    res.status(400).json(err);
  }
});

//http://localhost:4000/notice/noticebyid:id
router.get("/noticebyid/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const response = await db
      .promise()
      .query(`SELECT notice_id, job_id, title, description,audience, posted_by, posted_on, expiry_date FROM notice WHERE notice_id = '${id}' AND isactive=1`);
    res.status(200).json(response[0]);
  } catch (err) {
    res.status(400).json(err);
  }
});

//http://localhost:4000/notice/noticebyaudience:userid
router.get("/noticebyaudience/:userid", async (req, res) => {
  try {
    const userid = req.params.userid;
    const response = await db
      .promise()
      .query(`SELECT notice_id, job_id, title, description,audience, posted_by, posted_on, expiry_date FROM notice WHERE audience = '${userid}' OR audience = "ALL" AND isactive = 1`);
    res.status(200).json(response[0]);
  } catch (err) {
    res.status(400).json(err);
  }
});

// http://localhost:4000/notice/createnotice
router.post('/createnotice', async (req, res) => {
  try {
    const { job_id, title, description, audience, posted_by, expiry_date } = req.body;
    const query = `INSERT INTO notice (job_id, title, description, audience, posted_by, expiry_date)VALUES (?, ?, ?, ?, ?, ?)`;
    const values = [job_id, title, description, audience, posted_by, expiry_date];
    const [response] = await db.promise().query(query, values);

    res.status(201).json({ message: 'Notice created successfully', notice_id: response.insertId });
  } catch (err) {
    res.status(400).json({ error: 'Failed to create notice', details: err });
  }
});

// http://localhost:4000/notice/updatenotice/:id
router.put("/updatenotice/:id", async (req, res) => {
  try {
    const notice_id = req.params.id;
    const { job_id, title, description, audience, posted_by, expiry_date, isactive } = req.body;

    if (notice_id) {
      const query = `
              UPDATE notice
              SET job_id = ?, title = ?, description = ?, audience = ?, posted_by = ?, expiry_date = ?
              WHERE notice_id = ?
          `;

      const values = [job_id, title, description, audience, posted_by, expiry_date, notice_id];

      const [response] = await db.promise().query(query, values);

      if (response.affectedRows > 0) {
        res.status(200).json({ message: 'Notice updated successfully' });
      } else {
        res.status(404).json({ message: 'Notice not found' });
      }
    } else {
      res.status(400).json({ message: "Notice ID not provided" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating notice", details: err });
  }
});


// http://localhost:4000/notice/deletenotice/:notice_id
router.put("/deletenotice/:notice_id", async (req, res) => {
  try {
    const notice_id = req.params.notice_id;

    if (req.params.notice_id) {
      const response = await db
        .promise()
        .query(`update notice set isactive = 0 WHERE notice_id = '${notice_id}'`);
      res.status(200).json(response[0]);
    }
    else {
      res.status(400).json({ message: "Request notice_id not Found." });
    }
  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;