<?php
/** Stripe webhook endpoint for Crease Edits. */
ini_set('display_errors', '0');
error_reporting(E_ALL);
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/stripe.php';
require_once __DIR__ . '/stripe-orders.php';

$payload = file_get_contents('php://input') ?: '';
$signature = $_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '';
if (!stripeVerifyWebhookSignature($payload, $signature, STRIPE_WEBHOOK_SECRET)) {
    http_response_code(400);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'Invalid webhook signature.']);
    exit;
}

$event = json_decode($payload, true);
if (!is_array($event) || empty($event['type'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid webhook payload.']);
    exit;
}

try {
    switch ($event['type']) {
        case 'checkout.session.completed':
        case 'checkout.session.async_payment_succeeded':
            finalizeStripeOrder($event['data']['object']);
            break;
        case 'checkout.session.expired':
            releaseStripeOrderReservation($event['data']['object']);
            break;
    }
    http_response_code(200);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['received' => true]);
} catch (Throwable $e) {
    error_log('Stripe webhook error: ' . $e->getMessage());
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'Webhook processing failed.']);
}
