/**
 * Shapes returned by the Delta Global API. Every amount crosses the wire twice:
 * `*_paise` is the integer you do arithmetic on, the twin without the suffix is
 * already formatted for display.
 */

export type Role = { id: number; name: string; label: string }

export type User = {
  id: number
  name: string
  email: string
  mobile_number: string
  email_verified_at: string | null
  has_security_question?: boolean
  created_at: string
  roles: Role[]
  permissions: string[]
}

export type AuthEnvelope = {
  data: User
  token: string
  token_type: string
  expires_in: number
}

export type Wallet = {
  balance_paise: number
  balance: string
  locked_paise: number
  locked: string
  available_paise: number
  available: string
}

export type DepositStatus = 'pending' | 'approved' | 'rejected'

export type Deposit = {
  id: number
  status: DepositStatus
  status_label: string
  is_pending: boolean
  amount_paise: number
  amount: string
  credited_paise: number | null
  credited: string | null
  reference: string | null
  payer_name: string | null
  payer_upi_id: string | null
  paid_at: string | null
  admin_note: string | null
  reviewed_at: string | null
  created_at: string
}

export type TradingStatus = 'pending' | 'running' | 'completed' | 'rejected'

export type Trading = {
  id: number
  status: TradingStatus
  status_label: string
  is_open: boolean
  amount_paise: number
  amount: string
  profit_paise: number | null
  profit: string | null
  returned_paise: number | null
  returned: string | null
  admin_note: string | null
  started_at: string | null
  completed_at: string | null
  created_at: string
}

export type ChargePaymentStatus = 'pending' | 'approved' | 'rejected'

/**
 * One charge in the sequence a customer pays before a payout is accepted. The
 * charges are *not* deducted — they are paid separately, on their own QRs, so
 * the payout still arrives in full.
 *
 * `amount` is already resolved against the withdrawal amount: a percentage
 * charge quoted for ₹1,500 is a different figure for ₹2,000, which is why the
 * sequence is fetched with the amount and voided when the amount changes.
 */
export type WithdrawalChargeStep = {
  charge_id: number
  /** 1-based already — render `step` of `step_count` with no arithmetic. */
  step: number
  step_count: number
  title: string
  description: string | null
  instructions: string | null
  /** Why it is that much: `18% of the withdrawal` or `₹99.00`. */
  rule: string
  amount: string
  amount_paise: number
  upi_id: string
  qr_image_url: string
}

/** A charge already paid. The `id` is what the payout is submitted with. */
export type WithdrawalChargePayment = {
  id: number
  charge_id: number
  title: string
  status: ChargePaymentStatus
  status_label: string
  amount_paise: number
  amount: string
  /** Null when the customer left the UTR out, which a charge allows. */
  reference: string | null
  created_at: string
}

export type WithdrawalChargesEnvelope = {
  data: WithdrawalChargeStep[]
  meta: {
    step_count: number
    total: string
    total_paise: number
    /** Charge payments not yet tied to a withdrawal — an unfinished walk. */
    paid: WithdrawalChargePayment[]
  }
}

export type WithdrawalStatus = 'pending' | 'approved' | 'paid' | 'rejected'

export type Withdrawal = {
  id: number
  status: WithdrawalStatus
  status_label: string
  is_open: boolean
  amount_paise: number
  amount: string
  name: string
  email: string
  mobile_number: string
  upi_id: string
  admin_note: string | null
  payment_reference: string | null
  approved_at: string | null
  paid_at: string | null
  created_at: string
  /** Absent on installs that collect no charges. */
  charges?: WithdrawalChargePayment[]
}

export type TransactionType =
  | 'deposit'
  | 'trade_lock'
  | 'trade_payout'
  | 'trade_release'
  | 'withdrawal_lock'
  | 'withdrawal_paid'
  | 'withdrawal_release'
  | 'adjustment'
  | 'withdrawal_charge'

export type Transaction = {
  id: number | string
  type: TransactionType
  /**
   * Already resolved by the backend — for adjustments it is the admin's title,
   * or "Wallet credit" / "Wallet debit" on older rows that have none.
   */
  type_label: string
  /** The admin's title on adjustments made since titles existed, otherwise null. */
  title: string | null
  amount_paise: number
  amount: string
  locked_delta_paise: number
  balance_after_paise: number | null
  balance_after: string
  description: string | null
  created_at: string
}

export type PaymentQr = {
  id: number
  label: string
  upi_id: string
  image_url: string
  updated_at: string
}

export type Status = {
  wallet: Wallet
  pending_deposits: Deposit[]
  active_trade: Trading | null
  pending_withdrawals: Withdrawal[]
  is_waiting: boolean
  can_start_trading: boolean
  settings?: {
    whatsapp_number?: string | null
    whatsapp_url?: string | null
  }
}

export type Paginated<T> = {
  data: T[]
  links: {
    first: string | null
    last: string | null
    prev: string | null
    next: string | null
  }
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
    from: number | null
    to: number | null
  }
}

/**
 * One employee's attendance for one day. `date` is already the India date —
 * show it as-is, never through a timezone conversion. The timestamps are UTC.
 */
export type AttendanceStatus = 'checked_in' | 'checked_out'

export type Attendance = {
  id: number
  date: string
  check_in_at: string
  /** Null while still checked in — and for good on a forgotten check-out. */
  check_out_at: string | null
  worked_minutes: number | null
  status: AttendanceStatus
}

/** Which button to show is the backend's call, not worked out from the times. */
export type AttendanceToday = {
  data: Attendance | null
  /** Today's India date, present even before a check-in. */
  date: string
  can_check_in: boolean
  can_check_out: boolean
}

export type PerformanceWarning = {
  id: number
  /** Admin-written plain text; may hold line breaks. */
  reason: string
  issued_at: string
}

export type PerformanceWarningsEnvelope = {
  /** Oldest first — number them by position, ids have gaps. */
  data: PerformanceWarning[]
  /** No limit any more: an admin can issue any number of warnings. */
  meta: { count: number }
}

/** Incentives are a count only — no amount, reason or list. It can go down. */
export type IncentivesEnvelope = {
  data: { count: number }
}
