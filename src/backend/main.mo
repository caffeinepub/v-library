import Principal "mo:core/Principal";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  var nextBookId = 1;
  var nextStudentId = 1;
  var nextIssueId = 1;

  let books = Map.empty<Nat, Book>();
  let students = Map.empty<Nat, Student>();
  let issues = Map.empty<Nat, IssueRecord>();

  type LoginSession = {
    token : Text;
    isActive : Bool;
  };

  let loginSessions = Map.empty<Principal, LoginSession>();

  // User profile implementation as required
  public type UserProfile = {
    name : Text;
    email : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public type Book = {
    id : Nat;
    title : Text;
    author : Text;
    isbn : Text;
    publisher : Text;
    semester : Text;
    totalQuantity : Nat;
    availableQuantity : Nat;
  };

  module Book {
    public func compare(book1 : Book, book2 : Book) : Order.Order {
      Nat.compare(book1.id, book2.id);
    };
  };

  public type Student = {
    id : Nat;
    name : Text;
    email : Text;
    studentId : Text;
    contact : Text;
  };

  module Student {
    public func compare(student1 : Student, student2 : Student) : Order.Order {
      Nat.compare(student1.id, student2.id);
    };
  };

  public type IssueRecord = {
    id : Nat;
    bookId : Nat;
    studentId : Nat;
    issueDate : Int;
    dueDate : Int;
    returnDate : ?Int;
    isReturned : Bool;
  };

  module IssueRecord {
    public func compare(issueRecord1 : IssueRecord, issueRecord2 : IssueRecord) : Order.Order {
      Nat.compare(issueRecord1.id, issueRecord2.id);
    };
  };

  // User profile functions (required by instructions)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Login verification - accessible to authenticated users
  public query ({ caller }) func verifyLogin(token : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can verify login");
    };
    switch (loginSessions.get(caller)) {
      case (null) { false };
      case (?session) { session.token == token and session.isActive };
    };
  };

  public shared ({ caller }) func clearLoginSession() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can clear login session");
    };
    loginSessions.remove(caller);
  };

  // Book management - Admin only
  public shared ({ caller }) func addBook(title : Text, author : Text, isbn : Text, publisher : Text, semester : Text, totalQuantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add books");
    };
    let book : Book = {
      id = nextBookId;
      title;
      author;
      isbn;
      publisher;
      semester;
      totalQuantity;
      availableQuantity = totalQuantity;
    };
    books.add(nextBookId, book);
    nextBookId += 1;
  };

  public shared ({ caller }) func updateBookQuantity(id : Nat, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update book quantity");
    };
    let book = switch (books.get(id)) {
      case (null) { Runtime.trap("Book not available") };
      case (?book) { book };
    };
    books.add(id, { book with totalQuantity = quantity });
  };

  public shared ({ caller }) func deleteBook(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete books");
    };
    books.remove(id);
  };

  // Student management - Admin only
  public shared ({ caller }) func addStudent(name : Text, email : Text, studentId : Text, contact : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add students");
    };
    let student : Student = {
      id = nextStudentId;
      name;
      email;
      studentId;
      contact;
    };
    students.add(nextStudentId, student);
    nextStudentId += 1;
  };

  public shared ({ caller }) func deleteStudent(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete students");
    };
    students.remove(id);
  };

  // Book issuance - Admin only
  public shared ({ caller }) func issueBook(studentId : Nat, bookId : Nat, issueDate : Int, dueDate : Int) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can issue books");
    };
    let book = switch (books.get(bookId)) {
      case (null) { Runtime.trap("Book not available") };
      case (?book) { book };
    };
    if (book.availableQuantity == 0) { Runtime.trap("Book unavailable") };

    let _ = switch (students.get(studentId)) {
      case (null) { Runtime.trap("Student not found") };
      case (?_student) {};
    };

    let issue : IssueRecord = {
      id = nextIssueId;
      studentId;
      bookId;
      issueDate;
      dueDate;
      returnDate = null;
      isReturned = false;
    };

    books.add(bookId, { book with availableQuantity = book.availableQuantity - 1 });
    issues.add(nextIssueId, issue);
    nextIssueId += 1;
  };

  public shared ({ caller }) func returnBook(issueId : Nat, returnDate : Int) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can process book returns");
    };
    let issue = switch (issues.get(issueId)) {
      case (null) { Runtime.trap("Issue record not found") };
      case (?issue) { issue };
    };

    if (issue.isReturned) { Runtime.trap("Book already returned") };

    let book = switch (books.get(issue.bookId)) {
      case (null) { Runtime.trap("Book not found") };
      case (?book) { book };
    };

    let updatedIssue : IssueRecord = {
      issue with
      returnDate = ?returnDate;
      isReturned = true;
    };

    let updatedBook : Book = {
      book with availableQuantity = book.availableQuantity + 1
    };

    issues.add(issueId, updatedIssue);
    books.add(issue.bookId, updatedBook);
  };

  // Query functions - Accessible to authenticated users
  public query ({ caller }) func getAllBooks() : async [Book] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view books");
    };
    books.values().toArray().sort();
  };

  public query ({ caller }) func getAllStudents() : async [Student] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view students");
    };
    students.values().toArray().sort();
  };

  public query ({ caller }) func getAllIssues() : async [IssueRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view issue records");
    };
    issues.values().toArray().sort();
  };

  public query ({ caller }) func getActiveIssues() : async [IssueRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view active issues");
    };
    issues.values().filter(func(issue) { not issue.isReturned }).toArray().sort();
  };

  public query ({ caller }) func getBookById(id : Nat) : async Book {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view books");
    };
    switch (books.get(id)) {
      case (null) { Runtime.trap("Book with id " # id.toText() # " not found") };
      case (?book) { book };
    };
  };

  public query ({ caller }) func getStudentById(id : Nat) : async Student {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view students");
    };
    switch (students.get(id)) {
      case (null) { Runtime.trap("Student with id " # id.toText() # " not found") };
      case (?student) { student };
    };
  };

  public query ({ caller }) func getIssueRecordById(id : Nat) : async ?IssueRecord {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view issue records");
    };
    issues.get(id);
  };

  public query ({ caller }) func getActiveIssuesForStudent(studentId : Nat) : async [IssueRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view student issues");
    };
    issues.values().filter(
      func(issue) {
        not issue.isReturned and issue.studentId == studentId;
      }
    ).toArray().sort();
  };

  public query ({ caller }) func getIssuedBooks(isbn : Text) : async [Book] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view issued books");
    };
    books.values().filter(
      func(b) {
        b.availableQuantity == 0 and b.isbn == isbn
      }
    ).toArray().sort();
  };

  // Bulk delete operations - Admin only
  public shared ({ caller }) func deleteAllBooks() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete all books");
    };
    books.clear();
  };

  public shared ({ caller }) func deleteAllStudents() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete all students");
    };
    students.clear();
  };

  public shared ({ caller }) func deleteAllIssues() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete all issues");
    };
    issues.clear();
  };

  // Additional query functions - Accessible to authenticated users
  public query ({ caller }) func getBooksBySemester(semester : Text) : async [Book] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view books");
    };
    books.values().filter(func(book) { book.semester == semester }).toArray().sort();
  };

  public query ({ caller }) func getBooksByPublisher(publisher : Text) : async [Book] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view books");
    };
    books.values().filter(func(book) { book.publisher == publisher }).toArray().sort();
  };

  public query ({ caller }) func verifyAndGetStudentByEmail(email : Text) : async ?Student {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can verify students");
    };
    students.values().find(func(s) { s.email == email });
  };

  public query ({ caller }) func getBooksForStudent(studentId : Nat) : async [IssueRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view student books");
    };
    issues.values().filter(
      func(issue) {
        not issue.isReturned and issue.studentId == studentId;
      }
    ).toArray().sort();
  };

  public query ({ caller }) func getIssuesForBook(bookId : Nat) : async [IssueRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view book issues");
    };
    issues.values().filter(
      func(issue) {
        not issue.isReturned and issue.bookId == bookId
      }
    ).toArray().sort();
  };
};
