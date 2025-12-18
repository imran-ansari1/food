const express = require('express');
const router = express.Router();
const db = require('../db');

// Example: GET /stats/sales?type=sales&granularity=monthly&from=2020-01-01&to=2025-08-01
router.get('/sales', async (req, res) => {
    const { type, granularity, from, to } = req.query;

    if (!type || !granularity || !from || !to) {
        return res.status(400).json({ error: "Please provide type, granularity, from and to" });
    }

    try {
        let result;

        switch (type) {
            case "sales":
                result = await getSales(granularity, from, to);
                break;
            case "orders":
                result = await getOrders(granularity, from, to);
                break;
            case "customers":
                result = await getCustomers(granularity, from, to);
                break;
            case "menu":
                result = await getMenu(granularity, from, to);
                break;
            default:
                return res.status(400).json({ error: "Invalid type" });
        }

        return res.status(200).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Database error", details: err });
    }

    function getGroupBy(granularity) {
        switch (granularity) {
            case "daily":
                return "DATE(order_date)";
            case "weekly":
                return "YEAR(order_date), WEEK(order_date)";
            case "monthly":
                return "DATE_FORMAT(order_date, '%Y-%m')";
            case "yearly":
                return "YEAR(order_date)";
            default:
                return "DATE(order_date)";
        }
    }

    async function getSales(granularity, from, to) {
        const groupBy = getGroupBy(granularity);
        const salesData = await db.promise().query(`
            SELECT ${groupBy} AS label, SUM(payableAmount) AS value
            FROM orders
            WHERE order_date BETWEEN ? AND ?
            GROUP BY ${groupBy}
            ORDER BY order_date ASC
        `, [from, to]);

        const paymentData = await db.promise().query(`
            SELECT 
            SUM(payment_cash) AS total_cash,
            SUM(payment_online) AS total_online
            FROM orders
            WHERE order_date BETWEEN ? AND ?;
        `, [from, to]);

        const categoryRevenue = await db.promise().query(`
            SELECT m.category AS category, SUM(d.discounted_price) AS amount
            FROM order_details d
            JOIN
            menu m ON d.menu_id = m.menu_id
            JOIN
            orders o ON d.order_id = o.order_id
            WHERE
            o.order_date BETWEEN ? AND ?
            GROUP BY m.category;
            `, [from, to]);


        return {
            salesData: salesData[0],
            paymentData: paymentData[0],
            categoryRevenue: categoryRevenue[0]
        };
    }

    async function getOrders(granularity, from, to) {
        const groupBy = getGroupBy(granularity);
        const orderOverTime = await db.promise().query(`
           SELECT ${groupBy} AS Date, COUNT(order_id) AS totalOrders
           FROM orders
           WHERE
           order_date BETWEEN ? AND ?
           GROUP BY ${groupBy}
        `, [from, to]);

        const orderStatus = await db.promise().query(`
           SELECT o.order_status AS Orderstatus, COUNT(o.order_id) as value
           FROM orders o
           WHERE
           o.order_date BETWEEN ? AND ?
           GROUP BY o.order_status;
        `, [from, to]);

        return {
            orderOverTime: orderOverTime[0],
            orderStatus: orderStatus[0]
        };
    }

    async function getCustomers(granularity, from, to) {
        const groupBy = getGroupBy(granularity);
        const peakHours = await db.promise().query(`
            SELECT
            DAYNAME(order_date) AS day_of_week,
            HOUR(STR_TO_DATE(order_time, '%h:%i:%s %p')) AS hour_of_day,
            COUNT(*) AS order_count
            FROM orders
            WHERE order_date BETWEEN ? AND ?
            GROUP BY day_of_week, hour_of_day
            ORDER BY FIELD(day_of_week, 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'),
         hour_of_day;
        `, [from, to]);

        const userType = await db.promise().query(`
           SELECT u.usertype AS userType, COUNT(userid) AS Count
           FROM users u
           GROUP BY u.usertype;
        `,);

        return {
            peakHours: peakHours[0],
            userType: userType[0]
        };
    }

    async function getMenu(granularity, from, to) {
        const groupBy = getGroupBy(granularity);
        const restaurantsData = await db.promise().query(`
            SELECT r.restaurant_name AS restaurantName,COUNT(d.order_id) AS totalOrders
            FROM order_details d
            JOIN
            restaurants r ON d.restaurant_id = r.restaurant_id
            JOIN
            orders o ON o.order_id = d.order_id
            WHERE
            o.order_date BETWEEN ? AND ?
            GROUP BY d.restaurant_id
            ORDER BY totalOrders DESC
        `, [from, to]);

        const menuData = await db.promise().query(`
            SELECT 
            m.dish_name AS menuName,
            COUNT(d.order_id) AS totalOrders
            FROM
            order_details d
            JOIN
            menu m ON m.menu_id = d.menu_id
            JOIN
            orders o ON o.order_id = d.order_id
            WHERE
            o.order_date BETWEEN ? AND ?
            GROUP BY d.menu_id
            ORDER BY totalOrders DESC
        `, [from, to]);

        return {
            restaurantsData: restaurantsData[0],
            menuData: menuData[0]
        };
    }
});

module.exports = router;
