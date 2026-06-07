'use client';

import { useMemo, useState } from 'react';
import {
  createColumnHelper,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type FilterFn,
  type SortingState,
} from '@tanstack/react-table';
import type { Product } from '@/lib/types';
import { formatMoney, formatNumber } from '@/lib/utils';
import { Badge, Field, Table, THead, TBody, TR, TH, TD } from '@/components/ui';

export interface ProductRow extends Product {
  collectionName: string;
}

const columnHelper = createColumnHelper<ProductRow>();

const productFilter: FilterFn<ProductRow> = (row, _columnId, value) => {
  const q = String(value).trim().toLowerCase();
  if (!q) return true;
  const p = row.original;
  return (
    p.name.toLowerCase().includes(q) ||
    p.slug.toLowerCase().includes(q) ||
    p.collectionSlug.toLowerCase().includes(q)
  );
};

const LOW_STOCK = 10;

/** A line's stock state, read calm: critical when bare, warning when thin. */
function stockTone(inventory: number) {
  if (inventory <= 0) return 'critical' as const;
  if (inventory < LOW_STOCK) return 'warning' as const;
  return 'neutral' as const;
}

/**
 * The catalogue, by line. Collection, price, stock and the limited mark.
 * The page resolves each product's collection name and passes rows in.
 */
export function ProductsTable({ products }: { products: ProductRow[] }) {
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'name', desc: false },
  ]);

  const columns = useMemo(
    () => [
      columnHelper.accessor('name', { header: 'Product' }),
      columnHelper.accessor('collectionName', { header: 'Line' }),
      columnHelper.accessor('price', { header: 'Price' }),
      columnHelper.accessor('inventory', { header: 'Stock' }),
      columnHelper.accessor('isLimited', { header: 'Edition' }),
    ],
    [],
  );

  const table = useReactTable({
    data: products,
    columns,
    state: { globalFilter, sorting },
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    globalFilterFn: productFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const rows = table.getRowModel().rows;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:max-w-xs">
        <Field
          label="Find"
          name="product-search"
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder="Find a product"
          hint={`${formatNumber(rows.length)} products`}
        />
      </div>

      <div className="overflow-x-auto rounded-card border border-hairline bg-card">
        <Table>
          <THead>
            <TR className="border-b border-hairline">
              <TH>Product</TH>
              <TH>Line</TH>
              <TH numeric>Price</TH>
              <TH numeric>Stock</TH>
              <TH>Edition</TH>
            </TR>
          </THead>
          <TBody>
            {rows.length === 0 ? (
              <TR>
                <TD className="text-muted" colSpan={5}>
                  No products to show.
                </TD>
              </TR>
            ) : (
              rows.map((row) => {
                const p = row.original;
                return (
                  <TR key={p.id}>
                    <TD>
                      <span className="flex flex-col">
                        <span className="text-ink">{p.name}</span>
                        <span className="font-mono text-xs text-muted">
                          {p.slug}
                        </span>
                      </span>
                    </TD>
                    <TD className="text-muted">{p.collectionName}</TD>
                    <TD numeric>{formatMoney(p.price)}</TD>
                    <TD numeric>
                      <Badge tone={stockTone(p.inventory)}>
                        {formatNumber(p.inventory)}
                      </Badge>
                    </TD>
                    <TD>
                      {p.isLimited ? (
                        <Badge tone="warning">
                          {p.dropNumber !== null
                            ? `Drop ${formatNumber(p.dropNumber)}`
                            : 'Limited'}
                        </Badge>
                      ) : (
                        <span className="font-mono text-xs text-muted">
                          Open
                        </span>
                      )}
                    </TD>
                  </TR>
                );
              })
            )}
          </TBody>
        </Table>
      </div>
    </div>
  );
}
