CREATE DATABASE IF NOT EXISTS ticket_system;
USE ticket_system;

-- Таблица пользователей
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица событий
CREATE TABLE events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    venue VARCHAR(200) NOT NULL,
    location TEXT,
    event_date VARCHAR(100),
    base_price INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица билетов
CREATE TABLE tickets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_number VARCHAR(50) UNIQUE NOT NULL,
    user_id INT,
    event_id INT,
    event_title VARCHAR(200),
    event_venue VARCHAR(200),
    event_date VARCHAR(100),
    sector VARCHAR(50),
    seat VARCHAR(20),
    price INT,
    customer_name VARCHAR(100),
    customer_email VARCHAR(100),
    customer_phone VARCHAR(20),
    payment_method VARCHAR(50),
    bank_name VARCHAR(50),
    card_last4 VARCHAR(10),
    is_gift BOOLEAN DEFAULT FALSE,
    purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('active', 'refunded', 'cancelled') DEFAULT 'active',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE SET NULL
);

-- Таблица возвратов
CREATE TABLE refunds (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_id INT,
    ticket_number VARCHAR(50),
    refund_amount INT,
    refund_percent INT,
    days_before_event INT,
    refund_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('pending', 'completed', 'rejected') DEFAULT 'completed',
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
);

-- Добавляем тестовые события
INSERT INTO events (title, venue, location, event_date, base_price) VALUES
('Концерт Димы Билана', 'ВТБ Арена', 'Москва, МКАД, 66-й километр', '15 февраля 2025, 19:00', 2500),
('Концерт Баста и Гуф', 'ЦСКА Арена', 'Москва, Автозаводская ул., 23', '20 октября 2025, 20:00', 3000),
('Концерт Тимати', 'ЦСКА Арена', 'Москва, Автозаводская ул., 23', '17 августа 2025, 20:00', 4000),
('Лебединое озеро', 'Большой театр', 'Москва, Театральная пл., 1', '10 марта 2025, 19:30', 1500),
('Хоккей: Россия - Канада', 'ЦСКА Арена', 'Москва, Автозаводская ул., 23', '15 марта 2025, 20:00', 2000),
('Цирковое шоу "Волшебный мир"', 'Большой Московский цирк', 'Москва, пр-т Вернадского, 7', 'Каждый день, 15:00', 800);