const express = require('express');
const router = express.Router();
const db = require('../db');

//GET http://localhost:4000/address/showalladdresses
router.get('/showalladdresses', async (req, res) => {
    try {
        const [rows] = await db.promise().query(`SELECT * FROM address WHERE isactive = 1`);
        res.status(200).json(rows);
    } catch (err) {
        res.status(400).json({ error: 'Failed to fetch addresses', details: err.message });
    }
});

//GET http://localhost:4000/address/showaddressbyid/:address_id
router.get('/showaddressbyid/:address_id', async (req, res) => {
    try {
        const { address_id } = req.params;
        const [rows] = await db.promise().query(`SELECT * FROM address WHERE address_id = ?`, [address_id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Address not found' });
        res.status(200).json(rows[0]);
    } catch (err) {
        res.status(400).json({ error: 'Failed to fetch address', details: err.message });
    }
});

//POST http://localhost:4000/address/createaddress
router.post('/createaddress', async (req, res) => {
    try {
        const { full_address, city_id, venue_id, is_default = 1 } = req.body;

        if (!full_address || full_address.trim() === '') {
            return res.status(400).json({ error: 'Full address is required' });
        }

        const address_id = 'ADDR' + parseInt(Math.random() * 10000000000);

        const [result] = await db.promise().query(
            `INSERT INTO address (address_id, full_address, city_id, venue_id, isactive, is_default)
             VALUES (?, ?, ?, ?, 1, ?)`,
            [address_id, full_address, city_id, venue_id, is_default]
        );

        if (result.affectedRows === 1) {
            return res.status(201).json({ message: 'Address created successfully', address_id });
        } else {
            return res.status(500).json({ error: 'Failed to create address' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Failed to create address', details: err.message });
    }
});

//PUT http://localhost:4000/address/updateaddress
router.put('/updateaddress', async (req, res) => {
    try {
        const { address_id, full_address, city_id, venue_id, is_default = 1 } = req.body;

        if (!address_id) return res.status(400).json({ error: 'Address ID is required' });

        const [exists] = await db.promise().query(`SELECT address_id FROM address WHERE address_id = ?`, [address_id]);
        if (exists.length === 0) return res.status(404).json({ error: 'Address not found' });

        const [update] = await db.promise().query(
            `UPDATE address SET full_address = ?, city_id = ?, venue_id = ?, is_default = ? WHERE address_id = ?`,
            [full_address, city_id, venue_id, is_default, address_id]
        );

        if (update.affectedRows === 1) {
            return res.status(200).json({ message: 'Address updated successfully' });
        } else {
            return res.status(500).json({ error: 'Failed to update address' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Error updating address', details: err.message });
    }
});

//PUT http://localhost:4000/address/deleteaddress/:address_id
router.put('/deleteaddress/:address_id', async (req, res) => {
    try {
        const { address_id } = req.params;
        const [update] = await db.promise().query(
            `UPDATE address SET isactive = 0 WHERE address_id = ?`,
            [address_id]
        );

        if (update.affectedRows === 1) {
            return res.status(200).json({ message: 'Address deleted (soft delete)' });
        } else {
            return res.status(404).json({ error: 'Address not found or already inactive' });
        }
    } catch (err) {
        res.status(400).json({ error: 'Failed to delete address', details: err.message });
    }
});




module.exports = router;
