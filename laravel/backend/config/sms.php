<?php

declare(strict_types=1);

return [

    /*
    |--------------------------------------------------------------------------
    | SMS Gateway Configuration (httpSMS & HTTPS API)
    |--------------------------------------------------------------------------
    |
    | httpSMS connects your Android phone as an SMS gateway.
    | API documentation: https://httpsms.com/docs
    |
    | - driver: 'httpsms' (default) or 'generic'
    | - endpoint: https://api.httpsms.com/v1/messages/send
    | - api_key: Your API Key from httpsms.com/dashboard/settings
    | - from: Your SIM card phone number registered in httpSMS app (e.g. +254712345678)
    |
    */

    'driver' => env('SMS_DRIVER', 'httpsms'),

    'endpoint' => env('SMS_ENDPOINT', 'https://api.httpsms.com/v1/messages/send'),

    'api_key' => env('SMS_API_KEY', env('HTTPSMS_API_KEY', '')),

    'from' => env('SMS_FROM', env('HTTPSMS_FROM', env('SMS_SENDER_ID', ''))),

];
