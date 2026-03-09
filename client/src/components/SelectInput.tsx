import type { SelectHTMLAttributes } from 'react'

type SelectInputProps = SelectHTMLAttributes<HTMLSelectElement>

function SelectInput(props: SelectInputProps) {
  return (
    <select
      {...props}
      className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-500 disabled:cursor-not-allowed disabled:bg-slate-100"
    />
  )
}

export default SelectInput
