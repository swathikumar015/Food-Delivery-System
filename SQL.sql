-- =====================================================
--   FOOD DELIVERY SYSTEM DATABASE WITH LOGIC ADDED
-- =====================================================

CREATE DATABASE IF NOT EXISTS FoodDeliverySystem;
USE FoodDeliverySystem;

-- ============================
-- ZONE TABLE
-- ============================
CREATE TABLE Zone (
    Zone_id INT AUTO_INCREMENT PRIMARY KEY,
    Zone_name VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL
);

INSERT INTO Zone (Zone_name, pincode) VALUES
('Central City', '560001'),
('South End', '560002'),
('East Park', '560003'),
('West Avenue', '560004');

-- ============================
-- CUSTOMER TABLES
-- ============================
CREATE TABLE Customer (
    Customer_id INT AUTO_INCREMENT PRIMARY KEY,
    Username VARCHAR(100) NOT NULL,
    Password VARCHAR(100) NOT NULL,
    Address VARCHAR(255),
    Zone_id INT,
    FOREIGN KEY (Zone_id) REFERENCES Zone(Zone_id)
        ON DELETE SET NULL ON UPDATE CASCADE
);

INSERT INTO Customer (Username, Password, Address, Zone_id) VALUES
('john_doe', 'pass123', '12 MG Road', 1),
('alice_k', 'alice@99', '45 Church Street', 2),
('ravi_p', 'ravi007', '87 JP Nagar', 3),
('meena_s', 'meenapass', '23 Brigade Road', 1);

