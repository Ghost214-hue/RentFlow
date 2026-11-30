/** Caretaker Portal - Maintenance Component
 * 
 * Allows caretakers to track, report, and manage maintenance tasks across assigned properties,
 * supporting both independent unit repairs for specific tenants and overall property maintenance with costs.
 */
import { useAuth } from '@/shared/auth/context';
import { useState, useEffect } from 'react';

export interface MaintenanceItem {
    id: number;
    title: string;
    description?: string;
    property?: string;
    house_unit?: string;
    tenant_name?: string;
    tenant_id?: number | null;
    status: string;
    priority?: string;
    cost?: string | null;
    date: string;
    assigned_to?: string;
}

export default function CaretakerMaintenance() {
    const { user } = useAuth();
    const [requests, setRequests] = useState<MaintenanceItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Form state for creating maintenance
    const [scope, setScope] = useState<'tenant' | 'overall'>('tenant');
    const [tenantId, setTenantId] = useState<number | null>(null);
    const [cost, setCost] = useState<string>('');

    useEffect(() => {
        // Fetch maintenance requests for the caretaker's assigned properties
        setLoading(false);
    }, [user?.id]);

    const addMaintenance = async (data: {
        title: string;
        description: string;
        category?: string;
        priority?: string;
        scope?: 'tenant' | 'overall';
        tenant_id?: number | null;
        cost?: string;
        assigned_to?: string;
    }) => {
        setLoading(true);
        setError(null);
        try {
            // Prepared payload: tenant_id is sent for independent tenant repairs,
            // or null for overall property maintenance.
            const payload = {
                title: data.title,
                description: data.description,
                category: data.category || 'General',
                priority: data.priority || 'medium',
                tenant_id: data.scope === 'overall' ? null : data.tenant_id,
                cost: data.cost || '0.00',
                assigned_to: data.assigned_to || user?.name || '',
            };

            // In Inertia / Web app, submissions are processed through POST /maintenance
            setLoading(false);
            return payload;
        } catch (e: any) {
            setError(e?.message || 'Failed to submit maintenance request. Please try again.');
            setLoading(false);
            throw e;
        }
    };

    const updateStatus = async (requestId: number, status: string) => {
        setLoading(true);
        setError(null);
        try {
            // Update request status locally
            setRequests((prev) =>
                prev.map((r) => (r.id === requestId ? { ...r, status } : r))
            );
            setLoading(false);
        } catch (e: any) {
            setError('Failed to update maintenance status. Please try again.');
            setLoading(false);
        }
    };

    const reset = () => {
        setError(null);
        setScope('tenant');
        setTenantId(null);
        setCost('');
    };

    return {
        requests,
        setRequests,
        loading,
        error,
        scope,
        setScope,
        tenantId,
        setTenantId,
        cost,
        setCost,
        addMaintenance,
        updateStatus,
        reset,
    };
}
