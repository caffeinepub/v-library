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
import { useAddBook, useDeleteBook, useGetAllBooks } from "@/hooks/useQueries";
import { BookOpen, Plus, Search, Trash2, X } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

export default function BooksPage() {
  const { data: books, isLoading } = useGetAllBooks();
  const addBook = useAddBook();
  const deleteBook = useDeleteBook();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    title: "",
    author: "",
    isbn: "",
    publisher: "",
    semester: "",
    totalQuantity: "1",
  });

  const filtered = books?.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase()) ||
      b.isbn.toLowerCase().includes(search.toLowerCase()),
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addBook.mutateAsync({
        ...form,
        totalQuantity: BigInt(form.totalQuantity || "1"),
      });
      toast.success(`"${form.title}" added successfully`);
      setForm({
        title: "",
        author: "",
        isbn: "",
        publisher: "",
        semester: "",
        totalQuantity: "1",
      });
      setOpen(false);
    } catch {
      toast.error("Failed to add book");
    }
  };

  const handleDelete = async (id: bigint, title: string) => {
    try {
      await deleteBook.mutateAsync(id);
      toast.success(`"${title}" deleted`);
    } catch {
      toast.error("Failed to delete book");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Books
          </h1>
          <p className="text-muted-foreground mt-1">
            {books?.length ?? 0} books in collection
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-ocid="books.open_modal_button" className="gap-2">
              <Plus className="w-4 h-4" />
              Add Book
            </Button>
          </DialogTrigger>
          <DialogContent
            data-ocid="books.dialog"
            className="bg-card border-border"
          >
            <DialogHeader>
              <DialogTitle className="font-display text-xl">
                Add New Book
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 mt-2">
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label>Title *</Label>
                  <Input
                    data-ocid="books.input"
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="e.g. Introduction to Algorithms"
                    required
                    className="bg-muted/50"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Author *</Label>
                    <Input
                      data-ocid="books.input"
                      value={form.author}
                      onChange={(e) =>
                        setForm({ ...form, author: e.target.value })
                      }
                      placeholder="Author name"
                      required
                      className="bg-muted/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>ISBN *</Label>
                    <Input
                      data-ocid="books.input"
                      value={form.isbn}
                      onChange={(e) =>
                        setForm({ ...form, isbn: e.target.value })
                      }
                      placeholder="ISBN number"
                      required
                      className="bg-muted/50"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Publisher</Label>
                    <Input
                      data-ocid="books.input"
                      value={form.publisher}
                      onChange={(e) =>
                        setForm({ ...form, publisher: e.target.value })
                      }
                      placeholder="Publisher"
                      className="bg-muted/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Semester</Label>
                    <Input
                      data-ocid="books.input"
                      value={form.semester}
                      onChange={(e) =>
                        setForm({ ...form, semester: e.target.value })
                      }
                      placeholder="e.g. Semester 3"
                      className="bg-muted/50"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Total Quantity *</Label>
                  <Input
                    data-ocid="books.input"
                    type="number"
                    min="1"
                    value={form.totalQuantity}
                    onChange={(e) =>
                      setForm({ ...form, totalQuantity: e.target.value })
                    }
                    required
                    className="bg-muted/50"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button
                  data-ocid="books.cancel_button"
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  data-ocid="books.submit_button"
                  type="submit"
                  disabled={addBook.isPending}
                  className="flex-1 bg-primary text-primary-foreground"
                >
                  {addBook.isPending ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Adding...
                    </span>
                  ) : (
                    "Add Book"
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
          data-ocid="books.search_input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search books by title, author, or ISBN..."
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

      {/* Table */}
      {isLoading ? (
        <div data-ocid="books.loading_state" className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-14 rounded-lg" />
          ))}
        </div>
      ) : !filtered || filtered.length === 0 ? (
        <div
          data-ocid="books.empty_state"
          className="glass-card rounded-xl p-16 text-center"
        >
          <BookOpen className="w-14 h-14 mx-auto mb-4 text-muted-foreground opacity-40" />
          <p className="text-muted-foreground font-medium">
            {search ? "No books match your search" : "No books added yet"}
          </p>
          <p className="text-muted-foreground/60 text-sm mt-1">
            {search
              ? "Try a different search term"
              : 'Click "Add Book" to get started'}
          </p>
        </div>
      ) : (
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table data-ocid="books.table" className="w-full">
              <thead>
                <tr className="border-b border-border/70">
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    #
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Title
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">
                    Author
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">
                    ISBN
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">
                    Semester
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Stock
                  </th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((book, idx) => (
                  <motion.tr
                    key={String(book.id)}
                    data-ocid="books.row"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.03 }}
                    className="border-b border-border/30 last:border-0 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-5 py-4 text-muted-foreground text-sm">
                      {idx + 1}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-foreground text-sm">
                        {book.title}
                      </p>
                      <p className="text-xs text-muted-foreground md:hidden">
                        {book.author}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-sm text-muted-foreground hidden md:table-cell">
                      {book.author}
                    </td>
                    <td className="px-5 py-4 text-sm text-muted-foreground hidden lg:table-cell font-mono">
                      {book.isbn}
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      {book.semester ? (
                        <Badge variant="secondary" className="text-xs">
                          {book.semester}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-sm">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`text-sm font-medium ${
                          Number(book.availableQuantity) === 0
                            ? "text-destructive"
                            : Number(book.availableQuantity) <= 2
                              ? "text-accent"
                              : "text-primary"
                        }`}
                      >
                        {String(book.availableQuantity)}/
                        {String(book.totalQuantity)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            data-ocid="books.delete_button"
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent
                          data-ocid="books.dialog"
                          className="bg-card border-border"
                        >
                          <AlertDialogHeader>
                            <AlertDialogTitle className="font-display">
                              Delete Book?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete &quot;{book.title}
                              &quot;? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel data-ocid="books.cancel_button">
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                              data-ocid="books.confirm_button"
                              onClick={() => handleDelete(book.id, book.title)}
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
