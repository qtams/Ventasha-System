<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AuditLogController extends Controller
{
    /** Newest first, 25 a page. people: everyone who has a line, for the filter. last_id: see clear(). */
    public function index(Request $request)
    {
        $page = $this->filtered($request)->latest('id')->paginate(25);

        return [
            'logs' => $page->items(),
            'page' => $page->currentPage(),
            'last_page' => $page->lastPage(),
            'total' => $page->total(),
            'last_id' => (int) AuditLog::max('id'),
            'people' => AuditLog::whereNotNull('user_id')->selectRaw('user_id as id, max(user_name) as name')->groupBy('user_id')->orderBy('name')->get(),
        ];
    }

    /** Deleting leaves a new line that says who did it, so nobody can hide something unnoticed. */
    public function destroy(AuditLog $log)
    {
        DB::transaction(function () use ($log) {
            $log->delete();
            AuditLog::record('log.deleted', "$log->user_name, $log->action, {$log->created_at->format('M j, Y, g:i A')}", $log->code);
        });

        return response()->noContent();
    }

    /** Clears every line that matches the filters, up to last_id: lines added after the person looked are kept. */
    public function clear(Request $request)
    {
        $lastId = $request->validate(['last_id' => ['required', 'integer']])['last_id'];

        return DB::transaction(function () use ($request, $lastId) {
            $deleted = $this->filtered($request)->where('id', '<=', $lastId)->delete();
            if ($deleted) {
                AuditLog::record('log.cleared', $deleted === 1 ? '1 line' : "$deleted lines");
            }

            return ['deleted' => $deleted];
        });
    }

    private function filtered(Request $request)
    {
        $data = $request->validate([
            'group' => ['nullable', Rule::in(array_keys(AuditLog::GROUPS))],
            'user_id' => ['nullable', 'integer'],
            'date' => ['nullable', 'date_format:Y-m-d'],
            'search' => ['nullable', 'string', 'max:48'],
        ]);

        return AuditLog::query()
            ->when($data['group'] ?? null, fn ($q, $group) => $q->whereIn('action', AuditLog::GROUPS[$group]))
            ->when($data['user_id'] ?? null, fn ($q, $id) => $q->where('user_id', $id))
            ->when($data['date'] ?? null, fn ($q) => $q->whereBetween('created_at', [$request->date('date')->startOfDay(), $request->date('date')->endOfDay()]))
            ->when($data['search'] ?? null, fn ($q, $text) => $q->where('code', 'like', '%'.preg_replace('/[^a-z0-9]/i', '', $text).'%'));
    }
}
