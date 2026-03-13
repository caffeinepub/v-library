import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetActiveIssues,
  useGetAllBooks,
  useGetAllStudents,
  useIssueBook,
  useReturnBook,
} from "@/hooks/useQueries";
import { BookMarked, Calendar, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

function formatDate(ts: bigint) {
  return new Date(Number(ts)).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function IssueBooksPage() {
  const { data: books } = useGetAllBooks();
  const { data: students } = useGetAllStudents();
  const { data: activeIssues, isLoading: issuesLoading } = useGetActiveIssues();
  const issueBook = useIssueBook();
  const returnBook = useReturnBook();

  const today = new Date();
  const defaultDue = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  const toInputDate = (d: Date) => d.toISOString().split("T")[0];

  const [form, setForm] = useState({
    studentId: "",
    bookId: "",
    issueDate: toInputDate(today),
    dueDate: toInputDate(defaultDue),
  });

  const availableBooks = books?.filter((b) => Number(b.availableQuantity) > 0);

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.studentId || !form.bookId) {
      toast.error("Please select both a student and a book");
      return;
    }
    try {
      await issueBook.mutateAsync({
        studentId: BigInt(form.studentId),
        bookId: BigInt(form.bookId),
        issueDate: BigInt(new Date(form.issueDate).getTime()),
        dueDate: BigInt(new Date(form.dueDate).getTime()),
      });
      const book = books?.find((b) => String(b.id) === form.bookId);
      const student = students?.find((s) => String(s.id) === form.studentId);
      toast.success(`"${book?.title}" issued to ${student?.name}`);
      setForm({
        studentId: "",
        bookId: "",
        issueDate: toInputDate(today),
        dueDate: toInputDate(defaultDue),
      });
    } catch {
      toast.error("Failed to issue book");
    }
  };

  const handleReturn = async (issueId: bigint, bookTitle: string) => {
    try {
      await returnBook.mutateAsync(issueId);
      toast.success(`"${bookTitle}" returned successfully`);
    } catch {
      toast.error("Failed to process return");
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">
          Issue Books
        </h1>
        <p className="text-muted-foreground mt-1">
          Issue books to students and manage returns
        </p>
      </div>

      {/* Issue Form */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-xl p-6"
      >
        <h2 className="font-display text-lg font-semibold text-foreground mb-5 flex items-center gap-2">
          <BookMarked className="w-5 h-5 text-primary" />
          Issue a Book
        </h2>
        <form onSubmit={handleIssue}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
            <div className="space-y-2">
              <Label>Select Student *</Label>
              <Select
                value={form.studentId}
                onValueChange={(v) => setForm({ ...form, studentId: v })}
              >
                <SelectTrigger
                  data-ocid="issues.select"
                  className="bg-muted/50"
                >
                  <SelectValue placeholder="Choose a student" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {students?.map((s) => (
                    <SelectItem key={String(s.id)} value={String(s.id)}>
                      {s.name}{" "}
                      <span className="text-muted-foreground">
                        ({s.studentId})
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Select Book *</Label>
              <Select
                value={form.bookId}
                onValueChange={(v) => setForm({ ...form, bookId: v })}
              >
                <SelectTrigger
                  data-ocid="issues.select"
                  className="bg-muted/50"
                >
                  <SelectValue placeholder="Choose a book" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {availableBooks?.map((b) => (
                    <SelectItem key={String(b.id)} value={String(b.id)}>
                      {b.title}{" "}
                      <span className="text-muted-foreground">
                        ({String(b.availableQuantity)} available)
                      </span>
                    </SelectItem>
                  ))}
                  {(!availableBooks || availableBooks.length === 0) && (
                    <SelectItem value="none" disabled>
                      No books available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Issue Date *
              </Label>
              <Input
                data-ocid="issues.input"
                type="date"
                value={form.issueDate}
                onChange={(e) =>
                  setForm({ ...form, issueDate: e.target.value })
                }
                required
                className="bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Due Date *
              </Label>
              <Input
                data-ocid="issues.input"
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                required
                className="bg-muted/50"
              />
            </div>
          </div>
          <Button
            data-ocid="issues.submit_button"
            type="submit"
            disabled={issueBook.isPending || !form.studentId || !form.bookId}
            className="bg-primary text-primary-foreground gap-2 px-8"
          >
            {issueBook.isPending ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Issuing...
              </span>
            ) : (
              <>
                <BookMarked className="w-4 h-4" />
                Issue Book
              </>
            )}
          </Button>
        </form>
      </motion.div>

      {/* Active Issues Table */}
      <div>
        <h2 className="font-display text-xl font-semibold text-foreground mb-4">
          Active Issues
          {activeIssues && activeIssues.length > 0 && (
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({activeIssues.length} total)
            </span>
          )}
        </h2>
        {issuesLoading ? (
          <div data-ocid="issues.loading_state" className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14 rounded-lg" />
            ))}
          </div>
        ) : !activeIssues || activeIssues.length === 0 ? (
          <div
            data-ocid="issues.empty_state"
            className="glass-card rounded-xl p-16 text-center"
          >
            <BookMarked className="w-14 h-14 mx-auto mb-4 text-muted-foreground opacity-40" />
            <p className="text-muted-foreground font-medium">
              No active issues
            </p>
            <p className="text-muted-foreground/60 text-sm mt-1">
              Issue a book above to get started
            </p>
          </div>
        ) : (
          <div className="glass-card rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table data-ocid="issues.table" className="w-full">
                <thead>
                  <tr className="border-b border-border/70">
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      #
                    </th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Book
                    </th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Student
                    </th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">
                      Issue Date
                    </th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Due Date
                    </th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {activeIssues.map((issue, idx) => {
                    const book = books?.find((b) => b.id === issue.bookId);
                    const student = students?.find(
                      (s) => s.id === issue.studentId,
                    );
                    const dueDate = new Date(Number(issue.dueDate));
                    const isOverdue = dueDate < new Date();
                    return (
                      <motion.tr
                        key={String(issue.id)}
                        data-ocid="issues.row"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: idx * 0.04 }}
                        className="border-b border-border/30 last:border-0 hover:bg-muted/20 transition-colors"
                      >
                        <td className="px-5 py-4 text-muted-foreground text-sm">
                          {idx + 1}
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-foreground text-sm">
                            {book?.title ?? `Book #${String(issue.bookId)}`}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs font-bold flex-shrink-0">
                              {(student?.name ?? "?").charAt(0).toUpperCase()}
                            </div>
                            <p className="text-sm text-foreground">
                              {student?.name ??
                                `Student #${String(issue.studentId)}`}
                            </p>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-sm text-muted-foreground hidden md:table-cell">
                          {formatDate(issue.issueDate)}
                        </td>
                        <td className="px-5 py-4 text-sm">
                          <span
                            className={
                              isOverdue
                                ? "text-destructive font-medium"
                                : "text-muted-foreground"
                            }
                          >
                            {formatDate(issue.dueDate)}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <Badge
                            variant={isOverdue ? "destructive" : "secondary"}
                            className="text-xs"
                          >
                            {isOverdue ? "Overdue" : "Active"}
                          </Badge>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                data-ocid="issues.secondary_button"
                                variant="ghost"
                                size="sm"
                                className="text-muted-foreground hover:text-primary hover:bg-primary/10 gap-1.5"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Return
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent
                              data-ocid="issues.dialog"
                              className="bg-card border-border"
                            >
                              <AlertDialogHeader>
                                <AlertDialogTitle className="font-display">
                                  Return Book?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Confirm return of &quot;
                                  {book?.title ?? "this book"}&quot; from{" "}
                                  {student?.name ?? "this student"}?
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel data-ocid="issues.cancel_button">
                                  Cancel
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  data-ocid="issues.confirm_button"
                                  onClick={() =>
                                    handleReturn(
                                      issue.id,
                                      book?.title ?? "Book",
                                    )
                                  }
                                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                                >
                                  Confirm Return
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
