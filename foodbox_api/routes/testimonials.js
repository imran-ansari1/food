const express = require("express");
const multer = require("multer");
const path = require("path");
const db = require("../db");
const router = express.Router();
const verifyJwtAdmin = require("../verifyJwtAdmin");

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "./uploads/testimonials");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname)); 
    }
});

const upload = multer({ storage: storage });

router.get("/showtestimonials",async(req,res)=>{
    try{
        const response = await db.promise().query(`SELECT * FROM testimonials WHERE is_active=1 `);
        res.status(200).json(response[0]); 
    }catch(err){
        res.status(400).json(err);
    }
})

router.get("/showtestimonial/:id",async(req,res)=>{
    try{
        const {id} = req.params;
        const query = `SELECT * from testimonials where testimonial_Id = ?`;
        const response = await db.promise().query(query,id);
        res.status(200).json(response[0]); 
    }catch(err){
        res.status(400).json(err);
    }
})

router.post("/add", verifyJwtAdmin, upload.single("author_image"), async (req, res) => {
    try {
        const { author_name, author_designation, testimonial_text, rating } = req.body;
        if (!author_name || !author_designation || !testimonial_text || !rating) {
            return res.status(400).json({ err: "All fields are required." });
        }
        if (rating < 1 || rating > 5) {
            return res.status(400).json({ err: "Rating must be between 1 and 5." });
        }
        const file_name = req.file ? req.file.filename : "default_author.png";
        const author_image = `uploads/testimonials/${file_name}`
        const query = `
            INSERT INTO testimonials (author_name, author_image, author_designation, testimonial_text, rating)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [result] = await db.promise().query(query, [author_name, author_image, author_designation, testimonial_text, rating]);

        res.status(201).json({ message: "Testimonials added successfully." }); 

    } catch (err) {
        res.status(400).json(err);
    }
});

router.put("/update/:testimonial_Id", verifyJwtAdmin, upload.single("author_image"), async (req, res) => {
    try {
        const { testimonial_Id } = req.params;
        const { author_name, author_designation, testimonial_text, rating } = req.body;
        const file_name = req.file ? req.file.filename : null;  
        const author_image = `uploads/testimonials/${file_name}`

        let query = `UPDATE testimonials SET author_name=?, author_designation=?, testimonial_text=?, rating=?`;
        let values = [author_name, author_designation, testimonial_text, rating];

        if (file_name) {
            query += `, author_image=?`;
            values.push(author_image);
        }

        query += ` WHERE testimonial_Id=?`;
        values.push(testimonial_Id);

        const [result] = await db.promise().query(query, values);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Testimonial not found." });
        }

        res.status(200).json({ message: "Testimonial updated successfully." });

    } catch (err) {
        res.status(400).json(err);
    }
});
 
router.put("/delete/:testimonial_Id", verifyJwtAdmin, async (req, res) => {
    try {
        const { testimonial_Id } = req.params;
        const query = `UPDATE testimonials SET is_active = 0 WHERE testimonial_Id = ?`;
        const [result] = await db.promise().query(query, [testimonial_Id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Testimonial not found or already deleted." });
        }

        res.status(200).json({ message: "Testimonial deleted successfully." });

    } catch (err) {
        res.status(500).json(err);
    }
});

module.exports = router; 