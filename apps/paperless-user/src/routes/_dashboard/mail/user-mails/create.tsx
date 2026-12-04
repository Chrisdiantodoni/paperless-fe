import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { createMailSearchSchema } from "@/schema/mail/create-mail-search.schema"
import { Card, CardContent } from "@workspace/ui/components/ui/card"
import { Badge } from "@workspace/ui/components/ui/badge"
import { useAppForm } from "@workspace/forms/src/forms"
import { useUser } from "@/hooks/queries/use-user"
import { handleApiError } from "@/lib/handle-api-error"
import { Button } from "@workspace/ui/components/ui/button"
import { toast } from "sonner"
import { createUserMail } from "@/server/mails"
import { createMailPayloadSchema } from "@/schema/mail/create-mail-body.schema"
import { getRequestTypeLabel } from "@workspace/utils"
import { ArrowLeft } from "lucide-react"
import { BasicInfoSection } from "@/components/create/sections/BasicInfoSection"
import { RequestDetailsSection } from "@/components/create/sections/RequestDetailsSection"
import { SummaryCard } from "@/components/create/sections/SummaryCard"
import { ErrorSummaryCard } from "@/components/create/sections/ErrorSummaryCard"
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes"
import { useStore } from "@tanstack/react-form"
import { useConfirm } from "@workspace/ui/components/ui/confirm-dialog"
import { useRef } from "react"
import { getDynamicMailTemplateById } from "@/server/master"
import { getFormFieldErrors, useFormFieldErrors } from "@/hooks/use-form-errors"
import { PageHeader } from "@workspace/ui/components/page-header"
import { PageWrapper } from "@workspace/ui/components/page-wrapper"

export const Route = createFileRoute("/_dashboard/mail/user-mails/create")({
  component: RouteComponent,
  validateSearch: createMailSearchSchema,
  loaderDeps: ({ search }) => ({
    template_id: search.template_id,
    template_type: search.request_type,
  }),
  loader: async ({ deps }) => {
    const { template_id, template_type } = deps

    // Hanya fetch jika request_type adalah dynamic dan template_id tersedia
    const isDynamic =
      template_type === "dynamic" || template_type === "dynamic_template"
    if (!isDynamic || !template_id) {
      return null
    }

    const res = await getDynamicMailTemplateById({ data: template_id })
    return res
  },
})
function getDefaultFormValues(
  search: {
    request_type: string
    template_id?: string
  },
  template?: any
) {
  const templateId = search.template_id ?? null

  return {
    request_type: search.request_type,
    notes: "" as string | null,
    sub_title: "" as string,
    delegations: [] as Array<{ value: string; label?: string }>,
    superior_user_id: { value: "", label: "" },
    attachments: [] as File[],

    leave_data:
      search.request_type === "leave_request"
        ? {
            static_mail_template_id: templateId,
            start_date: "",
            end_date: "",
            days_taken: 1,
            leave_type: "",
            reason: "",
          }
        : undefined,

    permit_data:
      search.request_type === "permit_request"
        ? {
            static_mail_template_id: templateId,
            date: "",
            permit_type: "Terlambat Masuk Kantor" as const,
            start_work_at: "",
            exit_time: "",
            return_time: "",
            end_work_at: "",
            reason: "",
          }
        : undefined,

    absence_data:
      search.request_type === "absence_request"
        ? {
            static_mail_template_id: templateId,
            start_date: "",
            end_date: "",
            reason: "",
          }
        : undefined,

    overtime_data:
      search.request_type === "overtime_request"
        ? {
            static_mail_template_id: templateId,
            reason: "",
            details: [
              {
                user_id: "",
                date: "",
                start_time: "",
                end_time: "",
                reason: "",
              },
            ],
          }
        : undefined,

    dynamic_data:
      search.request_type === "dynamic_template"
        ? {
            dynamic_mail_template_id: templateId,
            payload: "",
            form_schema:
              template && Array.isArray(template.form_schema)
                ? template.form_schema.map((field: any) => ({
                    key: field.key,
                    value: "",
                    label: field.label,
                    type: field.type,
                    is_required: field.is_required,
                  }))
                : [],
          }
        : undefined,
    job_posting_data:
      search.request_type === "job_posting_request"
        ? {
            static_mail_template_id: templateId,
            title: "",
            employment_type: null,
            description: "",
            additional_info: "",
            qualifications: [],
            areas: [],
            deadline_at: "",
            branch_id: "",
            address: "",
          }
        : undefined,
    asset_data:
      search.request_type === "asset_request"
        ? {
            static_mail_template_id: templateId,
            notes: "",
            details: [{}],
          }
        : undefined,
    asset_maintenance_data:
      search.request_type === "asset_maintenance_request"
        ? {
            static_mail_template_id: templateId,
            asset_id: "",
            vendor_id: "",
            title: "",
            reason: "",
            items: [],
          }
        : undefined,
    asset_loan_data:
      search.request_type === "asset_maintenance_request"
        ? {
            static_mail_template_id: templateId,
            asset_id: "",
            vendor_id: "",
            title: "",
            reason: "",
            items: [],
          }
        : undefined,
    asset_deletion_data:
      search.request_type === "asset_maintenance_request"
        ? {
            static_mail_template_id: templateId,
            asset_id: "",
            vendor_id: "",
            title: "",
            reason: "",
            items: [],
          }
        : undefined,
  }
}

