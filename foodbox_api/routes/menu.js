const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const DEFAULT_DISH_IMAGE = "uploads/dishes/defaultdish.png";

function getDishImagePath(imgPath) {
  let dishImgPath = imgPath ? imgPath : DEFAULT_DISH_IMAGE;
  if (!fs.existsSync(dishImgPath)) {
    dishImgPath = DEFAULT_DISH_IMAGE;
  }
  return dishImgPath;
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/dishes');
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const filename = 'dish-' + Date.now() + '-' + Math.round(Math.random() * 1E9) + ext;
    cb(null, filename);
    req.filePath = `uploads/dishes/${filename}`;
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

function generateMenuId(restaurantId, dishName) {
  const prefix = dishName.substring(0, 4).toLowerCase().replace(/\s+/g, '');
  const randomDigits = Math.floor(10000 + Math.random() * 90000);
  return `${restaurantId}${prefix}${randomDigits}`;
}

// POST - http://localhost:4000/menu/createmenu
router.post('/createmenu', upload.single('dish_img'), async (req, res) => {
  const { restaurant_id, dish_name, description, price, category, is_veg } = req.body;
  if (!restaurant_id || !dish_name || !price) {
    return res.status(400).json({ message: 'Required fields missing' });
  }
  const menu_id = generateMenuId(restaurant_id, dish_name);
  let dish_img = req.file ? req.file.path : null;
  if (dish_img) {
    dish_img = dish_img.replace(/\\/g, '/');
  }

  try {
    await db.promise().query(
      'INSERT INTO menu (menu_id, restaurant_id, dish_name, description, price, category, is_veg, dish_img) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [menu_id, restaurant_id, dish_name, description, price, category, is_veg, dish_img]
    );
    res.status(201).json({ message: 'Menu item created', menu_id, dish_img });
  } catch (err) {
    res.status(500).json({ message: 'Database error' });
  }
});

// GET - http://localhost:4000/menu/getmenubyrestaurantid/:restaurant_id
router.get('/getmenubyrestaurantid/:restaurant_id', async (req, res) => {
  const { restaurant_id } = req.params;
  try {
    const [rows] = await db.promise().query('SELECT *, isactive AS is_active FROM menu WHERE restaurant_id = ? AND isactive = 1 ORDER BY created_at ASC', [restaurant_id]);
    const withImages = rows.map(dish => ({
      ...dish,
      dish_img: getDishImagePath(dish.dish_img)
    }));
    res.json(withImages);
  } catch (err) {
    res.status(500).json({ message: 'Database error' });
  }
});

// GET - Admin: List all menu items for a restaurant (active or inactive)
router.get('/getallmenusbyrestaurant/:restaurant_id', async (req, res) => {
  const { restaurant_id } = req.params;
  try {
    const [rows] = await db.promise().query(
      'SELECT *, isactive AS is_active FROM menu WHERE restaurant_id = ? ORDER BY created_at ASC',
      [restaurant_id]
    );
    const withImages = rows.map(dish => ({
      ...dish,
      dish_img: getDishImagePath(dish.dish_img)
    }));
    res.json(withImages);
  } catch (err) {
    res.status(500).json({ message: 'Database error' });
  }
});


// GET - http://localhost:4000/menu/getmenus
router.get('/getmenus', async (req, res) => {
  try {
    const [rows] = await db.promise().query(
      `SELECT m.*, r.restaurant_name, r.contact_number, r.cuisine_type, r.restaurant_type, r.logo
       FROM menu m
       JOIN restaurants r ON m.restaurant_id = r.restaurant_id
       WHERE m.isactive = 1
       ORDER BY m.created_at ASC;`
    );
    const withImages = rows.map(dish => ({
      ...dish,
      dish_img: getDishImagePath(dish.dish_img)
    }));
    res.json(withImages);
  } catch (err) {
    res.status(500).json({ message: 'Database error' });
  }
});

// GET - http://localhost:4000/menu/:id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.promise().query('SELECT * FROM menu WHERE menu_id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Menu item not found' });
    const dish = rows[0];
    dish.dish_img = getDishImagePath(dish.dish_img);
    res.json(dish);
  } catch (err) {
    res.status(500).json({ message: 'Database error' });
  }
});
// GET - http://localhost:4000/menu/:id
router.get('/category/:category', async (req, res) => {
  const { category } = req.params;

  try {
    const [rows] = await db.promise().query(
      `SELECT * FROM menu WHERE category LIKE ? AND isactive = 1`,
      [`${category}%`] // Match categories that start with the provided input
    );
    res.json(rows);
  } catch (error) {
    console.error("Error fetching menu by category:", error);
    res.status(500).json({ message: 'Failed to fetch menu by category' });
  }
});

