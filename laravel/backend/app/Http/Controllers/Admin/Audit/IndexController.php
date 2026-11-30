<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\Audit;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class IndexController extends Controller
{
    public function __invoke(Request $request): Response
    {
        // Build query
        $query = AuditLog::query();
        
        // Filter by action
        if ($request->filled('action')) {
            $query->where('action', $request->string('action'));
        }
        
        // Filter by actor type
        if ($request->filled('actor')) {
            $query->where('actor_type', $request->string('actor'));
        }
        
        // Filter by date range
        if ($request->filled('from_date')) {
            $query->where('created_at', '>=', $request->string('from_date'));
        }
        if ($request->filled('to_date')) {
            $query->where('created_at', '<=', $request->string('to_date') . ' 23:59:59');
        }
        
        // Count total
        $total = $query->count();
        
        // Paginate
        $logs = $query->latest('id')
            ->paginate($request->integer('per_page', 25))
            ->withQueryString();
        
        return Inertia::render('Admin/Audit/Index', [
            'logs' => [
                'data' => $logs->map(fn ($log) => [
                    'id' => (int) $log->id,
                    'action' => (string) $log->action,
                    'actor_type' => (string) $log->actor_type,
                    'actor_id' => $log->actor_id ? (int) $log->actor_id : null,
                    'subject_type' => $log->subject_type,
                    'subject_id' => $log->subject_id ? (int) $log->subject_id : null,
                    'ip_address' => $log->ip_address,
                    'description' => (string) ($log->reason ?? ''),
                    'created_at' => $log->created_at?->toIso8601String(),
                ])->values()->all(),
                'links' => [
                    'first' => $logs->url(1),
                    'last' => $logs->url($logs->lastPage()),
                    'prev' => $logs->previousPageUrl(),
                    'next' => $logs->nextPageUrl(),
                ],
                'meta' => [
                    'current_page' => $logs->currentPage(),
                    'from' => $logs->firstItem(),
                    'last_page' => $logs->lastPage(),
                    'per_page' => $logs->perPage(),
                    'to' => $logs->lastItem(),
                    'total' => $logs->total(),
                ],
            ],
            'total' => $total,
            'filters' => $request->only(['action', 'actor', 'from_date', 'to_date']),
        ]);
    }
}
