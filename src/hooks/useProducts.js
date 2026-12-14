import { useCatalog } from '../context/CatalogContext';

export function useProducts() {
  return useCatalog();
}
