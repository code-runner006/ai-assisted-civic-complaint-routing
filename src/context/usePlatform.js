import { createContext, useContext } from 'react';
import { DEPARTMENTS } from '../data/seedData';

export const PlatformContext = createContext(null);

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateOnly(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getDepartmentById(id) {
  return (
    DEPARTMENTS.find((d) => d.id === id) || {
      id,
      code: 'UNK',
      name: 'Unknown Department',
      shortName: 'Unknown',
      jurisdiction: '',
      lead: '',
    }
  );
}
