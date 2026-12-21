import { useSyncExternalStore } from 'react';
import { categoriesVersion, getCategories, subscribeCategories } from '../services/categories';

/** Default plus admin-added categories, updating when one is added or removed. */
export function useCategories(): string[] {
  useSyncExternalStore(subscribeCategories, categoriesVersion);
  return getCategories();
}
