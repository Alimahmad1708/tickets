<?php
require_once 'config.php';

if (!isLoggedIn()) {
    echo json_encode(['success' => false, 'message' => 'Не авторизован', 'tickets' => []]);
    exit;
}

$userId = $_SESSION['user_id'];

$stmt = $conn->prepare("
    SELECT * FROM tickets 
    WHERE user_id = ? AND status = 'active'
    ORDER BY purchase_date DESC
");
$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();

$tickets = [];
while ($row = $result->fetch_assoc()) {
    $tickets[] = [
        'id' => $row['id'],
        'number' => $row['ticket_number'],
        'title' => $row['event_title'],
        'venue' => $row['event_venue'],
        'date' => $row['event_date'],
        'sector' => $row['sector'],
        'seat' => $row['seat'],
        'price' => $row['price'] . ' ₽',
        'customerName' => $row['customer_name'],
        'bank' => $row['bank_name'],
        'cardLast4' => $row['card_last4'],
        'purchaseDate' => $row['purchase_date']
    ];
}

echo json_encode([
    'success' => true,
    'tickets' => $tickets
]);

$stmt->close();
$conn->close();
?>