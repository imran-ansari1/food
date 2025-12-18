const express = require('express');
const router = express.Router();
const db = require('../db');
const e = require('express');

// GET http://localhost:4000/venue/venueswithcity
router.get('/venueswithcity', async (req, res) => {
  try {
    const [venues] = await db.promise().query(`
      SELECT 
       v.venue_id,
       v.venue_name,
       v.type,
       v.full_address,
       v.isactive,
       c.city_id,
       c.cityname,
       c.statename,
       c.pincode
      FROM 
       venue v
      LEFT JOIN 
       cities c ON v.city_id = c.city_id
      WHERE c.isactive = 1
    `);

    res.status(200).json(venues);
  } catch (err) {
    res.status(400).json({
      error: 'Failed to fetch venue details with address',
      details: err.message
    });
  }
});

// GET http://localhost:4000/venue/venuedetails/4670537077
router.get('/venuedetails/:userid', async (req, res) => {
  try {
    const userid = req.params.userid;
    if (!userid) {
      return res.status(400).json({ success: false, message: 'Missing userid parameter' });
    }

const [rows] = await db.promise().query(`
  SELECT 
    u.userid,
    u.name,
    vu.venue_description,
    vu.is_default,
    vu.isactive,
    v.venue_id,
    v.venue_name,
    v.full_address,
    v.city_id,
    c.cityname,
    c.statename,
    c.country,
    c.pincode
  FROM venue_users vu
  LEFT JOIN users u ON vu.user_id = u.userid
  LEFT JOIN venue v ON vu.venue_id = v.venue_id
  LEFT JOIN cities c ON v.city_id = c.city_id
  WHERE vu.user_id = ?
`, [userid]);


    res.json({ success: true, data: rows });
  } catch (error) {
    console.log(error)
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});


//GET http://localhost:4000/venue/showallvenues
router.get('/showallvenues', async (req, res) => {
    try {
        const [venues] = await db.promise().query(`SELECT * FROM venue`);
        res.status(200).json(venues);
    } catch (err) {
        res.status(400).json({ error: 'Failed to fetch venues', details: err.message });
    }
});

//GET http://localhost:4000/venue/showvenuebyid/:venue_id
router.get('/showvenuebyid/:venue_id', async (req, res) => {
    try {
        const { venue_id } = req.params;
        const [venue] = await db.promise().query(`SELECT * FROM venue WHERE venue_id = ?`, [venue_id]);

        if (venue.length === 0) {
            return res.status(404).json({ error: 'Venue not found' });
        }

        res.status(200).json(venue[0]);
    } catch (err) {
        res.status(400).json({ error: 'Failed to fetch venue', details: err.message });
    }
});

//POST http://localhost:4000/venue/createvenue
router.post('/createvenue', async (req, res) => {
    try {
        const { venue_name, type, address_id } = req.body;

        if (!venue_name || venue_name.trim() === '') {
            return res.status(400).json({ error: 'Venue name is required' });
        }

        const venue_id = venue_name.substring(0, 3).toUpperCase() + parseInt(Math.random() * 10000000000);

        const [result] = await db.promise().query(
            `INSERT INTO venue (venue_id, venue_name, type, address_id, isactive, created_on, updated_on)
             VALUES (?, ?, ?, ?, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
            [venue_id, venue_name, type, address_id]
        );

        if (result.affectedRows === 1) {
            return res.status(201).json({ message: 'Venue created successfully', venue_id });
        } else {
            return res.status(500).json({ error: 'Failed to create venue' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Failed to create venue', details: err.message });
    }
});

//PUT http://localhost:4000/venue/updatevenue
router.put('/updatevenue', async (req, res) => {
    try {
        const { venue_id, venue_name, type, address_id, isactive = 1 } = req.body;

        if (!venue_id) {
            return res.status(400).json({ error: 'Venue ID is required' });
        }

        const [checkVenue] = await db.promise().query(`SELECT venue_id FROM venue WHERE venue_id = ?`, [venue_id]);
        if (checkVenue.length === 0) {
            return res.status(404).json({ error: 'Venue not found' });
        }

        const [update] = await db.promise().query(
            `UPDATE venue SET venue_name = ?, type = ?, address_id = ?, isactive = ?, updated_on = CURRENT_TIMESTAMP WHERE venue_id = ?`,
            [venue_name, type, address_id, isactive, venue_id]
        );

        if (update.affectedRows === 1) {
            return res.status(200).json({ message: 'Venue updated successfully' });
        } else {
            return res.status(500).json({ error: 'Failed to update venue' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Error updating venue', details: err.message });
    }
});

//PUT http://localhost:4000/venue/deletevenue/:venue_id
router.put('/deletevenue/:venue_id', async (req, res) => {
    try {
        const { venue_id } = req.params;

        const [update] = await db.promise().query(
            `UPDATE venue SET isactive = 0, updated_on = CURRENT_TIMESTAMP WHERE venue_id = ?`,
            [venue_id]
        );

        if (update.affectedRows === 1) {
            return res.status(200).json({ message: 'Venue deleted (soft delete)' });
        } else {
            return res.status(404).json({ error: 'Venue not found or already inactive' });
        }
    } catch (err) {
        res.status(400).json({ error: 'Failed to delete venue', details: err.message });
    }
});

// ------------------------Speacial Route for handle POST and PUT Address and Venue at same time ------------------------
// POST http://localhost:4000/venue/createvenuewithaddress
router.post('/createvenuewithaddress', async (req, res) => {
  try {
    const { venue_name, type, full_address, city_id } = req.body;

    if (!venue_name || !full_address || !city_id) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const venue_id = 'VEN' + parseInt(Math.random() * 10000000000);

    await db.promise().query(
      `INSERT INTO venue (venue_id, venue_name, type, full_address, city_id, isactive, created_on, updated_on)
       VALUES (?, ?, ?, ?, ?, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [venue_id, venue_name, type, full_address, city_id]
    );

    res.status(201).json({
      message: 'Venue created successfully',
      venue_id
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create venue with address', details: err.message });
  } 
});


// PUT http://localhost:4000/venue/updatevenuewithaddress
router.put('/updatevenuewithaddress', async (req, res) => {
  try {
    const { venue_id, venue_name, type, full_address, city_id } = req.body;

    if (!venue_id || !venue_name || !full_address || !city_id) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const [venueExists] = await db.promise().query(`SELECT venue_id FROM venue WHERE venue_id = ?`, [venue_id]);
    if (venueExists.length === 0) {
      return res.status(404).json({ error: 'Venue not found' });
    }

    // Update venue
    await db
      .promise()
      .query(
        `UPDATE venue SET venue_name = ?,city_id =?,full_address=?, type = ?, updated_on = CURRENT_TIMESTAMP WHERE venue_id = ?`,
        [venue_name, city_id, full_address, type, venue_id]
      );
    res.status(200).json({
      message: 'Venue updated successfully',
      venue_id,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update venue with address', details: err.message });
  } 
});

// PUT http://localhost:4000/venue/updatestatus/:venue_id
router.put('/updatestatus/:venue_id', async (req, res) => {
  try {
    const { venue_id } = req.params;
    const { isactive } = req.body;

    if (typeof isactive !== 'number' || (isactive !== 0 && isactive !== 1)) {
      return res.status(400).json({ error: 'isactive must be 0 or 1' });
    }

    const [result] = await db.promise().query(
      `UPDATE venue SET isactive = ?, updated_on = CURRENT_TIMESTAMP WHERE venue_id = ?`,
      [isactive, venue_id]
    );

    if (result.affectedRows === 1) {
      return res.status(200).json({ message: 'Venue status updated successfully' });
    } else {
      return res.status(404).json({ error: 'Venue not found' });
    }

  } catch (err) {
    res.status(500).json({ error: 'Failed to update status', details: err.message });
  }
});


// GET /venue/search - Search venues by name
router.get('/search', async (req, res) => {
  try {
    const { q, active_only = 'false' } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters long' });
    }

    let query = `
      SELECT 
        v.venue_id,
        v.venue_name,
        v.type,
        v.address_id,
        a.full_address,
        a.city_id
      FROM 
        venue v
      LEFT JOIN 
        address a ON v.address_id = a.address_id
      WHERE 
        (
          v.venue_id LIKE ?
          OR v.venue_name LIKE ?
          OR a.full_address LIKE ?
          OR a.city_id LIKE ?
        )
    `;
    const searchParam = `%${q.trim()}%`;
    const params = [searchParam, searchParam, searchParam, searchParam];

    if (active_only === 'true') {
      query += ` AND v.isactive = 1 AND a.isactive = 1`;
    }

    query += ` ORDER BY v.venue_name ASC`;

    const [rows] = await db.promise().query(query, params);

    res.status(200).json(rows);

  } catch (err) {
    console.error('Error searching venues:', err);
    res.status(500).json({ error: 'Failed to search venues' });
  }
});
module.exports = router;
