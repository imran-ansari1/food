const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, '../uploads/promo_graphics');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, 'promo-' + uniqueSuffix + ext);
  }
});

// File filter for images only
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only images (jpeg, jpg, png, gif) are allowed!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: fileFilter
});

// POST - Create coupon with image upload
// http://localhost:4000/coupons/create
router.post('/create', upload.single('banner_image'), async (req, res) => {
  const { 
    code, 
    description, 
    discount_type, 
    discount_value, 
    max_discount, 
    min_order_value, 
    end_date, 
    is_active 
  } = req.body;

  // Required fields validation
  if (!code || !discount_type || !discount_value) {
    return res.status(400).json({ message: 'Code, discount type, and discount value are required' });
  }

if (!max_discount) {
  return res.status(400).json({ message: 'Max discount is required' });
}
  // Handle uploaded file
  let banner_image = 'uploads/promo_graphics/defaultpromo.png';
  if (req.file) {
    banner_image = 'uploads/promo_graphics/' + req.file.filename;
  }

  try {
    const [result] = await db.promise().query(
      `INSERT INTO coupons 
      (code, description, discount_type, discount_value, max_discount, min_order_value, end_date, banner_image, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        code,
        description || null,
        discount_type,
        discount_value,
        max_discount || null,
        min_order_value || 0.00,
        end_date || null,
        banner_image,
        is_active || 1
      ]
    );

    res.status(201).json({ 
      message: 'Coupon created successfully',
      coupon_id: result.insertId,
      banner_image: banner_image
    });
  } catch (err) {
    // Clean up uploaded file if DB insert fails
    if (req.file) {
      fs.unlink(path.join(uploadDir, req.file.filename), () => {});
    }
    
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Coupon code already exists' });
    }
    res.status(500).json({ message: 'Database error', error: err.message });
  }
});

// GET - Get all coupons
// http://localhost:4000/coupons/getall
router.get('/getall', async (req, res) => {
  try {
    const [rows] = await db.promise().query('SELECT * FROM coupons ORDER BY created_at DESC');
    
    // Add full URL for images
    const coupons = rows.map(coupon => ({
      ...coupon,
      banner_image: coupon.banner_image ? 
        `${req.protocol}://${req.get('host')}/${coupon.banner_image}` : null
    }));
    
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ message: 'Database error', error: err.message });
  }
});

// GET - Get coupon by ID
// http://localhost:4000/coupons/:id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.promise().query('SELECT * FROM coupons WHERE coupon_id = ?', [req.params.id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    
    // Add full URL for image
    const coupon = rows[0];
    coupon.banner_image = coupon.banner_image ? 
      `${req.protocol}://${req.get('host')}/${coupon.banner_image}` : null;
    
    res.json(coupon);
  } catch (err) {
    res.status(500).json({ message: 'Database error', error: err.message });
  }
});

// GET - Get active coupons
// http://localhost:4000/coupons/active
router.get('/active', async (req, res) => {
  try {
    const [rows] = await db.promise().query(
      `SELECT * FROM coupons 
      WHERE is_active = 1 
        AND start_date <= NOW() 
        AND (end_date IS NULL OR end_date >= NOW())
      ORDER BY created_at DESC`
    );
    
    // Add full URL for images
    const coupons = rows.map(coupon => ({
      ...coupon,
      banner_image: coupon.banner_image ? 
        `${req.protocol}://${req.get('host')}/${coupon.banner_image}` : null
    }));
    
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ message: 'Database error', error: err.message });
  }
});

