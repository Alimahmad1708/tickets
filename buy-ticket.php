<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Метод не разрешен']);
    exit;
}

// Получаем данные
$data = json_decode(file_get_contents('php://input'), true);

if (!$data) {
    echo json_encode(['success' => false, 'message' => 'Нет данных']);
    exit;
}

// Данные билета
$eventTitle = $data['title'] ?? '';
$eventVenue = $data['venue'] ?? '';
$eventDate = $data['date'] ?? '';
$sector = $data['sector'] ?? '';
$seat = $data['seat'] ?? '';
$price = $data['price'] ?? 0;
$customerName = $data['customerName'] ?? '';
$customerEmail = $data['customerEmail'] ?? '';
$customerPhone = $data['customerPhone'] ?? '';
$bank = $data['bank'] ?? 'Сбербанк';
$cardLast4 = $data['cardLast4'] ?? '1234';
$isGift = $data['isGift'] ?? false;
$userId = $_SESSION['user_id'] ?? null;

// Валидация
if (empty($eventTitle) || empty($customerName) || empty($customerEmail)) {
    echo json_encode(['success' => false, 'message' => 'Заполните все поля']);
    exit;
}

// Генерируем номер билета
$ticketNumber = generateTicketNumber();

// Сохраняем билет
$stmt = $conn->prepare("
    INSERT INTO tickets (
        ticket_number, user_id, event_title, event_venue, event_date, 
        sector, seat, price, customer_name, customer_email, customer_phone,
        payment_method, bank_name, card_last4, is_gift
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
");

$paymentMethod = 'card';
$bankName = $bank === 'sber' ? 'Сбербанк' : 'Т-Банк';

$stmt->bind_param(
    "sisssssissssssi",
    $ticketNumber,
    $userId,
    $eventTitle,
    $eventVenue,
    $eventDate,
    $sector,
    $seat,
    $price,
    $customerName,
    $customerEmail,
    $customerPhone,
    $paymentMethod,
    $bankName,
    $cardLast4,
    $isGift
);

if ($stmt->execute()) {
    $ticketId = $stmt->insert_id;
    
    echo json_encode([
        'success' => true,
        'message' => 'Билет успешно куплен',
        'ticket' => [
            'id' => $ticketId,
            'number' => $ticketNumber,
            'title' => $eventTitle,
            'date' => $eventDate,
            'seat' => $seat,
            'price' => $price
        ]
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Ошибка при покупке: ' . $conn->error]);
}

$stmt->close();
$conn->close();
?>