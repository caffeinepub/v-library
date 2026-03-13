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
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAddStudent,
  useDeleteStudent,
  useGetAllStudents,
} from "@/hooks/useQueries";
import { Mail, Phone, Plus, Search, Trash2, Users, X } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

export default function StudentsPage() {
  const { data: students, isLoading } = useGetAllStudents();
  const addStudent = useAddStudent();
  const deleteStudent = useDeleteStudent();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    studentId: "",
    contact: "",
  });

  const filtered = students?.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.studentId.toLowerCase().includes(search.toLowerCase()),
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addStudent.mutateAsync(form);
      toast.success(`Student "${form.name}" added successfully`);
      setForm({ name: "", email: "", studentId: "", contact: "" });
      setOpen(false);
    } catch {
      toast.error("Failed to add student");
    }
  };

  const handleDelete = async (id: bigint, name: string) => {
    try {
      await deleteStudent.mutateAsync(id);
      toast.success(`Student "${name}" deleted`);
    } catch {
      toast.error("Failed to delete student");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Students
          </h1>
          <p className="text-muted-foreground mt-1">
            {students?.length ?? 0} students enrolled
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-ocid="students.open_modal_button" className="gap-2">
              <Plus className="w-4 h-4" />
              Add Student
            </Button>
          </DialogTrigger>
          <DialogContent
            data-ocid="students.dialog"
            className="bg-card border-border"
          >
            <DialogHeader>
              <DialogTitle className="font-display text-xl">
                Add New Student
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 mt-2">
              <div className="space-y-2">
                <Label>Full Name *</Label>
                <Input
                  data-ocid="students.input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Arjun Sharma"
                  required
                  className="bg-muted/50"
                />
              </div>
              <div className="space-y-2">
                <Label>Email Address *</Label>
                <Input
                  data-ocid="students.input"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="student@university.edu"
                  required
                  className="bg-muted/50"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Student ID *</Label>
                  <Input
                    data-ocid="students.input"
                    value={form.studentId}
                    onChange={(e) =>
                      setForm({ ...form, studentId: e.target.value })
                    }
                    placeholder="e.g. STU2024001"
                    required
                    className="bg-muted/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contact No.</Label>
                  <Input
                    data-ocid="students.input"
                    value={form.contact}
                    onChange={(e) =>
                      setForm({ ...form, contact: e.target.value })
                    }
                    placeholder="Phone number"
                    className="bg-muted/50"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button
                  data-ocid="students.cancel_button"
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  data-ocid="students.submit_button"
                  type="submit"
                  disabled={addStudent.isPending}
                  className="flex-1 bg-primary text-primary-foreground"
                >
                  {addStudent.isPending ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Adding...
                    </span>
                  ) : (
                    "Add Student"
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          data-ocid="students.search_input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search students by name, email, or ID..."
          className="pl-10 pr-10 bg-muted/30 border-border/50"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2"
          >
            <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
          </button>
        )}
      </div>

      {isLoading ? (
        <div data-ocid="students.loading_state" className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-14 rounded-lg" />
          ))}
        </div>
      ) : !filtered || filtered.length === 0 ? (
        <div
          data-ocid="students.empty_state"
          className="glass-card rounded-xl p-16 text-center"
        >
          <Users className="w-14 h-14 mx-auto mb-4 text-muted-foreground opacity-40" />
          <p className="text-muted-foreground font-medium">
            {search
              ? "No students match your search"
              : "No students enrolled yet"}
          </p>
          <p className="text-muted-foreground/60 text-sm mt-1">
            {search
              ? "Try a different search term"
              : 'Click "Add Student" to enroll'}
          </p>
        </div>
      ) : (
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table data-ocid="students.table" className="w-full">
              <thead>
                <tr className="border-b border-border/70">
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    #
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Name
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">
                    Email
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">
                    Student ID
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">
                    Contact
                  </th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((student, idx) => (
                  <motion.tr
                    key={String(student.id)}
                    data-ocid="students.row"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.03 }}
                    className="border-b border-border/30 last:border-0 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-5 py-4 text-muted-foreground text-sm">
                      {idx + 1}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs font-bold flex-shrink-0">
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-foreground text-sm">
                            {student.name}
                          </p>
                          <p className="text-xs text-muted-foreground sm:hidden">
                            {student.studentId}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Mail className="w-3 h-3" />
                        {student.email}
                      </span>
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell">
                      <span className="text-sm font-mono text-muted-foreground">
                        {student.studentId}
                      </span>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      {student.contact ? (
                        <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Phone className="w-3 h-3" />
                          {student.contact}
                        </span>
                      ) : (
                        <span className="text-muted-foreground/50">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            data-ocid="students.delete_button"
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent
                          data-ocid="students.dialog"
                          className="bg-card border-border"
                        >
                          <AlertDialogHeader>
                            <AlertDialogTitle className="font-display">
                              Delete Student?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete &quot;
                              {student.name}&quot;? This action cannot be
                              undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel data-ocid="students.cancel_button">
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                              data-ocid="students.confirm_button"
                              onClick={() =>
                                handleDelete(student.id, student.name)
                              }
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
