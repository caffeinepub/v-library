import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetActiveIssues,
  useGetAllBooks,
  useGetAllStudents,
} from "@/hooks/useQueries";
import {
  BookMarked,
  BookOpen,
  CheckCircle,
  Clock,
  TrendingUp,
  Users,
} from "lucide-react";
import { motion } from "motion/react";

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  delay,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="glass-card rounded-xl p-6 flex items-center gap-5"
    >
      <div
        className={`flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center ${color}`}
      >
        <Icon className="w-7 h-7" />
      </div>
      <div>
        <p className="text-muted-foreground text-sm font-medium">{label}</p>
        <p className="text-3xl font-display font-bold text-foreground mt-0.5">
          {value}
        </p>
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const { data: books, isLoading: booksLoading } = useGetAllBooks();
  const { data: students, isLoading: studentsLoading } = useGetAllStudents();
  const { data: activeIssues, isLoading: issuesLoading } = useGetActiveIssues();

  const totalBooks = books?.length ?? 0;
  const totalStudents = students?.length ?? 0;
  const totalActiveIssues = activeIssues?.length ?? 0;
  const availableBooks =
    books?.reduce((sum, b) => sum + Number(b.availableQuantity), 0) ?? 0;

  const isLoading = booksLoading || studentsLoading || issuesLoading;

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">
          Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">Overview of your library</p>
      </div>

      {isLoading ? (
        <div
          data-ocid="dashboard.loading_state"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5"
        >
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard
            icon={BookOpen}
            label="Total Books"
            value={totalBooks}
            color="bg-primary/20 text-primary"
            delay={0}
          />
          <StatCard
            icon={Users}
            label="Total Students"
            value={totalStudents}
            color="bg-accent/20 text-accent"
            delay={0.05}
          />
          <StatCard
            icon={BookMarked}
            label="Active Issues"
            value={totalActiveIssues}
            color="bg-chart-3/20 text-chart-3"
            delay={0.1}
          />
          <StatCard
            icon={CheckCircle}
            label="Available Books"
            value={availableBooks}
            color="bg-chart-1/20 text-chart-1"
            delay={0.15}
          />
        </div>
      )}

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card rounded-xl p-6"
        >
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h2 className="font-display text-lg font-semibold text-foreground">
              Recent Books
            </h2>
          </div>
          {booksLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10" />
              ))}
            </div>
          ) : books && books.length > 0 ? (
            <div className="space-y-3">
              {books
                .slice(-5)
                .reverse()
                .map((book) => (
                  <div
                    key={String(book.id)}
                    className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0"
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-4 h-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {book.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {book.author}
                      </p>
                    </div>
                    <span className="ml-auto text-xs text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full">
                      {String(book.availableQuantity)} left
                    </span>
                  </div>
                ))}
            </div>
          ) : (
            <div
              data-ocid="dashboard.empty_state"
              className="text-center py-8 text-muted-foreground"
            >
              <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No books added yet</p>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.35 }}
          className="glass-card rounded-xl p-6"
        >
          <div className="flex items-center gap-2 mb-5">
            <Clock className="w-5 h-5 text-accent" />
            <h2 className="font-display text-lg font-semibold text-foreground">
              Active Issues
            </h2>
          </div>
          {issuesLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10" />
              ))}
            </div>
          ) : activeIssues && activeIssues.length > 0 ? (
            <div className="space-y-3">
              {activeIssues
                .slice(-5)
                .reverse()
                .map((issue) => {
                  const book = books?.find((b) => b.id === issue.bookId);
                  const student = students?.find(
                    (s) => s.id === issue.studentId,
                  );
                  const due = new Date(Number(issue.dueDate));
                  const isOverdue = due < new Date();
                  return (
                    <div
                      key={String(issue.id)}
                      className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0"
                    >
                      <div className="w-8 h-8 rounded-lg bg-accent/15 flex items-center justify-center flex-shrink-0">
                        <BookMarked className="w-4 h-4 text-accent" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {book?.title ?? `Book #${String(issue.bookId)}`}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {student?.name ??
                            `Student #${String(issue.studentId)}`}
                        </p>
                      </div>
                      <span
                        className={`ml-auto text-xs px-2 py-0.5 rounded-full ${
                          isOverdue
                            ? "bg-destructive/20 text-destructive"
                            : "bg-primary/15 text-primary"
                        }`}
                      >
                        {isOverdue ? "Overdue" : due.toLocaleDateString()}
                      </span>
                    </div>
                  );
                })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No active issues</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
