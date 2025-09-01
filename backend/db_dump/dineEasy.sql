/*
 Navicat MySQL Dump SQL

 Source Server         : localhost_3306
 Source Server Type    : MariaDB
 Source Server Version : 110802 (11.8.2-MariaDB)
 Source Host           : localhost:3306
 Source Schema         : dineEasy

 Target Server Type    : MariaDB
 Target Server Version : 110802 (11.8.2-MariaDB)
 File Encoding         : 65001

 Date: 30/08/2025 17:48:04
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for Cart_Items
-- ----------------------------
DROP TABLE IF EXISTS `Cart_Items`;
CREATE TABLE `Cart_Items` (
  `customer_user_id` char(13) NOT NULL COMMENT 'USER with type ‘customer’',
  `menu_item_id` int(10) unsigned NOT NULL,
  `quantity` tinyint(3) unsigned DEFAULT 1 CHECK (`quantity` >= 1),
  PRIMARY KEY (`customer_user_id`,`menu_item_id`),
  KEY `menu_item_id` (`menu_item_id`),
  CONSTRAINT `cart_items_ibfk_1` FOREIGN KEY (`menu_item_id`) REFERENCES `Menu_Items` (`item_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `cart_items_ibfk_2` FOREIGN KEY (`customer_user_id`) REFERENCES `User` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------
-- Table structure for Delivery
-- ----------------------------
DROP TABLE IF EXISTS `Delivery`;
CREATE TABLE `Delivery` (
  `order_id` bigint(20) unsigned NOT NULL,
  `address` varchar(255) NOT NULL,
  `status` enum('Pending','Out for Delivery','Delivered','Cancelled') DEFAULT 'Pending',
  `delivery_time` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`order_id`),
  CONSTRAINT `delivery_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `Orders` (`order_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------
-- Table structure for Employee
-- ----------------------------
DROP TABLE IF EXISTS `Employee`;
CREATE TABLE `Employee` (
  `user_id` char(13) NOT NULL,
  `employee_type` enum('admin','manager','chef','waiter') DEFAULT NULL,
  `NID` varchar(13) NOT NULL,
  `address` varchar(255) NOT NULL,
  `hire_date` datetime NOT NULL,
  `profile_pic_link` varchar(255) DEFAULT NULL,
  `DOB` date NOT NULL,
  `status` enum('active','inactive','terminated','on_leave') NOT NULL,
  `hired_by` char(13) DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  KEY `hired_by` (`hired_by`),
  CONSTRAINT `employee_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `User` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `employee_ibfk_2` FOREIGN KEY (`hired_by`) REFERENCES `Employee` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------
-- Table structure for Login_Records
-- ----------------------------
DROP TABLE IF EXISTS `Login_Records`;
CREATE TABLE `Login_Records` (
  `login_id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `credential_id` int(10) unsigned NOT NULL,
  `login_time` timestamp NOT NULL DEFAULT current_timestamp(),
  `ip_address` varchar(255) NOT NULL,
  `status` tinyint(1) NOT NULL COMMENT '(0 = failed, 1 = success)',
  PRIMARY KEY (`login_id`),
  KEY `credential_id` (`credential_id`),
  CONSTRAINT `login_records_ibfk_1` FOREIGN KEY (`credential_id`) REFERENCES `User_Credentials` (`credential_id`) ON DELETE NO ACTION ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=102 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------
-- Table structure for Menu_Items
-- ----------------------------
DROP TABLE IF EXISTS `Menu_Items`;
CREATE TABLE `Menu_Items` (
  `item_id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `item_name` varchar(255) NOT NULL DEFAULT 'Unknown',
  `description` varchar(255) DEFAULT NULL,
  `category` varchar(100) DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `item_image_link` varchar(255) DEFAULT NULL,
  `created_by` char(13) NOT NULL,
  `updated_by` char(13) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`item_id`),
  KEY `idx_category` (`category`),
  KEY `created_by` (`created_by`),
  KEY `updated_by` (`updated_by`),
  FULLTEXT KEY `idx_ft_name_desc` (`item_name`,`description`),
  CONSTRAINT `menu_items_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `Employee` (`user_id`) ON UPDATE CASCADE,
  CONSTRAINT `menu_items_ibfk_2` FOREIGN KEY (`updated_by`) REFERENCES `Employee` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------
-- Table structure for Order_Items
-- ----------------------------
DROP TABLE IF EXISTS `Order_Items`;
CREATE TABLE `Order_Items` (
  `order_id` bigint(20) unsigned NOT NULL,
  `menu_item_id` int(10) unsigned NOT NULL,
  `quantity` tinyint(3) unsigned NOT NULL DEFAULT 1 CHECK (`quantity` >= 1),
  PRIMARY KEY (`order_id`,`menu_item_id`),
  KEY `menu_item_id` (`menu_item_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `Orders` (`order_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`menu_item_id`) REFERENCES `Menu_Items` (`item_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------
-- Table structure for Orders
-- ----------------------------
DROP TABLE IF EXISTS `Orders`;
CREATE TABLE `Orders` (
  `order_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `placed_by_user_id` char(13) DEFAULT NULL,
  `order_for_user_id` char(13) DEFAULT NULL,
  `chef_user_id` char(13) DEFAULT NULL,
  `order_type` enum('dine-in','takeaway','delivery') NOT NULL,
  `session_id` bigint(20) unsigned DEFAULT NULL,
  `order_status` enum('pending','confirmed','preparing','served','cancelled','completed') NOT NULL DEFAULT 'pending',
  `approved_by` char(13) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `guest_name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`order_id`),
  KEY `placed_by_user_id` (`placed_by_user_id`),
  KEY `order_for_user_id` (`order_for_user_id`),
  KEY `chef_user_id` (`chef_user_id`),
  KEY `approved_by` (`approved_by`),
  KEY `session_id` (`session_id`),
  KEY `idx_order_status` (`order_status`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`placed_by_user_id`) REFERENCES `User` (`user_id`) ON DELETE NO ACTION ON UPDATE CASCADE,
  CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`order_for_user_id`) REFERENCES `User` (`user_id`) ON DELETE NO ACTION ON UPDATE CASCADE,
  CONSTRAINT `orders_ibfk_3` FOREIGN KEY (`chef_user_id`) REFERENCES `Employee` (`user_id`) ON DELETE NO ACTION ON UPDATE CASCADE,
  CONSTRAINT `orders_ibfk_4` FOREIGN KEY (`approved_by`) REFERENCES `Employee` (`user_id`) ON DELETE NO ACTION ON UPDATE CASCADE,
  CONSTRAINT `orders_ibfk_5` FOREIGN KEY (`session_id`) REFERENCES `Table_Session` (`session_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------
-- Table structure for Payment
-- ----------------------------
DROP TABLE IF EXISTS `Payment`;
CREATE TABLE `Payment` (
  `payment_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint(20) unsigned NOT NULL,
  `payment_type` enum('online','offline') NOT NULL,
  `payment_method` enum('cash','card','mobile') NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `paid_by_user_id` char(13) NOT NULL,
  `payment_status` enum('pending','completed','refunded') NOT NULL,
  `transaction` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`payment_id`),
  UNIQUE KEY `order_id` (`order_id`),
  KEY `paid_by_user_id` (`paid_by_user_id`),
  KEY `idx_payment_status` (`payment_status`),
  CONSTRAINT `payment_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `Orders` (`order_id`) ON DELETE NO ACTION ON UPDATE CASCADE,
  CONSTRAINT `payment_ibfk_2` FOREIGN KEY (`paid_by_user_id`) REFERENCES `User` (`user_id`) ON DELETE NO ACTION ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------
-- Table structure for Restaurant_Table
-- ----------------------------
DROP TABLE IF EXISTS `Restaurant_Table`;
CREATE TABLE `Restaurant_Table` (
  `table_id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `table_no` varchar(20) NOT NULL,
  `seats` tinyint(3) unsigned NOT NULL,
  `status` enum('available','occupied','reserved','maintenance') NOT NULL DEFAULT 'available',
  PRIMARY KEY (`table_id`),
  UNIQUE KEY `table_no` (`table_no`),
  KEY `idx_table_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------
-- Table structure for Table_Session
-- ----------------------------
DROP TABLE IF EXISTS `Table_Session`;
CREATE TABLE `Table_Session` (
  `session_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `table_id` int(10) unsigned DEFAULT NULL,
  `start_time` timestamp NOT NULL DEFAULT current_timestamp(),
  `end_time` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`session_id`),
  KEY `table_id` (`table_id`),
  CONSTRAINT `table_session_ibfk_1` FOREIGN KEY (`table_id`) REFERENCES `Restaurant_Table` (`table_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------
-- Table structure for User
-- ----------------------------
DROP TABLE IF EXISTS `User`;
CREATE TABLE `User` (
  `user_id` char(13) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `user_type` enum('customer','employee') NOT NULL DEFAULT 'customer',
  `phone_no` varchar(20) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------
-- Table structure for User_Credentials
-- ----------------------------
DROP TABLE IF EXISTS `User_Credentials`;
CREATE TABLE `User_Credentials` (
  `credential_id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` char(13) NOT NULL,
  `auth_type` enum('pass','oauth') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `locked` tinyint(1) DEFAULT 0,
  PRIMARY KEY (`credential_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `user_credentials_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `User` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------
-- Table structure for User_Credentials_OAuth
-- ----------------------------
DROP TABLE IF EXISTS `User_Credentials_OAuth`;
CREATE TABLE `User_Credentials_OAuth` (
  `credential_id` int(10) unsigned NOT NULL,
  `oauth_provider` varchar(50) DEFAULT NULL,
  `oauth_email` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`credential_id`),
  KEY `oauth_email` (`oauth_email`),
  KEY `credential_id` (`credential_id`,`oauth_provider`),
  CONSTRAINT `user_credentials_oauth_ibfk_1` FOREIGN KEY (`credential_id`) REFERENCES `User_Credentials` (`credential_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------
-- Table structure for User_Credentials_Password
-- ----------------------------
DROP TABLE IF EXISTS `User_Credentials_Password`;
CREATE TABLE `User_Credentials_Password` (
  `credential_id` int(10) unsigned NOT NULL,
  `pass_hash` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`credential_id`),
  CONSTRAINT `user_credentials_password_ibfk_1` FOREIGN KEY (`credential_id`) REFERENCES `User_Credentials` (`credential_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------
-- Table structure for revoked_tokens
-- ----------------------------
DROP TABLE IF EXISTS `revoked_tokens`;
CREATE TABLE `revoked_tokens` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `jti` varchar(36) NOT NULL,
  `user_id` char(13) NOT NULL,
  `token_type` enum('access','refresh') NOT NULL,
  `revoked_at` timestamp NULL DEFAULT current_timestamp(),
  `expires_at` timestamp NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `jti` (`jti`),
  KEY `idx_revoked_tokens_jti` (`jti`),
  KEY `idx_revoked_tokens_expires` (`expires_at`),
  KEY `idx_revoked_tokens_user` (`user_id`),
  CONSTRAINT `revoked_tokens_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `User` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------
-- Triggers structure for table Cart_Items
-- ----------------------------
DROP TRIGGER IF EXISTS `trg_check_customer_type_insert`;
delimiter ;;
CREATE TRIGGER `dineEasy`.`trg_check_customer_type_insert` BEFORE INSERT ON `Cart_Items` FOR EACH ROW BEGIN
    DECLARE utype VARCHAR(20);

    SELECT user_type INTO utype
    FROM `User`
    WHERE user_id = NEW.customer_user_id;

    IF (utype IS NULL OR utype <> 'customer') THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'customer_user_id must be a user with type = customer';
		END IF;
END
;;
delimiter ;

-- ----------------------------
-- Triggers structure for table Cart_Items
-- ----------------------------
DROP TRIGGER IF EXISTS `trg_check_customer_type_update`;
delimiter ;;
CREATE TRIGGER `dineEasy`.`trg_check_customer_type_update` BEFORE UPDATE ON `Cart_Items` FOR EACH ROW BEGIN
    DECLARE utype VARCHAR(20);

    SELECT user_type INTO utype
    FROM `User`
    WHERE user_id = NEW.customer_user_id;

    IF (utype IS NULL OR utype <> 'customer') THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'customer_user_id must be a user with type = customer';
		END IF;
END
;;
delimiter ;

-- ----------------------------
-- Triggers structure for table Employee
-- ----------------------------
DROP TRIGGER IF EXISTS `trg_check_hired_by`;
delimiter ;;
CREATE TRIGGER `dineEasy`.`trg_check_hired_by` BEFORE INSERT ON `Employee` FOR EACH ROW BEGIN
    DECLARE hiring_type VARCHAR(20);

    IF NEW.hired_by IS NOT NULL THEN
        SELECT employee_type INTO hiring_type
        FROM Employee
        WHERE user_id = NEW.hired_by;

        IF NEW.employee_type = 'manager' AND hiring_type <> 'admin' THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Manager must be hired by an admin';
        END IF;

        IF NEW.employee_type IN ('chef','waiter') AND hiring_type NOT IN ('admin','manager') THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Chef/Waiter must be hired by admin or manager';
        END IF;

        IF NEW.employee_type = 'admin' THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Admin cannot be hired by anyone';
        END IF;
    END IF;
END
;;
delimiter ;

-- ----------------------------
-- Triggers structure for table Employee
-- ----------------------------
DROP TRIGGER IF EXISTS `trg_check_employee_age`;
delimiter ;;
CREATE TRIGGER `dineEasy`.`trg_check_employee_age` BEFORE INSERT ON `Employee` FOR EACH ROW BEGIN
    IF TIMESTAMPDIFF(YEAR, NEW.DOB, CURDATE()) < 16 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Employee must be at least 16 years old';
    END IF;
END
;;
delimiter ;

SET FOREIGN_KEY_CHECKS = 1;
