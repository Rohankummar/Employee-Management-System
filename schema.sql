-- ==============================================================
--  EMS — Employee Management System
--  Database Setup Script
--  MySQL 8.0+ | utf8mb4 | InnoDB
--
--  Usage:
--    mysql -u root -p < schema.sql
--
--  After running, create your first ADMIN user via the web app
--  signup form (choose role = ADMIN), or run:
--    php seed_admin.php
-- ==============================================================

DROP DATABASE IF EXISTS employee_db;
CREATE DATABASE employee_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE employee_db;

-- ── Users (authentication + authorization) ────────────────────
CREATE TABLE users (
    id            INT          NOT NULL AUTO_INCREMENT,
    username      VARCHAR(50)  NOT NULL,
    email         VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'USER',
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uk_users_username (username),
    UNIQUE KEY uk_users_email    (email),
    CONSTRAINT chk_users_role CHECK (role IN ('ADMIN', 'USER'))
) ENGINE=InnoDB;

-- ── Employees ──────────────────────────────────────────────────
CREATE TABLE employees (
    id           INT            NOT NULL AUTO_INCREMENT,
    first_name   VARCHAR(50)    NOT NULL,
    last_name    VARCHAR(50)    NOT NULL,
    email        VARCHAR(100)   NOT NULL,
    department   VARCHAR(50)    DEFAULT NULL,
    salary       DECIMAL(10, 2) DEFAULT NULL,
    hire_date    DATE           DEFAULT NULL,
    created_at   TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uk_employees_email (email),
    INDEX ix_employees_dept      (department),
    INDEX ix_employees_hire_date (hire_date)
) ENGINE=InnoDB;

-- ── Sample employees ───────────────────────────────────────────
INSERT INTO employees (first_name, last_name, email, department, salary, hire_date) VALUES
('Alice',   'Johnson',  'alice.johnson@ems.local',   'Engineering', 95000.00,  '2021-03-15'),
('Bob',     'Martinez', 'bob.martinez@ems.local',    'Marketing',   72000.00,  '2020-07-22'),
('Carol',   'Williams', 'carol.williams@ems.local',  'Engineering', 110000.00, '2019-01-10'),
('David',   'Brown',    'david.brown@ems.local',     'HR',          68000.00,  '2022-05-01'),
('Emma',    'Davis',    'emma.davis@ems.local',      'Finance',     88500.00,  '2018-09-30'),
('Frank',   'Wilson',   'frank.wilson@ems.local',    'Engineering', 102000.00, '2020-11-12'),
('Grace',   'Taylor',   'grace.taylor@ems.local',    'Marketing',   75500.00,  '2021-08-03'),
('Henry',   'Anderson', 'henry.anderson@ems.local',  'Finance',     91000.00,  '2017-06-20');
