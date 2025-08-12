CREATE TABLE `transaction_status` (
    `status_id` INT NOT NULL AUTO_INCREMENT,
    `status_name` VARCHAR(50) NOT NULL UNIQUE,
    PRIMARY KEY(`status_id`)
);

CREATE TABLE `transaction_type` (
    `type_id` INT NOT NULL AUTO_INCREMENT,
    `type_name` VARCHAR(50) NOT NULL UNIQUE,
    PRIMARY KEY(`type_id`)
);

CREATE TABLE `payment_platforms` (
    `platform_id` INT NOT NULL AUTO_INCREMENT,
    `platform_name` VARCHAR(50) NOT NULL UNIQUE,
    PRIMARY KEY(`platform_id`)
);

CREATE TABLE `clients` (
    `client_id` INT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(50) NOT NULL,
    `last_name` VARCHAR(50) NOT NULL,
    `dni` VARCHAR(20) UNIQUE,
    `phone_number` VARCHAR(50),
    `email` VARCHAR(100) UNIQUE,
    `address` VARCHAR(100),
    PRIMARY KEY(`client_id`)
);

CREATE TABLE `transaction` (
    `transaction_id` INT NOT NULL AUTO_INCREMENT,
    `client_id` INT NOT NULL,
    `transaction_number` VARCHAR(50) NOT NULL UNIQUE,
    `transaction_date` DATE NOT NULL,
    `transaction_time` TIME NOT NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `type_id` INT NOT NULL,
    `platform_id` INT NOT NULL,
    `status_id` INT NOT NULL,
    PRIMARY KEY(`transaction_id`),
    FOREIGN KEY(`client_id`) REFERENCES `clients`(`client_id`)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    FOREIGN KEY(`type_id`) REFERENCES `transaction_type`(`type_id`)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    FOREIGN KEY(`platform_id`) REFERENCES `payment_platforms`(`platform_id`)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    FOREIGN KEY(`status_id`) REFERENCES `transaction_status`(`status_id`)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE `billing` (
    `bill_id` INT NOT NULL AUTO_INCREMENT,
    `client_id` INT NOT NULL,
    `bill_number` VARCHAR(50) NOT NULL UNIQUE,
    `amount_billed` DECIMAL(10, 2) NOT NULL,
    `amount_paid` DECIMAL(10, 2) DEFAULT 0.00,
    `billing_period` VARCHAR(255),
    PRIMARY KEY(`bill_id`),
    FOREIGN KEY(`client_id`) REFERENCES `clients`(`client_id`)
        ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE `billing_paid` (
    `billing_paid_id` INT NOT NULL AUTO_INCREMENT,
    `bill_id` INT NOT NULL,
    `transaction_id` INT NOT NULL,
    `amount_paid_by_transaction` DECIMAL(10, 2) NOT NULL,
    PRIMARY KEY(`billing_paid_id`),
    FOREIGN KEY(`bill_id`) REFERENCES `billing`(`bill_id`)
        ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY(`transaction_id`) REFERENCES `transaction`(`transaction_id`)
        ON UPDATE CASCADE ON DELETE CASCADE
);
