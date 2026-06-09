import { TABLE_PRICE } from './tableBadges';

/** Standard price/amount cell for DataTables */
export default function TablePrice({ children, className = '' }) {
  return <span className={`${TABLE_PRICE} ${className}`.trim()}>{children}</span>;
}
