type StatusMessageProps = {
  tone: 'success' | 'error' | 'info'
  message: string
}

const toneStyles: Record<StatusMessageProps['tone'], string> = {
  success: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  error: 'border-rose-300 bg-rose-50 text-rose-800',
  info: 'border-sky-300 bg-sky-50 text-sky-800',
}

function StatusMessage({ tone, message }: StatusMessageProps) {
  return (
    <p className={`rounded-md border px-3 py-2 text-sm ${toneStyles[tone]}`}>
      {message}
    </p>
  )
}

export default StatusMessage
