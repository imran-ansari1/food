const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all settings - http://localhost:4000/settings/allsettings
router.get('/allsettings', async (req, res) => {
    try {
        const response = await db.promise().query(`SELECT setting_id, setting_name, setting_value, isactive FROM settings WHERE isactive != 0`);
        res.status(200).json(response[0]);
    } catch (err) {
        res.status(400).json(err);
    }
});

// Search setting by ID - http://localhost:4000/settings/searchsetting/:settingId
router.get("/searchsetting/:settingId", async (req, res) => {
  try {
    const settingId = req.params.settingId;
    const [rows] = await db
      .promise()
      .query(
        `SELECT setting_id, setting_name, setting_value FROM settings WHERE setting_id = ?`,
        [settingId]
      );
    res.status(200).json(rows);
  } catch (err) {
    res.status(400).json(err);
  }
});

// Add new setting - http://localhost:4000/settings/addsetting
router.post("/addsetting", async (req, res) => {
  try {
    const { setting_name, setting_value, isactive } = req.body;
    const [result] = await db
      .promise()
      .query(
        `INSERT INTO settings ( setting_name, setting_value, isactive) VALUES ( ?, ?, ?)`,
        [ setting_name, setting_value, isactive]);

    res.status(201).json({ message: "Setting added successfully", result });
  } catch (err) {
    res.status(400).json(err);
  }
});

// Update setting - http://localhost:4000/settings/updatesetting
router.put("/updatesetting", async (req, res) => {
  try {
    const { setting_id, setting_name, setting_value } = req.body;

    const [result] = await db
      .promise()
      .query(
        `UPDATE settings SET setting_name = ?, setting_value = ? WHERE setting_id = ?`,
        [setting_name, setting_value, setting_id]
      );

    res.status(200).json({ message: "Setting updated successfully", result });
  } catch (err) {
    res.status(400).json(err);
  }
});

// Soft delete setting (deactivate) - http://localhost:4000/settings/removesetting/:settingId
router.delete('/removesetting/:settingId', async (req, res) => {
    try {
        const settingId = req.params.settingId;

        if (settingId) {
            const response = await db.promise().query(`UPDATE settings SET isactive = 0 WHERE setting_id = '${settingId}'`);
            res.status(200).json(response[0]);
        } else {
            res.status(400).json({ message: "Request Setting ID not found." });
        }
    } catch (err) {
        res.status(400).json(err);
    }
});

// Activate setting - http://localhost:4000/settings/activatesetting/:settingId
router.put('/activatesetting/:settingId', async (req, res) => {
    try {
        const settingId = req.params.settingId;
        
        const response = await db.promise().query(`UPDATE settings SET isactive = 1 WHERE setting_id = '${settingId}'`);
        res.status(200).json(response[0]);
    } catch (err) {
        res.status(400).json(err);
    }
});

// Deactivate setting - http://localhost:4000/settings/deactivatesetting/:settingId
router.put('/deactivatesetting/:settingId', async (req, res) => {
    try {
        const settingId = req.params.settingId;
        
       const response = await db.promise().query(`UPDATE settings SET isactive = 2 WHERE setting_id = '${settingId}'`);
        res.status(200).json(response[0]);
    } catch (err) {
        res.status(400).json(err);
    }
});

module.exports = router;
