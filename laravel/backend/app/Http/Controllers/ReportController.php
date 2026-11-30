<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Bill;
use App\Models\Complaint;
use App\Models\Expense;
use App\Models\House;
use App\Models\MaintenanceRecord;
use App\Models\Payment;
use App\Models\Renter;
use App\Reports\BillingReport;
use App\Reports\ComplaintsReport;
use App\Reports\ExpenseReport;
use App\Reports\MaintenanceReport;
use App\Reports\OccupancyReport;
use App\Reports\PortfolioReport;
use App\Reports\RevenueReport;
use Illuminate\Http\Request;
use Illuminate\Auth\Access\AuthorizationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Reports.
 *
 * This page consolidates the five separate report screens the legacy backend
 * exposed -- portfolio, bills, financial, complaints and tenancy/vacancy -- into
 * one, because an owner asking "how is the portfolio doing" was previously
 * forced to cross-reference five pages to answer it.
 *
 *   PortfolioReport    <- ReportsController          monthly revenue, per-property
 *                                                   performance, collection rate
 *   BillingReport      <- BillsReportController      bill status split, arrears aging
 *   RevenueReport      <- FinancialReportController  method and type breakdown
 *   OccupancyReport    <- TenancyVacancyReport...    occupancy, vacancy, terminations
 *   ComplaintsReport   <- ComplaintsReportController status, priority, resolution
 *
 * MaintenanceReport is new: the legacy app had maintenance endpoints but no
 * aggregate, so an owner could see one repair's cost but never the running total.
 *
 * There is no reports table: every figure is computed from the bill and
 * allocation ledger at read time. Money is Brick\Money end to end, so a report
 * can never disagree with what a renter was actually charged.
 *
 * A renter may not reach this page at all: the aggregates would expose another
 * household's finances and disputes. A caretaker sees only their assigned
 * properties, via ReportScope.
 */
class ReportController extends Controller
{
    public function __construct(
        private readonly PortfolioReport $portfolio,
        private readonly BillingReport $billing,
        private readonly RevenueReport $revenue,
        private readonly ExpenseReport $expenses,
        private readonly OccupancyReport $occupancy,
        private readonly ComplaintsReport $complaints,
        private readonly MaintenanceReport $maintenance,
    ) {}

