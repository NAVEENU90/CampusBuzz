import { useState, useEffect } from "react";
import {
  Users,
  Search,
  UserRound,
  UserCheck,
  UserX,
  ShieldBan,
  RefreshCw,
  X,
} from "lucide-react";

import toast from "react-hot-toast";

import { getAllUsers, toggleBlockUser } from "../../services/adminService";

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [updating, setUpdating] = useState(false);

  // FETCH STUDENTS

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError(false);

      const users = await getAllUsers();

      setStudents(users.filter((user) => user.role === "student"));
    } catch (error) {
      setError(true);

      toast.error(error.response?.data?.message || "Failed to fetch students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // BLOCK OR UNBLOCK STUDENT

  const handleToggleBlock = async () => {
    if (!selectedStudent || updating) return;

    try {
      setUpdating(true);

      const data = await toggleBlockUser(selectedStudent._id);

      setStudents((prev) =>
        prev.map((student) =>
          student._id === selectedStudent._id ? data.user : student,
        ),
      );

      toast.success(data.message);

      setSelectedStudent(null);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update student status",
      );
    } finally {
      setUpdating(false);
    }
  };

  // FILTER STUDENTS

  const filteredStudents = students.filter((student) => {
    const searchTerm = search.toLowerCase().trim();

    const matchesSearch =
      student.name.toLowerCase().includes(searchTerm) ||
      student.username.toLowerCase().includes(searchTerm) ||
      student.email.toLowerCase().includes(searchTerm);

    const matchesFilter =
      activeFilter === "all" ||
      (activeFilter === "active" && !student.isBlocked) ||
      (activeFilter === "blocked" && student.isBlocked);

    return matchesSearch && matchesFilter;
  });

  // STUDENT COUNTS

  const activeStudents = students.filter(
    (student) => !student.isBlocked,
  ).length;

  const blockedStudents = students.filter(
    (student) => student.isBlocked,
  ).length;

  const stats = [
    {
      title: "Total Students",
      value: students.length,
      icon: Users,
      color: "text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      title: "Active Students",
      value: activeStudents,
      icon: UserCheck,
      color: "text-green-400",
      background: "bg-green-500/10",
    },
    {
      title: "Blocked Students",
      value: blockedStudents,
      icon: UserX,
      color: "text-red-400",
      background: "bg-red-500/10",
    },
  ];

  const filters = [
    { label: "All Students", value: "all" },
    { label: "Active", value: "active" },
    { label: "Blocked", value: "blocked" },
  ];

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Manage Students</h1>

          <p className="text-sm text-campus-muted mt-1">
            View and manage registered CampusBuzz students.
          </p>
        </div>

        <button
          onClick={fetchStudents}
          disabled={loading || updating}
          className="flex items-center gap-2 bg-campus-card border border-campus-border hover:border-campus-primary px-4 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-campus-card border border-campus-border rounded-2xl p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-campus-muted">{stat.title}</p>

                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.background} ${stat.color}`}
                >
                  <Icon size={21} />
                </div>
              </div>

              <h2 className="text-3xl font-bold mt-3">
                {loading || error ? "—" : stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* STUDENTS SECTION */}

      <section className="bg-campus-card border border-campus-border rounded-2xl overflow-hidden">
        {/* SEARCH AND FILTERS */}

        <div className="p-5 border-b border-campus-border space-y-4">
          <div className="relative max-w-md">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-campus-muted"
            />

            <input
              type="text"
              placeholder="Search students..."
              aria-label="Search students"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-campus-bg border border-campus-border rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:border-campus-primary"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  activeFilter === filter.value
                    ? "bg-campus-primary text-white"
                    : "bg-campus-bg text-campus-muted hover:text-campus-text"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* LOADING STATE */}

        {loading ? (
          <div className="flex flex-col items-center py-16">
            <div className="w-8 h-8 border-4 border-campus-border border-t-campus-primary rounded-full animate-spin" />

            <p className="text-sm text-campus-muted mt-4">
              Loading students...
            </p>
          </div>
        ) : error ? (
          /* ERROR STATE */

          <div className="text-center py-16">
            <p className="font-semibold">Unable to load students</p>

            <button
              onClick={fetchStudents}
              className="text-campus-primary text-sm mt-3"
            >
              Try Again
            </button>
          </div>
        ) : filteredStudents.length === 0 ? (
          /* EMPTY STATE */

          <div className="flex flex-col items-center py-16">
            <Users size={42} className="text-campus-muted mb-4" />

            <h3 className="font-semibold">No students found</h3>

            <p className="text-sm text-campus-muted mt-1">
              Try changing your search or filter.
            </p>
          </div>
        ) : (
          /* STUDENTS TABLE */

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-campus-bg text-campus-muted text-xs uppercase">
                <tr>
                  <th className="px-5 py-4">Student</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Joined</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-campus-border">
                {filteredStudents.map((student) => (
                  <tr
                    key={student._id}
                    className="hover:bg-campus-bg/50 transition-colors"
                  >
                    {/* STUDENT */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 shrink-0 rounded-full bg-campus-primary/10 flex items-center justify-center overflow-hidden">
                          {student.avatar ? (
                            <img
                              src={student.avatar}
                              alt={student.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <UserRound
                              size={20}
                              className="text-campus-primary"
                            />
                          )}
                        </div>

                        <div>
                          <p className="text-sm font-semibold">
                            {student.name}
                          </p>

                          <p className="text-xs text-campus-muted mt-1">
                            @{student.username}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* EMAIL */}

                    <td className="px-5 py-4 text-sm text-campus-muted">
                      {student.email}
                    </td>

                    {/* JOINED DATE */}

                    <td className="px-5 py-4 text-sm text-campus-muted">
                      {student.createdAt
                        ? new Date(student.createdAt).toLocaleDateString(
                            "en-IN",
                          )
                        : "—"}
                    </td>

                    {/* STATUS */}

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                          student.isBlocked
                            ? "bg-red-500/10 text-red-400"
                            : "bg-green-500/10 text-green-400"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            student.isBlocked ? "bg-red-400" : "bg-green-400"
                          }`}
                        />

                        {student.isBlocked ? "Blocked" : "Active"}
                      </span>
                    </td>

                    {/* ACTIONS */}

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedStudent(student)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold ${
                          student.isBlocked
                            ? "bg-green-500/10 text-green-400 hover:bg-green-500/20"
                            : "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                        }`}
                      >
                        {student.isBlocked ? (
                          <UserCheck size={15} />
                        ) : (
                          <ShieldBan size={15} />
                        )}

                        {student.isBlocked ? "Unblock" : "Block"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TABLE FOOTER */}

        {!loading && !error && (
          <div className="px-5 py-4 border-t border-campus-border text-sm text-campus-muted">
            Showing {filteredStudents.length} of {students.length} students
          </div>
        )}
      </section>

      {/* CONFIRMATION MODAL */}

      {selectedStudent && (
        <div className="fixed inset-0 z-100 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
            className="w-full max-w-md bg-campus-card border border-campus-border rounded-2xl p-6"
          >
            <div className="flex items-center justify-between">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  selectedStudent.isBlocked
                    ? "bg-green-500/10 text-green-400"
                    : "bg-red-500/10 text-red-400"
                }`}
              >
                {selectedStudent.isBlocked ? (
                  <UserCheck size={24} />
                ) : (
                  <ShieldBan size={24} />
                )}
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
                disabled={updating}
                aria-label="Close confirmation"
                className="text-campus-muted hover:text-campus-text"
              >
                <X size={22} />
              </button>
            </div>

            <h2 id="confirmation-title" className="text-xl font-bold mt-5">
              {selectedStudent.isBlocked
                ? "Unblock Student?"
                : "Block Student?"}
            </h2>

            <p className="text-sm text-campus-muted leading-relaxed mt-3">
              Are you sure you want to{" "}
              {selectedStudent.isBlocked ? "unblock" : "block"}{" "}
              <span className="font-semibold text-campus-text">
                {selectedStudent.name}
              </span>
              ?
              {selectedStudent.isBlocked
                ? " They will regain access to CampusBuzz."
                : " They will no longer be able to access protected CampusBuzz features."}
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setSelectedStudent(null)}
                disabled={updating}
                className="px-4 py-2.5 border border-campus-border rounded-xl text-sm font-medium disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleToggleBlock}
                disabled={updating}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50 ${
                  selectedStudent.isBlocked
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {updating
                  ? "Updating..."
                  : selectedStudent.isBlocked
                    ? "Unblock Student"
                    : "Block Student"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageStudents;
