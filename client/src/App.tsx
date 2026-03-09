import { useMemo, useState } from 'react'
import ActionButton from './components/ActionButton'
import FormField from './components/FormField'
import SelectInput from './components/SelectInput'
import StatusMessage from './components/StatusMessage'
import TextInput from './components/TextInput'
import {
  ApiError,
  createPermit,
  getPermits,
  getPermitById,
  updatePermitStatus,
} from './lib/api'
import { PERMIT_STATUSES, type Permit, type PermitStatus } from './types/permit'

type SubmitFormState = {
  citizenId: string
  businessName: string
  permitType: string
}

const initialSubmitForm: SubmitFormState = {
  citizenId: '',
  businessName: '',
  permitType: '',
}

const formatDate = (rawDate: string): string => {
  const parsedDate = new Date(rawDate)
  if (Number.isNaN(parsedDate.valueOf())) {
    return rawDate
  }

  return parsedDate.toLocaleString()
}

const getErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) {
    return error.status >= 500 ? 'Server error.' : 'Request failed.'
  }

  if (error instanceof Error) {
    return 'Request failed.'
  }

  return 'Request failed.'
}

function App() {
  const [submitForm, setSubmitForm] = useState<SubmitFormState>(initialSubmitForm)
  const [submitLoading, setSubmitLoading] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitSuccess, setSubmitSuccess] = useState('')
  const [newPermitId, setNewPermitId] = useState('')

  const [fetchPermitId, setFetchPermitId] = useState('')
  const [fetchFilterStatus, setFetchFilterStatus] = useState('')
  const [fetchLoading, setFetchLoading] = useState(false)
  const [fetchError, setFetchError] = useState('')
  const [permitDetails, setPermitDetails] = useState<Permit | null>(null)
  const [permitList, setPermitList] = useState<Permit[]>([])

  const [updatePermitId, setUpdatePermitId] = useState('')
  const [updateStatus, setUpdateStatus] = useState<PermitStatus>('UNDER_REVIEW')
  const [updateLoading, setUpdateLoading] = useState(false)
  const [updateError, setUpdateError] = useState('')
  const [updateSuccess, setUpdateSuccess] = useState('')

  const isSubmitDisabled = useMemo(() => {
    return (
      !submitForm.citizenId.trim() ||
      !submitForm.businessName.trim() ||
      !submitForm.permitType.trim()
    )
  }, [submitForm])

  const handleSubmitPermit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitError('')
    setSubmitSuccess('')

    if (isSubmitDisabled) {
      setSubmitError('All fields required.')
      return
    }

    setSubmitLoading(true)

    try {
      const response = await createPermit({
        citizenId: submitForm.citizenId.trim(),
        businessName: submitForm.businessName.trim(),
        permitType: submitForm.permitType.trim(),
      })

      setNewPermitId(response.permitId)
      setUpdatePermitId(response.permitId)
      setSubmitSuccess('Submitted.')
      setSubmitForm(initialSubmitForm)
    } catch (error: unknown) {
      setSubmitError(getErrorMessage(error))
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleFetchPermit = async () => {
    setFetchError('')
    setPermitList([])

    const permitId = fetchPermitId.trim()
    const statusFilter = fetchFilterStatus || undefined

    if (!permitId && !statusFilter) {
      setFetchError('ID or filter required.')
      return
    }

    setFetchLoading(true)

    try {
      if (permitId) {
        const permit = await getPermitById(permitId)
        setPermitDetails(permit)
        setUpdatePermitId(permit.permitId)
        setUpdateStatus(
          PERMIT_STATUSES.includes(permit.status as PermitStatus)
            ? (permit.status as PermitStatus)
            : 'UNDER_REVIEW',
        )
      } else {
        const permits = await getPermits(statusFilter)
        setPermitDetails(null)
        setPermitList(permits)
        if (!permits.length) {
          setFetchError('No permits.')
        }
      }
    } catch (error: unknown) {
      setPermitDetails(null)
      setPermitList([])
      setFetchError(getErrorMessage(error))
    } finally {
      setFetchLoading(false)
    }
  }

  const handleFetchAllPermits = async () => {
    setFetchError('')
    setPermitDetails(null)
    setFetchLoading(true)

    try {
      const permits = await getPermits(fetchFilterStatus || undefined)
      setPermitList(permits)
      if (!permits.length) {
        setFetchError('No permits.')
      }
    } catch (error: unknown) {
      setPermitList([])
      setFetchError(getErrorMessage(error))
    } finally {
      setFetchLoading(false)
    }
  }

  const handleUpdateStatus = async () => {
    setUpdateError('')
    setUpdateSuccess('')

    const permitId = updatePermitId.trim()
    if (!permitId) {
      setUpdateError('Permit ID required.')
      return
    }

    setUpdateLoading(true)

    try {
      const updated = await updatePermitStatus(permitId, { status: updateStatus })
      setPermitDetails((current) => {
        if (!current) {
          return updated
        }

        return { ...current, ...updated }
      })
      setUpdateSuccess(`Updated: ${updated.status}`)
    } catch (error: unknown) {
      setUpdateError(getErrorMessage(error))
    } finally {
      setUpdateLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 py-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold text-slate-900">
            Digital Permit Application System
          </h1>
        </header>

        <section className="rounded-lg bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Submit Permit Form</h2>
          <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={handleSubmitPermit}>
            <FormField label="Citizen ID" htmlFor="citizen-id">
              <TextInput
                id="citizen-id"
                placeholder="Enter citizen ID"
                value={submitForm.citizenId}
                onChange={(event) =>
                  setSubmitForm((current) => ({
                    ...current,
                    citizenId: event.target.value,
                  }))
                }
              />
            </FormField>

            <FormField label="Business Name" htmlFor="business-name">
              <TextInput
                id="business-name"
                placeholder="Enter business name"
                value={submitForm.businessName}
                onChange={(event) =>
                  setSubmitForm((current) => ({
                    ...current,
                    businessName: event.target.value,
                  }))
                }
              />
            </FormField>

            <FormField label="Permit Type" htmlFor="permit-type">
              <TextInput
                id="permit-type"
                placeholder="Enter permit type"
                value={submitForm.permitType}
                onChange={(event) =>
                  setSubmitForm((current) => ({
                    ...current,
                    permitType: event.target.value,
                  }))
                }
              />
            </FormField>

            <div className="flex items-end">
              <ActionButton
                type="submit"
                isLoading={submitLoading}
                loadingLabel="Submitting..."
                disabled={isSubmitDisabled}
              >
                Submit
              </ActionButton>
            </div>
          </form>

          <div className="mt-4 space-y-2">
            {submitSuccess && <StatusMessage tone="success" message={submitSuccess} />}
            {newPermitId && (
              <StatusMessage tone="info" message={`Permit ID: ${newPermitId}`} />
            )}
            {submitError && <StatusMessage tone="error" message={submitError} />}
          </div>
        </section>

        <section className="rounded-lg bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Fetch Permit Details</h2>

          <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto_auto]">
            <FormField label="Permit ID" htmlFor="fetch-permit-id">
              <TextInput
                id="fetch-permit-id"
                placeholder="Enter permit ID"
                value={fetchPermitId}
                onChange={(event) => setFetchPermitId(event.target.value)}
              />
            </FormField>

            <div className="flex items-end">
              <ActionButton
                onClick={handleFetchPermit}
                isLoading={fetchLoading}
                loadingLabel="Fetching..."
              >
                Fetch
              </ActionButton>
            </div>

            <div className="flex items-end">
              <ActionButton
                onClick={handleFetchAllPermits}
                isLoading={fetchLoading}
                loadingLabel="Fetching..."
              >
                Fetch All
              </ActionButton>
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:max-w-sm">
            <FormField label="Optional Filter" htmlFor="fetch-filter-status">
              <SelectInput
                id="fetch-filter-status"
                value={fetchFilterStatus}
                onChange={(event) => setFetchFilterStatus(event.target.value)}
              >
                <option value="">All Statuses</option>
                {PERMIT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </SelectInput>
            </FormField>
          </div>

          <div className="mt-4 space-y-2">
            {fetchError && <StatusMessage tone="error" message={fetchError} />}
            {permitDetails && (
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <dl className="grid gap-2 text-sm md:grid-cols-2">
                  <div>
                    <dt className="font-medium text-slate-600">Business Name</dt>
                    <dd className="text-slate-900">{permitDetails.businessName}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-600">Permit Type</dt>
                    <dd className="text-slate-900">{permitDetails.permitType}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-600">Status</dt>
                    <dd className="text-slate-900">{permitDetails.status}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-600">Created Date</dt>
                    <dd className="text-slate-900">
                      {formatDate(permitDetails.createdDate)}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
            {permitList.length > 0 && (
              <div className="space-y-2">
                {permitList.map((permit) => (
                  <div
                    key={permit.permitId}
                    className="rounded-md border border-slate-200 bg-slate-50 p-4"
                  >
                    <dl className="grid gap-2 text-sm md:grid-cols-2">
                      <div>
                        <dt className="font-medium text-slate-600">Permit ID</dt>
                        <dd className="text-slate-900">{permit.permitId}</dd>
                      </div>
                      <div>
                        <dt className="font-medium text-slate-600">Business Name</dt>
                        <dd className="text-slate-900">{permit.businessName}</dd>
                      </div>
                      <div>
                        <dt className="font-medium text-slate-600">Permit Type</dt>
                        <dd className="text-slate-900">{permit.permitType}</dd>
                      </div>
                      <div>
                        <dt className="font-medium text-slate-600">Status</dt>
                        <dd className="text-slate-900">{permit.status}</dd>
                      </div>
                      <div>
                        <dt className="font-medium text-slate-600">Created Date</dt>
                        <dd className="text-slate-900">
                          {formatDate(permit.createdDate)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="rounded-lg bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Update Permit Status</h2>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <FormField label="Permit ID" htmlFor="update-permit-id">
              <TextInput
                id="update-permit-id"
                placeholder="Enter permit ID"
                value={updatePermitId}
                onChange={(event) => setUpdatePermitId(event.target.value)}
              />
            </FormField>

            <FormField label="New Status" htmlFor="update-status">
              <SelectInput
                id="update-status"
                value={updateStatus}
                onChange={(event) => setUpdateStatus(event.target.value as PermitStatus)}
              >
                {PERMIT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </SelectInput>
            </FormField>

            <div className="flex items-end">
              <ActionButton
                onClick={handleUpdateStatus}
                isLoading={updateLoading}
                loadingLabel="Updating..."
              >
                Update
              </ActionButton>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {updateSuccess && <StatusMessage tone="success" message={updateSuccess} />}
            {updateError && <StatusMessage tone="error" message={updateError} />}
          </div>
        </section>
      </div>
    </main>
  )
}

export default App
