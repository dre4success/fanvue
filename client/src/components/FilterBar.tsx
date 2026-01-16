'use client'

import { cn } from '@/lib/utils'

const FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Paid', value: 'paid' },
  { label: 'Held', value: 'held' },
  { label: 'Rejected', value: 'rejected' },
  { label: 'Flagged', value: 'flagged' },
]

interface FilterBarProps {
  currentFilter: string
  onFilterChange: (filter: string) => void
}

export default function FilterBar({
  currentFilter,
  onFilterChange,
}: FilterBarProps) {
  return (
    <div className="flex gap-2 p-4 overflow-x-auto">
      {FILTERS.map((f) => (
        <button
          key={f.value}
          onClick={() => onFilterChange(f.value)}
          className={cn(
            'px-4 py-1.5 rounded-full text-sm font-medium transition-colors',
            currentFilter === f.value
              ? 'bg-black text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          )}
        >
          {f.label}
        </button>
      ))}
    </div>
  )
}
