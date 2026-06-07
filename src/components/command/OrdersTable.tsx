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
import type { Order } from '@/lib/types';
import { formatDate, formatMoney, formatNumber } from '@/lib/utils';
import { commandContent } from '@/content/command';
import { Badge, Field, Table, THead, TBody, TR, TH, TD } from '@/components/ui';
import { statusLabel, statusTone } from './status';
import { TID } from '../../../e2e/selectors';

const columnHelper = createColumnHelper<Order>();

/** Match across reference, customer name and email — the operator's likely keys. */
const orderFilter: FilterFn<Order> = (row, _columnId, value) => {
  const q = String(value).trim().toLowerCase();
  if (!q) return true;
  const o = row.original;
  return (
    o.reference.toLowerCase().includes(q) ||
    o.customerName.toLowerCase().includes(q) ||
    o.customerEmail.toLowerCase().includes(q)
  );
};

/**
 * Orders ledger. Server reads the seam live and hands rows down; this client
 * shell adds sort + a find box. Newest order lands at the top because the page
 * pre-sorts by placedAt before passing data in.
 */
export function OrdersTable({ orders }: { orders: Order[] }) {
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'placedAt', desc: true },
  ]);

  const columns = useMemo(
    () => [
      columnHelper.accessor('reference', {
        header: commandContent.table.columns.reference,
      }),
      columnHelper.accessor((o) => `${o.customerName} ${o.customerEmail}`, {
        id: 'customer',
        header: commandContent.table.columns.customer,
      }),
      columnHelper.accessor('status', {
        header: commandContent.table.columns.status,
      }),
      columnHelper.accessor((o) => o.lines.reduce((n, l) => n + l.qty, 0), {
        id: 'items',
        header: commandContent.table.columns.items,
      }),
      columnHelper.accessor('total', {
        header: commandContent.table.columns.total,
      }),
      columnHelper.accessor('placedAt', {
        header: commandContent.table.columns.placedAt,
      }),
    ],
    [],
  );

  const table = useReactTable({
    data: orders,
    columns,
    state: { globalFilter, sorting },
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    globalFilterFn: orderFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const rows = table.getRowModel().rows;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:max-w-xs">
        <Field
          label={commandContent.table.columns.reference}
          name="order-search"
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder={commandContent.table.searchPlaceholder}
          hint={`${formatNumber(rows.length)} ${commandContent.table.rowsLabel}`}
        />
      </div>

      <div className="overflow-x-auto rounded-card border border-hairline bg-card">
        <Table data-testid={TID.ordersTable}>
          <THead>
            <TR className="border-b border-hairline">
              <TH>{commandContent.table.columns.reference}</TH>
              <TH>{commandContent.table.columns.customer}</TH>
              <TH>{commandContent.table.columns.status}</TH>
              <TH numeric>{commandContent.table.columns.items}</TH>
              <TH numeric>{commandContent.table.columns.total}</TH>
              <TH>{commandContent.table.columns.placedAt}</TH>
            </TR>
          </THead>
          <TBody>
            {rows.length === 0 ? (
              <TR>
                <TD className="text-muted" colSpan={6}>
                  {commandContent.table.empty}
                </TD>
              </TR>
            ) : (
              rows.map((row) => {
                const order = row.original;
                const units = order.lines.reduce((n, l) => n + l.qty, 0);
                return (
                  <TR
                    key={order.id}
                    data-testid={TID.orderRow}
                    data-order-id={order.reference}
                  >
                    <TD>
                      <span
                        data-testid={TID.orderRowId}
                        className="font-mono text-xs text-ink"
                      >
                        {order.reference}
                      </span>
                    </TD>
                    <TD>
                      <span
                        data-testid={TID.orderRowCustomer}
                        className="flex flex-col"
                      >
                        <span className="text-ink">{order.customerName}</span>
                        <span className="font-mono text-xs text-muted">
                          {order.customerEmail}
                        </span>
                      </span>
                    </TD>
                    <TD>
                      <Badge tone={statusTone(order.status)}>
                        {statusLabel(order.status)}
                      </Badge>
                    </TD>
                    <TD numeric>{formatNumber(units)}</TD>
                    <TD numeric>
                      <span data-testid={TID.orderRowTotal}>
                        {formatMoney(order.total)}
                      </span>
                    </TD>
                    <TD className="font-mono text-xs text-muted">
                      {formatDate(order.placedAt)}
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
