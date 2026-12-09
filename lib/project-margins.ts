// MARGIN (sensitive) - separate store, fetched only when the user has the "project_margin" capability.
// Data never travels with project/item payloads; the server rejects everyone else.
import { useEffect, useState } from 'react';
import { apiFetch } from './auth';

export const MARGIN_TOTAL_KEY = '__TOTAL__';

export const getMarginTypeKey = (typeName: string, customTypeId?: string | null): string =>
  customTypeId ? `custom:${customTypeId}` : `type:${typeName}`;

type MarginMap = Record<string, Record<string, number>>; // projectId -> typeKey -> value

let store: MarginMap = {};
let loaded = false;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const load = (): Promise<void> => {
  if (loading) return loading;
  loading = (async () => {
    try {
      const res = await apiFetch('/api/project-margins');
      if (!res.ok) return;
      const rows: Array<{ projectId: string; typeKey: string; value: number | null }> = await res.json();
      const next: MarginMap = {};
      rows.forEach((r) => {
        if (r.value == null) return;
        (next[r.projectId] ||= {})[r.typeKey] = r.value;
      });
      store = next;
      loaded = true;
      emit();
    } catch (err) {
      console.error('Failed to load margins', err);
    } finally {
      loading = null;
    }
  })();
  return loading;
};

export const useProjectMargins = (projectId: string, enabled: boolean): Record<string, number> => {
  const [, force] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const l = () => force((n) => n + 1);
    listeners.add(l);
    if (!loaded) load();
    return () => { listeners.delete(l); };
  }, [enabled]);
  return enabled ? store[projectId] || {} : {};
};

export const saveProjectMargin = async (projectId: string, typeKey: string, value: number | null): Promise<void> => {
  const prev = store[projectId]?.[typeKey];
  const setLocal = (v: number | null | undefined) => {
    const proj = { ...(store[projectId] || {}) };
    if (v == null) delete proj[typeKey]; else proj[typeKey] = v;
    store = { ...store, [projectId]: proj };
    emit();
  };
  setLocal(value);
  try {
    const res = await apiFetch('/api/project-margins', {
      method: 'PUT',
      body: JSON.stringify({ projectId, typeKey, value }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to save margin');
    }
  } catch (err) {
    setLocal(prev);
    throw err;
  }
};

export const clearProjectMarginsCache = () => {
  store = {};
  loaded = false;
  emit();
};
