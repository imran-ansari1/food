const express = require("express");
const router = express.Router();
const db = require("../db");

// **********Table structure*******
// CREATE TABLE category (
//   category_id INT AUTO_INCREMENT PRIMARY KEY,
//   category_name VARCHAR(255) NOT NULL,
//   isactive TINYINT(1) DEFAULT 1,
//   created_on DATETIME DEFAULT CURRENT_TIMESTAMP,
//   updated_on DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
// );

// Input validation middleware
const validateCategoryInput = (req, res, next) => {
  const { category_name } = req.body;
  
  if (!category_name || typeof category_name !== 'string') {
    return res.status(400).json({ error: 'Category name is required and must be a string' });
  }
  
  if (category_name.trim().length < 2) {
    return res.status(400).json({ error: 'Category name must be at least 2 characters long' });
  }
  
  if (category_name.length > 255) {
    return res.status(400).json({ error: 'Category name must not exceed 255 characters' });
  }
  
  next();
};

// Validate category ID parameter
const validateCategoryId = (req, res, next) => {
  const id = req.params.id || req.params.categoryid;
  
  if (!id || !/^\d+$/.test(id)) {
    return res.status(400).json({ error: 'Invalid category ID format' });
  }
  
  next();
};

//************ Routes *******

// GET /category/getallcategories - Get all categories
router.get('/getallcategories', async (req, res) => {
  try {
    const [rows] = await db.promise().query(`
      SELECT category_id, category_name, isactive, created_on, updated_on
      FROM category
      ORDER BY category_id DESC
    `);
    res.status(200).json(rows);
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// GET /category/getactivecategories - Get only active categories
router.get('/getactivecategories', async (req, res) => {
  try {
    const [rows] = await db.promise().query(`
      SELECT category_id, category_name, created_on, updated_on
      FROM category
      WHERE isactive = 1
      ORDER BY category_name ASC
    `);
    res.status(200).json(rows);
  } catch (err) {
    console.error('Error fetching active categories:', err);
    res.status(500).json({ error: 'Failed to fetch active categories' });
  }
});

// GET /category/getcategorytop - Get top 12 categories
router.get('/getcategorytop', async (req, res) => {
  try {
    const [rows] = await db.promise().query(`
      SELECT category_id, category_name, isactive, created_on
      FROM category
      WHERE isactive = 1
      ORDER BY category_id DESC
      LIMIT 12
    `);
    res.status(200).json(rows);
  } catch (err) {
    console.error('Error fetching top categories:', err);
    res.status(500).json({ error: 'Failed to fetch top categories' });
  }
});

// GET /category/getcategorybyid/:categoryid - Get category by ID
router.get('/getcategorybyid/:categoryid', validateCategoryId, async (req, res) => {
  try {
    const id = req.params.categoryid;
    
    const [rows] = await db.promise().query(
      `SELECT category_id, category_name, isactive, created_on, updated_on
       FROM category 
       WHERE category_id = ?`, 
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }

    res.status(200).json(rows[0]);
  } catch (err) {
    console.error('Error fetching category by ID:', err);
    res.status(500).json({ error: 'Failed to fetch category' });
  }
});

// POST /category/createcategory - Create new category
router.post('/createcategory', validateCategoryInput, async (req, res) => {
  try {
    const { category_name, isactive = 1 } = req.body;
    
    // Check if category name already exists
    const [existing] = await db.promise().query(
      `SELECT category_id FROM category WHERE category_name = ?`,
      [category_name.trim()]
    );
    
    if (existing.length > 0) {
      return res.status(409).json({ 
        error: 'Category name already exists',
        category_id: existing[0].category_id,
        category_name: category_name.trim()
      });
    }
    
    const [result] = await db.promise().query(`
      INSERT INTO category (category_name, isactive)
      VALUES (?, ?)
    `, [category_name.trim(), isactive ? 1 : 0]);
    
    // Fetch the created category
    const [newCategory] = await db.promise().query(
      `SELECT category_id, category_name, isactive, created_on, updated_on
       FROM category WHERE category_id = ?`,
      [result.insertId]
    );
    
    res.status(201).json({
      message: 'Category created successfully',
      category: newCategory[0]
    });
    
  } catch (err) {
    console.error('Error creating category:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ error: 'Category name already exists' });
    } else {
      res.status(500).json({ error: 'Failed to create category' });
    }
  }
});

// PUT /category/updatecategory - Update existing category
router.put('/updatecategory', validateCategoryInput, async (req, res) => {
  try {
    const { category_id, category_name, isactive } = req.body;
    
    if (!category_id || !/^\d+$/.test(category_id.toString())) {
      return res.status(400).json({ error: 'Valid category ID is required' });
    }
    
    // Check if category exists
    const [existing] = await db.promise().query(
      `SELECT category_id FROM category WHERE category_id = ?`,
      [category_id]
    );
    
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    // Check if new category name conflicts with existing (excluding current category)
    const [nameConflict] = await db.promise().query(
      `SELECT category_id FROM category WHERE category_name = ? AND category_id != ?`,
      [category_name.trim(), category_id]
    );
    
    if (nameConflict.length > 0) {
      return res.status(409).json({ 
        error: 'Category name already exists',
        category_id: nameConflict[0].category_id,
        category_name: category_name.trim()
      });
    }
    
    const [result] = await db.promise().query(`
      UPDATE category 
      SET category_name = ?, isactive = ?
      WHERE category_id = ?
    `, [category_name.trim(), isactive ? 1 : 0, category_id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    // Fetch the updated category
    const [updatedCategory] = await db.promise().query(
      `SELECT category_id, category_name, isactive, created_on, updated_on
       FROM category WHERE category_id = ?`,
      [category_id]
    );
    
    res.status(200).json({
      message: 'Category updated successfully',
      category: updatedCategory[0]
    });
    
  } catch (err) {
    console.error('Error updating category:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ error: 'Category name already exists' });
    } else {
      res.status(500).json({ error: 'Failed to update category' });
    }
  }
});

// DELETE /category/deletecategory/:id - Delete category
router.delete('/deletecategory/:id', validateCategoryId, async (req, res) => {
  try {
    const id = req.params.id;
    
    // Check if category exists
    const [existing] = await db.promise().query(
      `SELECT category_id, category_name FROM category WHERE category_id = ?`,
      [id]
    );
    
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    const [result] = await db.promise().query(`
      DELETE FROM category WHERE category_id = ?
    `, [id]);
    
    res.status(200).json({
      message: 'Category deleted successfully',
      deletedCategory: existing[0]
    });
    
  } catch (err) {
    console.error('Error deleting category:', err);
    
    // Handle foreign key constraint errors
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      res.status(409).json({ 
        error: 'Cannot delete category as it is being used by other records' 
      });
    } else {
      res.status(500).json({ error: 'Failed to delete category' });
    }
  }
});

// PUT /category/togglestatus/:id - Toggle category active status
router.put('/togglestatus/:id', validateCategoryId, async (req, res) => {
  try {
    const id = req.params.id;
    
    // Get current status
    const [current] = await db.promise().query(
      `SELECT category_id, category_name, isactive FROM category WHERE category_id = ?`,
      [id]
    );
    
    if (current.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    const newStatus = current[0].isactive ? 0 : 1;
    
    await db.promise().query(`
      UPDATE category 
      SET isactive = ?
      WHERE category_id = ?
    `, [newStatus, id]);
    
    res.status(200).json({
      message: `Category ${newStatus ? 'activated' : 'deactivated'} successfully`,
      category_id: id,
      category_name: current[0].category_name,
      isactive: newStatus
    });
    
  } catch (err) {
    console.error('Error toggling category status:', err);
    res.status(500).json({ error: 'Failed to update category status' });
  }
});

// GET /category/search - Search categories by name
router.get('/search', async (req, res) => {
  try {
    const { q, active_only = 'false' } = req.query;
    
    if (!q || q.trim().length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters long' });
    }
    
    let query = `
      SELECT category_id, category_name, isactive, created_on, updated_on
      FROM category
      WHERE category_name LIKE ?
    `;
    const params = [`%${q.trim()}%`];
    
    if (active_only === 'true') {
      query += ` AND isactive = 1`;
    }
    
    query += ` ORDER BY category_name ASC`;
    
    const [rows] = await db.promise().query(query, params);
    
    res.status(200).json(rows);
    
  } catch (err) {
    console.error('Error searching categories:', err);
    res.status(500).json({ error: 'Failed to search categories' });
  }
});

module.exports = router;