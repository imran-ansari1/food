const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const DEFAULT_CHEF_IMAGE = 'uploads/chefs/default.png';

function getChefImagePath(imgPath) {
  let chefImgPath = imgPath ? imgPath : DEFAULT_CHEF_IMAGE;
  if (!fs.existsSync(chefImgPath)) {
    chefImgPath = DEFAULT_CHEF_IMAGE;
  }
  return chefImgPath;
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/chefs');
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const filename = 'chef-' + Date.now() + '-' + Math.round(Math.random() * 1E9) + ext;
    cb(null, filename);
    req.filePath = `uploads/chefs/${filename}`;
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    if (
      file.mimetype == 'image/png' ||
      file.mimetype == 'image/jpg' ||
      file.mimetype == 'image/jpeg'
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error('Only .png, .jpg, and .jpeg format allowed!'));
    }
  },
});

// POST - /chefs/createchef
router.post('/createchef', upload.single('chef_image'), async (req, res) => {
  const { chef_name, restaurant_id, designation, description } = req.body;
  if (!chef_name || !restaurant_id) {
    return res.status(400).json({ message: 'Required fields missing' });
  }
  let chef_image = req.file ? req.file.path : 'uploads/chefs/default.png';
  if (chef_image) {
    chef_image = chef_image.replace(/\\/g, '/');
  }
  try {
    await db.promise().query(
      'INSERT INTO chefs (chef_name, restaurant_id, chef_image, designation, description) VALUES (?, ?, ?, ?, ?)',
      [chef_name, restaurant_id, chef_image, designation, description]
    );
    res.status(201).json({ message: 'Chef created' });
  } catch (err) {
    res.status(500).json({ message: 'Database error' });
  }
});

// GET - /chefs/getchefsbyrestaurantid/:restaurant_id
router.get('/getchefsbyrestaurantid/:restaurant_id', async (req, res) => {
  const { restaurant_id } = req.params;
  try {
    const [rows] = await db.promise().query('SELECT * FROM chefs WHERE restaurant_id = ? ORDER BY chef_id ASC', [restaurant_id]);
    const withImages = rows.map(chef => ({
      ...chef,
      chef_image: getChefImagePath(chef.chef_image)
    }));
    res.json(withImages);
  } catch (err) {
    res.status(500).json({ message: 'Database error' });
  }
});

// GET - /chefs/:id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.promise().query('SELECT * FROM chefs WHERE chef_id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Chef not found' });
    const chef = rows[0];
    chef.chef_image = getChefImagePath(chef.chef_image);
    res.json(chef);
  } catch (err) {
    res.status(500).json({ message: 'Database error' });
  }
});

// PUT - /chefs/:id
router.put('/:id', upload.single('chef_image'), async (req, res) => {
  const { chef_name, designation, description } = req.body;
  let updateFields = [chef_name, designation, description];
  let query = 'UPDATE chefs SET chef_name = ?, designation = ?, description = ?';
  if (req.file) {
    let chef_image = req.file.path.replace(/\\/g, '/');
    query += ', chef_image = ?';
    updateFields.push(chef_image);
  }
  query += ' WHERE chef_id = ?';
  updateFields.push(req.params.id);
  try {
    const [result] = await db.promise().query(query, updateFields);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Chef not found' });
    }
    res.json({ message: 'Chef updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Database error' });
  }
});

// PUT - /chefs/updatestatus/:chef_id
router.put('/updatestatus/:chef_id', async (req, res) => {
  const { isactive } = req.body;
  const { chef_id } = req.params;

  if (typeof isactive !== 'number') {
    return res.status(400).json({ message: 'Invalid status value' });
  }

  try {
    const [result] = await db.promise().query(
      'UPDATE chefs SET isactive = ? WHERE chef_id = ?',
      [isactive, chef_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Chef not found' });
    }

    res.json({ message: 'Chef status updated' });
  } catch (err) {
    res.status(500).json({ message: 'Database error' });
  }
});


// DELETE - /chefs/:id
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.promise().query(
      'UPDATE chefs SET isactive = 0 WHERE chef_id = ?',
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Chef not found or already inactive' });
    }
    res.json({ message: 'Chef marked as inactive' });
  } catch (err) {
    res.status(500).json({ message: 'Database error' });
  }
});


module.exports = router; 