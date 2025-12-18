const jwt = require("jsonwebtoken");
const db = require("./db");

const verifyJwtCandidate = async (req, res, next) => {
    try {
        let temptoken = req.headers["x-access-token"];

        if (!temptoken) {
            return res.status(400).json({ err: "Token Missing" });
        }

        jwt.verify(temptoken, process.env.JWT_SECRET, async (err, decoded) => {
            if (err) {
                console.log("JWT Verification Error:", err);
                return res.status(400).json({ err: "Invalid Token or Token Expired. Please login again." });
            }

            try {
                // const [rows] = await db.promise().query("SELECT * FROM tokens WHERE token = ?", [temptoken]);

                // if (rows.length === 0) {
                //     return res.status(400).json({ err: "Invalid Token. Please login again." });
                // }

                if (decoded.usertype === "candidate") {
                    return next();
                } else {
                    return res.status(403).json({ err: "You are not authorized to perform this operation." });
                }
            } catch (err) {
                console.error("Error:", err);
                return res.status(500).json({ err: "Please try again later." });
            }
        });
    } catch (error) {
        console.error("Server Error:", error);
        return res.status(500).json({ err: "Internal Server Error" });
    }
};

module.exports = verifyJwtCandidate;
