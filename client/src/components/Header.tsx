'use client'

import { useQuery } from '@tanstack/react-query'
import { fetchStats } from '@/lib/api'
import {
  ChevronRight,
  DollarSign,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react'

export default function Header() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['stats'],
    queryFn: fetchStats,
    refetchInterval: 10000,
  })

  if (isLoading || !stats) {
    return (
      <header className="p-6 border-b bg-white animate-pulse">
        <div className="h-8 w-48 bg-gray-200 rounded mb-4"></div>
        <div className="flex gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 w-48 bg-gray-100 rounded-lg"></div>
          ))}
        </div>
      </header>
    )
  }

  return (
    <header className="p-6 border-b bg-white">
      <div className="mb-4">
        <h1 className="text-xl font-semibold flex items-center gap-2 text-gray-900">
          Funds Console <ChevronRight className="w-4 h-4 text-gray-400" />{' '}
          Snapshot
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
          <p className="text-sm text-gray-500 mb-1 flex items-center gap-2">
            <DollarSign className="w-4 h-4" /> Scheduled Today
          </p>
          <p className="text-2xl font-bold text-gray-900">
            {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
            }).format(stats.totalScheduled)}
          </p>
        </div>

        <div className="p-4 bg-amber-50 rounded-lg border border-amber-100">
          <p className="text-sm text-amber-700 mb-1 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Held Amount
          </p>
          <p className="text-2xl font-bold text-amber-900">
            {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
            }).format(stats.totalHeld)}
          </p>
        </div>

        <div className="p-4 bg-red-50 rounded-lg border border-red-100">
          <p className="text-sm text-red-700 mb-1 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" /> Flagged Volume
          </p>
          <p className="text-2xl font-bold text-red-900">
            {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
            }).format(stats.totalFlagged)}
          </p>
        </div>
      </div>
    </header>
  )
}
