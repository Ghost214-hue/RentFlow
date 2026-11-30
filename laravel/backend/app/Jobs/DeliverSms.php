<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Enums\SmsLogStatus;
use App\Models\SmsLog;
use App\Support\TenantContext;
use Carbon\CarbonImmutable;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
use Throwable;

/**
 * Delivers one queued SMS via the HTTPS gateway and records the outcome.
 *
 * The payload is just the delivery row's id: `sms_logs` already holds the
 * recipient and message body, so the log doubles as the queue entry.
 *
 * Retries re-run this job against the SAME stored body, so a retry can never
 * send a different message from what was originally promised.
 */
class DeliverSms implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    public int $tries = 3;

    public array $backoff = [30, 120, 600];

    public function __construct(
        public readonly int $logId,
        public readonly int $ownerId,
    ) {}

    public function handle(): void
    {
        $this->withinOwner(function (): void {
            $log = SmsLog::query()->find($this->logId);

            if ($log === null || $log->status !== SmsLogStatus::Pending) {
                return;
            }

            if ($log->sent_at !== null && $log->sent_at->isFuture()) {
                $this->release($log->sent_at->diffInSeconds(now()));

                return;
            }

            $this->sendViaHttps($log);

            $log->forceFill([
                'status' => SmsLogStatus::Sent,
                'error' => null,
                'sent_at' => CarbonImmutable::now(),
            ])->save();
        });
    }

    public function failed(?Throwable $e): void
    {
        $this->withinOwner(function () use ($e): void {
            SmsLog::query()
                ->whereKey($this->logId)
                ->update([
                    'status' => SmsLogStatus::Failed->value,
                    'error' => $e?->getMessage() ?? 'SMS delivery failed after all attempts.',
                ]);
        });
    }

    private function sendViaHttps(SmsLog $log): void
    {
        $driver = (string) config('sms.driver', 'httpsms');
        $endpoint = (string) config('sms.endpoint', 'https://api.httpsms.com/v1/messages/send');
        $apiKey = (string) config('sms.api_key', '');
        $from = (string) config('sms.from', '');

        if ($apiKey === '') {
            throw new \RuntimeException('SMS API key is not configured (SMS_API_KEY or HTTPSMS_API_KEY).');
        }

        if ($endpoint === '') {
            throw new \RuntimeException('SMS endpoint is not configured (SMS_ENDPOINT).');
        }

        $toPhone = self::normalizePhoneNumber($log->to_phone);

        if ($driver === 'httpsms' || str_contains($endpoint, 'httpsms.com')) {
            if ($from === '') {
                throw new \RuntimeException('httpSMS requires a registered sender phone number in SMS_FROM (e.g. +254712345678).');
            }

            $response = Http::timeout(20)
                ->withHeaders([
                    'x-api-key' => $apiKey,
                    'Accept' => 'application/json',
                    'Content-Type' => 'application/json',
                ])
                ->post($endpoint, [
                    'from' => self::normalizePhoneNumber($from),
                    'to' => $toPhone,
                    'content' => $log->message,
                ]);
        } else {
            // Generic HTTP gateway fallback
            $response = Http::timeout(20)->post($endpoint, [
                'api_key' => $apiKey,
                'to' => $toPhone,
                'from' => $from,
                'message' => $log->message,
            ]);
        }

        if (! $response->successful()) {
            $errorMessage = $response->json('message') ?? $response->body();
            throw new \RuntimeException(
                'SMS gateway returned HTTP '.$response->status().': '.$errorMessage
            );
        }
    }

    /**
     * Normalize international phone numbers to E.164 (+254...) format.
     */
    public static function normalizePhoneNumber(string $phone, string $defaultCountryCode = '+254'): string
    {
        $cleaned = preg_replace('/[^\d+]/', '', trim($phone));
        if ($cleaned === null || $cleaned === '') {
            return '';
        }
        if (str_starts_with($cleaned, '+')) {
            return $cleaned;
        }
        if (str_starts_with($cleaned, '0')) {
            return $defaultCountryCode . substr($cleaned, 1);
        }
        if (str_starts_with($cleaned, '254')) {
            return '+' . $cleaned;
        }
        return $defaultCountryCode . $cleaned;
    }

    private function withinOwner(callable $callback): void
    {
        $previous = TenantContext::id();

        TenantContext::set($this->ownerId);

        try {
            $callback();
        } finally {
            TenantContext::set($previous);
        }
    }
}