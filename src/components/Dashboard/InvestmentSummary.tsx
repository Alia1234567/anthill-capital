import { Transaction } from '@/types/database'

const calculateInvestmentData = (transactions: Transaction[], riskLevel: string | null) => {
  const completedTransactions = transactions.filter(t => t.status === 'completed')
  const deposits = completedTransactions.filter(t => t.type === 'deposit' || t.type === 'investment')
  const withdrawals = completedTransactions.filter(t => t.type === 'withdrawal')
  
  const totalDeposits = deposits.reduce((sum, t) => sum + Number(t.amount), 0)
  const totalWithdrawals = withdrawals.reduce((sum, t) => sum + Number(t.amount), 0)
  const totalInvested = totalDeposits - totalWithdrawals
  
  const returnRates = { low: 0.15, medium: 0.25, high: 0.35 }
  const returnRate = riskLevel ? (returnRates[riskLevel as keyof typeof returnRates] || 0.25) : 0.25
  const expectedReturns = totalInvested * (1 + returnRate)
  const returnPercentage = returnRate * 100
  
  return { totalInvested, expectedReturns, returnPercentage }
}

export default function InvestmentSummary({ 
  transactions, 
  riskLevel 
}: { 
  transactions: Transaction[]
  riskLevel: string | null
}) {
  const { totalInvested, expectedReturns, returnPercentage } = calculateInvestmentData(transactions, riskLevel)

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-4">Investment Summary</h3>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Total Invested</span>
          <span className="text-2xl font-bold text-gray-900">
            ${totalInvested.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Expected Returns</span>
          <span className="text-2xl font-bold text-primary-600">
            ${expectedReturns.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className="flex justify-between items-center pt-4 border-t">
          <span className="text-gray-600">Return Percentage</span>
          <span className="text-xl font-semibold text-green-600">
            +{returnPercentage.toFixed(0)}%
          </span>
        </div>
        {riskLevel && (
          <div className="pt-4 border-t">
            <span className="text-gray-600">Risk Level: </span>
            <span className="font-semibold capitalize text-gray-900">
              {riskLevel}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

