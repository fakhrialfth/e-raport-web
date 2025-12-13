<?php

namespace App\Http\Controllers\Traits;

use Illuminate\Http\Request;

trait HasSchoolScope
{
    /**
     * Get the current school ID from request or session
     */
    protected function getCurrentSchoolId(Request $request): ?int
    {
        return $request->input('current_school_id') ?? session('current_school_id');
    }

    /**
     * Apply school scope to query
     */
    protected function applySchoolScope($query, Request $request)
    {
        $schoolId = $this->getCurrentSchoolId($request);

        if ($schoolId) {
            $query->where('school_id', $schoolId);
        }

        return $query;
    }

    /**
     * Get data with school scope
     */
    protected function withSchoolScope($modelClass, Request $request)
    {
        $schoolId = $this->getCurrentSchoolId($request);

        if ($schoolId) {
            return $modelClass::where('school_id', $schoolId);
        }

        return $modelClass::query();
    }

    /**
     * Create data with school scope
     */
    protected function createWithSchool(Request $request, array $data)
    {
        $schoolId = $this->getCurrentSchoolId($request);

        if ($schoolId) {
            $data['school_id'] = $schoolId;
        }

        return $data;
    }

    /**
     * Validate school access
     */
    protected function validateSchoolAccess($resource, Request $request): bool
    {
        $schoolId = $this->getCurrentSchoolId($request);

        if (!$schoolId || !$resource) {
            return false;
        }

        return $resource->school_id == $schoolId;
    }
}