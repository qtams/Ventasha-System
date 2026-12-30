<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/** Who did what, and when. Lines never change. Admins can delete them, which adds a line itself. */
#[Fillable(['user_id', 'user_name', 'action', 'about', 'code', 'scan_id'])]
#[Hidden(['scan_id'])]
class AuditLog extends Model
{
    public const UPDATED_AT = null;

    /** The filters of the Activity page. "refused" also counts as a scan. */
    public const GROUPS = [
        'scans' => ['scan.enter', 'scan.leave', 'scan.enter.refused', 'scan.leave.refused'],
        'refused' => ['scan.enter.refused', 'scan.leave.refused'],
        'changes' => ['sale.created', 'sale.deleted', 'wristbands.printed', 'wristbands.deleted', 'rate.created', 'rate.updated', 'rate.deleted', 'user.created', 'user.updated', 'user.deleted', 'profile.updated', 'log.deleted', 'log.cleared'],
        'access' => ['login', 'login.failed', 'logout'],
    ];

    /** $by: only when nobody is signed in yet. */
    public static function record(string $action, string $about, ?string $code = null, ?User $by = null): void
    {
        $by ??= request()->user();
        static::create(['user_id' => $by?->id, 'user_name' => $by?->name ?? 'Unknown', 'action' => $action, 'about' => Str::limit($about, 240), 'code' => $code, 'scan_id' => $code ? request()->input('scan_id') : null]);
    }
}
