'use client'

import Header from '@/components/Header'
import FilterBar from '@/components/FilterBar'
import PayoutTable from '@/components/PayoutTable'
import PayoutDrawer from '@/components/PayoutDrawer'
import { useState, useEffect } from 'react'
import { Payout } from '@/lib/api'

export default function Home() {
  const [currentFilter, setCurrentFilter] = useState('all')
  const [selectedPayout, setSelectedPayout] = useState<Payout | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem('funds_filter')
    if (saved) setCurrentFilter(saved)
  }, [])

  const handleFilterChange = (filter: string) => {
    setCurrentFilter(filter)
    localStorage.setItem('funds_filter', filter)
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">
              Payout Requests
            </h2>
            <FilterBar
              currentFilter={currentFilter}
              onFilterChange={handleFilterChange}
            />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <PayoutTable filter={currentFilter} onSelect={setSelectedPayout} />
          </div>
        </div>
      </main>

      {selectedPayout && (
        <PayoutDrawer
          payout={selectedPayout}
          onClose={() => setSelectedPayout(null)}
        />
      )}
    </div>
  )
}
