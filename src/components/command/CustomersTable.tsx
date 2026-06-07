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
import type { Customer, CustomerSegment } from '@/lib/types';
import { formatDate, formatMoney, formatNumber } from '@/lib/utils';
import type { BadgeTone } from '@/components/ui';
import { Badge, Field, Table, THead, TBody, TR, TH, TD } from '@/components/ui';

const columnHelper = createColumnHelper<Customer>();

const customerFilter: FilterFn<Customer> = (row, _columnId, value) => {
  const q = String(value).trim().toLowerCase();
  if (!q) return true;
  const c = row.original;
  return (
    c.name.toLowerCase().includes(q) ||
    c.email.toLowerCase().includes(q) ||
    c.segment.toLowerCase().includes(q)
  );
};

const segmentTone: Record<CustomerSegment, BadgeTone> = {
  vip: 'positive',
  returning: 'neutral',
  new: 'warning',
};

const segmentLabel: Record<CustomerSegment, string> = {
  vip: 'VIP',
  returning: 'Returning',
  new: 'New',
};

/** The book. Segment, count and lifetime value, sorted by value by default. */
export function CustomersTable({ customers }: { customers: Customer[] }) {
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'lifetimeValue', desc: true },
  ]);

  const columns = useMemo(
    () => [
      columnHelper.accessor('name', { header: 'Customer' }),
      columnHelper.accessor('segment', { header: 'Segment' }),
      columnHelper.accessor('ordersCount', { header: 'Orders' }),
      columnHelper.accessor('lifetimeValue', { header: 'Lifetime' }),
      columnHelper.accessor('joinedAt', { header: 'Joined' }),
    ],
    [],
  );

  const table = useReactTable({
    data: customers,
    columns,
    state: { globalFilter, sorting },
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    globalFilterFn: customerFilter,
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
          name="customer-search"
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder="Find a customer"
          hint={`${formatNumber(rows.length)} customers`}
        />
      </div>

      <div className="overflow-x-auto rounded-card border border-hairline bg-card">
        <Table>
          <THead>
            <TR className="border-b border-hairline">
              <TH>Customer</TH>
              <TH>Segment</TH>
              <TH numeric>Orders</TH>
              <TH numeric>Lifetime</TH>
              <TH>Joined</TH>
            </TR>
          </THead>
          <TBody>
            {rows.length === 0 ? (
              <TR>
                <TD className="text-muted" colSpan={5}>
                  No customers to show.
                </TD>
              </TR>
            ) : (
              rows.map((row) => {
                const c = row.original;
                return (
                  <TR key={c.id}>
                    <TD>
                      <span className="flex flex-col">
                        <span className="text-ink">{c.name}</span>
                        <span className="font-mono text-xs text-muted">
                          {c.email}
                        </span>
                      </span>
                    </TD>
                    <TD>
                      <Badge tone={segmentTone[c.segment]}>
                        {segmentLabel[c.segment]}
                      </Badge>
                    </TD>
                    <TD numeric>{formatNumber(c.ordersCount)}</TD>
                    <TD numeric>{formatMoney(c.lifetimeValue)}</TD>
                    <TD className="font-mono text-xs text-muted">
                      {formatDate(c.joinedAt)}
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
