<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Jobs\DeliverSms;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;

class SendTestSms extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'sms:test 
                            {phone : The recipient phone number (e.g. 0712345678 or +254712345678)}
                            {--message= : Custom SMS content to send (defaults to RentFlow test message)}
                            {--from= : Custom sender phone registered in httpSMS (overrides SMS_FROM)}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send a test SMS via httpSMS gateway to verify API configuration and delivery';

    public function handle(): int
    {
        $rawPhone = (string) $this->argument('phone');
        $toPhone = DeliverSms::normalizePhoneNumber($rawPhone);
        $message = (string) ($this->option('message') ?: 'RentFlow SMS Test: Hello! Your httpSMS integration is configured and working successfully.');

        $endpoint = (string) config('sms.endpoint', 'https://api.httpsms.com/v1/messages/send');
        $apiKey = (string) config('sms.api_key', '');
        $fromPhone = (string) ($this->option('from') ?: config('sms.from', ''));

        $this->components->info('--- httpSMS Test Diagnostics ---');
        $this->line("Endpoint: <comment>{$endpoint}</comment>");
        $this->line('API Key:  <comment>' . ($apiKey ? substr($apiKey, 0, 6) . '...' . substr($apiKey, -4) : '<fg=red>NOT CONFIGURED</>') . '</comment>');
        $this->line("From:     <comment>" . ($fromPhone ? DeliverSms::normalizePhoneNumber($fromPhone) : '<fg=red>NOT CONFIGURED</>') . "</comment>");
        $this->line("To:       <comment>{$toPhone}</comment> (normalized from: {$rawPhone})");
        $this->line("Message:  <comment>{$message}</comment>");
        $this->newLine();

        if (empty($apiKey)) {
            $this->components->error('Missing SMS_API_KEY. Please add SMS_API_KEY=your_key in laravel/backend/.env');
            return Command::FAILURE;
        }

        if (empty($fromPhone)) {
            $this->components->error('Missing SMS_FROM. Please set your registered Android SIM number (e.g. SMS_FROM=+2547XXXXXXXX) in laravel/backend/.env');
            return Command::FAILURE;
        }

        if (empty($toPhone)) {
            $this->components->error('Invalid recipient phone number.');
            return Command::FAILURE;
        }

        $this->components->task('Sending SMS via httpSMS API', function () use ($endpoint, $apiKey, $fromPhone, $toPhone, $message, &$response) {
            $response = Http::timeout(20)
                ->withHeaders([
                    'x-api-key' => $apiKey,
                    'Accept' => 'application/json',
                    'Content-Type' => 'application/json',
                ])
                ->post($endpoint, [
                    'from' => DeliverSms::normalizePhoneNumber($fromPhone),
                    'to' => $toPhone,
                    'content' => $message,
                ]);

            return $response->successful();
        });

        if (isset($response) && $response->successful()) {
            $data = $response->json();
            $msgId = $data['data']['id'] ?? $data['id'] ?? 'N/A';
            $status = $data['status'] ?? 'success';

            $this->components->info("SMS successfully accepted by httpSMS!");
            $this->table(
                ['Field', 'Value'],
                [
                    ['Status', $status],
                    ['Message ID', $msgId],
                    ['From Phone', DeliverSms::normalizePhoneNumber($fromPhone)],
                    ['To Phone', $toPhone],
                    ['HTTP Code', $response->status()],
                ]
            );
            $this->comment('Your Android phone with the httpSMS app will now dispatch the message.');
            return Command::SUCCESS;
        }

        $status = isset($response) ? $response->status() : 0;
        $body = isset($response) ? ($response->json('message') ?? $response->body()) : 'No response from server';

        $this->components->error("Failed to send SMS (HTTP {$status})");
        $this->line("<fg=red>Gateway Response:</> {$body}");
        $this->newLine();
        $this->comment('Common causes:');
        $this->comment(' 1. Invalid API Key (check SMS_API_KEY in .env)');
        $this->comment(' 2. The SMS_FROM phone number does not match any SIM card linked in your httpSMS app');
        $this->comment(' 3. Phone number is missing the country code (e.g. must be +254...)');
        $this->comment(' 4. The phone running httpSMS is offline or out of mobile airtime/SMS units');

        return Command::FAILURE;
    }
}
