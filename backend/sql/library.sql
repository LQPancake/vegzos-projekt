-- Library database: structure and sample data (books, copies, settings)
-- Users and loans are created by using the application.

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

CREATE DATABASE IF NOT EXISTS `library` CHARACTER SET utf8mb4;
USE `library`;

-- --------------------------------------------------------

--
-- Table: books
--

CREATE TABLE `books` (
  `book_id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `author` varchar(150) NOT NULL,
  `published_year` int(11) DEFAULT NULL,
  `category` varchar(80) DEFAULT NULL,
  `price` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `books` (`book_id`, `title`, `author`, `published_year`, `category`, `price`) VALUES
(1, 'Egri csillagok', 'Gárdonyi Géza', 1901, 'Regény', 3490),
(2, 'A Pál utcai fiúk', 'Molnár Ferenc', 1906, 'Ifjúsági', 2990),
(3, 'Az ember tragédiája', 'Madách Imre', 1861, 'Dráma', 2490);

-- --------------------------------------------------------

--
-- Table: copies
--

CREATE TABLE `copies` (
  `copy_id` int(11) NOT NULL,
  `book_id` int(11) NOT NULL,
  `inventory_number` varchar(30) NOT NULL,
  `copy_condition` enum('new','good','worn','damaged') NOT NULL DEFAULT 'good',
  `copy_type` enum('lendable','for_sale') NOT NULL DEFAULT 'lendable',
  `copy_status` enum('available','reserved','on_loan','withdrawn') NOT NULL DEFAULT 'available',
  `compensation_value` int(11) DEFAULT NULL,
  `copy_created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `copies` (`copy_id`, `book_id`, `inventory_number`, `copy_condition`, `copy_type`, `copy_status`, `compensation_value`) VALUES
(1, 1, 'LIB-0001', 'good', 'lendable', 'available', NULL),
(2, 2, 'LIB-0002', 'good', 'lendable', 'available', NULL),
(3, 3, 'LIB-0003', 'good', 'lendable', 'available', NULL),
(4, 3, 'LIB-0004', 'new', 'for_sale', 'available', NULL);

-- --------------------------------------------------------

--
-- Table: users
--

CREATE TABLE `users` (
  `user_id` int(11) NOT NULL,
  `user_name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('member','librarian','admin') NOT NULL DEFAULT 'member',
  `user_status` enum('active','restricted') NOT NULL DEFAULT 'active',
  `user_created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table: loans
--

CREATE TABLE `loans` (
  `loan_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `copy_id` int(11) NOT NULL,
  `loan_status` enum('reserved','on_loan','returned','reservation_expired','cancelled') NOT NULL DEFAULT 'reserved',
  `reserved_at` datetime NOT NULL DEFAULT current_timestamp(),
  `reservation_expires_at` datetime DEFAULT NULL,
  `issued_at` datetime DEFAULT NULL,
  `issued_by` int(11) DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `returned_at` datetime DEFAULT NULL,
  `received_by` int(11) DEFAULT NULL,
  `extensions_count` tinyint(4) NOT NULL DEFAULT 0,
  `pickup_method` enum('in_person') NOT NULL DEFAULT 'in_person'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table: settings
--

CREATE TABLE `settings` (
  `setting_key` varchar(50) NOT NULL,
  `setting_value` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `settings` (`setting_key`, `setting_value`) VALUES
('extension_days', 14),
('grace_days', 3),
('loan_days', 30),
('max_active_loans', 5),
('reservation_days', 7);

--
-- Indexes
--

ALTER TABLE `books`
  ADD PRIMARY KEY (`book_id`);

ALTER TABLE `copies`
  ADD PRIMARY KEY (`copy_id`),
  ADD UNIQUE KEY `inventory_number` (`inventory_number`),
  ADD KEY `book_id` (`book_id`);

ALTER TABLE `loans`
  ADD PRIMARY KEY (`loan_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `copy_id` (`copy_id`),
  ADD KEY `issued_by` (`issued_by`),
  ADD KEY `received_by` (`received_by`);

ALTER TABLE `settings`
  ADD PRIMARY KEY (`setting_key`);

ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT
--

ALTER TABLE `books`
  MODIFY `book_id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `copies`
  MODIFY `copy_id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `loans`
  MODIFY `loan_id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `users`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Foreign keys
--

ALTER TABLE `copies`
  ADD CONSTRAINT `copies_ibfk_1` FOREIGN KEY (`book_id`) REFERENCES `books` (`book_id`);

ALTER TABLE `loans`
  ADD CONSTRAINT `loans_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`),
  ADD CONSTRAINT `loans_ibfk_2` FOREIGN KEY (`copy_id`) REFERENCES `copies` (`copy_id`),
  ADD CONSTRAINT `loans_ibfk_3` FOREIGN KEY (`issued_by`) REFERENCES `users` (`user_id`),
  ADD CONSTRAINT `loans_ibfk_4` FOREIGN KEY (`received_by`) REFERENCES `users` (`user_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;