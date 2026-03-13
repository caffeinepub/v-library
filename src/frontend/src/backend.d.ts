import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface IssueRecord {
    id: bigint;
    issueDate: bigint;
    studentId: bigint;
    dueDate: bigint;
    bookId: bigint;
    isReturned: boolean;
    returnDate?: bigint;
}
export interface Book {
    id: bigint;
    title: string;
    semester: string;
    availableQuantity: bigint;
    isbn: string;
    publisher: string;
    author: string;
    totalQuantity: bigint;
}
export interface UserProfile {
    name: string;
    email: string;
}
export interface Student {
    id: bigint;
    contact: string;
    studentId: string;
    name: string;
    email: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addBook(title: string, author: string, isbn: string, publisher: string, semester: string, totalQuantity: bigint): Promise<void>;
    addStudent(name: string, email: string, studentId: string, contact: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    clearLoginSession(): Promise<void>;
    deleteAllBooks(): Promise<void>;
    deleteAllIssues(): Promise<void>;
    deleteAllStudents(): Promise<void>;
    deleteBook(id: bigint): Promise<void>;
    deleteStudent(id: bigint): Promise<void>;
    getActiveIssues(): Promise<Array<IssueRecord>>;
    getActiveIssuesForStudent(studentId: bigint): Promise<Array<IssueRecord>>;
    getAllBooks(): Promise<Array<Book>>;
    getAllIssues(): Promise<Array<IssueRecord>>;
    getAllStudents(): Promise<Array<Student>>;
    getBookById(id: bigint): Promise<Book>;
    getBooksByPublisher(publisher: string): Promise<Array<Book>>;
    getBooksBySemester(semester: string): Promise<Array<Book>>;
    getBooksForStudent(studentId: bigint): Promise<Array<IssueRecord>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getIssueRecordById(id: bigint): Promise<IssueRecord | null>;
    getIssuedBooks(isbn: string): Promise<Array<Book>>;
    getIssuesForBook(bookId: bigint): Promise<Array<IssueRecord>>;
    getStudentById(id: bigint): Promise<Student>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    issueBook(studentId: bigint, bookId: bigint, issueDate: bigint, dueDate: bigint): Promise<void>;
    returnBook(issueId: bigint, returnDate: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateBookQuantity(id: bigint, quantity: bigint): Promise<void>;
    verifyAndGetStudentByEmail(email: string): Promise<Student | null>;
    verifyLogin(token: string): Promise<boolean>;
}
