const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config({ path: ".env" });
var bodyParser = require("body-parser");
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

const db = require("./db");

process.env["NODE_TLS_REJECT_UNAUTHORIZED"] = 0;

app.use(express.json());
app.use(cors());
app.use(
  cors({
    origin: "*",
  })
);
app.use("/uploads", express.static("uploads"));
app.use(function (req, res, next) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept"
  );
  next();
});

app.get("/", (req, res) => {
  try {
    console.log("FoodBox API is running.........");
    res.send("<h1>FoodBox API is running.........</h1>");
  } catch (err) {
    console.log(err);
  }
});

const usersRoute = require("./routes/users");
app.use("/users", usersRoute);

const couponRoutes = require('./routes/coupons');
app.use('/coupons', couponRoutes);

const restaurantRoute = require("./routes/restaurants");
app.use("/restaurant", restaurantRoute);

const menuRoute = require("./routes/menu");
app.use("/menu", menuRoute);

const chefsRoute = require("./routes/chefs");
app.use("/chefs", chefsRoute);

const usersVenuesRoute = require("./routes/venue_users");
app.use("/venue-users", usersVenuesRoute);

const favoriteRoute = require("./routes/favaurites");
app.use("/favorite", favoriteRoute);

const checkoutRoute = require("./routes/checkout");
app.use("/checkout", checkoutRoute);

const orderRoute = require("./routes/order");
app.use("/orders", orderRoute);

const orderDetailsRoute = require("./routes/orderdetails");
app.use("/order-details", orderDetailsRoute);

const cartRoute = require("./routes/cart");
app.use("/cart", cartRoute);

const venueRoute = require("./routes/venue");
app.use("/venue", venueRoute);

const addressRoute = require("./routes/address");
app.use("/address", addressRoute);


const noticeRoute = require('./routes/notice');
app.use('/notice', noticeRoute);


const citiesRoute = require("./routes/cities");
app.use("/cities", citiesRoute);

const ourteamRoute = require("./routes/ourteam");
app.use("/ourteam", ourteamRoute);

const settingsRoute = require("./routes/settings");
app.use("/settings", settingsRoute);


const ContactRoute = require("./routes/contact");
app.use("/contact", ContactRoute);

const ComplaintRoute= require("./routes/complaints");
app.use("/complaints", ComplaintRoute);

const categoryRoute=require('./routes/category');
app.use('/category',categoryRoute);

const uploadRoute=require('./routes/upload');
app.use('/upload',uploadRoute);


const feedbackRoute=require('./routes/feedback');
app.use('/feedback',feedbackRoute);

const testimonialsRoute = require('./routes/testimonials')
app.use('/testimonials', testimonialsRoute);

const faqsRoute = require('./routes/faqs')
app.use('/faqs', faqsRoute);

const statsAndReport = require('./routes/statsandreport');
app.use('/stats', statsAndReport);
const path = require('path');
app.use('/uploads/dishes', express.static(path.join(__dirname, 'uploads/dishes')));

app.listen(process.env.PORT || 4000, function () {
  console.log("App running on port 4000.");

  db.connect(function (err) {
    if (err) {
      console.log("db connection error", err);
    } else {
      console.log("DB Connection successful");
    }
  });
});

