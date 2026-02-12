<?php
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $stmt = $pdo->query(
        'SELECT b.id, b.name, b.address, b.phone, b.email, COALESCE(AVG(r.rating), 0) AS average_rating
         FROM businesses b
         LEFT JOIN ratings r ON r.business_id = b.id
         GROUP BY b.id
         ORDER BY b.id DESC'
    );

    jsonResponse([
        'success' => true,
        'data' => $stmt->fetchAll(),
    ]);
}

$payload = getJsonInput();
$action = $payload['action'] ?? '';

if ($action === 'check_email') {
    $missing = requiredFields($payload, ['email']);
    if ($missing !== []) {
        jsonResponse([
            'success' => false,
            'message' => 'Email is required.',
        ], 422);
    }

    $email = trim((string)$payload['email']);
    $excludeId = isset($payload['id']) ? (int)$payload['id'] : 0;

    if (!isValidEmail($email)) {
        jsonResponse([
            'success' => false,
            'message' => 'Invalid email format.',
        ], 422);
    }

    $existsStmt = $pdo->prepare('SELECT id FROM businesses WHERE email = :email AND id <> :exclude_id LIMIT 1');
    $existsStmt->execute([
        ':email' => $email,
        ':exclude_id' => $excludeId,
    ]);

    jsonResponse([
        'success' => true,
        'exists' => (bool)$existsStmt->fetch(),
    ]);
}

if ($action === 'create') {
    $missing = requiredFields($payload, ['name', 'address', 'phone', 'email']);
    if ($missing !== []) {
        jsonResponse([
            'success' => false,
            'message' => 'Missing required fields.',
            'missing' => $missing,
        ], 422);
    }

    $phone = normalizePhone((string)$payload['phone']);
    $email = trim((string)$payload['email']);

    if (!isValidPhone($phone)) {
        jsonResponse([
            'success' => false,
            'message' => 'Invalid phone number format. Use digits and optional leading + (7-15 digits).',
        ], 422);
    }

    if (!isValidEmail($email)) {
        jsonResponse([
            'success' => false,
            'message' => 'Invalid email format.',
        ], 422);
    }

    $existsStmt = $pdo->prepare('SELECT id FROM businesses WHERE email = :email LIMIT 1');
    $existsStmt->execute([':email' => $email]);
    if ($existsStmt->fetch()) {
        jsonResponse([
            'success' => false,
            'message' => 'This email already exists for another business.',
        ], 409);
    }

    $stmt = $pdo->prepare(
        'INSERT INTO businesses (name, address, phone, email, created_at)
         VALUES (:name, :address, :phone, :email, NOW())'
    );

    $stmt->execute([
        ':name' => trim((string)$payload['name']),
        ':address' => trim((string)$payload['address']),
        ':phone' => $phone,
        ':email' => $email,
    ]);

    $id = (int)$pdo->lastInsertId();
    $fetchStmt = $pdo->prepare('SELECT id, name, address, phone, email FROM businesses WHERE id = :id');
    $fetchStmt->execute([':id' => $id]);

    $business = $fetchStmt->fetch();
    $business['average_rating'] = '0.00';

    jsonResponse([
        'success' => true,
        'message' => 'Business created successfully.',
        'data' => $business,
    ]);
}

if ($action === 'update') {
    $missing = requiredFields($payload, ['id', 'name', 'address', 'phone', 'email']);
    if ($missing !== []) {
        jsonResponse([
            'success' => false,
            'message' => 'Missing required fields.',
            'missing' => $missing,
        ], 422);
    }

    $phone = normalizePhone((string)$payload['phone']);
    $email = trim((string)$payload['email']);

    if (!isValidPhone($phone)) {
        jsonResponse([
            'success' => false,
            'message' => 'Invalid phone number format. Use digits and optional leading + (7-15 digits).',
        ], 422);
    }

    if (!isValidEmail($email)) {
        jsonResponse([
            'success' => false,
            'message' => 'Invalid email format.',
        ], 422);
    }

    $existsStmt = $pdo->prepare('SELECT id FROM businesses WHERE email = :email AND id <> :id LIMIT 1');
    $existsStmt->execute([
        ':email' => $email,
        ':id' => (int)$payload['id'],
    ]);

    if ($existsStmt->fetch()) {
        jsonResponse([
            'success' => false,
            'message' => 'This email already exists for another business.',
        ], 409);
    }

    $stmt = $pdo->prepare(
        'UPDATE businesses
         SET name = :name, address = :address, phone = :phone, email = :email
         WHERE id = :id'
    );

    $stmt->execute([
        ':id' => (int)$payload['id'],
        ':name' => trim((string)$payload['name']),
        ':address' => trim((string)$payload['address']),
        ':phone' => $phone,
        ':email' => $email,
    ]);

    if ($stmt->rowCount() === 0) {
        $existsStmt = $pdo->prepare('SELECT id FROM businesses WHERE id = :id');
        $existsStmt->execute([':id' => (int)$payload['id']]);
        if (!$existsStmt->fetch()) {
            jsonResponse([
                'success' => false,
                'message' => 'Business not found.',
            ], 404);
        }
    }

    $fetchStmt = $pdo->prepare(
        'SELECT b.id, b.name, b.address, b.phone, b.email, COALESCE(AVG(r.rating), 0) AS average_rating
         FROM businesses b
         LEFT JOIN ratings r ON r.business_id = b.id
         WHERE b.id = :id
         GROUP BY b.id'
    );
    $fetchStmt->execute([':id' => (int)$payload['id']]);

    jsonResponse([
        'success' => true,
        'message' => 'Business updated successfully.',
        'data' => $fetchStmt->fetch(),
    ]);
}

if ($action === 'delete') {
    $missing = requiredFields($payload, ['id']);
    if ($missing !== []) {
        jsonResponse([
            'success' => false,
            'message' => 'Missing required business id.',
        ], 422);
    }

    $stmt = $pdo->prepare('DELETE FROM businesses WHERE id = :id');
    $stmt->execute([':id' => (int)$payload['id']]);

    if ($stmt->rowCount() === 0) {
        jsonResponse([
            'success' => false,
            'message' => 'Business not found.',
        ], 404);
    }

    jsonResponse([
        'success' => true,
        'message' => 'Business deleted successfully.',
    ]);
}

jsonResponse([
    'success' => false,
    'message' => 'Invalid action.',
], 400);
