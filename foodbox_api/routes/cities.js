const express = require('express');

const router = express.Router();
const app = express()
app.use(express.json())
const db = require('../db');
const verifyJwtAdmin = require("../verifyJwtAdmin");


//http://localhost:4000/cities/showallcities
router.get('/showallcities', async (req, res) => {
    try {
        const response = await db.promise().query(`SELECT * from cities where isactive !=0`);
        //console.log(response[0]);
        res.status(200).json(response[0]);
    }
    catch (err) {
        res.status(400).json(err);
    }
});

//http://localhost:4000/cities/showcitybyid/:id
router.get("/showcitybyid/:city_id", async (req, res) => {
    try {
        //console.log(req.params.id);
        const city_id = req.params.city_id;
        const response = await db
            .promise()
            .query(`SELECT * FROM cities WHERE city_id = '${city_id}'`);
        res.status(200).json(response[0]);
    } catch (err) {
        res.status(400).json(err);
    }
});

// http://localhost:4000/cities/createcity
router.post('/createcity', async (req, res) => {
    try {
        const { cityname, statename, country = "India", pincode } = req.body;
        if (!cityname || cityname.trim() === '') {
            return res.status(400).json({ error: 'cityname is required and must be a non-empty string' });
        }
        const [existingCity] = await db.promise().query(
            `SELECT city_id,cityname FROM cities WHERE cityname = ?`,
            [cityname]
        );

        if (existingCity.length > 0) {
            return res.status(409).json({
                error: 'City already exists',
                city_id: existingCity[0].city_id,
                cityname: existingCity[0].cityname,
            });
        }
        const city_id = cityname.substring(0, 3).toUpperCase() + parseInt(Math.random() * 10000000000);

        const [result] = await db.promise().query(
            `INSERT INTO cities (city_id, cityname, statename, country, pincode, isactive) VALUES (?,?, ?, ?, ?, ?)`,
            [city_id, cityname, statename, country, pincode, 1]
        );
        if (result.affectedRows === 1) {
            return res.status(201).json({
                message: 'City created successfully',
                city_id,
                cityname,
                statename,
                country,
                pincode
            });
        } else {
            return res.status(500).json({ error: 'Failed to create city' });
        }
    } catch (err) {
        return res.status(500).json({
            error: 'Failed to create city',
            details: err.message
        });
    }
});


// http://localhost:4000/cities/deletecity/:city_id
router.put("/deletecity/:city_id", async (req, res) => {
    try {
        const city_id = req.params.city_id;

        if (req.params.city_id) {
            const response = await db
                .promise()
                .query(`update cities set isactive = 0 WHERE city_id = '${city_id}'`);
            res.status(200).json(response[0]);
        }
        else {
            res.status(400).json({ message: "Request city_id not Found." });
        }
    } catch (err) {
        res.status(400).json(err);
    }
});

// http://localhost:4000/cities/updatecity
router.put("/updatecity", async (req, res) => {
    try {
        const { city_id, cityname, statename, country = "India", pincode } = req.body;

        if (!city_id) {
            return res.status(400).json({ error: "City ID is required." });
        }

        if (!cityname || cityname.trim() === "") {
            return res.status(400).json({ error: "City name is required and cannot be empty." });
        }

        const [existingCity] = await db
            .promise()
            .query("SELECT city_id FROM cities WHERE city_id = ?", [city_id]);

        if (existingCity.length === 0) {
            return res.status(404).json({ error: "City not found." });
        }
        const [duplicateCity] = await db
            .promise()
            .query("SELECT city_id FROM cities WHERE cityname = ? AND city_id != ?", [cityname, city_id]);

        if (duplicateCity.length > 0) {
            return res.status(409).json({ error: "City name already exists. Please choose a different name." });
        }

        const [updateResponse] = await db
            .promise()
            .query("UPDATE cities SET cityname = ?, statename = ?, country = ?, pincode = ? WHERE city_id = ?", [cityname, statename, country, pincode, city_id]);

        if (updateResponse.affectedRows === 1) {
            return res.status(200).json({ message: "City updated successfully." });
        } else {
            return res.status(500).json({ error: "Failed to update city. No rows affected." });
        }
    } catch (err) {
        console.error("Error updating city:", err);
        res.status(500).json({ error: "Error updating city", details: err.message });
    }
});

router.get('/search', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q || q.trim().length < 1) {
            return res.status(400).json({ error: 'Search query must be at least 1 character long' });
        }
        const searchParam = `%${q.trim()}%`;
        const [rows] = await db.promise().query(
            `SELECT * FROM cities 
       WHERE isactive=1 AND (
         city_id LIKE ? OR 
         cityname LIKE ? OR 
         statename LIKE ? OR 
         country LIKE ? OR 
         pincode LIKE ?
       )`,
            [searchParam, searchParam, searchParam, searchParam, searchParam]
        );
        res.status(200).json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to search cities' });
    }
});

// http://localhost:4000/cities/deactivatecity/:cityId
router.patch("/deactivatecity/:cityId", async (req, res) => {
    try {
        const { cityId } = req.params

        if (!cityId) res.status(400).json({ message: "Request city_id not Found." });
        const [rows] = await db.promise().query(
            `UPDATE cities SET isactive = ? WHERE city_id = ?`,
            [2, cityId]
        );

        if (rows.affectedRows === 0) {
            return res.status(404).json({ message: "City not found or already deactivated." });
        }

        res.status(200).json({ message: "City deactivated successfully." });

    } catch (error) {
        res.status(500).json({ error: 'Failed to search cities' });
    }
})

// http://localhost:4000/cities/activatecity/:cityId
router.patch("/activatecity/:cityId", async (req, res) => {
    try {
        const { cityId } = req.params

        if (!cityId) res.status(400).json({ message: "Request city_id not Found." });
        const [rows] = await db.promise().query(
            `UPDATE cities SET isactive = ? WHERE city_id = ?`,
            [1, cityId]
        );
        if (rows.affectedRows === 0) {
            return res.status(404).json({ message: "City not found or already activated." });
        }
        res.status(200).json({ message: "City activated successfully." });

    } catch (error) {
        res.status(500).json({ error: 'Failed to search cities' });
    }
})
module.exports = router;