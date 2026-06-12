import { useState, useMemo } from 'react'
import { useUsers } from '@/hooks/useUsers'
import { useAuthStore } from '@/stores/auth.store'
import { AppShell } from '@/components/layout/AppShell'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Table, ColumnDef, SortState } from '@/components/ui/Table'
import { UserFormModal } from '@/components/users/UserFormModal'
import { UserDetailModal } from '@/components/users/UserDetailModal'
import { User, UserRole } from '@/types/auth'
import { CreateUserPayload, UpdateUserPayload, ListUsersParams } from '@/types/users'
import { clsx } from 'clsx'
// import { avatarUrl } from '@/lib/avatar'

const roleBadge: Record<UserRole, 'purple'|'blue'|'zinc'> = {
  SUPER_ADMIN: 'purple', ADMIN: 'blue', USER: 'zinc',
}

function Avatar({ email, avatarPath }: { email: string; avatarPath?: string | null }) {
  const url = '';//avatarUrl(avatarPath)
  return (
    <div className="w-9 h-9 rounded-full bg-brand-100 dark:bg-brand-900/40 flex items-center justify-center text-brand-700 dark:text-brand-400 text-sm font-semibold shrink-0 select-none overflow-hidden">
      {url ? <img src={url} alt={email} className="w-full h-full object-cover" /> : email[0].toUpperCase()}
    </div>
  )
}

function Tooltip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="relative group/tip">
      {children}
      <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 opacity-0 group-hover/tip:opacity-100 transition-opacity duration-150">
        <div className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium px-2 py-1 rounded-[6px] whitespace-nowrap shadow-lg">
          {label}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-zinc-900 dark:border-t-zinc-100"/>
        </div>
      </div>
    </div>
  )
}

function IconBtn({ label, onClick, variant = 'default', children }: {
  label: string; onClick: () => void; variant?: 'default'|'danger'; children: React.ReactNode
}) {
  return (
    <Tooltip label={label}>
      <button
        onClick={onClick}
        className={clsx(
          'w-8 h-8 flex items-center justify-center rounded-apple transition-all duration-150',
          variant === 'danger'
            ? 'text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40'
            : 'text-text-tertiary dark:text-zinc-500 hover:text-text-primary dark:hover:text-white hover:bg-surface-grouped dark:hover:bg-zinc-800',
        )}
      >
        {children}
      </button>
    </Tooltip>
  )
}

