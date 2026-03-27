'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import Button from '@/components/ui/Button';
import Select from '@/components/ui/Select';
import BusinessTable from '@/components/businesses/BusinessTable';
import CreateBusinessModal from '@/components/businesses/CreateBusinessModal';
import { listBusinesses } from '@/lib/api';
import { Business, WORKFLOW_STAGES, WorkflowStage } from '@/types';

type SortKey = 'name' | 'fein' | 'industry' | 'stage' | 'updatedAt';

export default function BusinessesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<WorkflowStage | ''>('');
  const [sortKey, setSortKey] = useState<SortKey>('updatedAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [showCreate, setShowCreate] = useState(false);

  const fetchBusinesses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listBusinesses({ stage: stageFilter || undefined, limit: 200 });
      setBusinesses(res.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load businesses');
    } finally {
      setLoading(false);
    }
  }, [stageFilter]);

  useEffect(() => { fetchBusinesses(); }, [fetchBusinesses]);

  function handleSort(key: string) {
    if (key === sortKey) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key as SortKey); setSortDir('asc'); }
  }

  function handleUpdated(updated: Business) {
    setBusinesses((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
  }

  const filtered = useMemo(() => {
    let list = [...businesses];
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (b) => b.fein.includes(q) || b.name.toLowerCase().includes(q),
      );
    }
    list.sort((a, b) => {
      const av = (a[sortKey as keyof Business] ?? '') as string;
      const bv = (b[sortKey as keyof Business] ?? '') as string;
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
    return list;
  }, [businesses, search, sortKey, sortDir]);

  return (
    <div className="flex flex-col gap-6">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-onyx tracking-tight">Businesses</h1>
          <p className="text-sm text-clay mt-0.5">
            {loading ? 'Loading…' : `${filtered.length} of ${businesses.length} business${businesses.length !== 1 ? 'es' : ''}`}
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
            <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          New Business
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-clay" viewBox="0 0 16 16" fill="none">
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.3"/>
            <path d="M10.5 10.5l3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
          <input
            type="text"
            placeholder="Search by FEIN or name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-sand-dark bg-white pl-9 pr-3 py-2 text-sm text-bark placeholder-clay focus:outline-none focus:ring-2 focus:ring-terracotta focus:border-terracotta hover:border-clay transition-colors"
          />
        </div>
        <div className="w-52">
          <Select
            placeholder="All stages"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as WorkflowStage | '')}
            options={WORKFLOW_STAGES.map((s) => ({ value: s, label: s }))}
          />
        </div>
        {(search || stageFilter) && (
          <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setStageFilter(''); }}>
            Clear
          </Button>
        )}
      </div>

      {/* Stats row */}
      {!loading && businesses.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {WORKFLOW_STAGES.map((s) => {
            const count = businesses.filter((b) => b.stage === s).length;
            return (
              <button
                key={s}
                onClick={() => setStageFilter(stageFilter === s ? '' : s)}
                className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                  stageFilter === s
                    ? 'bg-terracotta border-terracotta text-white shadow-sm'
                    : 'bg-white border-sand-dark hover:border-clay hover:shadow-card'
                }`}
              >
                <p className={`text-lg font-bold ${stageFilter === s ? 'text-white' : 'text-onyx'}`}>{count}</p>
                <p className={`text-xs mt-0.5 leading-tight ${stageFilter === s ? 'text-white/80' : 'text-clay'}`}>{s}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Content */}
      {error ? (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-4 text-sm text-red-700 flex items-center gap-2">
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.3"/>
            <path d="M8 5v3M8 10.5v.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
          {error}
          <button className="ml-auto text-xs underline" onClick={fetchBusinesses}>Retry</button>
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center py-20">
          <svg className="animate-spin w-6 h-6 text-clay" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
          </svg>
        </div>
      ) : (
        <BusinessTable
          businesses={filtered}
          onUpdated={handleUpdated}
          sortKey={sortKey}
          sortDir={sortDir}
          onSort={handleSort}
        />
      )}

      <CreateBusinessModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={(b) => { setBusinesses((prev) => [b, ...prev]); }}
      />
    </div>
  );
}
