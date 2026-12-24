<?php
/**
 * Crease Edits — Stripe Test Mode settings.
 *
 * Put your TEST secret key and webhook signing secret here, or define the
 * same names as environment variables in Hostinger. Never expose these in JS.
 */
define('STRIPE_SECRET_KEY', getenv('STRIPE_SECRET_KEY') ?: 'sk_test_REPLACE_ME');
define('STRIPE_WEBHOOK_SECRET', getenv('STRIPE_WEBHOOK_SECRET') ?: 'whsec_REPLACE_ME');
define('STRIPE_CURRENCY', 'pkr');
