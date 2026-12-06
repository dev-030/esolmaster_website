import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { adminCard, adminCardHeader, adminCardTitle } from "../ui";

const initials = (name: string) =>
  name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

export interface TopTeacher {
  id: string;
  name: string;
  avatar: string | null;
  students: number;
  tasksCreated: number;
  avgScore: number; // percentage
}

const th = "px-5 py-2.5 text-left text-xs font-medium text-shell-muted";
const td = "px-5 py-3 text-sm text-shell-secondary tabular-nums";

export const TopTeachersTable = ({ topTeachers }: { topTeachers: TopTeacher[] }) => (
  <section className={`${adminCard} min-w-0 overflow-hidden`}>
    <div className={adminCardHeader}>
      <h2 className={adminCardTitle}>Top teachers</h2>
      <span className="text-xs text-shell-muted">By average learner score</span>
    </div>
    {topTeachers.length === 0 ? (
      <div className="px-5 py-12 text-center">
        <p className="text-sm font-medium text-shell-ink">No teachers yet</p>
        <p className="mt-1 text-sm text-shell-muted">Teachers appear here once they have classes.</p>
      </div>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-shell-border bg-shell-subtle/60">
            <tr>
              <th className={th}>Teacher</th>
              <th className={th}>Learners</th>
              <th className={th}>Activities created</th>
              <th className={th}>Average score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-shell-border">
            {topTeachers.map((t) => (
              <tr key={t.id} className="transition-colors hover:bg-shell-subtle/60">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-7 w-7 shrink-0">
                      {t.avatar && <AvatarImage src={t.avatar} alt="" />}
                      <AvatarFallback className="bg-shell-accent text-xs font-medium text-primary">{initials(t.name)}</AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium text-shell-ink">{t.name}</span>
                  </div>
                </td>
                <td className={td}>{t.students}</td>
                <td className={td}>{t.tasksCreated}</td>
                <td className="px-5 py-3">
                  <div className="flex min-w-36 items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-shell-ink/10">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${t.avgScore}%` }} />
                    </div>
                    <span className="w-9 shrink-0 text-xs font-medium text-shell-secondary tabular-nums">{t.avgScore}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </section>
);
