'use client';

import { useState, FormEvent } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { updateBusiness } from '@/lib/api';
import { Business, INDUSTRIES } from '@/types';

interface Props {
  open: boolean;
  onClose: () => void;
  business: Business;
  onUpdated: (b: Business) => void;
}

interface Errors { industry?: string; contactName?: string; contactPhone?: string; api?: string }

export default function UpdateBusinessModal({ open, onClose, business, onUpdated }: Props) {
  const [industry, setIndustry] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const canSetIndustry = !business.industry;
  const canSetContact = !business.contact;
  const nothingEditable = !canSetIndustry && !canSetContact;

  function validate(): boolean {
    const next: Errors = {};
    if (contactPhone && contactPhone.trim().length < 10)
      next.contactPhone = 'Phone must be at least 10 characters';
    if (contactPhone && !/^[\d\s\-()+]+$/.test(contactPhone.trim()))
      next.contactPhone = 'Phone may only contain digits, spaces, -, (, ), +';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const body: Parameters<typeof updateBusiness>[1] = {};
      if (canSetIndustry && industry) body.industry = industry as Business['industry'];
      if (canSetContact && (contactName.trim() || contactPhone.trim())) {
        body.contact = { name: contactName.trim(), phone: contactPhone.trim() };
      }
      if (!Object.keys(body).length) {
        setErrors({ api: 'No changes to save' });
        return;
      }
      const res = await updateBusiness(business.id, body);
      if (!res.success || !res.data) {
        setErrors({ api: res.error ?? 'Update failed' });
        return;
      }
      toast('Business updated');
      onUpdated(res.data);
      onClose();
    } catch (err) {
      setErrors({ api: err instanceof Error ? err.message : 'Unexpected error' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Update Business" description={`Editing: ${business.name}`} size="md">
      {nothingEditable ? (
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
          All fields have been set. Immutable fields cannot be changed after they are set.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {canSetIndustry ? (
            <Select
              label="Industry"
              placeholder="Select industry"
              value={industry}
              onChange={(e) => { setIndustry(e.target.value); setErrors((er) => ({ ...er, industry: undefined })); }}
              options={INDUSTRIES.map((i) => ({ value: i, label: i.charAt(0).toUpperCase() + i.slice(1) }))}
              error={errors.industry}
            />
          ) : (
            <div className="flex items-center gap-2 rounded-lg bg-pampas border border-sand-dark px-3 py-2.5">
              <svg className="w-4 h-4 text-clay" viewBox="0 0 16 16" fill="none">
                <rect x="3" y="7" width="10" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M5 7V5a3 3 0 016 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <span className="text-sm text-clay">Industry: <span className="font-medium text-bark">{business.industry}</span> (locked)</span>
            </div>
          )}

          {canSetContact ? (
            <div>
              <p className="text-xs font-medium text-bark mb-2">Contact</p>
              <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-pampas border border-sand-dark">
                <Input label="Contact Name" placeholder="Jane Doe" value={contactName} onChange={(e) => setContactName(e.target.value)} error={errors.contactName} />
                <Input label="Contact Phone" placeholder="+1 (555) 123-4567" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} error={errors.contactPhone} />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-lg bg-pampas border border-sand-dark px-3 py-2.5">
              <svg className="w-4 h-4 text-clay" viewBox="0 0 16 16" fill="none">
                <rect x="3" y="7" width="10" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M5 7V5a3 3 0 016 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <span className="text-sm text-clay">Contact: <span className="font-medium text-bark">{business.contact?.name}</span> (locked)</span>
            </div>
          )}

          {errors.api && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2.5 text-sm text-red-700">{errors.api}</div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={loading}>Save Changes</Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
