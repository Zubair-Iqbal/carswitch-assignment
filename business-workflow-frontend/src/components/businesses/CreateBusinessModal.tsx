'use client';

import { useState, FormEvent } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { createBusiness } from '@/lib/api';
import { Business, INDUSTRIES } from '@/types';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: (b: Business) => void;
}

interface FormState {
  fein: string;
  name: string;
  industry: string;
  contactName: string;
  contactPhone: string;
}

interface Errors {
  fein?: string;
  name?: string;
  contactPhone?: string;
  api?: string;
}

const initialForm: FormState = { fein: '', name: '', industry: '', contactName: '', contactPhone: '' };

export default function CreateBusinessModal({ open, onClose, onCreated }: Props) {
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  function set(field: keyof FormState, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined, api: undefined }));
  }

  function validate(): boolean {
    const next: Errors = {};
    if (!form.fein.trim()) next.fein = 'FEIN is required';
    else if (!/^\d{9}$/.test(form.fein.trim())) next.fein = 'Must be exactly 9 digits';
    if (!form.name.trim()) next.name = 'Name is required';
    if (form.contactPhone && form.contactPhone.trim().length < 10)
      next.contactPhone = 'Phone must be at least 10 characters';
    if (form.contactPhone && !/^[\d\s\-()+]+$/.test(form.contactPhone.trim()))
      next.contactPhone = 'Phone may only contain digits, spaces, -, (, ), +';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await createBusiness({
        fein: form.fein.trim(),
        name: form.name.trim(),
        ...(form.industry ? { industry: form.industry as Business['industry'] } : {}),
        ...(form.contactName.trim() || form.contactPhone.trim()
          ? { contact: { name: form.contactName.trim(), phone: form.contactPhone.trim() } }
          : {}),
      });
      if (!res.success || !res.data) {
        setErrors({ api: res.error ?? 'Failed to create business' });
        return;
      }
      toast(`Business "${res.data.name}" created successfully`);
      onCreated(res.data);
      setForm(initialForm);
      onClose();
    } catch (err) {
      setErrors({ api: err instanceof Error ? err.message : 'Unexpected error' });
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setForm(initialForm);
    setErrors({});
    onClose();
  }

  return (
    <Modal open={open} onClose={handleClose} title="Create Business" description="Start a new business in the workflow" size="md">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 sm:col-span-1">
            <Input
              label="FEIN"
              required
              placeholder="123456789"
              maxLength={9}
              value={form.fein}
              onChange={(e) => set('fein', e.target.value)}
              error={errors.fein}
              hint="9-digit federal employer ID"
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <Input
              label="Business Name"
              required
              placeholder="Acme Corp"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              error={errors.name}
            />
          </div>
        </div>

        <Select
          label="Industry"
          placeholder="Select industry (optional)"
          value={form.industry}
          onChange={(e) => set('industry', e.target.value)}
          options={INDUSTRIES.map((i) => ({ value: i, label: i.charAt(0).toUpperCase() + i.slice(1) }))}
        />

        <div>
          <p className="text-xs font-medium text-bark mb-2">Contact <span className="text-clay font-normal">(optional)</span></p>
          <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-pampas border border-sand-dark">
            <Input
              label="Contact Name"
              placeholder="Jane Doe"
              value={form.contactName}
              onChange={(e) => set('contactName', e.target.value)}
            />
            <Input
              label="Contact Phone"
              placeholder="+1 (555) 123-4567"
              value={form.contactPhone}
              onChange={(e) => set('contactPhone', e.target.value)}
              error={errors.contactPhone}
            />
          </div>
        </div>

        {errors.api && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2.5 text-sm text-red-700">
            {errors.api}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" type="button" onClick={handleClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Create Business</Button>
        </div>
      </form>
    </Modal>
  );
}
