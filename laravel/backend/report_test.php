<?php
require __DIR__.'/vendor/autoload.php';
use App\Reports\BillingReport;
use App\Reports\ReportScope;
$report = new BillingReport(new ReportScope());
print_r($report->summary('2026-11'));
?>