import { useSearchParams } from 'react-router-dom';
import Products from './Products';

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || searchParams.get('search') || '';

  return (
    <Products
      forcedSearchQuery={query}
      customBreadcrumbs={[
        { label: 'Search', to: '/products' },
        { label: query ? `"${query}"` : 'All Results' }
      ]}
    />
  );
}
