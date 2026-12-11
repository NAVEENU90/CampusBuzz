import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import NumberFlow from "@number-flow/react";
import toast from "react-hot-toast";

import {
  Users,
  ShieldCheck,
  ShieldBan,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  AlertTriangle,
  LoaderCircle,
  UserRound,
} from "lucide-react";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../components/ui/select";

import { getAllUsers, toggleBlockUser } from "../../services/adminService";

import { Card } from "../../components/ui/card";
import { Skeleton, TableSkeleton } from "../../components/common/Skeleton";

const PAGE_SIZE = 8;

// STUDENT AVATAR

const StudentAvatar = ({ student }) => {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [student.avatar]);

  const initials = (student.name || "Student")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <div
      className="flex size-10 shrink-0 items-center
        justify-center overflow-hidden rounded-full
        bg-campus-secondary text-xs font-semibold
        text-campus-primary"
    >
      {student.avatar && !imageError ? (
        <img
          src={student.avatar}
          alt={student.name}
          onError={() => setImageError(true)}
          className="size-full object-cover"
        />
      ) : (
        initials
      )}
    </div>
  );
};

// FORMAT JOINING DATE

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const ManageStudents = () => {
  const reduceMotion = useReducedMotion();

  // STATE

  const [students, setStudents] = useState([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");

  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedStudent, setSelectedStudent] = useState(null);

  const [updating, setUpdating] = useState(false);

  // FETCH STUDENTS

  useEffect(() => {
    let cancelled = false;

    const fetchStudents = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAllUsers();

        if (!cancelled) {
          setStudents(data.filter((user) => user.role === "student"));
        }
      } catch (error) {
        if (!cancelled) {
          setError(error.response?.data?.message || "Unable to load students.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchStudents();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  // CLOSE CONFIRMATION DIALOG ON ESCAPE

  useEffect(() => {
    if (!selectedStudent) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !updating) {
        setSelectedStudent(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedStudent, updating]);

  // LOCK BACKGROUND SCROLL

  useEffect(() => {
    if (!selectedStudent) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedStudent]);

  // STATISTICS

  const totalStudents = students.length;

  const blockedStudents = students.filter(
    (student) => student.isBlocked,
  ).length;

  const unblockedStudents = totalStudents - blockedStudents;

  const stats = [
    {
      title: "Total students",
      value: totalStudents,
      icon: Users,
      color: "var(--chart-3)",
    },
    {
      title: "Unblocked students",
      value: unblockedStudents,
      icon: ShieldCheck,
      color: "var(--chart-4)",
    },
    {
      title: "Blocked students",
      value: blockedStudents,
      icon: ShieldBan,
      color: "var(--chart-5)",
    },
  ];

  // SEARCH AND FILTER

  const query = search.trim().toLowerCase();

  const filteredStudents = students
    .filter((student) => {
      const matchesSearch = [
        student.name,
        student.username,
        student.email,
      ].some((value) => (value || "").toLowerCase().includes(query));

      const matchesStatus =
        status === "all" ||
        (status === "blocked" && student.isBlocked) ||
        (status === "unblocked" && !student.isBlocked);

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sort === "name") {
        return a.name.localeCompare(b.name);
      }

      if (sort === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }

      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  // PAGINATION

  const totalPages = Math.max(
    1,
    Math.ceil(filteredStudents.length / PAGE_SIZE),
  );

  const currentPage = Math.min(page, totalPages);

  const startIndex = (currentPage - 1) * PAGE_SIZE;

  const visibleStudents = filteredStudents.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  // RESET FILTERS

  const resetFilters = () => {
    setSearch("");
    setStatus("all");
    setSort("newest");
    setPage(1);
  };

  // BLOCK OR UNBLOCK STUDENT

  const handleToggleBlock = async () => {
    if (!selectedStudent || updating) return;

    try {
      setUpdating(true);

      const data = await toggleBlockUser(selectedStudent._id);

      setStudents((previous) =>
        previous.map((student) =>
          student._id === selectedStudent._id
            ? { ...student, ...data.user }
            : student,
        ),
      );

      toast.success(data.message || "Student status updated.");

      setSelectedStudent(null);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update student status.",
      );
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* PAGE HEADER */}

      <div
        className="flex flex-wrap items-center
        justify-between gap-4"
      >
        <div>
          <p className="mb-1 text-xs text-campus-muted">User management</p>

          <h1 className="text-2xl font-semibold tracking-tight">Students</h1>

          <p className="mt-1 text-sm text-campus-muted">
            Manage student accounts and platform access.
          </p>
        </div>

        <button
          type="button"
          disabled={loading || updating}
          onClick={() => setRefreshKey((previous) => previous + 1)}
          className="campus-button-secondary
            flex items-center gap-2 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin motion-reduce:animate-none" : ""}
          />
          Refresh
        </button>
      </div>

      {/* STATISTIC CARDS */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.div
              key={item.title}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.3,
                delay: reduceMotion ? 0 : index * 0.07,
              }}
            >
              <Card className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-campus-muted">
                    {item.title}
                  </p>

                  <div
                    className="flex size-9 shrink-0
                      items-center justify-center rounded-lg"
                    style={{
                      color: item.color,
                      backgroundColor: `color-mix(
                        in srgb,
                        ${item.color} 12%,
                        transparent
                      )`,
                    }}
                  >
                    <Icon size={19} strokeWidth={1.8} />
                  </div>
                </div>

                {loading ? (
                  <Skeleton className="h-8 w-20" />
                ) : error ? (
                  <span className="text-2xl text-campus-muted">—</span>
                ) : (
                  <div className="text-2xl font-semibold tabular-nums">
                    <NumberFlow value={item.value} animated={!reduceMotion} />
                  </div>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* STUDENTS TABLE */}

      <Card className="overflow-hidden">
        {/* TABLE HEADER */}

        <div className="border-b border-campus-border p-4">
          <h2 className="text-sm font-semibold">Student directory</h2>

          <p className="mt-1 text-xs text-campus-muted">
            View and manage registered student accounts.
          </p>
        </div>

        {/* SEARCH AND FILTERS */}

        <div
          className="flex flex-wrap items-center
          gap-3 border-b border-campus-border p-4"
        >
          <div className="relative min-w-[180px] flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2
                -translate-y-1/2 text-campus-muted"
            />

            <input
              type="text"
              value={search}
              aria-label="Search students"
              placeholder="Search name, username or email..."
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="campus-input w-full pl-10 pr-9 text-sm"
            />

            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                className="absolute right-3 top-1/2
                  -translate-y-1/2 text-campus-muted"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <Select
            value={status}
            onValueChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder="All students" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">All students</SelectItem>
              <SelectItem value="unblocked">Unblocked</SelectItem>
              <SelectItem value="blocked">Blocked</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={sort}
            onValueChange={(value) => {
              setSort(value);
              setPage(1);
            }}
          >
            <SelectTrigger
              aria-label="Sort students"
              className="w-full sm:w-[160px]"
            >
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>

            <SelectContent align="end">
              <SelectItem value="newest">Newest first</SelectItem>

              <SelectItem value="oldest">Oldest first</SelectItem>

              <SelectItem value="name">Name A–Z</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* TABLE CONTENT */}

        {loading ? (
          <div className="p-4">
            <TableSkeleton rows={8} />
          </div>
        ) : error ? (
          <div
            className="flex min-h-64 flex-col
            items-center justify-center gap-3 p-6 text-center"
          >
            <AlertTriangle size={30} className="text-campus-danger" />

            <p className="text-sm text-campus-muted">{error}</p>

            <button
              type="button"
              onClick={() => setRefreshKey((previous) => previous + 1)}
              className="campus-button-secondary"
            >
              Try again
            </button>
          </div>
        ) : visibleStudents.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead
                className="border-b border-campus-border
                bg-campus-secondary/40"
              >
                <tr className="text-xs font-medium text-campus-muted">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-campus-border">
                {visibleStudents.map((student, index) => (
                  <motion.tr
                    key={student._id}
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.25,
                      delay: reduceMotion ? 0 : index * 0.035,
                    }}
                    className="transition-colors hover:bg-campus-surface/40"
                  >
                    {/* STUDENT */}

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <StudentAvatar student={student} />

                        <div className="min-w-0">
                          <p className="max-w-48 truncate text-sm font-medium">
                            {student.name}
                          </p>

                          <p className="mt-0.5 text-xs text-campus-muted">
                            @{student.username}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* EMAIL */}

                    <td className="px-4 py-3.5 text-sm text-campus-muted">
                      {student.email}
                    </td>

                    {/* JOINED DATE */}

                    <td
                      className="whitespace-nowrap px-4 py-3.5
                      text-xs text-campus-muted"
                    >
                      {formatDate(student.createdAt)}
                    </td>

                    {/* STATUS */}

                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5
                          rounded-full px-2.5 py-1
                          text-xs font-medium
                          ${
                            student.isBlocked
                              ? "bg-campus-danger/10 text-campus-danger"
                              : "bg-campus-success/10 text-campus-success"
                          }`}
                      >
                        <motion.span
                          key={String(student.isBlocked)}
                          initial={reduceMotion ? false : { scale: 0 }}
                          animate={{ scale: 1 }}
                          className="size-1.5 rounded-full bg-current"
                        />

                        {student.isBlocked ? "Blocked" : "Unblocked"}
                      </span>
                    </td>

                    {/* ACTION */}

                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={updating}
                        onClick={() => setSelectedStudent(student)}
                        className={`inline-flex items-center gap-1.5
                          rounded-lg border border-campus-border
                          px-3 py-1.5 text-xs font-medium
                          transition-colors disabled:opacity-50
                          ${
                            student.isBlocked
                              ? "text-campus-success hover:bg-campus-success/10"
                              : "text-campus-danger hover:bg-campus-danger/10"
                          }`}
                      >
                        {student.isBlocked ? (
                          <ShieldCheck size={14} />
                        ) : (
                          <ShieldBan size={14} />
                        )}

                        {student.isBlocked ? "Unblock" : "Block"}
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* EMPTY STATE */

          <div
            className="flex min-h-64 flex-col
            items-center justify-center p-6 text-center"
          >
            <div
              className="mb-3 flex size-12 items-center
              justify-center rounded-full bg-campus-surface"
            >
              <UserRound size={24} className="text-campus-muted" />
            </div>

            <p className="text-sm font-semibold">No students found</p>

            <p className="mt-1 text-xs text-campus-muted">
              {totalStudents === 0
                ? "Registered students will appear here."
                : "Try changing your search or filters."}
            </p>

            {totalStudents > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="campus-button-secondary mt-4"
              >
                Reset filters
              </button>
            )}
          </div>
        )}

        {/* PAGINATION */}

        {!loading && !error && (
          <div
            className="flex flex-wrap items-center
            justify-between gap-3 border-t
            border-campus-border p-4"
          >
            <p className="text-xs text-campus-muted">
              Showing {filteredStudents.length === 0 ? 0 : startIndex + 1}
              {"–"}
              {Math.min(startIndex + PAGE_SIZE, filteredStudents.length)}
              {" of "}
              {filteredStudents.length} students
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous page"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                className="campus-icon-button disabled:opacity-30"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="px-2 text-xs text-campus-muted">
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                aria-label="Next page"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
                className="campus-icon-button disabled:opacity-30"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* CONFIRMATION MODAL */}

      <AnimatePresence>
        {selectedStudent && (
          <motion.div
            initial={{ opacity: reduceMotion ? 1 : 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: reduceMotion ? 1 : 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="fixed inset-0 z-[100] flex
              items-center justify-center p-4"
          >
            {/* BACKDROP */}

            <div
              onClick={() => {
                if (!updating) setSelectedStudent(null);
              }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            {/* MODAL */}

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="student-dialog-title"
              initial={reduceMotion ? false : { scale: 0.96, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={reduceMotion ? undefined : { scale: 0.96, y: 10 }}
              className="relative w-full max-w-md
                rounded-xl border border-campus-border
                bg-campus-card p-5 shadow-xl"
            >
              <div className="flex items-start justify-between">
                <div
                  className={`flex size-12 items-center
                    justify-center rounded-xl
                    ${
                      selectedStudent.isBlocked
                        ? "bg-campus-success/10 text-campus-success"
                        : "bg-campus-danger/10 text-campus-danger"
                    }`}
                >
                  {selectedStudent.isBlocked ? (
                    <ShieldCheck size={25} />
                  ) : (
                    <ShieldBan size={25} />
                  )}
                </div>

                <button
                  type="button"
                  aria-label="Close dialog"
                  disabled={updating}
                  onClick={() => setSelectedStudent(null)}
                  className="campus-icon-button"
                >
                  <X size={20} />
                </button>
              </div>

              <h2
                id="student-dialog-title"
                className="mt-4 text-lg font-semibold"
              >
                {selectedStudent.isBlocked
                  ? "Unblock student?"
                  : "Block student?"}
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-campus-muted">
                {selectedStudent.isBlocked
                  ? `${selectedStudent.name} will regain access to CampusBuzz.`
                  : `${selectedStudent.name} will lose access to protected CampusBuzz features until their account is unblocked.`}
              </p>

              <div
                className="mt-4 flex items-center gap-3
                rounded-lg border border-campus-border
                bg-campus-secondary/40 p-3"
              >
                <StudentAvatar student={selectedStudent} />

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {selectedStudent.name}
                  </p>

                  <p className="truncate text-xs text-campus-muted">
                    {selectedStudent.email}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  autoFocus
                  disabled={updating}
                  onClick={() => setSelectedStudent(null)}
                  className="campus-button-secondary"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={updating}
                  onClick={handleToggleBlock}
                  className={`flex items-center gap-2
                    rounded-lg px-4 py-2.5
                    text-sm font-semibold text-white
                    transition-opacity
                    hover:opacity-90 disabled:opacity-50
                    ${
                      selectedStudent.isBlocked ? "bg-green-700" : "bg-red-700"
                    }`}
                >
                  {updating && (
                    <LoaderCircle
                      size={16}
                      className="animate-spin motion-reduce:animate-none"
                    />
                  )}

                  {updating
                    ? "Updating..."
                    : selectedStudent.isBlocked
                      ? "Unblock student"
                      : "Block student"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageStudents;
