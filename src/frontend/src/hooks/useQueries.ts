import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Book, IssueRecord, Student } from "../backend.d";
import { useActor } from "./useActor";

export function useGetAllBooks() {
  const { actor, isFetching } = useActor();
  return useQuery<Book[]>({
    queryKey: ["books"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBooks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllStudents() {
  const { actor, isFetching } = useActor();
  return useQuery<Student[]>({
    queryKey: ["students"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStudents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetActiveIssues() {
  const { actor, isFetching } = useActor();
  return useQuery<IssueRecord[]>({
    queryKey: ["activeIssues"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActiveIssues();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllIssues() {
  const { actor, isFetching } = useActor();
  return useQuery<IssueRecord[]>({
    queryKey: ["allIssues"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllIssues();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddBook() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      title: string;
      author: string;
      isbn: string;
      publisher: string;
      semester: string;
      totalQuantity: bigint;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.addBook(
        data.title,
        data.author,
        data.isbn,
        data.publisher,
        data.semester,
        data.totalQuantity,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["books"] }),
  });
}

export function useDeleteBook() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteBook(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["books"] });
      qc.invalidateQueries({ queryKey: ["activeIssues"] });
      qc.invalidateQueries({ queryKey: ["allIssues"] });
    },
  });
}

export function useAddStudent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      email: string;
      studentId: string;
      contact: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.addStudent(
        data.name,
        data.email,
        data.studentId,
        data.contact,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["students"] }),
  });
}

export function useDeleteStudent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteStudent(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["students"] });
      qc.invalidateQueries({ queryKey: ["activeIssues"] });
      qc.invalidateQueries({ queryKey: ["allIssues"] });
    },
  });
}

export function useIssueBook() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      studentId: bigint;
      bookId: bigint;
      issueDate: bigint;
      dueDate: bigint;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.issueBook(
        data.studentId,
        data.bookId,
        data.issueDate,
        data.dueDate,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["activeIssues"] });
      qc.invalidateQueries({ queryKey: ["allIssues"] });
      qc.invalidateQueries({ queryKey: ["books"] });
    },
  });
}

export function useReturnBook() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (issueId: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.returnBook(issueId, BigInt(Date.now()));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["activeIssues"] });
      qc.invalidateQueries({ queryKey: ["allIssues"] });
      qc.invalidateQueries({ queryKey: ["books"] });
    },
  });
}
