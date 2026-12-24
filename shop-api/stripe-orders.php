<?php
/** Shared Stripe order finalization/reservation helpers. */

function stripeSessionOrderId(array $session): ?string {
    $id = $session['metadata']['order_id'] ?? '';
    return $id !== '' ? (string)$id : null;
}

function finalizeStripeOrder(array $session): ?array {
    $orderId = stripeSessionOrderId($session);
    if (!$orderId || (($session['payment_status'] ?? '') !== 'paid')) return null;

    $pdo = db();
    $pdo->beginTransaction();
    try {
        $s = $pdo->prepare('SELECT * FROM orders WHERE id=? LIMIT 1 FOR UPDATE');
        $s->execute([$orderId]);
        $order = $s->fetch();
        if (!$order) { $pdo->commit(); return null; }
        if (($order['payment_status'] ?? 'pending') === 'paid') {
            $pdo->commit();
            return orderFromRow($order);
        }

        $tax = ((int)($session['total_details']['amount_tax'] ?? 0)) / 100;
        $shipping = ((int)($session['total_details']['amount_shipping'] ?? 0)) / 100;
        $total = ((int)($session['amount_total'] ?? 0)) / 100;
        $paymentIntent = is_array($session['payment_intent'] ?? null)
            ? ($session['payment_intent']['id'] ?? null)
            : ($session['payment_intent'] ?? null);

        $shippingJson = json_decode($order['shipping_json'] ?? '{}', true) ?: [];
        $shippingDetails = $session['shipping_details'] ?? null;
        if ($shippingDetails) {
            $addr = $shippingDetails['address'] ?? [];
            $shippingJson['name'] = $shippingDetails['name'] ?? ($shippingJson['name'] ?? '');
            $shippingJson['address'] = trim(($addr['line1'] ?? '') . (($addr['line2'] ?? '') ? ', ' . $addr['line2'] : ''));
            $shippingJson['city'] = $addr['city'] ?? ($addr['town'] ?? ($shippingJson['city'] ?? ''));
            $shippingJson['zip'] = $addr['postal_code'] ?? ($shippingJson['zip'] ?? '');
            $shippingJson['country'] = $addr['country'] ?? 'PK';
        }

        $customerJson = json_decode($order['customer_json'] ?? '{}', true) ?: [];
        $customerDetails = $session['customer_details'] ?? null;
        if ($customerDetails) {
            foreach (['name','email','phone'] as $key) {
                if (!empty($customerDetails[$key])) $customerJson[$key] = $customerDetails[$key];
            }
        }

        $u = $pdo->prepare('UPDATE orders SET payment_status=?, stripe_payment_intent_id=?, shipping_json=?, customer_json=?, shipping_cost=?, tax=?, total=?, status=?, paid_at=?, stock_reserved=0 WHERE id=?');
        $u->execute(['paid', $paymentIntent, jsonOut($shippingJson), jsonOut($customerJson), round($shipping,2), round($tax,2), round($total,2), 'processing', date('c'), $orderId]);
        $pdo->commit();

        $q = $pdo->prepare('SELECT * FROM orders WHERE id=? LIMIT 1');
        $q->execute([$orderId]);
        $fresh = $q->fetch();
        return $fresh ? orderFromRow($fresh) : null;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }
}

function releaseStripeOrderReservation(array $session): void {
    $orderId = stripeSessionOrderId($session);
    if (!$orderId) return;
    $pdo = db();
    $pdo->beginTransaction();
    try {
        $s = $pdo->prepare('SELECT * FROM orders WHERE id=? LIMIT 1 FOR UPDATE');
        $s->execute([$orderId]);
        $order = $s->fetch();
        if (!$order || (int)($order['stock_reserved'] ?? 0) !== 1) { $pdo->commit(); return; }

        $items = $pdo->prepare('SELECT product_id,qty FROM order_items WHERE order_id=?');
        $items->execute([$orderId]);
        $restore = $pdo->prepare('UPDATE products SET stock=stock+? WHERE id=?');
        foreach ($items->fetchAll() as $item) {
            if (!empty($item['product_id'])) $restore->execute([(int)$item['qty'], $item['product_id']]);
        }

        $u = $pdo->prepare('UPDATE orders SET stock_reserved=0, payment_status=?, status=? WHERE id=?');
        $u->execute(['expired', 'cancelled', $orderId]);
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }
}