CREATE TABLE Customer_Email (
    Email VARCHAR(100) NOT NULL,
    Customer_id INT NOT NULL,
    PRIMARY KEY (Email, Customer_id),
    FOREIGN KEY (Customer_id) REFERENCES Customer(Customer_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO Customer_Email VALUES
('john@gmail.com', 1),
('alice@gmail.com', 2),
('ravi@gmail.com', 3),
('meena@gmail.com', 4);

CREATE TABLE Customer_Phone (
    PhoneNo VARCHAR(15) NOT NULL,
    Customer_id INT NOT NULL,
    PRIMARY KEY (PhoneNo, Customer_id),
    FOREIGN KEY (Customer_id) REFERENCES Customer(Customer_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO Customer_Phone VALUES
('9876543210', 1),
('9988776655', 2),
('9123456789', 3),
('9998887776', 4);

-- ============================
-- ADMIN TABLES
-- ============================
CREATE TABLE Admin (
    Admin_id INT AUTO_INCREMENT PRIMARY KEY,
    Username VARCHAR(100) NOT NULL,
    Password VARCHAR(100) NOT NULL,
    landmark VARCHAR(100),
    door_no VARCHAR(50),
    area VARCHAR(100),
    street VARCHAR(100)
);

INSERT INTO Admin (Username, Password, landmark, door_no, area, street) VALUES
('admin_raj', 'admin123', 'Near Mall', '12A', 'MG Road', 'Church Street'),
('admin_megha', 'securepass', 'Opp Park', '89B', 'Indiranagar', 'CMH Road'),
('admin_ali', 'root@123', 'Near Metro', '67C', 'JP Nagar', 'Ring Road'),
('admin_kavya', 'kavya@admin', 'Behind Temple', '33D', 'Koramangala', '4th Block');

CREATE TABLE Admin_Email (
    Email VARCHAR(100) NOT NULL,
    Admin_id INT NOT NULL,
    PRIMARY KEY (Email, Admin_id),
    FOREIGN KEY (Admin_id) REFERENCES Admin(Admin_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO Admin_Email VALUES
('raj@admin.com', 1),
('megha@admin.com', 2),
('ali@admin.com', 3),
('kavya@admin.com', 4);

CREATE TABLE Admin_Phone (
    PhoneNo VARCHAR(15) NOT NULL,
    Admin_id INT NOT NULL,
    PRIMARY KEY (PhoneNo, Admin_id),
    FOREIGN KEY (Admin_id) REFERENCES Admin(Admin_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO Admin_Phone VALUES
('9001112233', 1),
('9002223344', 2),
('9003334455', 3),
('9004445566', 4);

-- ============================
-- RESTAURANT AND FOOD TABLES
-- ============================
CREATE TABLE Restaurant (
    restaurantid INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Address VARCHAR(255),
    OpeningHours VARCHAR(100)
);

INSERT INTO Restaurant (Name, Address, OpeningHours) VALUES
('Spice Villa', '12 MG Road', '9AM - 10PM'),
('Green Garden', '45 Park Street', '10AM - 11PM'),
('Pizza Hub', '78 Lake View', '11AM - 12AM'),
('Biryani Corner', '23 Brigade Road', '10AM - 11PM');

CREATE TABLE Food (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Category VARCHAR(50),
    isNonVeg BOOLEAN DEFAULT FALSE,
    Ingredients TEXT,
    restaurantid INT,
    Price DECIMAL(10,2),
    FOREIGN KEY (restaurantid) REFERENCES Restaurant(restaurantid)
        ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO Food (Name, Category, isNonVeg, Ingredients, restaurantid, Price) VALUES
('Paneer Butter Masala', 'Main Course', FALSE, 'Paneer, Butter, Cream', 1, 250.00),
('Chicken Biryani', 'Main Course', TRUE, 'Chicken, Rice, Spices', 4, 300.00),
('Margherita Pizza', 'Fast Food', FALSE, 'Cheese, Tomato, Dough', 3, 220.00),
('Caesar Salad', 'Starter', FALSE, 'Lettuce, Cheese, Dressing', 2, 180.00);

select *from Food;

-- ============================
-- ORDERS AND PAYMENT
-- ============================
CREATE TABLE Orders (
    Order_id INT AUTO_INCREMENT PRIMARY KEY,
    Price DECIMAL(10,2) NOT NULL,
    Customer_id INT NOT NULL,
    restaurantid INT NOT NULL,
    landmark VARCHAR(100),
    floor_no VARCHAR(20),
    area VARCHAR(100),
    street VARCHAR(100),
    FOREIGN KEY (Customer_id) REFERENCES Customer(Customer_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (restaurantid) REFERENCES Restaurant(restaurantid)
        ON DELETE CASCADE ON UPDATE CASCADE
);

select * from orders;

delete from orders;


CREATE TABLE Payment (
    Payment_id INT AUTO_INCREMENT PRIMARY KEY,
    Price DECIMAL(10,2) NOT NULL,
    Order_id INT NOT NULL,
    Type VARCHAR(50),
    Customer_id INT NOT NULL,
    FOREIGN KEY (Order_id) REFERENCES Orders(Order_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (Customer_id) REFERENCES Customer(Customer_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO Payment (Price, Order_id, Type, Customer_id) VALUES
(250.00, 1, 'Credit Card', 1),
(300.00, 2, 'Cash', 2),
(220.00, 3, 'UPI', 3),
(180.00, 4, 'Debit Card', 4);

select *from Payment;

delete from Payment;
-- ============================
-- ADMIN RELATION TABLES
-- ============================
CREATE TABLE Admin_Manages_Restaurant (
    Admin_id INT NOT NULL,
    restaurantid INT NOT NULL,
    PRIMARY KEY (Admin_id, restaurantid),
    FOREIGN KEY (Admin_id) REFERENCES Admin(Admin_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (restaurantid) REFERENCES Restaurant(restaurantid)
        ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO Admin_Manages_Restaurant VALUES
(1, 1), (2, 2), (3, 3), (4, 4);

CREATE TABLE Admin_Manages_Zone (
    Admin_id INT NOT NULL,
    Zone_id INT NOT NULL,
    PRIMARY KEY (Admin_id, Zone_id),
    FOREIGN KEY (Admin_id) REFERENCES Admin(Admin_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (Zone_id) REFERENCES Zone(Zone_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO Admin_Manages_Zone VALUES
(1, 1), (2, 2), (3, 3), (4, 4);




CREATE TABLE Admin_Manages_Customer (
    Admin_id INT NOT NULL,
    Customer_id INT NOT NULL,
    PRIMARY KEY (Admin_id, Customer_id),
    FOREIGN KEY (Admin_id) REFERENCES Admin(Admin_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (Customer_id) REFERENCES Customer(Customer_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO Admin_Manages_Customer VALUES
(1, 1), (2, 2), (3, 3), (4, 4);

CREATE TABLE Restaurant_Prepares_Food (
    restaurantid INT NOT NULL,
    food_id INT NOT NULL,
    PRIMARY KEY (restaurantid, food_id),
    FOREIGN KEY (restaurantid) REFERENCES Restaurant(restaurantid)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (food_id) REFERENCES Food(ID)
        ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO Restaurant_Prepares_Food VALUES
(1, 1), (2, 4), (3, 3), (4, 2);

CREATE TABLE Customer_Orders_Food (
    order_id INT NOT NULL,
    food_id INT NOT NULL,
    PRIMARY KEY (order_id, food_id),
    FOREIGN KEY (order_id) REFERENCES Orders(Order_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (food_id) REFERENCES Food(ID)
        ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO Customer_Orders_Food VALUES
(1, 1), (2, 2), (3, 3), (4, 4);

-- =====================================================
-- FUNCTIONS
-- =====================================================
DELIMITER $$





CREATE FUNCTION fn_calculate_order_total(p_order_id INT)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
  DECLARE v_total DECIMAL(10,2);
  SELECT IFNULL(SUM(f.Price), 0.00)
  INTO v_total
  FROM Customer_Orders_Food cof
  JOIN Food f ON cof.food_id = f.ID
  WHERE cof.order_id = p_order_id;
  RETURN v_total;
END$$

CREATE FUNCTION fn_is_food_from_restaurant(p_food_id INT, p_restaurant_id INT)
RETURNS BOOLEAN
DETERMINISTIC
BEGIN
  DECLARE v_cnt INT;
  SELECT COUNT(*) INTO v_cnt
  FROM Food
  WHERE ID = p_food_id AND restaurantid = p_restaurant_id;
  RETURN v_cnt > 0;
END$$

DELIMITER ;

-- =====================================================
-- STORED PROCEDURES
-- =====================================================


DELIMITER $$

CREATE PROCEDURE sp_place_order(
  IN p_price DECIMAL(10,2),
  IN p_customer_id INT,
  IN p_restaurant_id INT,
  IN p_landmark VARCHAR(100),
  IN p_floor_no VARCHAR(20),
  IN p_area VARCHAR(100),
  IN p_street VARCHAR(100),
  IN p_food_id INT
)
BEGIN
  DECLARE v_order_id INT;

  START TRANSACTION;

  INSERT INTO Orders (Price, Customer_id, restaurantid, landmark, floor_no, area, street)
  VALUES (p_price, p_customer_id, p_restaurant_id, p_landmark, p_floor_no, p_area, p_street);

  SET v_order_id = LAST_INSERT_ID();

  INSERT INTO Customer_Orders_Food (order_id, food_id)
  VALUES (v_order_id, p_food_id);

  COMMIT;
END$$



CREATE PROCEDURE sp_make_payment(
  IN p_price DECIMAL(10,2),
  IN p_order_id INT,
  IN p_type VARCHAR(50),
  IN p_customer_id INT
)
BEGIN
  INSERT INTO Payment (Price, Order_id, Type, Customer_id)
  VALUES (p_price, p_order_id, p_type, p_customer_id);
END$$






CREATE PROCEDURE sp_get_customer_orders(IN p_customer_id INT)
BEGIN
  SELECT 
    o.Order_id, 
    o.Price, 
    r.Name AS Restaurant, 
    o.area, 
    o.street
  FROM Orders o
  JOIN Restaurant r ON o.restaurantid = r.restaurantid
  WHERE o.Customer_id = p_customer_id;
END$$

DELIMITER ;

-- =====================================================
-- TRIGGERS
-- =====================================================
DELIMITER $$

CREATE TRIGGER tr_validate_food_restaurant
BEFORE INSERT ON Customer_Orders_Food
FOR EACH ROW
BEGIN
  DECLARE v_restaurant_id INT;
  SELECT restaurantid INTO v_restaurant_id
  FROM Orders
  WHERE Order_id = NEW.order_id;

  IF NOT fn_is_food_from_restaurant(NEW.food_id, v_restaurant_id) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Food does not belong to this restaurant.';
  END IF;
END$$

DELIMITER $$

DROP TRIGGER IF EXISTS tr_update_order_price_after_add $$
CREATE TRIGGER tr_update_order_price_after_add
AFTER INSERT ON Customer_Orders_Food
FOR EACH ROW
BEGIN
  UPDATE Orders
  SET Price = fn_calculate_order_total(NEW.order_id) + 50.00
  WHERE Order_id = NEW.order_id;
END $$




DROP TRIGGER IF EXISTS tr_update_order_price_after_delete $$
CREATE TRIGGER tr_update_order_price_after_delete
AFTER DELETE ON Customer_Orders_Food
FOR EACH ROW
BEGIN
  UPDATE Orders
  SET Price = fn_calculate_order_total(OLD.order_id) + 50.00
  WHERE Order_id = OLD.order_id;
END $$

DROP TRIGGER IF EXISTS tr_prevent_out_of_stock $$
CREATE TRIGGER tr_prevent_out_of_stock
BEFORE INSERT ON Customer_Orders_Food
FOR EACH ROW
BEGIN
  DECLARE v_in_stock BOOLEAN;
  SELECT InStock INTO v_in_stock FROM Food WHERE ID = NEW.food_id;

  -- If the column is missing or value is NULL, treat as in stock (backward compatible)
  IF v_in_stock IS NOT NULL AND v_in_stock = FALSE THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Food is out of stock.';
  END IF;
END $$

CREATE TRIGGER tr_sync_payment_price
BEFORE INSERT ON Payment
FOR EACH ROW
BEGIN
  DECLARE v_order_price DECIMAL(10,2);
  SELECT Price INTO v_order_price FROM Orders WHERE Order_id = NEW.Order_id;

  IF v_order_price IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid Order ID in Payment.';
  END IF;

  IF NEW.Price <> v_order_price THEN
    SET NEW.Price = v_order_price;
  END IF;
END$$

DELIMITER ;

-- =====================================================
-- CHECKING COMMANDS
-- =====================================================

-- View all tables
SHOW TABLES;

-- Verify functions
SHOW FUNCTION STATUS WHERE Db = 'FoodDeliverySystem';
SELECT ROUTINE_NAME, ROUTINE_TYPE FROM INFORMATION_SCHEMA.ROUTINES
WHERE ROUTINE_SCHEMA = 'FoodDeliverySystem' AND ROUTINE_TYPE = 'FUNCTION';

-- Verify stored procedures
SHOW PROCEDURE STATUS WHERE Db = 'FoodDeliverySystem';
SELECT ROUTINE_NAME, ROUTINE_TYPE FROM INFORMATION_SCHEMA.ROUTINES
WHERE ROUTINE_SCHEMA = 'FoodDeliverySystem' AND ROUTINE_TYPE = 'PROCEDURE';

-- Verify triggers
SHOW TRIGGERS;
SELECT TRIGGER_NAME, EVENT_MANIPULATION, EVENT_OBJECT_TABLE
FROM INFORMATION_SCHEMA.TRIGGERS
WHERE TRIGGER_SCHEMA = 'FoodDeliverySystem';




SELECT fn_calculate_order_total(1) AS total_for_order1;

SELECT fn_is_food_from_restaurant(1, 1) AS valid_pair;   -- Should return 1 (TRUE)
SELECT fn_is_food_from_restaurant(2, 1) AS invalid_pair; -- Should return 0 (FALSE)


CALL sp_place_order(
  200.00,        -- Initial price (will be recalculated by trigger)
  1,             -- Customer ID
  1,             -- Restaurant ID
  'Near Plaza',  -- Landmark
  '2',           -- Floor number
  'MG Road',     -- Area
  'Central Lane',-- Street
  1              -- Food ID
);

-- function total
SELECT fn_calculate_order_total(1) AS 'Order 1 Total';
SELECT fn_calculate_order_total(2) AS 'Order 2 Total';
SELECT fn_calculate_order_total(999) AS 'Invalid Order (should be 0)';

-- funstion valid

SELECT fn_is_food_from_restaurant(1, 1) AS 'Valid Pair';

SELECT fn_is_food_from_restaurant(2, 1) AS 'Invalid Pair';


-- stored order

CALL sp_place_order(
  500.00,        -- price (will be recalculated by trigger)
  1,             -- customer_id
  1,             -- restaurant_id
  'Near Mall',   -- landmark
  '2',           -- floor
  'MG Road',     -- area
  'Central Lane',-- street
  1              -- food_id
);

-- if inserted
SELECT * FROM Orders ORDER BY Order_id DESC LIMIT 1;

-- mapping table
SELECT * FROM Customer_Orders_Food ORDER BY order_id DESC LIMIT 1;


-- payment procedure
CALL sp_place_order(
  300.00,
  1,
  1,           -- Restaurant 1
  'Near Plaza',
  '3',
  'MG Road',
  'Central Lane',
  2            -- Food 2 belongs to Restaurant 4!
);

-- make order
-- Valid payment 
CALL sp_make_payment(999.00, 1, 'UPI', 1);

-- Check inserted row
SELECT * FROM Payment ORDER BY Payment_id DESC LIMIT 1;

-- orders
CALL sp_get_customer_orders(1);
CALL sp_get_customer_orders(2);

-- trigger test
INSERT INTO Customer_Orders_Food (order_id, food_id) VALUES (2, 2);

-- old price
SELECT Price FROM Orders WHERE Order_id = 1;

-- Add another food 
INSERT INTO Customer_Orders_Food (order_id, food_id) VALUES (1,4 );

-- updated price
SELECT Price FROM Orders WHERE Order_id = 1;

-- Delete price
DELETE FROM Customer_Orders_Food WHERE order_id = 1 AND food_id = 1;
 select * from Customer_Orders_Food;


SELECT Price FROM Orders WHERE Order_id = 1;

-- corrected order
-- Insert with wrong price
INSERT INTO Payment (Price, Order_id, Type, Customer_id)
VALUES (9999.99, 1, 'Credit Card', 1);

-- Check if corrected
SELECT * FROM Payment ORDER BY Payment_id DESC LIMIT 1;

-- View all functions
SHOW FUNCTION STATUS WHERE Db = 'FoodDeliverySystem';

-- View all procedures
SHOW PROCEDURE STATUS WHERE Db = 'FoodDeliverySystem';

-- View all triggers
SHOW TRIGGERS;

-- Final data overview
SELECT * FROM Orders;
SELECT * FROM Payment;
SELECT * FROM Customer_Orders_Food;
Explain all the features implem