// GET - http://localhost:4000/menu/similar/:menu_id
router.get('/similar/:menu_id', async (req, res) => {
  const { menu_id } = req.params;

  try {
    // Step 1: Find current dish
    const [currentDishRows] = await db.promise().query(
      'SELECT category, restaurant_id FROM menu WHERE menu_id = ? AND isactive = 1',
      [menu_id]
    );

    if (currentDishRows.length === 0) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    const { category, restaurant_id } = currentDishRows[0];

    // Step 2: Fetch similar dishes from same category & same restaurant
    const [similarDishes] = await db.promise().query(
      `SELECT * FROM menu
       WHERE category = ? AND restaurant_id = ? AND menu_id != ? AND isactive = 1`,
      [category, restaurant_id, menu_id]
    );

    res.json(similarDishes);
  } catch (err) {
    console.error('Error in similar menu API:', err);
    res.status(500).json({ message: 'Database error', error: err.message });
  }
});

// PUT - http://localhost:4000/menu/:id
router.put('/:id', upload.single('dish_img'), async (req, res) => {
  const {
    dish_name,
    description,
    price,
    category,
    is_veg,
    discount,
    discounted_price,
    preparation_time
  } = req.body;

  let updateFields = [
    dish_name,
    description,
    price,
    category,
    is_veg,
    discount,
    discounted_price,
    preparation_time
  ];
  let query = `
    UPDATE menu
    SET dish_name = ?, description = ?, price = ?, category = ?, is_veg = ?,
        discount = ?, discounted_price = ?, preparation_time = ?
  `;

  // If a new image is uploaded, update the dish_img field
  if (req.file) {
    let dish_img = req.file.path.replace(/\\/g, '/');
    query += ', dish_img = ?';
    updateFields.push(dish_img);
  }

  query += ' WHERE menu_id = ?';
  updateFields.push(req.params.id);

  try {
    const [result] = await db.promise().query(query, updateFields);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    res.json({ message: 'Menu item updated successfully' });
  } catch (err) {
    console.error('Update Error:', err);
    res.status(500).json({ message: 'Database error', error: err.message });
  }
});


// DELETE - http://localhost:4000/menu/:id
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.promise().query(
      'UPDATE menu SET isactive = 0 WHERE menu_id = ?',
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Menu item not found or already inactive' });
    }
    res.json({ message: 'Menu item marked as inactive' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Database error' });
  }
});

// PUT - Update menu item status (toggle) 
router.put('/:id/status', async (req, res) => {
  const menuId = req.params.id;
  const { is_active } = req.body;

  if (typeof is_active === 'undefined') {
    return res.status(400).json({ message: 'is_active field is required' });
  }

  try {
    const [result] = await db.promise().query(
      'UPDATE menu SET isactive = ? WHERE menu_id = ?',
      [is_active, menuId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    res.status(200).json({ message: 'Status updated successfully' });
  } catch (err) {
    console.error('Error updating menu status:', err);
    res.status(500).json({ message: 'Failed to update status' });
  }
});



module.exports = router;
