import type { ReactNode } from 'react'

type FormFieldProps = {
  label: string
  htmlFor: string
  children: ReactNode
}

function FormField({ label, htmlFor, children }: FormFieldProps) {
  return (
    <label htmlFor={htmlFor} className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      {children}
    </label>
  )
}

export default FormField
