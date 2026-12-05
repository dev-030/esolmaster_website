import { Task } from "@/types/task"

// The same skill colours as the rest of the site, so the list scans by type.
const skillDot: Record<Task["type"], string> = {
  LISTENING: "bg-listen",
  READING: "bg-read",
  WRITING: "bg-write",
  SPEAKING: "bg-speak",
  GRAMMAR: "bg-rose-500",
  VOCABULARY: "bg-teal-500",
}

const titleCase = (value: string) => value.charAt(0) + value.slice(1).toLowerCase()

export const PendingTaskCard = ({
  task,
  onApprove,
  onReject,
}: {
  task: Task
  onApprove: (id: string) => void
  onReject: (id: string) => void
}) => {
  const submitted = new Date(task.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })

  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-shell-ink">{task.title}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-shell-muted">
          <span className="inline-flex items-center gap-1.5 font-medium text-shell-secondary">
            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${skillDot[task.type] || "bg-shell-muted"}`} />
            {titleCase(task.type)}
          </span>
          <span>
            From {task.createdBy.firstName} {task.createdBy.lastName}, {submitted}
          </span>
        </p>
      </div>

      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => onReject(task.id)}
          className="h-11 flex-1 rounded-lg border border-shell-border bg-shell-surface px-3 text-ui font-medium text-shell-secondary hover:border-rose-300 hover:bg-rose-500/10 hover:text-rose-600 sm:h-8 sm:flex-none transition-[background-color,border-color,color,transform] hover:-translate-y-px active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transform-none"
        >
          Reject
        </button>
        <button
          type="button"
          onClick={() => onApprove(task.id)}
          className="h-11 flex-1 rounded-lg bg-emerald-700 px-3.5 text-ui font-medium text-white hover:bg-emerald-800 sm:h-8 sm:flex-none transition-[background-color,border-color,color,transform] hover:-translate-y-px active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transform-none"
        >
          Approve
        </button>
      </div>
    </li>
  )
}