// PUT - Update coupon with image upload
// http://localhost:4000/coupons/update/:id
router.put('/update/:id', upload.single('banner_image'), async (req, res) => {
  const { 
    code, 
    description, 
    discount_type, 
    discount_value, 
    max_discount, 
    min_order_value, 
    end_date, 
    is_active 
  } = req.body;

  try {
    // Get existing coupon data
    const [coupons] = await db.promise().query('SELECT * FROM coupons WHERE coupon_id = ?', [req.params.id]);
    if (coupons.length === 0) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    if (!max_discount) {
  return res.status(400).json({ message: 'Max discount is required' });
  }
    const coupon = coupons[0];
    let banner_image = coupon.banner_image;
    let oldImagePath = null;

    // Handle new image upload
    if (req.file) {
      // Save old image path for deletion
      if (banner_image && banner_image !== 'uploads/promo_graphics/defaultpromo.png') {
        oldImagePath = path.join(__dirname, '../', banner_image);
      }
      banner_image = 'uploads/promo_graphics/' + req.file.filename;
    }

    // Update coupon in database
    const [result] = await db.promise().query(
      `UPDATE coupons SET
        code = ?,
        description = ?,
        discount_type = ?,
        discount_value = ?,
        max_discount = ?,
        min_order_value = ?,
        end_date = ?,
        banner_image = ?,
        is_active = ?
      WHERE coupon_id = ?`,
      [
        code,
        description || coupon.description,
        discount_type,
        discount_value,
        max_discount || coupon.max_discount,
        min_order_value || coupon.min_order_value,
        end_date || coupon.end_date,
        banner_image,
        is_active || coupon.is_active,
        req.params.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    // Delete old image after successful update
    if (oldImagePath && fs.existsSync(oldImagePath)) {
      fs.unlink(oldImagePath, (err) => {
        if (err) console.error('Error deleting old image:', err);
      });
    }

    res.json({ 
      message: 'Coupon updated successfully',
      banner_image: banner_image
    });
  } catch (err) {
    // Clean up uploaded file if DB update fails
    if (req.file) {
      fs.unlink(path.join(uploadDir, req.file.filename), () => {});
    }
    
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Coupon code already exists' });
    }
    res.status(500).json({ message: 'Database error', error: err.message });
  }
});

// DELETE - Deactivate coupon
// http://localhost:4000/coupons/deactivate/:id
router.delete('/deactivate/:id', async (req, res) => {
  try {
    const [result] = await db.promise().query(
      'UPDATE coupons SET is_active = 0 WHERE coupon_id = ?',
      [req.params.id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    
    res.json({ message: 'Coupon deactivated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Database error', error: err.message });
  }
});

// PATCH - Activate coupon
// http://localhost:4000/coupons/activate/:id
router.patch('/activate/:id', async (req, res) => {
  try {
    const [result] = await db.promise().query(
      'UPDATE coupons SET is_active = 1 WHERE coupon_id = ?',
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    res.json({ message: 'Coupon activated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Database error', error: err.message });
  }
});

// POST - Validate coupon
// http://localhost:4000/coupons/validate
router.post('/validate', async (req, res) => {
  const { code, orderValue = 0 } = req.body;
  const now = new Date();

  if (!code || typeof orderValue !== 'number' || orderValue < 0) {
    return res.status(400).json({ 
      valid: false,
      message: 'Invalid request parameters'
    });
  }

  try {
    const [coupons] = await db.promise().query(
      'SELECT * FROM coupons WHERE code = ?',
      [code]
    );

    if (coupons.length === 0) {
      return res.json({
        valid: false,
        message: 'Coupon not found'
      });
    }

    const coupon = coupons[0];

    // Add full URL for image
    coupon.banner_image = coupon.banner_image ? 
      `${req.protocol}://${req.get('host')}/${coupon.banner_image}` : null;

    // Validation checks
    const validations = [
      { 
        valid: coupon.is_active, 
        message: 'Coupon is inactive' 
      },
      { 
        valid: new Date(coupon.start_date) <= now, 
        message: 'Coupon not yet started' 
      },
      { 
        valid: !coupon.end_date || new Date(coupon.end_date) >= now, 
        message: 'Coupon has expired' 
      },
      { 
        valid: orderValue >= coupon.min_order_value, 
        message: `Minimum order value of ${coupon.min_order_value} not met` 
      }
    ];

    const failedValidation = validations.find(v => !v.valid);
    if (failedValidation) {
      return res.json({
        valid: false,
        message: failedValidation.message,
        coupon: {
          ...coupon,
          banner_image: coupon.banner_image
        }
      });
    }

    // Calculate discount
    let discountAmount = 0;
    
    if (coupon.discount_type === 'fixed') {
      discountAmount = coupon.discount_value;
    } else {
      discountAmount = orderValue * (coupon.discount_value / 100);
      
      if (coupon.max_discount && discountAmount > coupon.max_discount) {
        discountAmount = coupon.max_discount;
      }
    }

    discountAmount = Math.min(discountAmount, orderValue);
    discountAmount = parseFloat(discountAmount.toFixed(2));

    res.json({
      valid: true,
      coupon: {
        ...coupon,
        banner_image: coupon.banner_image
      },
      discountAmount,
      message: 'Coupon applied successfully'
    });

  } catch (err) {
    res.status(500).json({ 
      valid: false,
      message: 'Server error during validation',
      error: err.message
    });
  }
});

// DELETE - Delete coupon
// http://localhost:4000/coupons/delete/:id
router.delete('/delete/:id', async (req, res) => {
  try {
    const [result] = await db.promise().query(
      'DELETE FROM coupons WHERE coupon_id = ?',
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    res.json({ message: 'Coupon deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Database error', error: err.message });
  }
});

module.exports = router;