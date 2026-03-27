'use client';

import { useState } from 'react';
import StageBadge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Business, NextSteps } from '@/types';
import { formatDate, isTerminal } from '@/lib/utils';
import BusinessDetailModal from './BusinessDetailModal';
import UpdateBusinessModal from './UpdateBusinessModal';
import ProgressModal from './ProgressModal';
import { getBusiness } from '@/lib/api';
import { useToast } from '../ui/Toast';

interface Props {
  businesses: Business[];
  onUpdated: (b: Business) => void;
  sortKey: string;
  sortDir: 'asc' | 'desc';
  onSort: (key: string) => void;
}

function Th({ label, sortKey, current, dir, onSort }: {
  label: string; sortKey: string; current: string; dir: 'asc' | 'desc'; onSort: (k: string) => void;
}) {
  const active = current === sortKey;
  return (
    <th
      className="px-4 py-3 text-left text-xs font-semibold text-clay uppercase tracking-wider cursor-pointer select-none hover:text-bark transition-colors whitespace-nowrap"
      onClick={() => onSort(sortKey)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        <span className="text-sand-dark">
          {active ? (dir === 'asc' ? '↑' : '↓') : '↕'}
        </span>
      </span>
    </th>
  );
}

export default function BusinessTable({ businesses, onUpdated, sortKey, sortDir, onSort }: Props) {
  const [detailBiz, setDetailBiz] = useState<Business | null>(null);
  const [detailNextSteps, setDetailNextSteps] = useState<NextSteps | null>(null);
  const [editBiz, setEditBiz] = useState<Business | null>(null);
  const [progressBiz, setProgressBiz] = useState<{ biz: Business; nextSteps: NextSteps } | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const { toast } = useToast();

  async function openDetail(b: Business) {
    setLoadingId(b.id);
    try {
      const res = await getBusiness(b.id);
      if (res.data && res.nextSteps) {
        setDetailBiz(res.data);
        setDetailNextSteps(res.nextSteps);
      }
    } catch {
      toast('Failed to load business detail', 'error');
    } finally {
      setLoadingId(null);
    }
  }

  async function openProgress(b: Business) {
    setLoadingId(b.id + '-prog');
    try {
      const res = await getBusiness(b.id);
      if (res.data && res.nextSteps) {
        setProgressBiz({ biz: res.data, nextSteps: res.nextSteps });
      }
    } catch {
      toast('Failed to load business', 'error');
    } finally {
      setLoadingId(null);
    }
  }

  if (businesses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-14 h-14 rounded-full bg-sand flex items-center justify-center mb-4">
          <svg className="w-7 h-7 text-clay" viewBox="0 0 24 24" fill="none">
            <path d="M19 21H5a2 2 0 01-2-2V7l5-4h11a2 2 0 012 2v14a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M3 7h18M9 3v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
        <p className="text-sm font-medium text-bark">No businesses found</p>
        <p className="text-xs text-clay mt-1">Try adjusting your filters or create a new business.</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto rounded-xl border border-sand-dark">
        <table className="w-full text-sm">
          <thead className="bg-pampas border-b border-sand-dark">
            <tr>
              <Th label="FEIN" sortKey="fein" current={sortKey} dir={sortDir} onSort={onSort} />
              <Th label="Name" sortKey="name" current={sortKey} dir={sortDir} onSort={onSort} />
              <Th label="Industry" sortKey="industry" current={sortKey} dir={sortDir} onSort={onSort} />
              <Th label="Stage" sortKey="stage" current={sortKey} dir={sortDir} onSort={onSort} />
              <Th label="Updated" sortKey="updatedAt" current={sortKey} dir={sortDir} onSort={onSort} />
              <th className="px-4 py-3 text-right text-xs font-semibold text-clay uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand-dark bg-white">
            {businesses.map((b) => (
              <tr key={b.id} className="hover:bg-pampas transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-bark whitespace-nowrap">{b.fein}</td>
                <td className="px-4 py-3 font-medium text-bark whitespace-nowrap max-w-[180px] truncate">{b.name}</td>
                <td className="px-4 py-3 text-clay capitalize whitespace-nowrap">{b.industry ?? <span className="text-clay/50 text-xs">—</span>}</td>
                <td className="px-4 py-3 whitespace-nowrap"><StageBadge stage={b.stage} size="sm" /></td>
                <td className="px-4 py-3 text-xs text-clay whitespace-nowrap">{formatDate(b.updatedAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openDetail(b)}
                      loading={loadingId === b.id}
                    >
                      View
                    </Button>
                    {(!b.industry || !b.contact) && (
                      <Button variant="ghost" size="sm" onClick={() => setEditBiz(b)}>
                        Edit
                      </Button>
                    )}
                    {!isTerminal(b.stage) && (
                      <Button
                        size="sm"
                        onClick={() => openProgress(b)}
                        loading={loadingId === b.id + '-prog'}
                      >
                        Progress
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {detailBiz && detailNextSteps && (
        <BusinessDetailModal
          open
          onClose={() => { setDetailBiz(null); setDetailNextSteps(null); }}
          business={detailBiz}
          nextSteps={detailNextSteps}
          onUpdated={(b) => { setDetailBiz(b); onUpdated(b); }}
        />
      )}

      {editBiz && (
        <UpdateBusinessModal
          open
          onClose={() => setEditBiz(null)}
          business={editBiz}
          onUpdated={(b) => { setEditBiz(null); onUpdated(b); }}
        />
      )}

      {progressBiz && (
        <ProgressModal
          open
          onClose={() => setProgressBiz(null)}
          business={progressBiz.biz}
          nextSteps={progressBiz.nextSteps}
          onProgressed={(b) => { setProgressBiz(null); onUpdated(b); }}
        />
      )}
    </>
  );
}
