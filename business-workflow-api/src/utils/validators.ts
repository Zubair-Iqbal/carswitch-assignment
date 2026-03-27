import { Contact, Industry } from '../types';

const VALID_INDUSTRIES: Industry[] = ['restaurants', 'stores', 'wholesale', 'services'];

export function validateFein(fein: unknown): string | null {
  if (typeof fein !== 'string' || fein.trim() === '') {
    return 'FEIN is required';
  }
  if (!/^\d{9}$/.test(fein.trim())) {
    return 'FEIN must be exactly 9 digits';
  }
  return null;
}

export function validatePhone(phone: unknown): string | null {
  if (typeof phone !== 'string' || phone.trim() === '') {
    return 'Phone is required';
  }
  if (phone.trim().length < 10) {
    return 'Phone must be at least 10 characters';
  }
  if (!/^[\d\s\-()+]+$/.test(phone.trim())) {
    return 'Phone may only contain digits, spaces, dashes, parentheses, and a plus sign';
  }
  return null;
}

export function validateContact(contact: unknown): string | null {
  if (contact === null || typeof contact !== 'object' || Array.isArray(contact)) {
    return 'Contact must be an object with name and phone';
  }

  const c = contact as Record<string, unknown>;

  if (typeof c['name'] !== 'string' || c['name'].trim() === '') {
    return 'Contact name is required';
  }

  const phoneError = validatePhone(c['phone']);
  if (phoneError) {
    return `Contact phone: ${phoneError}`;
  }

  return null;
}

export function validateIndustry(industry: unknown): string | null {
  if (industry === undefined) return null; // optional field
  if (!VALID_INDUSTRIES.includes(industry as Industry)) {
    return `Industry must be one of: ${VALID_INDUSTRIES.join(', ')}`;
  }
  return null;
}

export function validateBusinessName(name: unknown): string | null {
  if (typeof name !== 'string' || name.trim() === '') {
    return 'Business name is required';
  }
  return null;
}

/** Collects all validation errors for creation payload. */
export function validateCreatePayload(body: Record<string, unknown>): string[] {
  const errors: string[] = [];

  const feinError = validateFein(body['fein']);
  if (feinError) errors.push(feinError);

  const nameError = validateBusinessName(body['name']);
  if (nameError) errors.push(nameError);

  if (body['industry'] !== undefined) {
    const industryError = validateIndustry(body['industry']);
    if (industryError) errors.push(industryError);
  }

  if (body['contact'] !== undefined) {
    const contactError = validateContact(body['contact']);
    if (contactError) errors.push(contactError);
  }

  return errors;
}

/** Collects all validation errors for update payload. */
export function validateUpdatePayload(body: Record<string, unknown>): string[] {
  const errors: string[] = [];

  if (body['industry'] !== undefined) {
    const industryError = validateIndustry(body['industry']);
    if (industryError) errors.push(industryError);
  }

  if (body['contact'] !== undefined) {
    const contactError = validateContact(body['contact']);
    if (contactError) errors.push(contactError);
  }

  return errors;
}

export function sanitizeContact(raw: Record<string, unknown>): Contact {
  return {
    name: (raw['name'] as string).trim(),
    phone: (raw['phone'] as string).trim(),
  };
}
