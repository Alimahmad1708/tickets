<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Метод не разрешен']);
    exit;
}

$ticketNumber = $_POST['ticket_number'] ?? '';
$fullName = $_POST['full_name'] ?? '';

if (empty($ticketNumber) || empty($fullName)) {
    echo json_encode(['success' => false, 'message' => 'Заполните все поля']);
    exit;
}

// Ищем билет
$stmt = $conn->prepare("
    SELECT * FROM tickets 
    WHERE ticket_number = ? AND customer_name = ? AND status = 'active'
");
$stmt->bind_param("ss", $ticketNumber, $fullName);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'Билет не найден']);
    exit;
}

$ticket = $result->fetch_assoc();

// Рассчитываем возврат
$refund = calculateRefund($ticket['event_date'], $ticket['price']);

echo json_encode([
    'success' => true,
    'ticket' => [
        'id' => $ticket['id'],
        'number' => $ticket['ticket_number'],
        'title' => $ticket['event_title'],
        'date' => $ticket['event_date'],
        'seat' => $ticket['seat'],
        'price' => $ticket['price'],
        'customerName' => $ticket['customer_name']
    ],
    'refund' => $refund
]);

$stmt->close();
$conn->close();
?>