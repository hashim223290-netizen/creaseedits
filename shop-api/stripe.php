<?php
require_once __DIR__ . '/stripe-config.php';
/**
 * Stripe helpers for Crease Edits.
 * Uses Stripe's HTTPS API directly so the Hostinger PHP site does not need
 * Composer or a vendor directory. Secret keys are read from config.php.
 */

function stripeConfigured(): bool {
    return defined('STRIPE_SECRET_KEY') && STRIPE_SECRET_KEY !== '' && STRIPE_SECRET_KEY !== 'sk_test_REPLACE_ME';
}

function stripeRequest(string $method, string $path, array $params = [], array $headers = []): array {
    if (!stripeConfigured()) {
        throw new RuntimeException('Stripe is not configured yet. Add the Stripe test secret key to shop-api/config.php.');
    }

    $url = 'https://api.stripe.com' . $path;
    $ch = curl_init();
    $method = strtoupper($method);
    $opts = [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 30,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_HTTPHEADER => array_merge([
            'Authorization: Basic ' . base64_encode(STRIPE_SECRET_KEY . ':'),
            'Content-Type: application/x-www-form-urlencoded',
        ], $headers),
    ];

    if ($method === 'GET') {
        if ($params) $url .= '?' . http_build_query($params, '', '&', PHP_QUERY_RFC3986);
        $opts[CURLOPT_HTTPGET] = true;
    } else {
        $opts[CURLOPT_CUSTOMREQUEST] = $method;
        $opts[CURLOPT_POSTFIELDS] = http_build_query($params, '', '&', PHP_QUERY_RFC3986);
    }

    $opts[CURLOPT_URL] = $url;
    curl_setopt_array($ch, $opts);
    $raw = curl_exec($ch);
    $curlError = curl_error($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($raw === false) {
        throw new RuntimeException('Could not connect to Stripe: ' . ($curlError ?: 'unknown cURL error'));
    }

    $data = json_decode($raw, true);
    if (!is_array($data)) {
        throw new RuntimeException('Stripe returned an invalid response.');
    }
    if ($status < 200 || $status >= 300) {
        $message = $data['error']['message'] ?? 'Stripe API request failed.';
        throw new RuntimeException($message);
    }
    return $data;
}

function stripeCreateCheckoutSession(array $params): array {
    return stripeRequest('POST', '/v1/checkout/sessions', $params);
}

function stripeRetrieveCheckoutSession(string $sessionId): array {
    return stripeRequest('GET', '/v1/checkout/sessions/' . rawurlencode($sessionId), [
        'expand[]' => 'payment_intent',
    ]);
}

function stripeVerifyWebhookSignature(string $payload, string $signature, string $secret, int $tolerance = 300): bool {
    if ($secret === '' || $secret === 'whsec_REPLACE_ME' || $signature === '') return false;
    $timestamp = null;
    $signatures = [];
    foreach (explode(',', $signature) as $part) {
        $pair = explode('=', $part, 2);
        if (count($pair) !== 2) continue;
        if ($pair[0] === 't') $timestamp = (int)$pair[1];
        if ($pair[0] === 'v1') $signatures[] = $pair[1];
    }
    if (!$timestamp || !$signatures || abs(time() - $timestamp) > $tolerance) return false;
    $expected = hash_hmac('sha256', $timestamp . '.' . $payload, $secret);
    foreach ($signatures as $candidate) {
        if (hash_equals($expected, $candidate)) return true;
    }
    return false;
}