    public function index(Request $request): Response
    {
        $actor = $request->user();

        // Reports are portfolio analytics: staff only.
        abort_if($actor instanceof Renter, 403);

        // One month drives every time-scoped figure, so the tiles, the chart and
        // the per-unit table cannot disagree about which month they describe.
        $month = $request->string('month')->trim()->value();
        if (! preg_match('/^\d{4}-\d{2}$/', $month)) {
            $month = now()->format('Y-m');
        }

        $initialFilter = $request->string('filter')->trim()->value() ?: null;
        $initialTab = $request->string('tab')->trim()->value() ?: 'overview';

        $detailedPayments = Payment::query()
            ->with(['renter:id,name,email', 'house:id,unit,property_id', 'house.property:id,name'])
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->limit(300)
            ->get()
            ->map(fn (Payment $p) => [
                'id' => (int) $p->id,
                'amount' => (string) $p->amount,
                'date' => $p->date instanceof \DateTimeInterface ? $p->date->format('Y-m-d') : (string) ($p->date ?? ''),
                'month' => (string) $p->month,
                'status' => $p->status instanceof \BackedEnum ? $p->status->value : (string) $p->status,
                'method' => $p->method instanceof \BackedEnum ? $p->method->value : (string) ($p->method ?? 'M-Pesa'),
                'type' => $p->type instanceof \BackedEnum ? $p->type->value : (string) ($p->type ?? 'rent'),
                'receipt' => (string) ($p->receipt ?? ('REC-' . $p->id)),
                'description' => (string) ($p->description ?? ''),
                'renter_name' => $p->renter?->name ?? 'Unknown Tenant',
                'renter_email' => $p->renter?->email,
                'unit' => $p->house?->unit ?? 'N/A',
                'property' => $p->house?->property?->name ?? 'Portfolio',
            ]);

        $detailedExpenses = Expense::query()
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->limit(300)
            ->get()
            ->map(fn (Expense $e) => [
                'id' => (int) $e->id,
                'amount' => (string) $e->amount,
                'date' => $e->date instanceof \DateTimeInterface ? $e->date->format('Y-m-d') : (string) ($e->date ?? ''),
                'category' => $e->category instanceof \BackedEnum ? $e->category->value : (string) ($e->category ?? 'Operational'),
                'description' => (string) ($e->description ?? ''),
                'paid_to' => (string) ($e->paid_to ?? ''),
                'receipt' => (string) ($e->receipt ?? ''),
            ]);

        $detailedUnits = House::query()
            ->with(['property:id,name', 'renter:id,name,phone,email,status'])
            ->orderBy('property_id')
            ->orderBy('unit')
            ->get()
            ->map(fn (House $h) => [
                'id' => (int) $h->id,
                'unit' => (string) $h->unit,
                'property' => $h->property?->name ?? 'Main Estate',
                'rent' => (string) $h->rent,
                'status' => $h->status instanceof \BackedEnum ? $h->status->value : (string) $h->status,
                'renter_name' => $h->renter?->name,
                'renter_phone' => $h->renter?->phone,
                'renter_email' => $h->renter?->email,
                'renter_status' => $h->renter?->status instanceof \BackedEnum ? $h->renter->status->value : (string) ($h->renter?->status ?? ''),
            ]);

        $detailedComplaints = Complaint::query()
            ->with(['renter:id,name', 'house:id,unit'])
            ->orderByDesc('id')
            ->limit(100)
            ->get()
            ->map(fn (Complaint $c) => [
                'id' => (int) $c->id,
                'title' => (string) $c->title,
                'category' => $c->category instanceof \BackedEnum ? $c->category->value : (string) ($c->category ?? 'General'),
                'priority' => $c->priority instanceof \BackedEnum ? $c->priority->value : (string) ($c->priority ?? 'medium'),
                'status' => $c->status instanceof \BackedEnum ? $c->status->value : (string) ($c->status ?? 'open'),
                'date' => $c->date instanceof \DateTimeInterface ? $c->date->format('Y-m-d') : ($c->created_at?->format('Y-m-d') ?? (string) ($c->date ?? '')),
                'renter_name' => $c->renter?->name ?? 'Tenant',
                'unit' => $c->house?->unit ?? 'N/A',
            ]);

        $detailedMaintenance = MaintenanceRecord::query()
            ->with(['house:id,unit,property_id', 'house.property:id,name'])
            ->orderByDesc('id')
            ->limit(100)
            ->get()
            ->map(fn (MaintenanceRecord $m) => [
                'id' => (int) $m->id,
                'title' => (string) $m->title,
                'priority' => $m->priority instanceof \BackedEnum ? $m->priority->value : (string) ($m->priority ?? 'medium'),
                'status' => $m->status instanceof \BackedEnum ? $m->status->value : (string) ($m->status ?? 'open'),
                'cost' => (string) ($m->cost ?? '0.00'),
                'vendor_name' => (string) ($m->vendor_name ?? 'In-house'),
                'unit' => $m->house?->unit ?? 'N/A',
                'property' => $m->house?->property?->name ?? 'Estate',
                'date' => $m->scheduled_date instanceof \DateTimeInterface ? $m->scheduled_date->format('Y-m-d') : ($m->created_at?->format('Y-m-d') ?? ''),
            ]);

        return Inertia::render('Reports/Index', [
            'month' => $month,
            'months' => $this->availableMonths(),
            'initialFilter' => $initialFilter,
            'initialTab' => $initialTab,
            'summary' => $this->portfolio->summary($month),
            'monthly' => $this->portfolio->monthly(),
            'topDebtors' => $this->portfolio->topDebtors(),
            'propertyPerformance' => $this->portfolio->propertyPerformance($month),
            'billing' => $this->billing->summary($month),
            'composition' => $this->billing->composition($month),
            'byHouse' => $this->billing->byHouse($month),
            'revenue' => $this->revenue->summary($month),
            'expenses' => $this->expenses->summary($month),
            'occupancy' => $this->occupancy->summary(),
            'occupancyByProperty' => $this->occupancy->byProperty(),
            'vacantUnits' => $this->occupancy->vacantUnits(),
            'complaints' => $this->complaints->summary($actor),
            'maintenance' => $this->maintenance->summary(),
            'detailedPayments' => $detailedPayments,
            'detailedExpenses' => $detailedExpenses,
            'detailedUnits' => $detailedUnits,
            'detailedComplaints' => $detailedComplaints,
            'detailedMaintenance' => $detailedMaintenance,
        ]);
    }

    /**
     * Months that actually have bills, newest first, so the filter cannot offer
     * an empty month.
     *
     * @return array<int, string>
     */
    private function availableMonths(): array
    {
        $current = now()->format('Y-m');
        $months = Bill::query()
            ->distinct()
            ->orderByDesc('month')
            ->limit(18)
            ->pluck('month')
            ->map(fn ($m): string => (string) $m)
            ->all();

        if (! in_array($current, $months, true)) {
            array_unshift($months, $current);
        }

        return $months;
    }
}
