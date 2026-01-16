'use client'

import { useQuery } from '@tanstack/react-query'
import { fetchPayouts, Payout } from '@/lib/api'
import { format } from 'date-fns'
import {
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  MoreHorizontal,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface PayoutTableProps {
  filter: string
  onSelect: (payout: Payout) => void
}

const statusColor = (status: string) => {
  switch (status) {
    case 'paid':
      return 'bg-green-100 text-green-700'
    case 'rejected':
      return 'bg-red-100 text-red-700'
    case 'held':
      return 'bg-amber-100 text-amber-700'
    case 'flagged':
      return 'bg-orange-100 text-orange-700'
    default:
      return 'bg-blue-50 text-blue-700'
  }
}

const StatusIcon = ({ status }: { status: string }) => {
  switch (status) {
    case 'paid':
      return <CheckCircle className="w-4 h-4" />
    case 'rejected':
      return <XCircle className="w-4 h-4" />
    case 'held':
      return <AlertCircle className="w-4 h-4" />
    case 'flagged':
      return <AlertCircle className="w-4 h-4" />
    default:
      return <Clock className="w-4 h-4" />
  }
}

export default function PayoutTable({ filter, onSelect }: PayoutTableProps) {
  const {
    data: payouts,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['payouts', filter],
    queryFn: () => fetchPayouts(filter),
  })

  if (isLoading)
    return (
      <div className="p-8 text-center text-gray-500">Loading payouts...</div>
    )
  if (error)
    return (
      <div className="p-8 text-center text-red-500">Failed to load payouts</div>
    )

  return (
    <div className="bg-white border-t border-gray-100">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <th className="px-6 py-4">Creator</th>
            <th className="px-6 py-4">Amount</th>
            <th className="px-6 py-4">Scheduled</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Risk Score</th>
            <th className="px-6 py-4"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {payouts?.map((payout) => (
            <tr
              key={payout.id}
              onClick={() => onSelect(payout)}
              className="hover:bg-gray-50 cursor-pointer transition-colors group"
            >
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 relative rounded-full overflow-hidden bg-gray-100 flex items-center justify-center text-xs font-semibold text-gray-500">
                    {payout.creator?.handle?.charAt(0) ?? '?'}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      @{payout.creator?.handle ?? 'unknown'}
                    </p>
                    <p className="text-xs text-gray-500">{payout.method}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 font-medium tabular-nums">
                {new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: payout.currency,
                }).format(payout.amount)}
              </td>
              <td className="px-6 py-4 text-sm text-gray-500">
                {format(new Date(payout.scheduledAt), 'MMM d, yyyy')}
              </td>
              <td className="px-6 py-4">
                <span
                  className={cn(
                    'px-2.5 py-0.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5',
                    statusColor(payout.status)
                  )}
                >
                  <StatusIcon status={payout.status} />
                  {payout.status}
                </span>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-16 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        'h-full',
                        payout.riskScore > 50 ? 'bg-red-500' : 'bg-green-500'
                      )}
                      style={{ width: `${payout.riskScore}%` }}
                    />
                  </div>
                  <span
                    className={cn(
                      'text-xs font-medium',
                      payout.riskScore > 50 ? 'text-red-700' : 'text-gray-600'
                    )}
                  >
                    {payout.riskScore}/100
                  </span>
                </div>
              </td>
              <td className="px-6 py-4 text-right">
                <MoreHorizontal className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {payouts?.length === 0 && (
        <div className="p-12 text-center text-gray-400">
          No payouts found for this filter.
        </div>
      )}
    </div>
  )
}
