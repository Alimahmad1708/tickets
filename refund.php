<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Метод не разрешен']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$ticketId = $data['ticket_id'] ?? 0;
$refundAmount = $data['amount'] ?? 0;
$refundPercent = $data['percent'] ?? 0;
$daysBefore = $data['days'] ?? 0;

if (!$ticketId || !$refundAmount) {
    echo json_encode(['success' => false, 'message' => 'Нет данных']);
    exit;
}

// Получаем информацию о билете
$stmt = $conn->prepare("SELECT * FROM tickets WHERE id = ? AND status = 'active'");
$stmt->bind_param("i", $ticketId);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'Билет не найден или уже возвращен']);
    exit;
}

$ticket = $result->fetch_assoc();
$ticketNumber = $ticket['ticket_number'];

// Начинаем транзакцию
$conn->begin_transaction();

try {
    // Обновляем статус билета
    $update = $conn->prepare("UPDATE tickets SET status = 'refunded' WHERE id = ?");
    $update->bind_param("i", $ticketId);
    $update->execute();
    
    // Сохраняем информацию о возврате
    $refund = $conn->prepare("
        INSERT INTO refunds (ticket_id, ticket_number, refund_amount, refund_percent, days_before_event) 
        VALUES (?, ?, ?, ?, ?)
    ");
    $refund->bind_param("isiii", $ticketId, $ticketNumber, $refundAmount, $refundPercent, $daysBefore);
    $refund->execute();
    
    $conn->commit();
    
    echo json_encode([
        'success' => true,
        'message' => 'Возврат оформлен',
        'refund_id' => $refund->insert_id,
        'amount' => $refundAmount
    ]);
    
} catch (Exception $e) {
    $conn->rollback();
    echo json_encode(['success' => false, 'message' => 'Ошибка при возврате: ' . $e->getMessage()]);
}

$conn->close();
?>