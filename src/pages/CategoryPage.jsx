import { useParams } from 'react-router-dom';
import { categories } from '../data/categories';
import { resolveDepartmentFilter } from '../utils/productHelpers';
import Products from './Products';

export default function CategoryPage() {
  const { slug } = useParams();
  const resolved = resolveDepartmentFilter(slug, categories);
  const deptName = resolved.department !== 'All' ? resolved.department : slug;

  return (
    <Products
      forcedCategory={deptName}
      customBreadcrumbs={[
        { label: 'Departments', to: '/products' },
        { label: deptName }
      ]}
    />
  );
}
