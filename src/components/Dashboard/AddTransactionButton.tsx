'use client'

import { useState } from 'react'
import TransactionModal from './TransactionModal'

interface AddTransactionButtonProps {
  userId: string
  onTransactionAdded: () => void
}

export default function AddTransactionButton({ userId, onTransactionAdded }: AddTransactionButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleSuccess = () => {
    // Call the callback to refresh transactions
    onTransactionAdded()
    setIsModalOpen(false)
  }

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
      >
        + Add Transaction
      </button>

      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        userId={userId}
        onSuccess={handleSuccess}
      />
    </>
  )
}

