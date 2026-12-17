import { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckSquare,
  NotebookPen,
  Plus,
  Square,
  X,
} from 'lucide-react';
import type { Course } from '../types/os';

interface CoursesAppProps {
  courses: Course[];
  onChangeCourses: React.Dispatch<React.SetStateAction<Course[]>>;
}

export function CoursesApp({ courses, onChangeCourses }: CoursesAppProps) {
  const [topicInputs, setTopicInputs] = useState<Record<string, string>>({});
  const [drawerCourseId, setDrawerCourseId] = useState<string | null>(null);

  const summary = useMemo(() => {
    const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0);
    const avgAttendance = courses.length
      ? Math.round(
          courses.reduce((sum, c) => sum + c.attendance, 0) / courses.length
        )
      : 0;
    const totalModules = courses.reduce((sum, c) => sum + c.modules.length, 0);
    const doneModules = courses.reduce(
      (sum, c) => sum + c.modules.filter((m) => m.done).length,
      0
    );
    const overallPct = totalModules
      ? Math.round((doneModules / totalModules) * 100)
      : 0;
    return { totalCredits, avgAttendance, totalModules, doneModules, overallPct };
  }, [courses]);

  const drawerCourse =
    courses.find((c) => c.id === drawerCourseId) ?? null;

  const toggleModule = (courseId: string, moduleId: string) => {
    onChangeCourses((prev) =>
      prev.map((course) => {
        if (course.id !== courseId) return course;
        return {
          ...course,
          modules: course.modules.map((m) =>
            m.id === moduleId ? { ...m, done: !m.done } : m
          ),
        };
      })
    );
  };

  const addTopic = (e: React.FormEvent, courseId: string) => {
    e.preventDefault();
    const text = (topicInputs[courseId] ?? '').trim();
    if (!text) return;
    onChangeCourses((prev) =>
      prev.map((course) => {
        if (course.id !== courseId) return course;
        return {
          ...course,
          modules: [
            ...course.modules,
            { id: `mod-${Date.now()}`, title: text, done: false },
          ],
        };
      })
    );
    setTopicInputs((prev) => ({ ...prev, [courseId]: '' }));
  };

  const updateExamNotes = (courseId: string, examNotes: string) => {
    onChangeCourses((prev) =>
      prev.map((course) =>
        course.id === courseId ? { ...course, examNotes } : course
      )
    );
  };

  return (
    <div className="relative flex h-full flex-col gap-4 overflow-hidden p-5 text-slate-100">
      {/* Semester Overview */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
          <div className="text-[11px] font-medium text-slate-400 uppercase">
            2nd-Yr B.Tech CSE
          </div>
          <div className="mt-1 text-lg font-bold text-white">RVR & JC</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
          <div className="text-[11px] font-medium text-slate-400 uppercase">
            Total Credits
          </div>
          <div className="mt-1 text-lg font-bold text-teal-300 tabular-nums">
            {summary.totalCredits} Credits
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
          <div className="text-[11px] font-medium text-slate-400 uppercase">
            Avg Attendance
          </div>
          <div className="mt-1 text-lg font-bold text-emerald-300 tabular-nums">
            {summary.avgAttendance}%
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
          <div className="text-[11px] font-medium text-slate-400 uppercase">
            Syllabus Done
          </div>
          <div className="mt-1 text-lg font-bold text-white tabular-nums">
            {summary.doneModules}/{summary.totalModules} ({summary.overallPct}%)
          </div>
        </div>
      </div>

      {/* Course Cards Grid */}
      <div className="yash-scroll grid flex-1 grid-cols-1 gap-3 overflow-y-auto pr-1 md:grid-cols-2">
        {courses.map((course) => {
          const done = course.modules.filter((m) => m.done).length;
          const pct = course.modules.length
            ? Math.round((done / course.modules.length) * 100)
            : 0;

          return (
            <article
              key={course.id}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.04] p-4 transition hover:border-white/20"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-md bg-gradient-to-r ${course.accent} px-2 py-0.5 text-[10px] font-bold text-slate-950`}
                      >
                        {course.code}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {course.credits} Cr
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-semibold text-white">
                      {course.name}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDrawerCourseId(course.id)}
                    className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/8 px-2.5 py-1 text-[11px] font-medium text-teal-200 transition hover:bg-white/15"
                  >
                    <NotebookPen className="h-3 w-3" />
                    <span>Exam Notes</span>
                  </button>
                </div>

                {/* Completion Percentage Bar */}
                <div className="mt-3">
                  <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <BookOpen className="h-3 w-3" />
                      <span>Syllabus Checklist</span>
                    </span>
                    <span className="font-semibold text-slate-200 tabular-nums">
                      {pct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${course.accent} transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Syllabus Topics */}
                <ul className="mt-3 space-y-1">
                  {course.modules.map((mod) => (
                    <li key={mod.id}>
                      <button
                        type="button"
                        onClick={() => toggleModule(course.id, mod.id)}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-xs transition hover:bg-white/[0.06]"
                      >
                        {mod.done ? (
                          <CheckSquare className="h-3.5 w-3.5 shrink-0 text-teal-400" />
                        ) : (
                          <Square className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                        )}
                        <span
                          className={
                            mod.done ? 'text-slate-400 line-through' : 'text-slate-200'
                          }
                        >
                          {mod.title}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>

                {/* Inline Add Topic */}
                <form
                  onSubmit={(e) => addTopic(e, course.id)}
                  className="mt-2.5 flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    value={topicInputs[course.id] ?? ''}
                    onChange={(e) =>
                      setTopicInputs((prev) => ({
                        ...prev,
                        [course.id]: e.target.value,
                      }))
                    }
                    placeholder="+ Add syllabus topic…"
                    className="w-full rounded-lg border border-white/10 bg-slate-950/40 px-2.5 py-1 text-xs text-white placeholder:text-slate-500 focus:border-teal-400/40 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label={`Add topic to ${course.name}`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/8 text-teal-300 transition hover:bg-white/15"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px] text-slate-300">
                <span className="flex items-center gap-1.5 truncate">
                  <Calendar className="h-3.5 w-3.5 shrink-0 text-teal-300" />
                  <span className="truncate">{course.nextDeadline}</span>
                </span>
                <span className="shrink-0 font-medium text-emerald-300 tabular-nums">
                  {course.attendance}% att
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Quick Exam-Prep Notes Drawer */}
      {drawerCourse && (
        <aside
          aria-label={`${drawerCourse.name} exam prep notes`}
          className="absolute inset-y-3 right-3 z-20 flex w-[min(420px,92%)] flex-col rounded-2xl border border-white/20 bg-slate-950/92 p-4 shadow-2xl backdrop-blur-2xl"
        >
          <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-3">
            <div>
              <span
                className={`inline-block rounded-md bg-gradient-to-r ${drawerCourse.accent} px-2 py-0.5 text-[10px] font-bold text-slate-950`}
              >
                {drawerCourse.code} · Exam Prep
              </span>
              <h2 className="mt-1 text-sm font-bold text-white">
                {drawerCourse.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setDrawerCourseId(null)}
              aria-label="Close exam notes drawer"
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <textarea
            value={drawerCourse.examNotes}
            onChange={(e) => updateExamNotes(drawerCourse.id, e.target.value)}
            placeholder="Write formulas, theorem proofs, and viva questions here…"
            className="yash-scroll mt-3 flex-1 resize-none rounded-xl border border-white/10 bg-white/[0.04] p-3 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-teal-400/45 focus:outline-none"
          />

          <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
            <span>Auto-saved to LocalStorage</span>
            <button
              type="button"
              onClick={() => setDrawerCourseId(null)}
              className="rounded-lg bg-teal-400 px-3 py-1 font-semibold text-slate-950 hover:bg-teal-300"
            >
              Done
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
