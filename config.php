<?php
// ========== КОНФИГУРАЦИЯ ==========
session_start();

// Настройки базы данных
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'ticket_system');

// Подключение к БД
$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

if ($conn->connect_error) {
    die("Ошибка подключения: " . $conn->connect_error);
}

// Устанавливаем кодировку
$conn->set_charset("utf8mb4");

// Функция для генерации номера билета
function generateTicketNumber() {
    return 'TKT-' . date('Y') . '-' . str_pad(mt_rand(1, 99999), 5, '0', STR_PAD_LEFT);
}

// Функция для проверки авторизации
function isLoggedIn() {
    return isset($_SESSION['user_id']);
}

// Функция для получения данных пользователя
function getUserData($user_id, $conn) {
    $stmt = $conn->prepare("SELECT * FROM users WHERE id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    return $result->fetch_assoc();
}

// Функция для расчета возврата
function calculateRefund($eventDate, $price) {
    $event = new DateTime($eventDate);
    $today = new DateTime();
    $days = $today->diff($event)->days;
    
    if ($event < $today) {
        return ['percent' => 0, 'amount' => 0, 'days' => 0];
    }
    
    if ($days > 10) {
        $percent = 100;
    } elseif ($days >= 6) {
        $percent = 50;
    } elseif ($days >= 4) {
        $percent = 30;
    } else {
        $percent = 0;
    }
    
    $amount = floor($price * $percent / 100);
    
    return [
        'percent' => $percent,
        'amount' => $amount,
        'days' => $days
    ];
}
?>