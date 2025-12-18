
-- FoodBox API Database Schema on local 
-----------------------------15-04-2025-------------------------------------
CREATE TABLE users (
    userid VARCHAR(50) PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    name VARCHAR(100),
    email VARCHAR(100),
    gender ENUM('MALE', 'FEMALE', 'OTHER'),
    mobile VARCHAR(15),
    password VARCHAR(255) NOT NULL,
    usertype VARCHAR(50),
    isactive INT DEFAULT 1,
    created_on DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_on DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50) DEFAULT 'admin',
    updated_by VARCHAR(50) DEFAULT 'admin'
);



CREATE TABLE `feedbacks` (
  `fId` INT(11) NOT NULL AUTO_INCREMENT,
  `userid` VARCHAR(20)  DEFAULT NULL,
  `message` VARCHAR(255)  DEFAULT NULL,
  `rating` VARCHAR(20)  DEFAULT NULL,
  `isActive` TINYINT(4) DEFAULT '1',
  PRIMARY KEY (`fId`)
);


CREATE TABLE settings (
  setting_id INT AUTO_INCREMENT PRIMARY KEY,
  setting_name VARCHAR(100) NOT NULL,
  setting_value TEXT,
  isactive TINYINT(1) DEFAULT 1
);


CREATE TABLE team (
  teammate_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  designation VARCHAR(100),
  department VARCHAR(100),
  image VARCHAR(255),
  description TEXT,
  sequence INT,
  linkedin VARCHAR(255),
  portfolio VARCHAR(255),
  twitter VARCHAR(255),
  isactive TINYINT(1) DEFAULT 1,
  created_on DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_on DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);


CREATE TABLE contact (
  contactid INT AUTO_INCREMENT PRIMARY KEY,
  userid VARCHAR(50),
  name VARCHAR(100),
  email VARCHAR(100),
  mobile VARCHAR(20),
  subject VARCHAR(255),
  message TEXT,
  isactive TINYINT(1) DEFAULT 1
);