function RouteComponent() {
  const search = Route.useSearch()
  const template = Route.useLoaderData()

  const navigate = useNavigate()
  const { data: user } = useUser()
  const confirm = useConfirm()
  const filesRef = useRef<File[]>([])

  const form = useAppForm({
    defaultValues: getDefaultFormValues(search, template),
    validators: {
      onChange: createMailPayloadSchema as any,
    },
    onSubmitInvalid: ({ formApi }) => {
      const errors = getFormFieldErrors(formApi)
      if (errors.length > 0) {
        toast.error(
          `Form tidak valid: ${errors
            .map((e) => `${e.label}: ${e.message}`)
            .join("; ")}`
        )
      }
    },
    canSubmitWhenInvalid: true,
    onSubmit: async ({ value }) => {
      const confirmed = await confirm({
        title: "Konfirmasi Kirim Mail",
        description: "Apakah Anda yakin ingin mengirim mail ini?",
      })
      console.log(value)

      if (!confirmed) return

      if (value.leave_data?.days_taken ?? 0 > user.leave_quota) {
        toast.error("Jumlah Cuti yang diambil melebihi kuota yang tersisa")
        return
      }

      try {
        const formData = new FormData()

        formData.append(
          "request_type",
          value.request_type === "dynamic_template"
            ? "dynamic"
            : value.request_type
        )
        formData.append("user_id", user.id)
        if (value.notes) {
          formData.append("notes", value.notes)
        }
        if (value.sub_title) {
          formData.append("sub_title", value.sub_title)
        }
        if (value.superior_user_id.value) {
          formData.append("superior_user_id", value.superior_user_id.value)
        }

        if (value.delegations && value.delegations.length > 0) {
          value.delegations.forEach((delegation, index) => {
            const userId = delegation?.value ?? delegation
            if (userId) {
              formData.append(`delegations[${index}][user_id]`, String(userId))
            }
          })
        }

        if (filesRef.current && filesRef.current.length > 0) {
          filesRef.current.forEach((file) => {
            formData.append("attachments[]", file)
          })
        }

        const templateId = search.template_id

        if (value.request_type === "leave_request" && value.leave_data) {
          const leaveData = {
            ...value.leave_data,
            static_mail_template_id:
              value.leave_data.static_mail_template_id || templateId,
          }
          Object.entries(leaveData).forEach(([k, v]) => {
            if (v !== undefined && v !== null) {
              formData.append(`leave_data[${k}]`, String(v))
            }
          })
        }

        if (value.request_type === "permit_request" && value.permit_data) {
          const permitData = {
            ...value.permit_data,
            static_mail_template_id:
              value.permit_data.static_mail_template_id || templateId,
          }
          Object.entries(permitData).forEach(([k, v]) => {
            if (v !== undefined && v !== null) {
              formData.append(`permit_data[${k}]`, String(v))
            }
          })
        }

        if (value.request_type === "absence_request" && value.absence_data) {
          const absenceData = {
            ...value.absence_data,
            static_mail_template_id:
              value.absence_data.static_mail_template_id || templateId,
          }
          Object.entries(absenceData).forEach(([k, v]) => {
            if (v !== undefined && v !== null) {
              formData.append(`absence_data[${k}]`, String(v))
            }
          })
        }

        if (
          value.request_type === "job_posting_request" &&
          value.job_posting_data
        ) {
          const jobPostingData = {
            ...value.job_posting_data,
            static_mail_template_id:
              value.job_posting_data.static_mail_template_id || templateId,
          }
          Object.entries(jobPostingData).forEach(([key, fieldValue]) => {
            if (fieldValue === undefined || fieldValue === null) return
            if (Array.isArray(fieldValue)) {
              fieldValue.forEach((item, index) => {
                formData.append(
                  `job_posting_data[${key}][${index}]`,
                  String(item)
                )
              })
              return
            }
            formData.append(`job_posting_data[${key}]`, String(fieldValue))
          })
        }

        if (value.request_type === "overtime_request" && value.overtime_data) {
          const otData = value.overtime_data
          const otTemplateId = otData.static_mail_template_id || templateId
          if (otTemplateId) {
            formData.append(
              "overtime_data[static_mail_template_id]",
              otTemplateId
            )
          }
          if (otData.reason) {
            formData.append("overtime_data[reason]", otData.reason)
          }

          if (Array.isArray(otData.details)) {
            otData.details.forEach((item: any, idx: number) => {
              Object.entries(item).forEach(([k, v]) => {
                if (v !== undefined && v !== null) {
                  formData.append(
                    `overtime_data[details][${idx}][${k}]`,
                    String(v)
                  )
                }
              })
            })
          }
        }
        if (value.request_type === "dynamic_template" && value.dynamic_data) {
          const dynamicData = value.dynamic_data
          const dtTemplateId =
            dynamicData.dynamic_mail_template_id || templateId

          if (dtTemplateId) {
            formData.append(
              "dynamic_data[dynamic_mail_template_id]",
              dtTemplateId
            )
          }

          if (dynamicData.payload) {
            formData.append("dynamic_data[content]", dynamicData.payload)
          }

          if (Array.isArray(dynamicData.form_schema)) {
            formData.append(
              "dynamic_data[form_schema]",
              JSON.stringify(dynamicData.form_schema)
            )
          }
        }

        const result = await createUserMail({ data: formData })

        if (!result.success) {
          toast.error(result.error || "Gagal membuat mail")

          if (result.details) {
            const detailMessages = Object.entries(result.details)
              .map(
                ([field, errors]: [string, any]) =>
                  `${field}: ${errors.join(", ")}`
              )
              .join("\n")
            toast.error(`Detail errors:\n${detailMessages}`)
          }

          return
        }

        toast.success("Mail berhasil dibuat")
        navigate({ to: "/mail/user-mails" })
      } catch (error) {
        handleApiError(error)
      }
    },
  })

  const isDirty = useStore(form.store, (state) => state.isDirty)
  const { confirmNavigation } = useUnsavedChanges({
    isDirty,
    message:
      "Anda memiliki perubahan yang belum disimpan. Yakin ingin meninggalkan halaman ini?",
  })

  const startDate = useStore(
    form.store,
    (state) => state.values.leave_data?.start_date
  )
  const endDate = useStore(
    form.store,
    (state) => state.values.leave_data?.end_date
  )
  const singleDate = useStore(
    form.store,
    (state) =>
      state.values.permit_data?.date || state.values.absence_data?.start_date
  )
  const daysTaken = useStore(
    form.store,
    (state) => state.values.leave_data?.days_taken
  )
  const delegations = useStore(
    form.store,
    (state) => state.values.delegations || []
  )
  const attachments = useStore(
    form.store,
    (state) => state.values.attachments || []
  )
  const fieldErrors = useFormFieldErrors(form)

  const showDelegationAndShowNotes =
    search.request_type === "leave_request" ||
    search.request_type === "absence_request"
  const showSuperior = [
    "asset_request",
    "asset_maintenance_request",
    "asset_loan_request",
    "asset_deletion_request",
  ].includes(search.request_type)

  return (
    <PageWrapper className="space-y-6">
      <PageHeader
        title={`Buat Mail: ${search.template_label}`}
        description={`${search.department_label} • ${getRequestTypeLabel(search.request_type)} • Lengkapi informasi surat dan penerima`}
        actions={
          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                confirmNavigation(() => navigate({ to: "/mail/user-mails" }))
              }
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </Button>
            {isDirty && (
              <Badge
                variant="outline"
                className="border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400"
              >
                Belum disimpan
              </Badge>
            )}
          </div>
        }
      />

      <form
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <BasicInfoSection
              form={form}
              departmentId={search.department_id}
              showDelegationAndShowNotes={showDelegationAndShowNotes}
              showSuperior={showSuperior}
              onFilesChange={(files) => {
                filesRef.current = files
              }}
            />
            <RequestDetailsSection
              form={form}
              requestType={search.request_type}
              template={template ?? undefined}
            />
          </div>

          <div className="hidden lg:block">
            <SummaryCard
              templateLabel={search.template_label}
              departmentLabel={search.department_label}
              startDate={startDate}
              endDate={endDate}
              singleDate={singleDate}
              duration={daysTaken ? `${daysTaken} hari kerja` : undefined}
              delegations={delegations}
              attachmentCount={attachments.length}
              status={isDirty ? "draft" : "ready"}
            />
          </div>
        </div>

        <Card className="mt-6">
          <CardContent className="">
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  confirmNavigation(() => navigate({ to: "/mail/user-mails" }))
                }
              >
                Batal
              </Button>
              <form.AppForm>
                <form.SubmitButton label="Kirim Mail" />
              </form.AppForm>
            </div>
          </CardContent>
        </Card>
      </form>
    </PageWrapper>
  )
}
