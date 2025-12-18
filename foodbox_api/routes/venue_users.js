const express = require('express');
const router = express.Router();
const db = require('../db');

//GET http://localhost:4000/venue-users/show-all-users-venues
router.get('/show-all-users-venues', async (req, res) => {
    try {
        const [rows] = await db.promise().query(`SELECT * FROM venue_users WHERE isactive = 1`);
        res.status(200).json(rows);
    } catch (err) {
        res.status(400).json({ error: 'Failed to fetch users and venues', details: err.message });
    }
});

//GET http://localhost:4000/venue-users/showbyvenueid/:
router.get('/showbyvenueid/:venue_id', async (req, res) => {
    try {
        const { venue_id } = req.params;
        const [rows] = await db.promise().query(`SELECT * FROM venue_users WHERE venue_id = ?`, [venue_id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Venue not found' });
        res.status(200).json(rows);
    } catch (err) {
        res.status(400).json({ error: 'Failed to fetch venue', details: err.message });
    }
});
//GET http://localhost:4000/venue-users/showbyuserid/:
router.get('/showbyuserid/:userid', async (req, res) => {
    try {
        const { userid } = req.params;

        const [rows] = await db.promise().query(`
  SELECT 
    vu.userid,
    u.name,
    vu.venue_description,
    vu.is_default,
    vu.venue_users_id,
    v.venue_id,
    v.venue_name,
    v.type AS venue_type,
    v.full_address,
    c.city_id,
    c.cityname,
    c.statename,
    c.country,
    c.pincode
  FROM venue_users vu
  LEFT JOIN users u ON vu.userid = u.userid
  LEFT JOIN venue v ON vu.venue_id = v.venue_id
  LEFT JOIN cities c ON v.city_id = c.city_id
  WHERE vu.userid = ? AND vu.isactive = 1
`, [userid]);

        res.status(200).json(rows);
    } catch (err) {
        res.status(400).json({ error: 'Failed to fetch venue-user data', details: err.message });
    }
});


//POST http://localhost:4000/venue-users/create-users-venues
router.post('/create-users-venues', async (req, res) => {
    try {
        const { userid, venue_id, venue_description, is_default } = req.body;

        if (!userid || !venue_id) {
            return res.status(400).json({ error: 'User ID and Venue ID are required' });
        }
        if (is_default === 1) {
            await db.promise().query('UPDATE venue_users SET is_default = 0 WHERE userid = ? AND is_default = 1', [userid]);
        }

        const [result] = await db.promise().query(
            `INSERT INTO venue_users (userid, venue_id, venue_description,is_default)
             VALUES (?, ?, ?, ?)`,
            [userid, venue_id, venue_description, is_default]
        );

        if (result.affectedRows === 1) {
            return res.status(201).json({ message: 'User-Venue association created successfully' });
        } else {
            return res.status(500).json({ error: 'Failed to create User-Venue association' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Failed to create User-Venue association', details: err.message });
    }
});

//PUT http://localhost:4000/venue-users/update-users-venues
router.put('/update-users-venues', async (req, res) => {
    try {
        const { userid, venue_id, venue_description, venue_users_id, is_default } = req.body;
        if (!userid || !venue_id) return res.status(400).json({ error: 'User ID and Venue ID are required' });

        if (is_default === 1) {
            await db.promise().query('UPDATE venue_users SET is_default = 0 WHERE userid = ? AND is_default = 1', [userid]);
        }

        const [update] = await db.promise().query(
            `UPDATE venue_users SET venue_description = ?, venue_id = ?, is_default = ? WHERE userid = ? AND venue_users_id = ?`,
            [venue_description, venue_id, is_default, userid, venue_users_id]
        );
        return res.status(200).json({ message: 'User-Venue association updated successfully' });
    } catch (err) {
        console.log(err)
        res.status(500).json({ error: 'Error updating User-Venue association', details: err.message });
    }
});

//PUT http://localhost:4000/venue-users/mark-default/:venue_users_id/:userid
router.put('/mark-default/:venue_users_id/:userid', async (req, res) => {
    const { venue_users_id, userid } = req.params;

    try {
        if (!venue_users_id || !userid) return res.status(400).json({ error: 'User ID and Venue ID are required' });

        await db.promise().query('UPDATE venue_users SET is_default = 0 WHERE userid = ? AND is_default = 1', [userid]);

        await db.promise().query('UPDATE venue_users SET is_default = 1 WHERE venue_users_id = ? AND userid = ?', [venue_users_id, userid]);
        return res.status(200).json({ message: 'User-Venue association updated successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Error updating User-Venue association', details: err.message });
    }
});

//PUT http://localhost:4000/venue-users/delete-users-venues/:venue_id
router.put('/delete-users-venues-by-vid/:venue_id', async (req, res) => {
    try {
        const { venue_id } = req.params;
        const [update] = await db.promise().query(
            `UPDATE venue_users SET isactive = 0 WHERE venue_id = ?`,
            [venue_id]
        );

        if (update.affectedRows === 1) {
            return res.status(200).json({ message: 'User-Venue association deleted (soft delete)' });
        } else {
            return res.status(404).json({ error: 'User-Venue association not found or already inactive' });
        }
    } catch (err) {
        res.status(400).json({ error: 'Failed to delete User-Venue association', details: err.message });
    }
});
//PUT http://localhost:4000/venue-users/delete-users-venues/:userid
router.put('/delete-users-venues-by-uid/:userid', async (req, res) => {
    try {
        const { userid } = req.params;
        const [update] = await db.promise().query(
            `UPDATE venue_users SET isactive = 0 WHERE userid = ?`,
            [userid]
        );

        if (update.affectedRows === 1) {
            return res.status(200).json({ message: 'User-Venue association deleted (soft delete)' });
        } else {
            return res.status(404).json({ error: 'User-Venue association not found or already inactive' });
        }
    } catch (err) {
        res.status(400).json({ error: 'Failed to delete User-Venue association', details: err.message });
    }
});
//PUT http://localhost:4000/venue-users/delete-users-venues/:venue_userid
router.put('/delete-users-venues-by-uvid/:venue_users_id', async (req, res) => {
    try {
        const { venue_users_id } = req.params;
        console.log(venue_users_id)
        const [update] = await db.promise().query(
            `UPDATE venue_users SET isactive = 0 WHERE venue_users_id = ?`,
            [venue_users_id]
        );

        if (update.affectedRows === 1) {
            return res.status(200).json({ message: 'User-Venue association deleted' });
        } else {
            return res.status(404).json({ error: 'User-Venue association not found or already inactive' });
        }
    } catch (err) {
        res.status(400).json({ error: 'Failed to delete User-Venue association', details: err.message });
    }
});

module.exports = router;