CREATE TABLE complaints (
  cid INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(50),
  name VARCHAR(100),
  mobile VARCHAR(20),
  email VARCHAR(100),
  subject VARCHAR(255),
  message TEXT,
  status VARCHAR(50),
  isactive TINYINT(1) DEFAULT 1,
  created_on DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_on DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 14/05/2025--
ALTER TABLE users
ADD COLUMN restaurant_id varchar(50);

ALTER TABLE users
ADD COLUMN profile_url VARCHAR(200) DEFAULT 'uploads/profiles/profile.png';



  --166/05/2025--
CREATE TABLE venue (
    address_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type varchar(50) NOT NULL,
    city_id VARCHAR(50) NOT NULL,
    otheraddress TEXT,
    isactive TINYINT(1) DEFAULT 1
);


CREATE TABLE cities (
    city_id INT AUTO_INCREMENT PRIMARY KEY,
    cityname VARCHAR(100) UNIQUE NOT NULL,
    statename VARCHAR(100) NOT NULL,
    country VARCHAR(100) DEFAULT 'India',
    pincode VARCHAR(100),
    isactive TINYINT(1) DEFAULT 1
);



CREATE TABLE restaurants (
    restaurant_id INT AUTO_INCREMENT PRIMARY KEY,
    restaurant_name VARCHAR(150) NOT NULL,
    address_id VARCHAR(50),
    isactive TINYINT(1) DEFAULT 1,
    contact_number VARCHAR(20),
    email VARCHAR(100),
    cuisine_type VARCHAR(100),
    Opening_days VARCHAR(100),
    opening_time TIME,
    closing_time TIME,
    website VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE menu (
    menu_id Varchar(20) PRIMARY KEY,
    restaurant_id Varchar(20),
    dish_name VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category VARCHAR(100), 
    is_veg TINYINT(1) DEFAULT 1,
    isactive TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

ALTER TABLE restaurants
ADD COLUMN restaurant_type varchar(20) DEFAULT 'veg';

CREATE TABLE address (
  address_id VARCHAR(20) PRIMARY KEY,
  full_address VARCHAR(200) NOT NULL,
  city_id VARCHAR(20),
  venue_id VARCHAR(20),
  isactive TINYINT(1) DEFAULT 1,
  is_default TINYINT(1) DEFAULT 1,
    created_on DATETIME DEFAULT CURRENT_TIMESTAMP,updated_on DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);


CREATE TABLE venue (
  venue_id VARCHAR(20) PRIMARY KEY,
  venue_name VARCHAR(100) NOT NULL,
  type VARCHAR(20),
  address_id VARCHAR(20),
  isactive TINYINT(1) DEFAULT 1,
  created_on DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_on DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);


16/06/2025

CREATE TABLE venue_users (
    venue_users_id INT AUTO_INCREMENT PRIMARY KEY,
    userid varchar(20) NOT NULL,
    venue_id INT NOT NULL,
    venue_description TEXT,
    is_default TINYINT(1) DEFAULT 1,
    isactive TINYINT(1) DEFAULT 1,
    created_on DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_on DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP);

--category table

CREATE TABLE category (
  category_id INT AUTO_INCREMENT PRIMARY KEY,
  category_name VARCHAR(255) NOT NULL,
  isactive TINYINT(1) DEFAULT 1,
  created_on DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_on DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- favorites


CREATE TABLE favorites (
  favorite_id INT PRIMARY KEY AUTO_INCREMENT,
  userid INT NOT NULL,
  menu_id INT NOT NULL,
  isactive TINYINT(1) DEFAULT 1,
  created_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- cart table 
CREATE TABLE cart (
  cart_id INT AUTO_INCREMENT PRIMARY KEY,
  userid VARCHAR(20) NOT NULL,
  menu_id VARCHAR(20) NOT NULL,
  quantity INT (5) DEFAULT 1,
  isactive TINYINT(1) DEFAULT 1,
  created_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- coupons 

CREATE TABLE coupons (
  coupon_id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,  
  description TEXT,
  discount_type ENUM('percentage', 'fixed') NOT NULL,
  discount_value DECIMAL(10, 2) NOT NULL,
  max_discount DECIMAL(10, 2) DEFAULT NULL,
  min_order_value DECIMAL(10, 2) DEFAULT 0.00,
  start_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  end_date DATETIME DEFAULT CURRENT_TIMESTAMP ,
  banner_image VARCHAR(255) DEFAULT 'uploads/promo_graphics/defaultpromo.png',
  is_active TINYINT(1) DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);



CREATE TABLE `orders` (
  `srno` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` VARCHAR(20) NOT NULL UNIQUE,
  `order_date` VARCHAR(10) NOT NULL,
  `order_time` VARCHAR(10) NOT NULL,
  `order_status` VARCHAR(15) DEFAULT 'Placed',
  `userid` VARCHAR(20),

  `totalOriginalPrice` INT(10),  -- sum before any discounts
  `totalDishDiscount` INT(10),   -- sum of item-level discounts
  `promoCode` VARCHAR(50), --applied promo code 
  `coupondiscount` INT(10),      -- final coupon discount after validation
  `additionaldiscount` INT(10) DEFAULT 0, -- any extra discount
  `payableAmount` INT(10),       -- amount after all discounts

  `payment_cash` INT DEFAULT 0,
  `payment_online` VARCHAR(255) DEFAULT '0',
  `paymentstatus` VARCHAR(10) DEFAULT 'Due',
  `billstatus` INT DEFAULT 0,

  `costamount` INT(10) NOT NULL,
  `customer_note` TEXT,
  `admin_note` TEXT,
  `delivery_partner_note` TEXT,

  `delivery_partner` VARCHAR(50),
  `delivery_status` VARCHAR(15) DEFAULT 'Pending',

  `isactive` TINYINT(1) NOT NULL DEFAULT 1,
  `createdon` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updatedon` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
);



CREATE TABLE `order_details` (
  `srno` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` VARCHAR(20) NOT NULL,          
  `restaurant_id` VARCHAR(50) NOT NULL,     
  `menu_id` VARCHAR(50) NOT NULL,     
  `price` DECIMAL(10,2) NOT NULL,
  `discounted_price` DECIMAL(10,2) NOT NULL,    
  `quantity` INT NOT NULL DEFAULT 1,
  `discount` DECIMAL(10,2) DEFAULT 0,       
  `payment_upi` DECIMAL(10,2) DEFAULT 0,    
  `payment_cash` DECIMAL(10,2) DEFAULT 0,   
  `isactive` TINYINT(1) DEFAULT 1,
  `createdon` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updatedon` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 11-08-2025 'restaurant-ratings'

CREATE TABLE restaurant_ratings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userid VARCHAR(50) NOT NULL,
    restaurant_id VARCHAR(50) NOT NULL,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_user_restaurant (userid, restaurant_id),

    CONSTRAINT fk_ratings_user FOREIGN KEY (userid) REFERENCES users(userid) ON DELETE CASCADE,
    CONSTRAINT fk_ratings_restaurant FOREIGN KEY (restaurant_id) REFERENCES restaurants(restaurant_id) ON DELETE CASCADE
);