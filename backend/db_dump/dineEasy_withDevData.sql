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

 Date: 30/08/2025 17:48:59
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
-- Records of Cart_Items
-- ----------------------------
BEGIN;
INSERT INTO `Cart_Items` (`customer_user_id`, `menu_item_id`, `quantity`) VALUES ('CUS0000000001', 11, 13);
COMMIT;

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
-- Records of Delivery
-- ----------------------------
BEGIN;
COMMIT;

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
-- Records of Employee
-- ----------------------------
BEGIN;
INSERT INTO `Employee` (`user_id`, `employee_type`, `NID`, `address`, `hire_date`, `profile_pic_link`, `DOB`, `status`, `hired_by`) VALUES ('EMP0000000001', 'admin', '0989033681060', 'string', '2025-08-27 20:47:40', 'grgr', '1990-01-01', 'active', NULL);
INSERT INTO `Employee` (`user_id`, `employee_type`, `NID`, `address`, `hire_date`, `profile_pic_link`, `DOB`, `status`, `hired_by`) VALUES ('EMP0000000002', 'manager', '3261957109557', 'Dhaka', '2025-08-28 18:28:53', NULL, '2002-08-28', 'active', 'EMP0000000001');
INSERT INTO `Employee` (`user_id`, `employee_type`, `NID`, `address`, `hire_date`, `profile_pic_link`, `DOB`, `status`, `hired_by`) VALUES ('EMP0000000003', 'manager', '3261957109957', 'Dhaka', '2025-08-28 18:31:48', NULL, '2002-08-28', 'active', 'EMP0000000001');
INSERT INTO `Employee` (`user_id`, `employee_type`, `NID`, `address`, `hire_date`, `profile_pic_link`, `DOB`, `status`, `hired_by`) VALUES ('EMP0000000004', 'manager', '326195109957', 'Dhaka', '2025-08-28 18:34:08', NULL, '2002-08-28', 'active', 'EMP0000000001');
INSERT INTO `Employee` (`user_id`, `employee_type`, `NID`, `address`, `hire_date`, `profile_pic_link`, `DOB`, `status`, `hired_by`) VALUES ('EMP0000000005', 'manager', '32619509957', 'Dhaka', '2025-08-28 18:36:55', NULL, '2002-08-28', 'active', 'EMP0000000001');
INSERT INTO `Employee` (`user_id`, `employee_type`, `NID`, `address`, `hire_date`, `profile_pic_link`, `DOB`, `status`, `hired_by`) VALUES ('EMP0000000006', 'manager', '326195009957', 'Dhaka', '2025-08-28 18:37:59', NULL, '2002-08-28', 'active', 'EMP0000000001');
INSERT INTO `Employee` (`user_id`, `employee_type`, `NID`, `address`, `hire_date`, `profile_pic_link`, `DOB`, `status`, `hired_by`) VALUES ('EMP0000000007', 'waiter', '9829076589494', 'EDR', '2025-08-28 18:41:01', NULL, '2002-08-28', 'active', 'EMP0000000001');
INSERT INTO `Employee` (`user_id`, `employee_type`, `NID`, `address`, `hire_date`, `profile_pic_link`, `DOB`, `status`, `hired_by`) VALUES ('EMP0000000008', 'chef', '2277389080167', 'Barishal', '2025-08-30 06:22:31', NULL, '2000-08-30', 'active', 'EMP0000000001');
COMMIT;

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
-- Records of Login_Records
-- ----------------------------
BEGIN;
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (1, 10, '2025-08-28 14:08:26', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (2, 10, '2025-08-28 14:12:49', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (3, 10, '2025-08-28 14:39:38', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (4, 10, '2025-08-28 14:47:32', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (5, 10, '2025-08-28 14:47:55', '127.0.0.1', 0);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (6, 10, '2025-08-28 14:48:01', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (7, 10, '2025-08-28 14:58:39', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (8, 10, '2025-08-28 15:00:40', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (9, 10, '2025-08-28 15:18:17', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (10, 10, '2025-08-28 15:23:59', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (11, 10, '2025-08-28 15:53:46', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (12, 10, '2025-08-28 16:04:23', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (13, 10, '2025-08-28 17:53:14', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (14, 10, '2025-08-28 17:58:30', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (15, 10, '2025-08-28 18:22:31', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (16, 10, '2025-08-28 18:26:18', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (17, 10, '2025-08-28 18:43:40', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (18, 10, '2025-08-28 19:05:30', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (19, 10, '2025-08-28 19:40:31', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (20, 10, '2025-08-28 22:18:02', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (21, 10, '2025-08-28 22:35:40', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (22, 10, '2025-08-28 22:52:47', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (23, 10, '2025-08-29 00:22:59', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (24, 10, '2025-08-29 00:40:07', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (25, 10, '2025-08-29 00:57:50', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (26, 10, '2025-08-29 01:14:48', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (27, 10, '2025-08-29 01:54:58', '127.0.0.1', 0);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (28, 10, '2025-08-29 01:55:07', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (29, 10, '2025-08-29 01:55:07', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (30, 22, '2025-08-29 01:58:07', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (31, 10, '2025-08-29 02:12:58', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (32, 10, '2025-08-29 02:12:58', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (33, 13, '2025-08-29 02:20:00', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (34, 10, '2025-08-29 02:20:41', '127.0.0.1', 0);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (35, 13, '2025-08-29 03:31:59', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (36, 13, '2025-08-29 03:56:55', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (37, 10, '2025-08-29 11:28:04', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (38, 10, '2025-08-29 11:28:04', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (39, 13, '2025-08-29 11:30:00', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (40, 13, '2025-08-29 13:42:16', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (41, 10, '2025-08-29 13:42:25', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (42, 10, '2025-08-29 13:42:25', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (43, 13, '2025-08-29 13:54:46', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (44, 10, '2025-08-29 13:55:02', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (45, 10, '2025-08-29 13:55:02', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (46, 10, '2025-08-29 14:13:10', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (47, 10, '2025-08-29 14:13:10', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (48, 10, '2025-08-29 14:17:57', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (49, 10, '2025-08-29 14:17:57', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (50, 10, '2025-08-29 14:20:28', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (51, 10, '2025-08-29 14:20:28', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (52, 10, '2025-08-29 15:00:23', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (53, 10, '2025-08-29 15:00:23', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (54, 13, '2025-08-29 16:30:04', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (55, 14, '2025-08-29 17:19:11', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (56, 13, '2025-08-29 20:51:42', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (57, 10, '2025-08-29 21:21:57', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (58, 10, '2025-08-29 21:21:57', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (59, 10, '2025-08-29 21:26:48', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (60, 10, '2025-08-29 21:26:48', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (61, 10, '2025-08-29 21:27:07', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (62, 10, '2025-08-29 21:27:07', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (63, 10, '2025-08-29 21:28:59', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (64, 10, '2025-08-29 21:28:59', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (65, 10, '2025-08-29 21:45:03', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (66, 10, '2025-08-29 21:45:03', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (67, 10, '2025-08-29 22:03:30', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (68, 10, '2025-08-29 22:03:30', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (69, 10, '2025-08-30 00:08:32', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (70, 10, '2025-08-30 00:08:32', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (71, 10, '2025-08-30 01:06:32', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (72, 10, '2025-08-30 01:06:32', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (73, 10, '2025-08-30 01:07:59', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (74, 10, '2025-08-30 01:07:59', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (75, 10, '2025-08-30 01:30:22', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (76, 10, '2025-08-30 01:30:22', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (77, 10, '2025-08-30 02:02:05', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (78, 10, '2025-08-30 02:02:05', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (79, 10, '2025-08-30 11:54:20', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (80, 10, '2025-08-30 11:54:20', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (81, 10, '2025-08-30 11:58:02', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (82, 10, '2025-08-30 11:58:02', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (83, 10, '2025-08-30 12:17:01', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (84, 10, '2025-08-30 12:17:01', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (85, 10, '2025-08-30 12:17:50', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (86, 10, '2025-08-30 12:17:50', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (87, 10, '2025-08-30 12:43:27', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (88, 10, '2025-08-30 12:43:27', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (89, 10, '2025-08-30 12:43:40', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (90, 10, '2025-08-30 12:43:40', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (91, 10, '2025-08-30 12:58:38', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (92, 10, '2025-08-30 12:58:38', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (93, 10, '2025-08-30 12:58:59', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (94, 10, '2025-08-30 12:58:59', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (95, 10, '2025-08-30 13:07:38', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (96, 10, '2025-08-30 13:07:38', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (97, 24, '2025-08-30 15:22:00', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (98, 24, '2025-08-30 15:23:02', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (99, 10, '2025-08-30 17:41:24', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (100, 10, '2025-08-30 17:41:24', '127.0.0.1', 1);
INSERT INTO `Login_Records` (`login_id`, `credential_id`, `login_time`, `ip_address`, `status`) VALUES (101, 22, '2025-08-30 17:42:47', '127.0.0.1', 1);
COMMIT;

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
-- Records of Menu_Items
-- ----------------------------
BEGIN;
INSERT INTO `Menu_Items` (`item_id`, `item_name`, `description`, `category`, `price`, `item_image_link`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES (2, 'Burger', 'strfefeing', 'string', 9.99, 'rwwrrww', 'EMP0000000001', 'EMP0000000001', '2025-08-28 06:15:42', '2025-08-28 13:48:42');
INSERT INTO `Menu_Items` (`item_id`, `item_name`, `description`, `category`, `price`, `item_image_link`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES (4, 'Pizza', 'strfefeing', 'string', 15.99, 'rwwrrww', 'EMP0000000001', 'EMP0000000001', '2025-08-28 06:18:01', '2025-08-28 13:49:33');
INSERT INTO `Menu_Items` (`item_id`, `item_name`, `description`, `category`, `price`, `item_image_link`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES (5, 'Burger', 'Classic pizza with tomato and mozzarella', 'pizza', 9.99, 'https://example.com/pizza.jpg', 'EMP0000000001', 'EMP0000000001', '2025-08-28 06:18:28', '2025-08-28 13:49:33');
INSERT INTO `Menu_Items` (`item_id`, `item_name`, `description`, `category`, `price`, `item_image_link`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES (10, 'New Pizza', 'Pizza is delicious', 'Pizza', 900.89, 'string', 'EMP0000000001', NULL, '2025-08-28 12:00:50', '2025-08-28 12:00:50');
INSERT INTO `Menu_Items` (`item_id`, `item_name`, `description`, `category`, `price`, `item_image_link`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES (11, 'old Pizza', 'Pizza is delicious', 'Pizza', 900.89, 'string', 'EMP0000000001', NULL, '2025-08-28 12:01:25', '2025-08-28 12:01:25');
INSERT INTO `Menu_Items` (`item_id`, `item_name`, `description`, `category`, `price`, `item_image_link`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES (12, 'string', 'string', 'string', 1.00, 'string', 'EMP0000000001', NULL, '2025-08-28 13:17:10', '2025-08-28 13:17:10');
INSERT INTO `Menu_Items` (`item_id`, `item_name`, `description`, `category`, `price`, `item_image_link`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES (13, 'new2', 'string', 'string', 1.00, 'string', 'EMP0000000001', NULL, '2025-08-28 13:17:33', '2025-08-28 13:17:33');
INSERT INTO `Menu_Items` (`item_id`, `item_name`, `description`, `category`, `price`, `item_image_link`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES (14, 'new1', 'string', 'string', 1.00, 'string', 'EMP0000000001', NULL, '2025-08-28 13:18:02', '2025-08-28 13:18:02');
INSERT INTO `Menu_Items` (`item_id`, `item_name`, `description`, `category`, `price`, `item_image_link`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES (15, 'new2', 'string', 'string', 1.00, 'string', 'EMP0000000001', NULL, '2025-08-28 13:18:02', '2025-08-28 13:18:02');
INSERT INTO `Menu_Items` (`item_id`, `item_name`, `description`, `category`, `price`, `item_image_link`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES (16, 'new3', 'string', 'string', 1.00, 'string', 'EMP0000000001', NULL, '2025-08-28 13:18:10', '2025-08-28 13:18:10');
INSERT INTO `Menu_Items` (`item_id`, `item_name`, `description`, `category`, `price`, `item_image_link`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES (17, 'new4', 'string', 'string', 1.00, 'string', 'EMP0000000001', NULL, '2025-08-28 13:18:10', '2025-08-28 13:18:10');
INSERT INTO `Menu_Items` (`item_id`, `item_name`, `description`, `category`, `price`, `item_image_link`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES (18, 'new3', 'string', 'string', 1.00, 'string', 'EMP0000000001', NULL, '2025-08-28 13:41:26', '2025-08-28 13:41:26');
INSERT INTO `Menu_Items` (`item_id`, `item_name`, `description`, `category`, `price`, `item_image_link`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES (19, 'new4', 'string', 'string', 1.00, 'string', 'EMP0000000001', NULL, '2025-08-28 13:41:26', '2025-08-28 13:41:26');
COMMIT;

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
-- Records of Order_Items
-- ----------------------------
BEGIN;
INSERT INTO `Order_Items` (`order_id`, `menu_item_id`, `quantity`) VALUES (2, 5, 1);
INSERT INTO `Order_Items` (`order_id`, `menu_item_id`, `quantity`) VALUES (2, 10, 6);
INSERT INTO `Order_Items` (`order_id`, `menu_item_id`, `quantity`) VALUES (3, 5, 1);
INSERT INTO `Order_Items` (`order_id`, `menu_item_id`, `quantity`) VALUES (3, 10, 6);
INSERT INTO `Order_Items` (`order_id`, `menu_item_id`, `quantity`) VALUES (4, 11, 1);
INSERT INTO `Order_Items` (`order_id`, `menu_item_id`, `quantity`) VALUES (5, 11, 1);
COMMIT;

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
-- Records of Orders
-- ----------------------------
BEGIN;
INSERT INTO `Orders` (`order_id`, `placed_by_user_id`, `order_for_user_id`, `chef_user_id`, `order_type`, `session_id`, `order_status`, `approved_by`, `created_at`, `updated_at`, `guest_name`) VALUES (2, 'EMP0000000001', NULL, NULL, 'dine-in', 8, 'cancelled', NULL, '2025-08-30 01:08:23', '2025-08-30 06:25:49', 'Anindya');
INSERT INTO `Orders` (`order_id`, `placed_by_user_id`, `order_for_user_id`, `chef_user_id`, `order_type`, `session_id`, `order_status`, `approved_by`, `created_at`, `updated_at`, `guest_name`) VALUES (3, 'EMP0000000001', NULL, NULL, 'dine-in', 8, 'confirmed', NULL, '2025-08-30 01:30:44', '2025-08-30 06:19:37', 'Anindya');
INSERT INTO `Orders` (`order_id`, `placed_by_user_id`, `order_for_user_id`, `chef_user_id`, `order_type`, `session_id`, `order_status`, `approved_by`, `created_at`, `updated_at`, `guest_name`) VALUES (4, 'EMP0000000001', NULL, NULL, 'dine-in', 9, 'cancelled', 'EMP0000000001', '2025-08-30 11:59:31', '2025-08-30 06:48:12', 'Anindya');
INSERT INTO `Orders` (`order_id`, `placed_by_user_id`, `order_for_user_id`, `chef_user_id`, `order_type`, `session_id`, `order_status`, `approved_by`, `created_at`, `updated_at`, `guest_name`) VALUES (5, 'EMP0000000001', NULL, 'EMP0000000008', 'dine-in', 9, 'confirmed', 'EMP0000000001', '2025-08-30 12:23:08', '2025-08-30 12:23:08', 'Anindya');
COMMIT;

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
-- Records of Payment
-- ----------------------------
BEGIN;
INSERT INTO `Payment` (`payment_id`, `order_id`, `payment_type`, `payment_method`, `amount`, `paid_by_user_id`, `payment_status`, `transaction`, `created_at`, `updated_at`) VALUES (1, 2, 'offline', 'cash', 5415.33, 'EMP0000000001', 'pending', NULL, '2025-08-30 01:08:23', '2025-08-30 01:08:23');
INSERT INTO `Payment` (`payment_id`, `order_id`, `payment_type`, `payment_method`, `amount`, `paid_by_user_id`, `payment_status`, `transaction`, `created_at`, `updated_at`) VALUES (2, 3, 'offline', 'cash', 5415.33, 'EMP0000000001', 'pending', NULL, '2025-08-30 01:30:44', '2025-08-30 01:30:44');
INSERT INTO `Payment` (`payment_id`, `order_id`, `payment_type`, `payment_method`, `amount`, `paid_by_user_id`, `payment_status`, `transaction`, `created_at`, `updated_at`) VALUES (3, 4, 'offline', 'cash', 900.89, 'EMP0000000001', 'pending', 'string', '2025-08-30 11:59:31', '2025-08-30 06:48:54');
INSERT INTO `Payment` (`payment_id`, `order_id`, `payment_type`, `payment_method`, `amount`, `paid_by_user_id`, `payment_status`, `transaction`, `created_at`, `updated_at`) VALUES (4, 5, 'offline', 'cash', 900.89, 'EMP0000000001', 'refunded', NULL, '2025-08-30 12:23:08', '2025-08-30 06:48:12');
COMMIT;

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
-- Records of Restaurant_Table
-- ----------------------------
BEGIN;
INSERT INTO `Restaurant_Table` (`table_id`, `table_no`, `seats`, `status`) VALUES (1, 'Table-01', 3, 'maintenance');
INSERT INTO `Restaurant_Table` (`table_id`, `table_no`, `seats`, `status`) VALUES (2, 'Table-02', 5, 'occupied');
INSERT INTO `Restaurant_Table` (`table_id`, `table_no`, `seats`, `status`) VALUES (4, 'Table-05', 12, 'occupied');
INSERT INTO `Restaurant_Table` (`table_id`, `table_no`, `seats`, `status`) VALUES (5, 'Table-03', 1, 'occupied');
INSERT INTO `Restaurant_Table` (`table_id`, `table_no`, `seats`, `status`) VALUES (6, 'Table-04', 20, 'occupied');
COMMIT;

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
-- Records of Table_Session
-- ----------------------------
BEGIN;
INSERT INTO `Table_Session` (`session_id`, `table_id`, `start_time`, `end_time`) VALUES (1, 2, '2025-08-29 15:33:21', '2025-08-29 15:34:08');
INSERT INTO `Table_Session` (`session_id`, `table_id`, `start_time`, `end_time`) VALUES (2, 2, '2025-08-29 15:45:26', '2025-08-29 15:45:38');
INSERT INTO `Table_Session` (`session_id`, `table_id`, `start_time`, `end_time`) VALUES (3, 2, '2025-08-29 15:47:56', '2025-08-29 15:48:04');
INSERT INTO `Table_Session` (`session_id`, `table_id`, `start_time`, `end_time`) VALUES (4, 2, '2025-08-29 15:49:26', '2025-08-29 15:49:33');
INSERT INTO `Table_Session` (`session_id`, `table_id`, `start_time`, `end_time`) VALUES (5, 2, '2025-08-29 15:50:06', '2025-08-29 15:50:12');
INSERT INTO `Table_Session` (`session_id`, `table_id`, `start_time`, `end_time`) VALUES (6, 4, '2025-08-29 15:50:34', NULL);
INSERT INTO `Table_Session` (`session_id`, `table_id`, `start_time`, `end_time`) VALUES (7, 2, '2025-08-29 15:51:36', NULL);
INSERT INTO `Table_Session` (`session_id`, `table_id`, `start_time`, `end_time`) VALUES (8, 5, '2025-08-29 19:08:23', NULL);
INSERT INTO `Table_Session` (`session_id`, `table_id`, `start_time`, `end_time`) VALUES (9, 6, '2025-08-30 05:59:31', NULL);
COMMIT;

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
-- Records of User
-- ----------------------------
BEGIN;
INSERT INTO `User` (`user_id`, `name`, `email`, `user_type`, `phone_no`, `created_at`, `updated_at`) VALUES ('CUS0000000001', 'Anindya Kabbya Biswas', 'anindyakabbybiswas@gmail.com', 'customer', 'stringstri', '2025-08-28 03:57:41', '2025-08-29 03:57:40');
INSERT INTO `User` (`user_id`, `name`, `email`, `user_type`, `phone_no`, `created_at`, `updated_at`) VALUES ('CUS0000000002', 'aritrosarkr@gmail.xxx', 'aritrosarkr@gmail.xxx', 'customer', NULL, '2025-08-28 13:24:20', '2025-08-28 13:24:20');
INSERT INTO `User` (`user_id`, `name`, `email`, `user_type`, `phone_no`, `created_at`, `updated_at`) VALUES ('CUS0000000003', 'anindya@gmail.com', 'anindya@gmail.com', 'customer', NULL, '2025-08-28 14:45:44', '2025-08-28 14:45:44');
INSERT INTO `User` (`user_id`, `name`, `email`, `user_type`, `phone_no`, `created_at`, `updated_at`) VALUES ('CUS0000000004', 'anindyakabbyabiswas@gmail.com', 'anindyakabbyabiswas@gmail.com', 'customer', NULL, '2025-08-30 15:22:00', '2025-08-30 15:22:00');
INSERT INTO `User` (`user_id`, `name`, `email`, `user_type`, `phone_no`, `created_at`, `updated_at`) VALUES ('EMP0000000001', 'GHEHRGRGR', 'user@exale.com', 'employee', '0998765433', '2025-08-28 02:47:40', '2025-08-29 14:23:44');
INSERT INTO `User` (`user_id`, `name`, `email`, `user_type`, `phone_no`, `created_at`, `updated_at`) VALUES ('EMP0000000002', 'Anindya', 'anindya@example.com', 'employee', '01632763424', '2025-08-29 00:28:53', '2025-08-29 00:28:53');
INSERT INTO `User` (`user_id`, `name`, `email`, `user_type`, `phone_no`, `created_at`, `updated_at`) VALUES ('EMP0000000003', 'Anindya', 'aninda@example.com', 'employee', '01638763424', '2025-08-29 00:31:48', '2025-08-29 00:31:48');
INSERT INTO `User` (`user_id`, `name`, `email`, `user_type`, `phone_no`, `created_at`, `updated_at`) VALUES ('EMP0000000004', 'Anndya', 'anida@example.com', 'employee', '0638763424', '2025-08-29 00:34:08', '2025-08-29 00:34:08');
INSERT INTO `User` (`user_id`, `name`, `email`, `user_type`, `phone_no`, `created_at`, `updated_at`) VALUES ('EMP0000000005', 'Anndya', 'anida@eample.com', 'employee', '638763424', '2025-08-29 00:36:55', '2025-08-29 00:36:55');
INSERT INTO `User` (`user_id`, `name`, `email`, `user_type`, `phone_no`, `created_at`, `updated_at`) VALUES ('EMP0000000006', 'Anndya', 'aritro@eample.com', 'employee', '63558763424', '2025-08-29 00:37:59', '2025-08-29 00:37:59');
INSERT INTO `User` (`user_id`, `name`, `email`, `user_type`, `phone_no`, `created_at`, `updated_at`) VALUES ('EMP0000000007', 'Ricardo', 'user@example.com', 'employee', '09876543211', '2025-08-29 00:41:01', '2025-08-29 00:41:01');
INSERT INTO `User` (`user_id`, `name`, `email`, `user_type`, `phone_no`, `created_at`, `updated_at`) VALUES ('EMP0000000008', 'Arian', 'arian@example.com', 'employee', '+8801234560987', '2025-08-30 12:22:31', '2025-08-30 12:22:31');
COMMIT;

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
-- Records of User_Credentials
-- ----------------------------
BEGIN;
INSERT INTO `User_Credentials` (`credential_id`, `user_id`, `auth_type`, `created_at`, `updated_at`, `locked`) VALUES (10, 'EMP0000000001', 'pass', '2025-08-28 02:47:40', '2025-08-28 02:47:40', 0);
INSERT INTO `User_Credentials` (`credential_id`, `user_id`, `auth_type`, `created_at`, `updated_at`, `locked`) VALUES (13, 'CUS0000000001', 'oauth', '2025-08-28 03:57:41', '2025-08-28 03:57:41', 0);
INSERT INTO `User_Credentials` (`credential_id`, `user_id`, `auth_type`, `created_at`, `updated_at`, `locked`) VALUES (14, 'CUS0000000002', 'oauth', '2025-08-28 13:24:20', '2025-08-28 13:24:20', 0);
INSERT INTO `User_Credentials` (`credential_id`, `user_id`, `auth_type`, `created_at`, `updated_at`, `locked`) VALUES (15, 'CUS0000000003', 'oauth', '2025-08-28 14:45:44', '2025-08-28 14:45:44', 0);
INSERT INTO `User_Credentials` (`credential_id`, `user_id`, `auth_type`, `created_at`, `updated_at`, `locked`) VALUES (16, 'EMP0000000002', 'pass', '2025-08-29 00:28:53', '2025-08-29 00:28:53', 0);
INSERT INTO `User_Credentials` (`credential_id`, `user_id`, `auth_type`, `created_at`, `updated_at`, `locked`) VALUES (17, 'EMP0000000003', 'pass', '2025-08-29 00:31:48', '2025-08-29 00:31:48', 0);
INSERT INTO `User_Credentials` (`credential_id`, `user_id`, `auth_type`, `created_at`, `updated_at`, `locked`) VALUES (18, 'EMP0000000004', 'pass', '2025-08-29 00:34:08', '2025-08-29 00:34:08', 0);
INSERT INTO `User_Credentials` (`credential_id`, `user_id`, `auth_type`, `created_at`, `updated_at`, `locked`) VALUES (19, 'EMP0000000005', 'pass', '2025-08-29 00:36:55', '2025-08-29 00:36:55', 0);
INSERT INTO `User_Credentials` (`credential_id`, `user_id`, `auth_type`, `created_at`, `updated_at`, `locked`) VALUES (20, 'EMP0000000006', 'pass', '2025-08-29 00:37:59', '2025-08-29 00:37:59', 0);
INSERT INTO `User_Credentials` (`credential_id`, `user_id`, `auth_type`, `created_at`, `updated_at`, `locked`) VALUES (21, 'EMP0000000007', 'pass', '2025-08-29 00:41:01', '2025-08-29 00:41:01', 0);
INSERT INTO `User_Credentials` (`credential_id`, `user_id`, `auth_type`, `created_at`, `updated_at`, `locked`) VALUES (22, 'EMP0000000001', 'oauth', '2025-08-29 01:26:30', '2025-08-29 01:26:30', 0);
INSERT INTO `User_Credentials` (`credential_id`, `user_id`, `auth_type`, `created_at`, `updated_at`, `locked`) VALUES (23, 'EMP0000000008', 'pass', '2025-08-30 12:22:32', '2025-08-30 12:22:32', 0);
INSERT INTO `User_Credentials` (`credential_id`, `user_id`, `auth_type`, `created_at`, `updated_at`, `locked`) VALUES (24, 'CUS0000000004', 'oauth', '2025-08-30 15:22:00', '2025-08-30 15:22:00', 0);
COMMIT;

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
-- Records of User_Credentials_OAuth
-- ----------------------------
BEGIN;
INSERT INTO `User_Credentials_OAuth` (`credential_id`, `oauth_provider`, `oauth_email`) VALUES (13, 'google', 'user@example.com');
INSERT INTO `User_Credentials_OAuth` (`credential_id`, `oauth_provider`, `oauth_email`) VALUES (14, 'google', 'aritrosarkr@gmail.xxx');
INSERT INTO `User_Credentials_OAuth` (`credential_id`, `oauth_provider`, `oauth_email`) VALUES (15, 'google', 'anindya@gmail.com');
INSERT INTO `User_Credentials_OAuth` (`credential_id`, `oauth_provider`, `oauth_email`) VALUES (22, 'google', 'anindyaeducation@gmail.com');
INSERT INTO `User_Credentials_OAuth` (`credential_id`, `oauth_provider`, `oauth_email`) VALUES (24, 'google', 'anindyakabbyabiswas@gmail.com');
COMMIT;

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
-- Records of User_Credentials_Password
-- ----------------------------
BEGIN;
INSERT INTO `User_Credentials_Password` (`credential_id`, `pass_hash`) VALUES (10, '$2b$12$eWgTBy8LvJwe.c14XGroguPB1g32yFaB2CIwgZ.Zc4FlKX7S9iz6S');
INSERT INTO `User_Credentials_Password` (`credential_id`, `pass_hash`) VALUES (16, '$2b$12$ijj0GcQ4PatG0Fdp7bAT5OX8A1DRzXoQcQuVn7TVu5sYIu6McxIVa');
INSERT INTO `User_Credentials_Password` (`credential_id`, `pass_hash`) VALUES (17, '$2b$12$v5FD1Z7.waExOQ/WHZ7ib.dXzgvhlWyldVnb9TLWMoWwARXlApyUS');
INSERT INTO `User_Credentials_Password` (`credential_id`, `pass_hash`) VALUES (18, '$2b$12$T6vY90JDcQGCZ/ZxB7.ZkeRyh7IOXQssMIYgwVZTvAs7LhSWL6zh.');
INSERT INTO `User_Credentials_Password` (`credential_id`, `pass_hash`) VALUES (19, '$2b$12$AauO3FFzj1/0E7m2fUX7NuQtRMn48Sp9mpVVmayVXisEyTMahKnAK');
INSERT INTO `User_Credentials_Password` (`credential_id`, `pass_hash`) VALUES (20, '$2b$12$bdy59/qYeK9XMRH.SkZcUuCKQ6qMQ9/JdRov1lF23mjHuotJviEu6');
INSERT INTO `User_Credentials_Password` (`credential_id`, `pass_hash`) VALUES (21, '$2b$12$aJzKeHhHXVfxScuNO2AydeHd7rEUplk7LzxnSzwmLU6tfcHpwcOwy');
INSERT INTO `User_Credentials_Password` (`credential_id`, `pass_hash`) VALUES (23, '$2b$12$OZMgiE2UOkYf.497LHGlGe3fZjqlG2qBckbzWqMaaad4mi0zGKS62');
COMMIT;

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
-- Records of revoked_tokens
-- ----------------------------
BEGIN;
INSERT INTO `revoked_tokens` (`id`, `jti`, `user_id`, `token_type`, `revoked_at`, `expires_at`) VALUES (1, '15179d28-2f07-41f5-8bc0-347549bfa96b', 'EMP0000000001', 'access', '2025-08-29 13:59:55', '2025-08-29 14:13:27');
INSERT INTO `revoked_tokens` (`id`, `jti`, `user_id`, `token_type`, `revoked_at`, `expires_at`) VALUES (2, 'eae9dfc3-84ea-4b4f-8d15-9855ab026a36', 'EMP0000000001', 'refresh', '2025-08-29 13:59:55', '2025-08-30 13:58:27');
INSERT INTO `revoked_tokens` (`id`, `jti`, `user_id`, `token_type`, `revoked_at`, `expires_at`) VALUES (3, '7d89bcd4-ea6f-48d5-8c28-2f835057ba3a', 'EMP0000000001', 'access', '2025-08-29 14:13:37', '2025-08-29 14:28:10');
INSERT INTO `revoked_tokens` (`id`, `jti`, `user_id`, `token_type`, `revoked_at`, `expires_at`) VALUES (4, '5ead6de4-5920-4781-8a9e-f15b962830a1', 'EMP0000000001', 'refresh', '2025-08-29 14:13:37', '2025-08-30 14:13:10');
INSERT INTO `revoked_tokens` (`id`, `jti`, `user_id`, `token_type`, `revoked_at`, `expires_at`) VALUES (5, 'ebee317e-61ce-4057-805d-717c342ae688', 'EMP0000000001', 'refresh', '2025-08-29 14:18:46', '2025-08-30 14:17:57');
INSERT INTO `revoked_tokens` (`id`, `jti`, `user_id`, `token_type`, `revoked_at`, `expires_at`) VALUES (6, '546a7d57-4d54-41da-9ed3-0adea5486f09', 'EMP0000000001', 'refresh', '2025-08-29 14:19:47', '2025-08-30 14:18:46');
INSERT INTO `revoked_tokens` (`id`, `jti`, `user_id`, `token_type`, `revoked_at`, `expires_at`) VALUES (7, '6ccc488a-a7db-4bac-9dcb-80274fb5013a', 'EMP0000000001', 'access', '2025-08-29 14:20:09', '2025-08-29 14:33:46');
COMMIT;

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
