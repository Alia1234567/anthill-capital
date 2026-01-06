import { Transaction } from '@/types/database'

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const formatType = (type: string) => {
  return type.charAt(0).toUpperCase() + type.slice(1)
}

const formatStatus = (status: string) => {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

export default function RecentActivity({ transactions }: { transactions: Transaction[] }) {
  // Sort by created_at DESC (most recent first) and limit to 10
  const sortedTransactions = [...transactions]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 10)

  if (sortedTransactions.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="text-center py-8 text-gray-500">
          <p>No transactions yet.</p>
          <p className="text-sm mt-2">Click "Add Transaction" to get started!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="space-y-3">
        {sortedTransactions.map((transaction) => (
          <div
            key={transaction.id}
            className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
          >
            <div>
              <p className="font-semibold text-gray-900">{formatType(transaction.type)}</p>
              <p className="text-sm text-gray-500">{formatDate(transaction.created_at)}</p>
              {transaction.description && (
                <p className="text-xs text-gray-400 mt-1">{transaction.description}</p>
              )}
            </div>
            <div className="text-right">
              <p className={`font-semibold ${
                transaction.type === 'withdrawal' ? 'text-red-600' : 'text-gray-900'
              }`}>
                {transaction.type === 'withdrawal' ? '-' : '+'}${Number(transaction.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p
                className={`text-sm ${
                  transaction.status === 'completed' 
                    ? 'text-green-600' 
                    : transaction.status === 'failed'
                    ? 'text-red-600'
                    : 'text-yellow-600'
                }`}
              >
                {formatStatus(transaction.status)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

