'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { makeDecision, Payout } from '@/lib/api'
import { useState } from 'react'
import { X, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PayoutDrawerProps {
  payout: Payout | null
  onClose: () => void
}

export default function PayoutDrawer({ payout, onClose }: PayoutDrawerProps) {
  const [rejectReason, setRejectReason] = useState('')
  const [isRejecting, setIsRejecting] = useState(false)
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (data: { type: string; reason?: string }) =>
      makeDecision(
        payout!.id,
        data.type as 'approve' | 'reject' | 'hold',
        data.reason
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payouts'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
      setIsRejecting(false)
      setRejectReason('')
      onClose()
    },
    onError: (err: any) => {
      alert(err.message) // Simple alert for speed
    },
  })

  if (!payout) return null

  const isPending =
    payout.status === 'pending' ||
    payout.status === 'held' ||
    payout.status === 'flagged'

  return (
    <div className="fixed inset-0 z-50 flex justify-end pointer-events-none">
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        style={{ pointerEvents: 'auto' }}
      />

      <div className="w-120 bg-white h-full shadow-2xl overflow-y-auto pointer-events-auto transform transition-transform relative flex flex-col">
        <div className="p-6 border-b flex justify-between items-center bg-gray-50">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Payout Details
            </h2>
            <p className="text-sm text-gray-500 font-mono">{payout.id}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-8 flex-1">
          {/* Amount Section */}
          <div className="text-center p-6 bg-gray-50 rounded-xl border border-gray-100">
            <p className="text-sm text-gray-500 uppercase tracking-wide font-medium mb-1">
              Total Payout
            </p>
            <p className="text-4xl font-bold text-gray-900">
              {new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: payout.currency,
              }).format(payout.amount)}
            </p>
            <div className="mt-2 text-sm text-gray-500">
              via {payout.method}
            </div>
          </div>

          {/* Risk Section */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">
              Fraud Risk Analysis
            </h3>
            <div
              className={cn(
                'p-4 rounded-lg border',
                payout.riskScore > 50
                  ? 'bg-red-50 border-red-100'
                  : 'bg-green-50 border-green-100'
              )}
            >
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium">Risk Score</span>
                <span
                  className={cn(
                    'text-lg font-bold',
                    payout.riskScore > 50 ? 'text-red-700' : 'text-green-700'
                  )}
                >
                  {payout.riskScore}/100
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {payout.fraudSignal?.flags.map((flag) => (
                  <span
                    key={flag}
                    className="px-2 py-1 bg-white/50 rounded text-xs font-medium border border-black/5"
                  >
                    {flag}
                  </span>
                ))}
                {(!payout.fraudSignal ||
                  payout.fraudSignal.flags.length === 0) && (
                  <span className="text-xs text-gray-400">No active flags</span>
                )}
              </div>
            </div>
          </div>

          {/* Invoices */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">
              Related Invoices
            </h3>
            <div className="space-y-2">
              {payout.invoices && payout.invoices.length > 0 ? (
                payout.invoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="flex justify-between items-center p-3 bg-white border rounded hover:bg-gray-50 transition-colors"
                  >
                    <div>
                      <span className="font-mono text-sm">{invoice.id}</span>
                      <span className="text-xs text-gray-500 ml-2">
                        {new Intl.NumberFormat('en-US', {
                          style: 'currency',
                          currency: payout.currency,
                        }).format(invoice.amount)}
                      </span>
                    </div>
                    <span
                      className={cn(
                        'text-xs px-2 py-1 rounded-full',
                        invoice.status === 'paid' &&
                          'bg-green-100 text-green-700',
                        invoice.status === 'open' &&
                          'bg-blue-100 text-blue-700',
                        invoice.status === 'void' && 'bg-gray-100 text-gray-700'
                      )}
                    >
                      {invoice.status.charAt(0).toUpperCase() +
                        invoice.status.slice(1)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400">No invoices linked</p>
              )}
            </div>
          </div>

          {/* Latest Payment Attempt */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">
              Latest Payment Attempt
            </h3>
            {payout.latestPaymentAttempt ? (
              <div
                className={cn(
                  'p-4 rounded-lg border',
                  payout.latestPaymentAttempt.status === 'success'
                    ? 'bg-green-50 border-green-100'
                    : 'bg-red-50 border-red-100'
                )}
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">Status</span>
                  <span
                    className={cn(
                      'text-sm font-semibold',
                      payout.latestPaymentAttempt.status === 'success'
                        ? 'text-green-700'
                        : 'text-red-700'
                    )}
                  >
                    {payout.latestPaymentAttempt.status === 'success'
                      ? 'Successful'
                      : 'Failed'}
                  </span>
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>
                    <strong>Attempted:</strong>{' '}
                    {new Date(
                      payout.latestPaymentAttempt.attemptedAt
                    ).toLocaleString()}
                  </p>
                  {payout.latestPaymentAttempt.errorCode && (
                    <p>
                      <strong>Error:</strong>{' '}
                      <span className="text-red-600 font-mono text-xs">
                        {payout.latestPaymentAttempt.errorCode}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-400 p-4 bg-gray-50 rounded-lg border border-gray-100">
                No payment attempts yet
              </p>
            )}
          </div>

          {/* Decision History */}
          {payout.decision && (
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">
                Decision History
              </h3>
              <div className="p-4 bg-gray-50 rounded text-sm text-gray-600 space-y-1">
                <p>
                  <strong>Action:</strong>{' '}
                  {payout.decision.action.toUpperCase()}
                </p>
                <p>
                  <strong>By:</strong> {payout.decision.decidedBy}
                </p>
                {payout.decision.reason && (
                  <p>
                    <strong>Reason:</strong> {payout.decision.reason}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Action Panel */}
        {isPending && (
          <div className="p-6 border-t bg-white sticky bottom-0">
            {!isRejecting ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => mutation.mutate({ type: 'approve' })}
                  disabled={mutation.isPending}
                  className="col-span-1 bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 flex justify-center items-center gap-2"
                >
                  <Check className="w-4 h-4" /> Approve
                </button>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => mutation.mutate({ type: 'hold' })}
                    disabled={mutation.isPending}
                    className="bg-gray-100 text-gray-900 py-3 rounded-lg font-medium hover:bg-gray-200 disabled:opacity-50 flex justify-center items-center"
                  >
                    Hold
                  </button>
                  <button
                    onClick={() => setIsRejecting(true)}
                    disabled={mutation.isPending}
                    className="bg-red-50 text-red-600 border border-red-100 py-3 rounded-lg font-medium hover:bg-red-100 disabled:opacity-50 flex justify-center items-center"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="font-medium text-sm text-gray-900">
                  Reason for rejection?
                </p>
                <textarea
                  className="w-full border rounded-lg p-3 text-sm focus:ring-2 ring-black outline-none resize-none"
                  rows={3}
                  placeholder="e.g. Suspicious velocity detected..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  autoFocus
                />
                <div className="flex gap-3">
                  <button
                    onClick={() => setIsRejecting(false)}
                    className="flex-1 py-2 text-sm text-gray-500 hover:text-gray-900"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() =>
                      mutation.mutate({ type: 'reject', reason: rejectReason })
                    }
                    disabled={!rejectReason || mutation.isPending}
                    className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50 disabled:bg-gray-300"
                  >
                    Confirm Rejection
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
