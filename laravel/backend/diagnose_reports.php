<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$billsWithDupes = \Illuminate\Support\Facades\DB::table('bill_items')
    ->selectRaw('bill_id, count(*) as cnt')
    ->groupBy('bill_id')
    ->having('cnt', '>', 1)
    ->pluck('bill_id');

echo "Total bills with duplicate items: " . $billsWithDupes->count() . "\n";

$itemsForDupes = \Illuminate\Support\Facades\DB::table('bill_items')
    ->whereIn('bill_id', $billsWithDupes)
    ->get()
    ->groupBy('bill_id');

$allocsByItem = \Illuminate\Support\Facades\DB::table('payment_allocations')
    ->whereIn('bill_item_id', $itemsForDupes->flatten()->pluck('id'))
    ->get()
    ->groupBy('bill_item_id');

$summary = [
    'both_have_allocs' => 0,
    'only_null_has_allocs' => 0,
    'only_real_has_allocs' => 0,
    'neither_has_allocs' => 0,
];

foreach ($itemsForDupes as $billId => $items) {
    $nullItems = $items->whereNull('owner_id');
    $realItems = $items->whereNotNull('owner_id');

    $nullAllocs = $nullItems->flatMap(fn ($i) => $allocsByItem[$i->id] ?? collect())->count();
    $realAllocs = $realItems->flatMap(fn ($i) => $allocsByItem[$i->id] ?? collect())->count();

    if ($nullAllocs > 0 && $realAllocs > 0) {
        $summary['both_have_allocs']++;
        echo "Bill {$billId}: Both have allocs (null: {$nullAllocs}, real: {$realAllocs})\n";
    } elseif ($nullAllocs > 0) {
        $summary['only_null_has_allocs']++;
    } elseif ($realAllocs > 0) {
        $summary['only_real_has_allocs']++;
    } else {
        $summary['neither_has_allocs']++;
    }
}

echo "Summary:\n" . json_encode($summary, JSON_PRETTY_PRINT) . "\n";
