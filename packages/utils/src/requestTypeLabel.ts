export const REQUEST_TYPE_LABELS: Record<string, string> = {
  leave_request: "Cuti",
  permit_request: "Izin",
  absence_request: "Absen",
  overtime_request: "Lembur",
  job_posting_request: "Pengajuan Karyawan",
  dynamic_template: "Memo Internal",
  asset_request: "Pengajuan Aset",
  asset_maintenance_request: "Pengajuan Perawatan Aset",
  asset_loan_request: "Pengajuan Peminjaman Aset",
  asset_deletion_request: "Pengajuan Penghapusan Aset",
  non_template: "Memo Internal (Non Template)",
}

export function getRequestTypeLabel(type: string | undefined): string {
  if (!type) return "—"
  return REQUEST_TYPE_LABELS[type] || type
}

export function getRequestTypeOptions() {
  return [
    { value: "dynamic_template", label: "Memo Internal" },
    { value: "non_template", label: "Memo Internal (Non Template)" },
    { value: "leave_request", label: "Cuti" },
    { value: "permit_request", label: "Izin" },
    { value: "absence_request", label: "Absen" },
    { value: "overtime_request", label: "Lembur" },
    { value: "job_posting_request", label: "Pengajuan Karyawan" },
    {
      value: "asset_request",
      label: "Pengajuan Aset",
    },
    {
      value: "asset_maintenance_request",
      label: "Pengajuan Perawatan Aset",
    },
    {
      value: "asset_loan_request",
      label: "Pengajuan Peminjaman Aset",
    },
    {
      value: "asset_deletion_request",
      label: "Pengajuan Penghapusan Aset",
    },
  ]
}

export function getStaticRequestTypeOptions() {
  return [
    { value: "leave_request", label: "Cuti" },
    { value: "permit_request", label: "Izin" },
    { value: "absence_request", label: "Absen" },
    { value: "overtime_request", label: "Lembur" },
    { value: "job_posting_request", label: "Pengajuan Karyawan" },
    {
      value: "asset_request",
      label: "Pengajuan Aset",
    },
    {
      value: "asset_maintenance_request",
      label: "Pengajuan Perawatan Aset",
    },
    {
      value: "asset_loan_request",
      label: "Pengajuan Peminjaman Aset",
    },
    {
      value: "asset_deletion_request",
      label: "Pengajuan Penghapusan Aset",
    },
  ]
}
