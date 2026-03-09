import type { ButtonHTMLAttributes } from 'react'

type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  isLoading?: boolean
  loadingLabel?: string
}

function ActionButton({
  children,
  isLoading = false,
  loadingLabel = 'Processing...',
  disabled,
  ...props
}: ActionButtonProps) {
  return (
    <button
      type="button"
      {...props}
      disabled={disabled || isLoading}
      className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-500"
    >
      {isLoading ? loadingLabel : children}
    </button>
  )
}

export default ActionButton
