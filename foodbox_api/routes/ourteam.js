const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const verifyJwtAdmin = require('../verifyJwtAdmin')

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/team');
  },
  filename: function (req, file, cb) {
    const filename = 'ourteam' + '-' + Date.now() + '.jpg';
    cb(null, filename);
    req.filePath = `uploads/team/${filename}`;
  },
});

const maxSize = 10 * 1024 * 1024;

const upload = multer({
  storage: storage,
  limits: { fileSize: maxSize },
  fileFilter: function (req, file, cb) {
    if (
      file.mimetype == 'image/png' ||
      file.mimetype == 'image/jpg' ||
      file.mimetype == 'image/jpeg'
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error('only .png, .jpg, and .jpeg format allowed!'));
    }
  },
});

//http://localhost:4000/ourteam/allourteam
router.get('/allourteam', async (req, res) => {
  try {
    const query =
      'SELECT id, name, designation, department, image, description, sequence, linkedin, portfolio, twitter FROM team WHERE isactive = 1';
    const [response] = await db.promise().query(query);
    res.status(200).json(response);
  } catch (error) {
    res.status(400).json(error);
  }
});

//http://localhost:4000/ourteam/ourteambyid/:id
router.get('/ourteambyid/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = 'SELECT * FROM team WHERE id=? AND isactive=1';
    const [response] = await db.promise().query(query, [id]);
    res.status(200).json(response);
  } catch (error) {
    res.status(400).json(error);
  }
});

//http://localhost:4000/ourteam/addteammate

router.post('/addteammate', verifyJwtAdmin, upload.single('image'), async (req, res) => {
  try {
    const { name, designation, department, description, sequence, linkedin, portfolio, twitter } = req.body;
    let image = req.file ? req.file.path : null;

    if (image) {
      image = image.replace(/\\/g, '/');
    }

    const id = parseInt(Math.random() * 10000000000);

    const response = await db
      .promise()
      .query(
        'INSERT INTO team (id, name, designation, department, image, description, sequence, linkedin, portfolio, twitter) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [id, name, designation, department, image, description, sequence, linkedin, portfolio, twitter]
      );

    res.status(200).json(response);
  } catch (error) {
    console.error(error);
    res.status(400).json(error);
  }
});

//http://localhost:4000/ourteam/removeteammate/:id

router.put('/removeteammate/:id', verifyJwtAdmin, async (req, res) => {
  try {
    const id = req.params.id;

       const [rows] = await db
       .promise()
       .query('SELECT image FROM team WHERE id = ? AND isactive = 1', [id]);
 
       if (!rows.length) {
       return res.status(404).json({ message: 'Team member not found.' });
       }
 
       const imagePath = rows[0].image;
 
       if (imagePath) {
       const fullPath = path.join(__dirname, '..', imagePath);
       fs.unlink(fullPath, (err) => {
         if (err) {
           console.error('Error deleting image:', err);
         }
       });
       }
    // Execute the query
    const [result] = await db
      .promise()
      .query('UPDATE team SET isactive = 0, image = NULL WHERE id = ?', [id]);

    if (result.affectedRows > 0) {
      res
        .status(200)
        .json({ message: 'Team member deactivated successfully.' });
    } else {
      res.status(404).json({ message: 'Team member not found.' });
    }
  } catch (error) {
    res.status(500).json(error);
  }
});

//http://localhost:4000/ourteam/updateteammate/:id

router.put('/updateteammate/:id', verifyJwtAdmin, upload.single('image'), async (req, res) => {
  try {
    const { name, designation, department, description, sequence, linkedin, portfolio, twitter } = req.body;
    const { id } = req.params;

    let image = req.file ? req.file.path.replace(/\\/g, '/') : req.body.image;

    const query2 = 'SELECT image FROM team WHERE id=? AND isactive=1';
    const response2 = await db.promise().query(query2, [id]);
    if (response2[0] && response2[0][0].image) {
      const filename = response2[0][0].image;
      if (req.file) {
        const filePath = path.join(__dirname, '..', filename);
        fs.unlink(filePath, (err) => {
          if (err) {
            if (err.code === 'ENOENT') {
              // File does not exist, so nothing to remove — that's fine!
              console.warn('File not found, nothing to delete:', filePath);
            } else {
              // Some other error occurred
              console.error('Error removing file:', err);
            }
          } else {
            console.log('File deleted successfully:', filePath);
          }
          // ...continue with any other logic, if needed
        });
      }
    }
    const query = `
      UPDATE team 
      SET name = ?, designation = ?, department = ?, image = ?, description = ?, sequence = ?, linkedin = ?, portfolio = ?, twitter = ?
      WHERE id = ? AND isactive = 1
    `;

    const response = await db
      .promise()
      .query(query, [
        name,
        designation,
        department,
        image,
        description,
        sequence,
        linkedin,
        portfolio,
        twitter,
        id,
      ]);

    res.status(200).json(response);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
