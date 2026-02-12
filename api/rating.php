<?php
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET') {
    $businessId = isset($_GET['business_id']) ? (int)$_GET['business_id'] : 0;

    if ($businessId <= 0) {
        jsonResponse([
            'success' => false,
            'message' => 'business_id is required.',
        ], 422);
    }

    $businessStmt = $pdo->prepare('SELECT id, name, email, phone, address FROM businesses WHERE id = :id');
    $businessStmt->execute([':id' => $businessId]);
    $business = $businessStmt->fetch();

    if (!$business) {
        jsonResponse([
            'success' => false,
            'message' => 'Business not found.',
        ], 404);
    }

    $ratingsStmt = $pdo->prepare(
        'SELECT id, business_id, name, email, phone, rating, created_at
         FROM ratings
         WHERE business_id = :business_id
         ORDER BY id DESC'
    );
    $ratingsStmt->execute([':business_id' => $businessId]);

    jsonResponse([
        'success' => true,
        'business' => $business,
        'data' => $ratingsStmt->fetchAll(),
    ]);
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    jsonResponse([
        'success' => false,
        'message' => 'Method not allowed.',
    ], 405);
}

$payload = getJsonInput();
$missing = requiredFields($payload, ['business_id', 'name', 'email', 'phone', 'rating']);
if ($missing !== []) {
    jsonResponse([
        'success' => false,
        'message' => 'Missing required fields.',
        'missing' => $missing,
    ], 422);
}

$businessId = (int)$payload['business_id'];
$rating = (float)$payload['rating'];
$email = trim((string)$payload['email']);
$phone = normalizePhone((string)$payload['phone']);

if ($rating < 0 || $rating > 5) {
    jsonResponse([
        'success' => false,
        'message' => 'Rating must be between 0 and 5.',
    ], 422);
}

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

$checkBusiness = $pdo->prepare('SELECT id FROM businesses WHERE id = :id');
$checkBusiness->execute([':id' => $businessId]);
if (!$checkBusiness->fetch()) {
    jsonResponse([
        'success' => false,
        'message' => 'Business not found.',
    ], 404);
}

$pdo->beginTransaction();

try {
    $existingStmt = $pdo->prepare(
        'SELECT id
         FROM ratings
         WHERE business_id = :business_id
           AND (email = :email OR phone = :phone)
         LIMIT 1'
    );

    $existingStmt->execute([
        ':business_id' => $businessId,
        ':email' => $email,
        ':phone' => $phone,
    ]);

    $existingRating = $existingStmt->fetch();

    if ($existingRating) {
        $updateStmt = $pdo->prepare(
            'UPDATE ratings
             SET name = :name,
                 email = :email,
                 phone = :phone,
                 rating = :rating,
                 created_at = NOW()
             WHERE id = :id'
        );

        $updateStmt->execute([
            ':id' => (int)$existingRating['id'],
            ':name' => trim((string)$payload['name']),
            ':email' => $email,
            ':phone' => $phone,
            ':rating' => $rating,
        ]);
    } else {
        $insertStmt = $pdo->prepare(
            'INSERT INTO ratings (business_id, name, email, phone, rating, created_at)
             VALUES (:business_id, :name, :email, :phone, :rating, NOW())'
        );

        $insertStmt->execute([
            ':business_id' => $businessId,
            ':name' => trim((string)$payload['name']),
            ':email' => $email,
            ':phone' => $phone,
            ':rating' => $rating,
        ]);
    }

    $avgStmt = $pdo->prepare('SELECT COALESCE(AVG(rating), 0) AS average_rating FROM ratings WHERE business_id = :business_id');
    $avgStmt->execute([':business_id' => $businessId]);
    $average = $avgStmt->fetch();

    $pdo->commit();

    jsonResponse([
        'success' => true,
        'message' => 'Rating saved successfully.',
        'data' => [
            'business_id' => $businessId,
            'average_rating' => $average['average_rating'],
        ],
    ]);
} catch (Throwable $throwable) {
    $pdo->rollBack();
    jsonResponse([
        'success' => false,
        'message' => 'Unable to save rating.',
        'error' => $throwable->getMessage(),
    ], 500);
}