// ── Filter bar ─────────────────────────────────────────────────────────────────
function FilterBar({ onSearch }: { onSearch: (f: ListUsersParams) => void }) {
  const [email,      setEmail]      = useState('')
  const [isActive,   setIsActive]   = useState('')
  const [joinedFrom, setJoinedFrom] = useState('')
  const [joinedTo,   setJoinedTo]   = useState('')

  const handleSearch = () => {
    onSearch({
      email:      email      || undefined,
      isActive:   isActive   || undefined,
      joinedFrom: joinedFrom || undefined,
      joinedTo:   joinedTo   || undefined,
    })
  }

  const handleReset = () => {
    setEmail(''); setIsActive(''); setJoinedFrom(''); setJoinedTo('')
    onSearch({})
  }

  const hasFilters = email || isActive || joinedFrom || joinedTo

  return (
    <Card padding="sm">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Input
          label="Email"
          placeholder="Search email…"
          value={email}
          onChange={e => setEmail(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
        />
        <Select
          label="Status"
          value={isActive}
          onChange={e => setIsActive(e.target.value)}
          options={[
            { value: '',      label: 'All statuses' },
            { value: 'true',  label: 'Active'       },
            { value: 'false', label: 'Inactive'     },
          ]}
        />
        <Input
          label="Joined from"
          type="date"
          value={joinedFrom}
          onChange={e => setJoinedFrom(e.target.value)}
        />
        <Input
          label="Joined to"
          type="date"
          value={joinedTo}
          onChange={e => setJoinedTo(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-2 mt-3 justify-end">
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={handleReset}>
            Clear
          </Button>
        )}
        <Button size="sm" onClick={handleSearch}>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z"/>
          </svg>
          Search
        </Button>
      </div>
    </Card>
  )
}

export default function UsersPage() {
  const actor        = useAuthStore(s => s.user)
  const isSuperAdmin = actor?.role === 'SUPER_ADMIN'

  const { data, loading, page, setPage, limit, changeLimit, applyFilters, create, update, remove } = useUsers()

  const [formOpen,      setFormOpen]      = useState(false)
  const [editTarget,    setEditTarget]    = useState<User | null>(null)
  const [detailUser,    setDetailUser]    = useState<User | null>(null)
  const [saving,        setSaving]        = useState(false)
  const [deleteTarget,  setDeleteTarget]  = useState<User | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [bulkDeleting,   setBulkDeleting]   = useState(false)

  // Sorting — client-side over the current page of results
  const [sort, setSort] = useState<SortState>({ key: 'createdDate', direction: 'desc' })

  // Row selection
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set())

  const openCreate = () => { setEditTarget(null); setFormOpen(true) }
  const openEdit   = (u: User) => { setEditTarget(u); setFormOpen(true) }
  const closeForm  = () => { setFormOpen(false); setEditTarget(null) }

  const handleFormSubmit = async (payload: CreateUserPayload | UpdateUserPayload, avatar?: File) => {
    setSaving(true)
    const result = editTarget
      ? await update(editTarget.id, payload as UpdateUserPayload, avatar)
      : await create(payload as CreateUserPayload, avatar)
    setSaving(false)
    return result
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    await remove(deleteTarget.id)
    setDeleteLoading(false)
    setDeleteTarget(null)
  }

  const handleBulkDelete = async () => {
    setBulkDeleting(true)
    for (const id of selectedKeys) {
      // eslint-disable-next-line no-await-in-loop
      await remove(id)
    }
    setBulkDeleting(false)
    setBulkDeleteOpen(false)
    setSelectedKeys(new Set())
  }

  const canDelete = (u: User) => isSuperAdmin && u.id !== actor?.id && u.role !== 'SUPER_ADMIN'

  // ── Dynamic column definitions ──────────────────────────────────────────────
  const columns = useMemo((): ColumnDef<User>[] => [
    {
      key: 'user',
      header: 'User',
      sortable: true,
      sortKey: 'email',
      render: (u) => (
        <div className="flex items-center gap-3">
          <Avatar email={u.email} avatarPath={u.avatarPath} />
          <div>
            <p className="font-medium text-text-primary dark:text-white leading-tight">
              {u.firstName ? `${u.firstName} ${u.lastName ?? ''}`.trim() : u.email}
            </p>
            {u.firstName && (
              <p className="text-xs text-text-tertiary dark:text-zinc-500 mt-0.5">{u.email}</p>
            )}
            {u.jobTitle && (
              <p className="text-xs text-text-tertiary dark:text-zinc-500">{u.jobTitle}</p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      sortable: true,
      render: (u) => <Badge variant={roleBadge[u.role]}>{u.role}</Badge>,
    },
    {
      key: 'isActive',
      header: 'Status',
      sortable: true,
      render: (u) => (
        <Badge variant={u.isActive ? 'green' : 'red'}>
          {u.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'createdDate',
      header: 'Joined',
      sortable: true,
      className: 'text-xs text-text-secondary dark:text-zinc-400 whitespace-nowrap',
      render: (u) => new Date(u.createdDate).toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric',
      }),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      width: 'w-32',
      render: (u) => (
        <div className="flex items-center justify-end gap-0.5">
          <IconBtn label="View details" onClick={() => setDetailUser(u)}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
            </svg>
          </IconBtn>
          <IconBtn label="Edit user" onClick={() => openEdit(u)}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
            </svg>
          </IconBtn>
          {canDelete(u) ? (
            <IconBtn label="Delete user" onClick={() => setDeleteTarget(u)} variant="danger">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
            </IconBtn>
          ) : <div className="w-8" />}
        </div>
      ),
    },
  ], [isSuperAdmin, actor?.id])

  // Selected users that are actually deletable (for bulk action gating)
  const deletableSelectedCount = useMemo(() => {
    if (!data) return 0
    return data.data.filter(u => selectedKeys.has(u.id) && canDelete(u)).length
  }, [data, selectedKeys, isSuperAdmin, actor?.id])

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-5 animate-fade-up">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-text-primary dark:text-white">Users</h1>
            <p className="text-sm text-text-secondary dark:text-zinc-400 mt-0.5">
              {data ? `${data.total} total` : 'Manage accounts and permissions'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {selectedKeys.size > 0 && deletableSelectedCount > 0 && (
              <Button variant="danger" size="sm" onClick={() => setBulkDeleteOpen(true)}>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                </svg>
                Delete {deletableSelectedCount}
              </Button>
            )}
            <Button onClick={openCreate} size="sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/>
              </svg>
              New User
            </Button>
          </div>
        </div>

        {/* Filter bar */}
        <FilterBar onSearch={(f) => { applyFilters(f); setSelectedKeys(new Set()) }} />

        {/* Table */}
        <Card padding="none">
          <Table<User>
            columns={columns}
            data={data?.data ?? []}
            rowKey={(u) => u.id}
            loading={loading}
            loadingLabel="Loading users…"
            emptyTitle="No users match your filters."
            emptyAction={
              <button onClick={() => applyFilters({})} className="text-xs text-brand-600 hover:underline">
                Clear filters
              </button>
            }
            sort={sort}
            onSortChange={setSort}
            selectable={isSuperAdmin}
            selectedKeys={selectedKeys}
            onSelectionChange={setSelectedKeys}
            page={page}
            totalPages={data?.totalPages}
            total={data?.total}
            onPageChange={setPage}
            limit={limit}
            onLimitChange={changeLimit}
            pageSizeLabel="rows"
          />
        </Card>
      </div>

      <UserFormModal open={formOpen} onClose={closeForm} onSubmit={handleFormSubmit} user={editTarget} isSuperAdmin={isSuperAdmin} saving={saving} />
      <UserDetailModal user={detailUser} onClose={() => setDetailUser(null)} onEdit={u => { setDetailUser(null); openEdit(u) }} onDelete={u => { setDetailUser(null); setDeleteTarget(u) }} isSuperAdmin={isSuperAdmin} currentUserId={actor?.id ?? ''} />
      <ConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={() => void handleDelete()} loading={deleteLoading} title="Delete User" message={`Permanently delete ${deleteTarget?.email}? This cannot be undone.`} confirmLabel="Delete" />
      <ConfirmDialog
        open={bulkDeleteOpen}
        onClose={() => setBulkDeleteOpen(false)}
        onConfirm={() => void handleBulkDelete()}
        loading={bulkDeleting}
        title="Delete Selected Users"
        message={`Permanently delete ${deletableSelectedCount} user(s)? This cannot be undone.`}
        confirmLabel="Delete"
      />
    </AppShell>
  )
}
