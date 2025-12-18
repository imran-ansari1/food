const express = require('express');
const route = express.Router();
const db = require('../db');
const { parse } = require('dotenv');

//http://localhost:4000/orders/allOrders
route.get('/allOrders', async (req, res) => {
  try {
    const query = `
      SELECT 
        orders.*,
        users.name,
        users.mobile
      FROM orders 
      JOIN users ON orders.userid = users.userid 
      WHERE orders.isactive = 1 
      ORDER BY orders.srno DESC;
    `;

    const [response] = await db.promise().query(query);
    res.status(200).json(response);
  } catch (error) {
    res.status(400).json(error);
  }
});


// GET : http://localhost:4000/orders/paginated-admin-orders
route.get('/paginated-admin-orders', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 1000;
        const offset = (page - 1) * limit;

        // Get total count
        const [countResult] = await db.promise().query(
            "SELECT COUNT(*) as total FROM orders WHERE isactive = 1"
        );
        const total = countResult[0].total;
        const totalPages = Math.ceil(total / limit);

        
        const [orders] = await db.promise().query(`
            SELECT 
                orders.*,
                users.name,
                users.mobile
            FROM orders 
            JOIN users ON orders.userid = users.userid 
            WHERE orders.isactive = 1 
            ORDER BY orders.srno DESC
            LIMIT ? OFFSET ?
        `, [limit, offset]);

        res.status(200).json({
            success: true,
            orders,
            currentPage: page,
            totalPages,
            totalOrders: total,
            pageSize: limit
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

//GET :  http://localhost:4000/orders/paginated-users-orders/:userid
route.get('/paginated-users-orders', async (req, res) => {
  try {
    const userId = req.query.userid;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 1000;
    const offset = (page - 1) * limit;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "Missing required parameter: userid"
      });
    }

    const [countResult] = await db.promise().query(
      "SELECT COUNT(*) as total FROM orders WHERE isactive = 1 AND userid = ?",
      [userId]
    );
    const total = countResult[0].total;
    const totalPages = Math.ceil(total / limit);

    const [orders] = await db.promise().query(`
            SELECT 
                orders.*,
                users.name,
                users.mobile
            FROM orders 
            JOIN users ON orders.userid = users.userid 
            WHERE orders.isactive = 1 AND orders.userid = ? 
            ORDER BY orders.srno DESC
            LIMIT ? OFFSET ?
        `, [userId, limit, offset]);

    res.status(200).json({
      success: true,
      orders,
      currentPage: page,
      totalPages,
      totalOrders: total,
      pageSize: limit
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

//GET :  http://localhost:4000/orders/paginated-restaurant-orders/:restaurant_id
route.get('/paginated-restaurant-orders/:restaurant_id', async (req, res) => {
  try {
    const restaurantId = req.params.restaurant_id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 1000;
    const offset = (page - 1) * limit;

    const [countResult] = await db.promise().query(
      `SELECT COUNT(DISTINCT order_id) AS total 
             FROM order_details 
             WHERE restaurant_id = ?`,
      [restaurantId]
    );
    const total = countResult[0].total;
    const totalPages = Math.ceil(total / limit);

    // Get distinct orders for this restaurant with pagination
    const [orders] = await db.promise().query(`
            SELECT 
                o.order_id,
                o.order_date,
                o.order_time,
                o.order_status,
                o.payableAmount,
                u.name AS name,
                u.mobile
            FROM order_details od
            JOIN orders o ON od.order_id = o.order_id
            JOIN users u ON o.userid = u.userid
            WHERE od.restaurant_id = ?
            GROUP BY o.order_id
            ORDER BY o.srno DESC
            LIMIT ? OFFSET ?
        `, [restaurantId, limit, offset]);

    // for (const order of orders) {
    //   const [items] = await db.promise().query(`
    //             SELECT 
    //                 od.menu_id,
    //                 m.dish_name,
    //                 m.dish_img,
    //                 od.quantity,
    //                 od.price,
    //                 od.discounted_price
    //             FROM order_details od
    //             JOIN menu m ON od.menu_id = m.menu_id
    //             WHERE od.order_id = ? AND od.restaurant_id = ?
    //         `, [order.order_id, restaurantId]);

    //   order.items = items;
    // }

    res.status(200).json({
      success: true,
      restaurant_id: restaurantId,
      currentPage: page,
      totalPages,
      totalOrders: total,
      orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching restaurant orders",
      error: error.message
    });
  }
});

// GET : http://localhost:4000/orders/:order_id
route.get("/:order_id", async (req, res) => {
  try {
    const { order_id } = req.params;

    // 1. Get main order with user, venue, and address
    const [orderResult] = await db.promise().query(
      `
      SELECT 
        o.*, 
        u.*,
        v.*,
        c.*
      FROM orders o
      JOIN users u ON o.userid = u.userid
      LEFT JOIN venue_users vu ON o.userid = vu.userid AND vu.is_default = 1
      LEFT JOIN venue v ON vu.venue_id = v.venue_id 
      JOIN cities c ON v.city_id = c.city_id
      WHERE o.order_id = ?
      `,
      [order_id]
    );

    if (!orderResult.length) {
      return res.status(404).json({ error: "Order not found" });
    }

    const order = orderResult[0];

    // 2. Get ordered items with menu details
    const [items] = await db.promise().query(
      `
      SELECT 
        od.*, 
        m.dish_name, m.description, m.price AS menu_price, 
        m.discount, m.category, m.dish_img
      FROM order_details od
      JOIN menu m ON od.menu_id = m.menu_id
      WHERE od.order_id = ?
      `,
      [order_id]
    );

    res.json({
      ...order,
      items,
    });
  } catch (err) {
    console.error("Error fetching order details:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});



// PUT : http://localhost:4000/orders/update-delivery-status

route.put('/update-delivery-status', async (req, res) => {
  const { order_id, delivery_status } = req.body;

  if (!order_id || !delivery_status) {
    return res.status(400).json({ error: 'order_id and delivery_status are required' });
  }

  try {
    const [result] = await db.promise().query(
      'UPDATE orders SET delivery_status = ? WHERE order_id = ?',
      [delivery_status, order_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ message: 'Delivery status updated successfully' });
  } catch (error) {
    console.error('Error updating delivery status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});



// PUT : http://localhost:4000/orders/update-order-status
route.put('/update-order-status', async (req, res) => {
  const { order_id, order_status } = req.body;

  if (!order_id || !order_status) {
    return res.status(400).json({ error: 'order_id and order_status are required' });
  }

  try {
    const [result] = await db.promise().query(
      'UPDATE orders SET order_status = ? WHERE order_id = ?',
      [order_status, order_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ message: 'Order status updated successfully' });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// http://localhost:4000/orders/sumofallOrders
route.get('/sumofallOrders', async (req, res) => {
  try {
    const query = `
      SELECT 
        SUM(orders.paymentamount) AS totalPaymentAmount,
        SUM(CAST(SUBSTRING_INDEX(orders.payment_online, ' ', 1) AS SIGNED)) AS totalPaymentOnline,
        SUM(orders.payment_cash) AS totalPaymentCash,
        SUM(orders.costamount) AS totalCostAmount
      FROM orders
      WHERE isactive=1
      AND final_settle = 1
      AND delivery_status != 'CANCELLED';
    `;

    const [response] = await db.promise().query(query);
    
    res.status(200).json({ totals: response[0] });
    
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST  http://localhost:4000/orders//update-customer-note
route.post('/update-customer-note', async (req, res) => {
  const { order_id, customer_note } = req.body;
  if (!order_id || customer_note === undefined) {
    return res.status(400).json({ error: 'order_id and customer_note are required' });
  }

  try {
    const [result] = await db.promise().query(
      'UPDATE orders SET customer_note = ? WHERE order_id = ?',
      [customer_note, order_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ message: 'Customer note updated successfully' });
  } catch (error) {
    console.error('Error updating customer note:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST  http://localhost:4000/orders//update-admin-note
route.post('/update-admin-note', async (req, res) => {
  const { order_id, admin_note } = req.body;

  if (!order_id || admin_note === undefined) {
    return res.status(400).json({ error: 'order_id and admin_note are required' });
  }

  try {
    const [result] = await db.promise().query(
      'UPDATE orders SET admin_note = ? WHERE order_id = ?',
      [admin_note, order_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ message: 'Admin note updated successfully' });
  } catch (error) {
    console.error('Error updating admin note:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST  http://localhost:4000/orders/update-delivery-note
route.post('/update-delivery-note', async (req, res) => {
  const { order_id, delivery_partner_note } = req.body;

  if (!order_id || delivery_partner_note === undefined) {
    return res.status(400).json({ error: 'order_id and delivery_partner_note are required' });
  }

  try {
    const [result] = await db.promise().query(
      'UPDATE orders SET delivery_partner_note = ? WHERE order_id = ?',
      [delivery_partner_note, order_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ message: 'Delivery partner note updated successfully' });
  } catch (error) {
    console.error('Error updating delivery note:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
// POST  http://localhost:4000/orders/update-restaurant-note
route.post('/update-restaurant-note', async (req, res) => {
  const { order_id, restaurant_note } = req.body;

  if (!order_id || restaurant_note === undefined) {
    return res.status(400).json({ error: 'order_id and restaurant_note are required' });
  }

  try {
    const [result] = await db.promise().query(
      'UPDATE orders SET restaurant_note = ? WHERE order_id = ?',
      [restaurant_note, order_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ message: 'Restaurant note updated successfully' });
  } catch (error) {
    console.error('Error updating restaurant note:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

//http://localhost:4000/orders/addreceivedamount/:order_id
route.put('/addreceivedamount/:orderid', async (req, res) => {
  try {
    const { orderid } = req.params;
    const { cashPayment, onlinePayment, paymentstatus } = req.body
    let query = "UPDATE orders SET ";
    let values = [];
    // if (paymentMethod === "cash") {
    //   query += "payment_cash = ? ";
    //   values.push(cashPayment);
    // } else
    //   if (paymentMethod === "online") {
    //     query += "payment_online= ? ";
    //     values.push(onlinePayment);
    //   } else
    //     if (paymentMethod === "both") {
    //       query += "payment_cash = ?, payment_online = ? ";
    //       values.push(cashPayment, onlinePayment);
    //     }

    query += "payment_cash = ?, payment_online = ? ";
    values.push(cashPayment, onlinePayment);

    query += ", paymentstatus = ? ";
    values.push(paymentstatus);

    query += "WHERE order_id = ?";
    values.push(orderid)
    const [result] = await db.promise()
      .query(query, values);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Order ID not found' });
    }
    res.status(200).json({ message: 'Payment Amount Added ' });
  } catch (error) {
    res.status(400).json(error);
  }
});

// http://localhost:4000/orders/count
route.get('/count', async (req, res) => {
  try {
    const query = `
      SELECT COUNT(*) AS total_orders
      FROM orders
      WHERE isactive = 1;
    `;

    const [result] = await db.promise().query(query);
    res.status(200).json(result[0]); // send only the object, not array
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch order count', details: error });
  }
});


//http://localhost:4000/orders/allorderIDs
route.get('/allorderIDs', async (req, res) => {
  try {
    const query =
      "SELECT srno, order_id FROM orders WHERE order_status = 'Placed' AND delivery_status = 'Pending' ORDER BY srno DESC";
    const [response] = await db.promise().query(query);
    res.status(200).json(response);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

//http://localhost:4000/orders/addOrder

route.post('/addOrder', async (req, res) => {
  try {
    // console.log(req.body);
    const {
      order_status,
      userid,
      paymentamount,
      paymentstatus,
      paymentmode,
      addressid,
      delivery_status,
      delivery_partner,
      costamount,
      instructions
    } = req.body;

    const orderId = parseInt(Math.random() * 100000000);
    const trackingId = parseInt(Math.random() * 100000000);
    const today = new Date();
    const formattedDate = today.toISOString().slice(0, 10);

    const currentTime = new Date();
    const hours = currentTime.getHours().toString().padStart(2, '0');
    const minutes = currentTime.getMinutes().toString().padStart(2, '0');
    const seconds = currentTime.getSeconds().toString().padStart(2, '0');
    const formattedTime = `${hours}:${minutes}:${seconds}`;

    const response = await db
      .promise()
      .query(
        'INSERT INTO orders (order_id, order_date, order_time, order_status, userid, isactive, paymentamount, paymentstatus, paymentmode, addressid, delivery_status, tracking_id, delivery_partner, costamount, instructions) VALUES (?, ?, ?, ?, ?, ?, ?,?, ?, ?, ?, ?, ?, ?,?)',
        [
          orderId,
          formattedDate,
          formattedTime,
          order_status,
          userid,
          1,
          paymentamount,
          paymentstatus,
          paymentmode,
          addressid,
          delivery_status,
          trackingId,
          delivery_partner,
          costamount,
          instructions
        ]
      );

    res.status(200).json(response);
  } catch (error) {
    res.status(400).json(error);
  }
});


//http://localhost:4000/order/getById/id001
route.get('/getById/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = 'SELECT * FROM orders WHERE order_id =? AND isactive=1';
    const [response] = await db.promise().query(query, [id]);
    res.status(200).json(response);
  } catch (error) {
    res.status(400).json(error);
  }
});

//http://localhost:4000/order/removeOrder/id001
route.put('/romoveOrder/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const response = await db
      .promise()
      .query('UPDATE orders SET isactive = 0 WHERE  order_id = ? ', [id]);
    res.status(200).json(response);
  } catch (error) {
    res.status(400).json(error);
  }
});

//http://localhost:4000/order/updateOrder/id001
route.put('/updateOrder/:id', async (req, res) => {
  try {
    const orderId = req.params.id;
    const myObject = req.body;

    const updateFields = [];
    const values = [];

    Object.keys(myObject).forEach(key => {
      const value = myObject[key];

      if (
        value != null &&
        value !== '' &&
        !(typeof value === 'number' && isNaN(value))
      ) {
        // Use parameterized queries to prevent SQL injection
        updateFields.push(`${key} = ?`);
        values.push(value);
      }
    });

    if (updateFields.length > 0) {
      // Assuming cust_det_srno is a key in myObject
      const updateQuery = `UPDATE orders SET ${updateFields.join(
        ', '
      )} WHERE order_id = ?`;
      values.push(orderId);

      // Execute the update query
      const [response] = await db.promise().query(updateQuery, values);

      res.status(200).json(response);
    } else {
      res
        .status(400)
        .json({ message: 'Error: No valid fields provided for update.' });
    }
  } catch (err) {
    res.status(500).json(err);
  }
});

//http://localhost:4000/orders/getByuserId/:userid
route.get('/getByuserId/:userid', async (req, res) => {
  try {
    const { userid } = req.params;
    const query =
      `SELECT orders.*, users.name 
      FROM orders 
      JOIN users ON orders.userid = users.userid 
      WHERE orders.userid = ? AND orders.isactive=1 
      ORDER BY orders.srno DESC`;
    const [response] = await db.promise().query(query, [userid]);
    res.status(200).json(response);
  } catch (error) {
    res.status(400).json(error);
  }
});
//http://localhost:4000/orders/soldproductcount
route.post('/soldproductcount/', async (req, res) => {
  try {
    const cartItems = req.body;
    for (const item of cartItems) {
      const { quantity, productid } = item;
      const resonse = await db
        .promise()
        .query(
          'UPDATE products SET num_times_ordered = num_times_ordered + ? WHERE productid = ?',
          [quantity, productid]
        );
    }
    res.status(200).json('success');
  } catch (error) {
    res.status(400).json(error);
  }
});

//http://localhost:4000/orders/markascancelled/7484593613
route.put('/markascancelled/:orderid', async (req, res) => {
  try {
    const orderid = req.params.orderid;
    const [response] = await db
      .promise()
      .query('UPDATE orders SET order_status = ? WHERE order_id = ?', [
        'CANCELLED',
        orderid,
      ]);
    res.status(200).json({ message: 'Order Cancelled' });
  } catch (error) {
    res.status(400).json(error);
  }
});

//http://localhost:4000/orders//updatePaymentMode/7484593613
route.put('/updatePaymentMode/:orderid', async (req, res) => {
  try {
    const orderid = req.params.orderid;
    const { paymentmode } = req.body;
    const [response] = await db
      .promise()
      .query('UPDATE orders SET paymentmode = ? WHERE order_id = ?', [
        paymentmode,
        orderid,
      ]);
    res.status(200).json({ message: 'Payment mode success' });

  } catch (error) {
    res.status(400).json(error);
    // console.log(error)
  }
});

//http://localhost:4000/orders/getTotalExpenseByUserId/:userid
route.get('/getTotalExpenseByUserId/:userid', async (req, res) => {
  try {
    const { userid } = req.params;
    const query = `
      SELECT SUM(paymentamount) AS totalExpense 
      FROM orders 
      WHERE userid = ? 
      AND isactive = 1 
      AND order_status = 'COMPLETED'
    `;
    const [response] = await db.promise().query(query, [userid]);
    const totalExpense = response[0].totalExpense || 0;
    res.status(200).json({ totalExpense });
  } catch (error) {
    res.status(400).json(error);
  }
});
//http://localhost:4000/orders/getCurrentMonthExpenseByUserId/:userid
route.get('/getCurrentMonthExpenseByUserId/:userid', async (req, res) => {
  try {
    const { userid } = req.params;
    const query = `
      SELECT SUM(paymentamount) AS currentMonthSpendings
      FROM orders 
      WHERE userid = ? 
      AND isactive = 1 
      AND order_status = 'COMPLETED'
      AND MONTH(updatedon) = MONTH(CURRENT_DATE()) 
      AND YEAR(updatedon) = YEAR(CURRENT_DATE())
    `;
    const [response] = await db.promise().query(query, [userid]);
    const currentMonthSpendings = response[0].currentMonthSpendings || 0;;
    res.status(200).json({ currentMonthSpendings });
  } catch (error) {
    res.status(400).json(error);
  }
});

// http://localhost:4000/orders/highSpendingUsers
route.get('/highSpendingUsers', async (req, res) => {
  try {
    const query = `
      SELECT users.userid, users.name, users.mobile, COALESCE(SUM(orders.paymentamount), 0) AS currentMonthSpendings
      FROM users
      LEFT JOIN orders ON users.userid = orders.userid
      AND orders.isactive = 1
      AND orders.order_status = 'COMPLETED'
      AND MONTH(orders.updatedon) = MONTH(CURRENT_DATE())
      AND YEAR(orders.updatedon) = YEAR(CURRENT_DATE())
      GROUP BY users.userid
      HAVING currentMonthSpendings > 5000;
    `;

    const [response] = await db.promise().query(query);
    res.status(200).json(response);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// http://localhost:4000/orders/lessSpendingUsers
route.get('/lessSpendingUsers', async (req, res) => {
  try {
    const query = `
      SELECT users.userid, users.name, users.mobile, COALESCE(SUM(orders.paymentamount), 0) AS currentMonthSpendings
      FROM users
      LEFT JOIN orders ON users.userid = orders.userid
      AND orders.isactive = 1
      AND orders.order_status = 'COMPLETED'
      AND MONTH(orders.updatedon) = MONTH(CURRENT_DATE())
      AND YEAR(orders.updatedon) = YEAR(CURRENT_DATE())
      GROUP BY users.userid
      HAVING currentMonthSpendings < 5000;
    `;

    const [response] = await db.promise().query(query);
    res.status(200).json(response);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

//http://localhost:4000/orders/getOrderCountByUserId/:userid
route.get('/getOrderCountByUserId/:userid', async (req, res) => {
  try {
    const { userid } = req.params;
    const query =
      'SELECT COUNT(*) AS totalOrders FROM orders WHERE userid = ? AND order_status = "COMPLETED" AND isactive = 1';
    const [response] = await db.promise().query(query, [userid]);
    const totalOrders = response[0].totalOrders || 0;
    res.status(200).json({ totalOrders });
  } catch (error) {
    res.status(400).json(error);
  }
});

//http://localhost:4000/orders/getOrderIdsByName/:name
route.get('/getOrderIdsByName/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const query = `
      SELECT order_id FROM orders 
      WHERE userid IN (SELECT userid FROM users WHERE name = ?)
      AND isactive = 1 
      ORDER BY order_date DESC;
    `;
    const [response] = await db.promise().query(query, [name]);
    res.status(200).json(response);
  } catch (error) {
    res.status(400).json(error);
  }
});

//http://localhost:4000/orders/updatedeliverypartner/:order_id
route.put('/updatedeliverypartner/:orderid/:userid', async (req, res) => {
  try {
    const { orderid } = req.params;
    const { userid } = req.params;
    const response = await db.promise()
      .query(`UPDATE orders SET delivery_partner = ? WHERE order_id = ?`, [userid, orderid]);
    res.status(200).json({ message: 'Delivery partner updated' });
  } catch (error) {
    res.status(400).json(error);
  }
});

//http://localhost:4000/orders/addcostamount/:order_id
route.put('/addcostamount/:orderid', async (req, res) => {
  try {
    const { orderid } = req.params;
    const { costamount } = req.body
    const [result] = await db.promise()
      .query(`UPDATE orders SET costamount = ? WHERE order_id = ?`, [costamount, orderid]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Order ID not found' });
    }
    res.status(200).json({ message: 'Cost Amount Added ' });
  } catch (error) {
    res.status(400).json(error);
  }
});

// http://localhost:4000/orders/getcostamount/:orderid
route.get('/getcostamount/:orderid', async (req, res) => {
  try {
    const { orderid } = req.params;
    const [rows] = await db.promise()
      .query(`SELECT costamount FROM orders WHERE order_id = ?`, [orderid]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Order ID not found' });
    }

    const costAmount = rows[0].costamount;
    res.status(200).json({ order_id: orderid, costamount: costAmount });
  } catch (error) {
    res.status(400).json(error);
  }
});


// http://localhost:4000/orders/getTotalDiscountByUserId/${userid}
route.get('/getTotalDiscountByUserId/:userid', async (req, res) => {
  try {
    const { userid } = req.params;
    const query =
      'SELECT SUM(totaldiscount) AS totalDiscount FROM orders WHERE userid = ? AND order_status = "COMPLETED" AND isactive = 1';
    const [response] = await db.promise().query(query, [userid]);
    const totalDiscount = response[0].totalDiscount || 0;
    res.status(200).json({ totalDiscount });
  } catch (error) {
    res.status(400).json(error);
  }
});

// http://localhost:4000/orders/updateDiscount/:orderid

route.put('/updateDiscount/:orderid', async (req, res) => {
  try {
    const { orderid } = req.params;
    const { additionaldiscount } = req.body;

    const [rows] = await db.promise().query(`
      SELECT 
        order_id, 
        additionaldiscount,
        paymentamount
      FROM orders 
      WHERE order_id = ?  AND isactive = 1;
    `, [orderid]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const previousAdditionalDiscount = rows[0].additionaldiscount || 0;
    const updatedAdditionalDiscount = previousAdditionalDiscount + additionaldiscount;
    const updatedPaymentAmount = rows[0].paymentamount - additionaldiscount;

    // Ensure that discount never goes negative
    // if (updatedAdditionalDiscount < 0) {
    //   return res.status(400).json({ message: 'Total discount cannot be negative' });
    // }

    await db.promise().query(`
      UPDATE orders 
      SET additionaldiscount = ?, paymentamount = ? 
      WHERE order_id = ?;
    `, [updatedAdditionalDiscount, updatedPaymentAmount, orderid]);

    res.status(200).json({
      message: 'Discount updated successfully',
      order: {
        order_id: orderid,
        previousAdditionalDiscount,
        updatedAdditionalDiscount,
        paymentamount: updatedPaymentAmount,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong, please try again' });
  }
});

// http://localhost:4000/orders/updateBillStatus/:orderid

route.put('/updateBillStatus/:orderid', async (req, res) => {
  try {
    const { orderid } = req.params;
    const { billStatus } = req.body;

    let newStatus = 0;
    if (billStatus === 'Approved') newStatus = 1;
    else if (billStatus === 'Cancelled') newStatus = 0;

    const [rows] = await db.promise().query(`
      SELECT order_id, billstatus FROM orders 
      WHERE order_id = ? AND isactive = 1;
    `, [orderid]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Update billstatus
    await db.promise().query(`
      UPDATE orders 
      SET billstatus = ? 
      WHERE order_id = ?;
    `, [newStatus, orderid]);

    res.status(200).json({
      message: 'Bill status updated successfully',
      order: {
        order_id: orderid,
        newBillStatus: newStatus,
      },
    });

  } catch (error) {
    console.error('Error updating bill status:', error);
    res.status(500).json({ message: 'Something went wrong, please try again' });
  }
});










//http://localhost:4000/orders/addreceivedamounttemp/:order_id
route.put('/addreceivedamounttemp/:orderid', async (req, res) => {
  try {
    const { orderid } = req.params;
    let { cashPayment, onlinePayment } = req.body;

    
    if ((cashPayment === undefined || cashPayment === null) && 
        (onlinePayment === undefined || onlinePayment === null)) {
      return res.status(400).json({ 
        success: false,
        message: 'Please provide either cashPayment or onlinePayment amount' 
      });
    }

    
    const [orderResponse] = await db.promise().query(
      'SELECT paymentamount, payment_cash, payment_online, paymentstatus, paymentmode FROM orders WHERE order_id = ?', 
      [orderid]
    );

    if (!orderResponse.length) {
      return res.status(404).json({ 
        success: false,
        message: 'Order not found' 
      });
    }

    const order = orderResponse[0];
    const orderTotal = parseFloat(order.paymentamount);
    
    
    const newCash = cashPayment !== undefined && !isNaN(cashPayment) ? parseFloat(cashPayment) : 0;
    const newOnline = onlinePayment !== undefined && !isNaN(onlinePayment) ? parseFloat(onlinePayment) : 0;
    const newPaymentTotal = newCash + newOnline;

    
    const updatedCash = newCash;
    const updatedOnline = newOnline;
    const newTotalPaid = updatedCash + updatedOnline;

    
    if (newTotalPaid > orderTotal) {
      return res.status(400).json({ 
        success: false,
        message: 'Payment would exceed order total',
        maximumAllowed: orderTotal,
        attemptedPayment: newPaymentTotal
      });
    }

   
    const paymentstatus = newTotalPaid >= orderTotal ? 'Paid' : 'Due';

    
    let paymentMethod = order.paymentmode || '';
    if (newCash > 0 && newOnline > 0) {
      paymentMethod = 'Both';
    } else if (newCash > 0) {
      paymentMethod = 'cash';
    } else if (newOnline > 0) {
      paymentMethod = 'online';
    }

    
    const totalOnlineToStore = updatedOnline + ' temp';

    
    const updateQuery = `
      UPDATE orders 
      SET 
        payment_cash = ?,
        payment_online = ?,
        paymentstatus = ?,
        paymentmode = ?,
        updatedon = NOW()
      WHERE order_id = ?
    `;

    const [result] = await db.promise().query(updateQuery, [
      updatedCash,
      totalOnlineToStore,
      paymentstatus,
      paymentMethod,
      orderid
    ]);

    if (result.affectedRows === 0) {
      return res.status(500).json({ 
        success: false,
        message: 'Failed to update payment records' 
      });
    }

    
    res.status(200).json({
      success: true,
      message: 'Payment records updated successfully',
      paymentDetails: {
        newPayments: {
          cash: updatedCash,
          online: updatedOnline,
          total: newTotalPaid
        },
        orderTotal: orderTotal,
        remainingBalance: orderTotal - newTotalPaid,
        paymentstatus: paymentstatus,
        paymentMethod: paymentMethod
      }
    });

  } catch (error) {
    console.error('Payment processing error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Internal server error during payment processing',
      error: error.message 
    });
  }
});

// Assuming the user type is part of the JWT token
// API Endpoint to get total orders count
route.get('/getTotalOrders', async (req, res) => {
  try {
    const query = `
      SELECT COUNT(*) AS totalOrders
      FROM orders;
    `;
    const [response] = await db.promise().query(query);
    const totalOrders = response[0].totalOrders || 0;
    res.status(200).json({ totalOrders });
  } catch (error) {
    // console.error('Error fetching total orders:', error);
    res.status(400).json(error);
  }
});

//http://localhost:4000/orders/Orders
route.get('/Orders', async (req, res) => {
  try {
    const query = `
      SELECT 
        orders.userid,
        users.name,
        users.mobile,
        COUNT(orders.order_id) AS total_orders,
        SUM(orders.paymentamount) AS total_price,
        AVG(orders.paymentamount) AS average_price,
        DATE_FORMAT(MAX(STR_TO_DATE(orders.order_date, '%d/%m/%Y')), '%d/%m/%Y') AS last_order_date
      FROM orders
      JOIN users ON orders.userid = users.userid
      WHERE orders.isactive = 1
      GROUP BY orders.userid
      ORDER BY total_price DESC;
    `;

    const [response] = await db.promise().query(query);
    // const enrichedResponse = response.map(order => ({
    //   ...order,
    //   whatsapp_link: `https://wa.me/${order.mobile}?text=Hello%20${encodeURIComponent(order.name)},%20we%20noticed%20your%20order%20activity!`
    // }));

    res.status(200).json(response);
  } catch (error) {
    res.status(400).json(error);
  }
});

//http://localhost:4000/orders/ordersbyDate
route.post('/ordersbyDate', async (req, res) => {
  const { date } = req.body;
  try {
    const query = `
      SELECT 
        orders.userid,
        users.name,
        users.mobile,
        COUNT(orders.order_id) AS total_orders,
        SUM(orders.paymentamount) AS total_price,
        AVG(orders.paymentamount) AS average_price,
        MAX(orders.order_date) AS date
      FROM orders
      JOIN users ON orders.userid = users.userid
      WHERE orders.isactive = 1 and orders.order_date= ? 
      GROUP BY orders.userid
      ORDER BY total_price DESC;
    `;

    const [response] = await db.promise().query(query, [date]);
    res.status(200).json(response);
  } catch (error) {
    res.status(400).json(error);
  }
});

//http://localhost:4000/orders/get_orders
route.get('/get_orders', async (req, res) => {
  try {
    const { page = 1, limit = 50, order_status = null } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        orders.order_id,
        orders.costamount,
        orders.delivery_status,
        orders.addressid,
        orders.paymentmode,
        orders.payment_cash,
        orders.payment_online,
        orders.paymentstatus,
        orders.totaldiscount,
        orders.paymentamount,
        orders.userid,
        orders.order_status,
        orders.order_time,
        orders.order_date,
        orders.delivery_partner,
        orders.tracking_id,
        orders.srno,
        orders.billstatus,
        users.name,
        users.mobile 
      FROM orders 
      JOIN users ON orders.userid = users.userid 
      WHERE orders.isactive = 1
    `;

    if (order_status) {
      query += ` AND orders.order_status = ?`;
    }
    query += ` ORDER BY orders.srno DESC LIMIT ? OFFSET ?`;
    let countQuery = `
    SELECT COUNT(*) AS totalOrders 
    FROM orders 
    WHERE orders.isactive = 1
  `;
    if (order_status) {
      countQuery += ` AND orders.order_status = ?`;
    }
    const countParams = order_status ? [order_status] : [];

    const queryParams = [];
    if (order_status) queryParams.push(order_status);
    queryParams.push(parseInt(limit), parseInt(offset));
    const [orders] = await db.promise().query(query, queryParams);
    const [countResult] = await db.promise().query(countQuery, countParams);
    const totalOrders = countResult[0].totalOrders || 0;
    res.status(200).json({ orders, totalOrders });
  } catch (error) {
    // console.error('Error fetching orders:', error);
    res.status(400).json({ message: 'Error fetching orders', error });
  }
});

//http://localhost:4000/orders/instructions
route.get('/instructions', async (req, res) => {
  try {
    const query = `
  SELECT 
    orders.order_id,
    orders.instructions
  FROM orders 
  JOIN users ON orders.userid = users.userid 
  WHERE orders.isactive = 1 
  ORDER BY orders.srno DESC;
`;

    const [response] = await db.promise().query(query);
    res.status(200).json(response);
  } catch (error) {
    // console.error('Error fetching instructions:', error);
    res.status(400).json({ message: 'Error fetching instructions', error });
  }
});

// http://localhost:4000/orders/addremark/
route.put('/addremark', async (req, res) => {
  try {
    const { srno,remarks } = req.body; 
    // if (!remarks) {
    //   return res.status(400).json({ message: 'Remarks field is required' });
    // }

    const [result] = await db.promise().query(
      `UPDATE orders SET remarks = ? WHERE srno = ?;`,
      [remarks, srno]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Order ID not found' });
    }

    res.status(200).json({ message: 'Remark updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// http://localhost:4000/orders/settleOrders
route.put('/settleOrders', async (req, res) => {
  const { orders, final_settle } = req.body;

  if (!Array.isArray(orders) || orders.length === 0) {
      return res.status(400).json({ message: "No orders provided." });
  }

  try {
      const srnos = orders.map(order => order.srno);
      const placeholders = srnos.map(() => '?').join(',');

      const query = `UPDATE orders SET final_settle = ? WHERE srno IN (${placeholders})`;
      const values = [final_settle, ...srnos];

     await db.promise().query(query, values);

      res.status(200).json({ message: 'Orders settled successfully.' });
  } catch (error) {
      console.error("Error settling orders:", error);
      res.status(500).json({ message: "Internal server error." });
  }
});

// http://localhost:4000/orders/unsettleOrders
route.put('/unsettleOrders', async (req, res) => {
  const { orders, final_settle } = req.body;

  if (!Array.isArray(orders) || orders.length === 0) {
      return res.status(400).json({ message: "No orders provided." });
  }

  try {
      const srnos = orders.map(order => order.srno);
      const placeholders = srnos.map(() => '?').join(',');

      const query = `UPDATE orders SET final_settle = ? WHERE srno IN (${placeholders})`;
      const values = [final_settle, ...srnos];

      await db.promise().query(query, values);

      res.status(200).json({ message: 'Orders unsettled successfully.' });
  } catch (error) {
      console.error("Error unsetting orders:", error);
      res.status(500).json({ message: "Internal server error." });
  }
});




route.put('/approveOnlinePayment', async (req, res) => {
  const { srno } = req.body;

  if (!srno) {
    return res.status(400).json({ message: "srno is required" });
  }

  try {
    const [rows] = await db.promise().query(`SELECT payment_online FROM orders WHERE srno = ?`, [srno]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const rawAmount = rows[0].payment_online;
    const cleanAmount = parseFloat(rawAmount.toString().replace(/[^0-9.]/g, ''));

    if (isNaN(cleanAmount)) {
      return res.status(400).json({ message: "Invalid payment format" });
    }
    await db.promise().query(`UPDATE orders SET payment_online = ? WHERE srno = ?`, [cleanAmount, srno]);

    res.status(200).json({ message: "Online payment approved" });
  } catch (error) {
    console.error("Error in approveOnlinePayment:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// http://localhost:4000/orders/restaurant-dashboard/:restaurant_id
route.get('/restaurant-dashboard/:restaurant_id', async (req, res) => {
  try {
    const { restaurant_id } = req.params;
    const today = new Date();
    const formattedDate = today.toISOString().slice(0, 10); // YYYY-MM-DD

    // 1. Fetch all today's orders (including status for filtering)
    const [orders] = await db.promise().query(`
      SELECT 
        o.order_id,
        o.order_date,
        o.order_time,
        o.order_status,
        o.payableAmount,
        u.name AS customer_name,
        u.mobile AS customer_mobile,
        CONCAT(v.venue_name, ', ', v.full_address, ' (', v.type, ')') AS delivery_address,
        o.customer_note
      FROM orders o
      JOIN users u ON o.userid = u.userid
      LEFT JOIN venue_users vu ON o.userid = vu.userid AND vu.is_default = 1
      LEFT JOIN venue v ON vu.venue_id = v.venue_id
      WHERE EXISTS (
        SELECT 1 FROM order_details od 
        WHERE od.order_id = o.order_id 
        AND od.restaurant_id = ?
      )
      AND o.order_date = ?
      ORDER BY o.srno DESC
    `, [restaurant_id, formattedDate]);

    // 2. Filter orders for display (show all non-cancelled orders)
    const displayOrders = orders.filter(order => 
      order.order_status !== 'Cancelled' && 
      order.order_status !== 'Rejected'
    );

    // 3. For each displayed order, fetch items
    for (const order of displayOrders) {
      const [items] = await db.promise().query(`
        SELECT 
          m.dish_name,
          od.quantity,
          od.discounted_price
        FROM order_details od
        JOIN menu m ON od.menu_id = m.menu_id
        WHERE od.order_id = ? AND od.restaurant_id = ?
      `, [order.order_id, restaurant_id]);
      order.items = items;
    }

    // 4. Calculate sales summary - ONLY include confirmed/delivered orders
    const [salesData] = await db.promise().query(`
      SELECT 
        SUM(CASE WHEN o.order_status IN ('Confirmed', 'Delivered') 
            THEN o.payableAmount ELSE 0 END) AS totalSalesToday,
        COUNT(DISTINCT CASE WHEN o.order_status IN ('Confirmed', 'Delivered') 
            THEN o.order_id ELSE NULL END) AS totalOrdersToday,
        COUNT(DISTINCT o.order_id) AS totalAllOrdersToday
      FROM orders o
      WHERE EXISTS (
        SELECT 1 FROM order_details od 
        WHERE od.order_id = o.order_id 
        AND od.restaurant_id = ?
      )
      AND o.order_date = ?
    `, [restaurant_id, formattedDate]);

    res.status(200).json({
      success: true,
      orders: displayOrders,
      salesData: {
        totalSalesToday: salesData[0].totalSalesToday || 0,
        totalOrdersToday: salesData[0].totalOrdersToday || 0,
        totalAllOrdersToday: salesData[0].totalAllOrdersToday || 0
      }
    });

  } catch (error) {
    console.error("Error in restaurant dashboard API:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching restaurant dashboard data",
      error: error.message
    });
  }
});

// http://localhost:4000/orders/user-dashboard/:user_id
// returns current orders (i.e, placed,ready or confirmed)
route.get('/user-dashboard/:user_id', async (req, res) => {
  const { user_id } = req.params;

  try{
    if(!user_id){
      return res.status(400).json({
        success: false,
        message: "User ID is required"
      })
    }

    const [orders] = await db.promise().query(`
      SELECT 
    o.order_id,
    o.order_date,
    o.order_time,
    o.totalOriginalPrice,
    o.payableAmount,
    o.order_status,
    o.delivery_status,
    m.dish_name,
    d.quantity
        FROM
    orders o
        JOIN
    order_details d ON d.order_id = o.order_id
        JOIN
    menu m ON d.menu_id = m.menu_id
        WHERE
    o.userid = ? and (o.order_status = 'Placed' or o.order_status = 'Ready' or o.order_status = 'Confirmed') and o.order_date = current_date();
    `, [user_id]);

    res.status(200).json({
      success: true,
      orders
    });
  }
  catch(error){
    console.error("Error in user dashboard API:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching user dashboard data",
      error: error.message
    });
  }
})

// http://localhost:4000/orders/admin-dashboard/:admin_id
route.get('/admin-dashboard/:admin_id', async (req, res) => {
  const { admin_id } = req.params;

  try{
    if(!admin_id){
      return res.status(400).json({
        success: false,
        message: "User ID is required"
      })
    }

    const [stats] = await db.promise().query(`
      SELECT COUNT(order_id) as totalOrders, SUM(payableAmount) as totalSales
        FROM 
      orders
        WHERE
      order_status = 'Delivered'
        AND delivery_status = 'Delivered';
      `);

    const [orders] = await db.promise().query(`
      SELECT 
    o.order_id,
    o.order_date,
    o.order_time,
    r.restaurant_name,
    o.totalOriginalPrice,
    o.payableAmount,
    o.order_status,
    o.delivery_status,
    m.dish_name,
    d.quantity
      FROM
    orders o
      JOIN
    order_details d ON d.order_id = o.order_id
      JOIN
    menu m ON d.menu_id = m.menu_id
      JOIN
	  restaurants r on r.restaurant_id = d.restaurant_id
      WHERE
    (o.order_status = 'Placed'
        OR o.order_status = 'Ready'
        OR o.order_status = 'Confirmed');
      `);

    res.status(200).json({
      success: true,
      stats: stats[0],
      orders
    });
  }
  catch(error){
    console.error("Error in user dashboard API:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching user dashboard data",
      error: error.message
    });
  }
});
//http://localhost:4000/orders/update-status/8045378217
route.put('/update-status/:orderId', async (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body;

  console.log("Updating order:", orderId, "to status:", status); 

  try {
    const [result] = await db.promise().query(
      'UPDATE orders SET order_status = ? WHERE order_id = ?',
      [status, orderId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    res.json({ message: 'Order status updated successfully.' });
  } catch (err) {
    console.error(' SQL Error:', err);
    res.status(500).json({ error: 'Failed to update order status.' });
  }
});

// http://localhost:4000/orders/getOrderById/:userId
route.get('/getOrderById/:userId', async (req, res) => {
 try {
    const { userId } = req.params;
    const query =
      `SELECT orders.*, users.name 
      FROM orders 
      JOIN users ON orders.userid = users.userid 
      WHERE orders.userid = ? AND orders.isactive=1 
      ORDER BY orders.srno DESC`;
    const [response] = await db.promise().query(query, [userId]);
    res.status(200).json(response);
  } catch (error) {
    res.status(400).json(error);
  }
});



module.exports = route;