import React, { useMemo, useState } from 'react';
import { Download, FileText, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState, Modal, PageHeader } from '../components/ui/Primitives';
import type { AcademicResource } from '../types';

const TYPES: Array<'All' | AcademicResource['type']> = [
  'All',
  'Lecture Notes',
  'Past Paper',
  'Lab Manual',
  'Syllabus',
  'Research Guide',
];

export function ResourcesPage() {
  const { db, currentUser, addResource, incrementDownload, deleteResource } = useApp();
  const [typeFilter, setTypeFilter] = useState<'All' | AcademicResource['type']>('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [type, setType] = useState<AcademicResource['type']>('Lecture Notes');
  const [semester, setSemester] = useState('Fall 2026');
  const [fileName, setFileName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.resources
      .filter((r) => (typeFilter === 'All' ? true : r.type === typeFilter))
      .filter((r) =>
        q
          ? r.title.toLowerCase().includes(q) ||
            r.courseCode.toLowerCase().includes(q) ||
            r.department.toLowerCase().includes(q)
          : true
      );
  }, [db.resources, typeFilter, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (title.trim().length < 4 || courseCode.trim().length < 2) {
      setError('Please enter both a resource title and course code.');
      return;
    }
    addResource({
      title: title.trim(),
      courseCode: courseCode.trim().toUpperCase(),
      department: currentUser?.department ?? 'Computer Science',
      semester: semester.trim(),
      type,
      fileName: fileName.trim() || `${courseCode.trim().toUpperCase()}_Document.pdf`,
      fileSize: '1.2 MB',
      description:
        description.trim() || 'Shared academic resource entry saved to Cloud Firestore.',
    });
    setTitle('');
    setCourseCode('');
    setFileName('');
    setDescription('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta={`${db.resources.length} cataloged resources`}
        title="Academic Resources"
        description="Course-indexed lecture notes, past papers, lab manuals, and syllabi. Binary file hosting requires Firebase Storage; this preview stores and tracks document metadata locally."
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Resource</span>
          </button>
        }
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                typeFilter === t
                  ? 'bg-white text-[#0B192C] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B192C]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search course code or title..."
            className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#3730A3]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No resources found"
          description="Adjust your resource type filter or add the first document for this course."
          actionLabel="Add Resource"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          {filtered.map((r) => {
            const canDelete =
              currentUser?.role === 'admin' || currentUser?.id === r.uploadedById;
            return (
              <div
                key={r.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-[#EEF2FF] text-[#3730A3] flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-[#3730A3]">{r.courseCode}</span>
                      <span aria-hidden="true">·</span>
                      <span>{r.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{r.semester}</span>
                    </div>
                    <h2 className="font-display text-[15px] font-bold text-[#0B192C] mt-0.5">
                      {r.title}
                    </h2>
                    <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                      {r.description}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1.5 tabular-nums">
                      {r.fileName} · {r.fileSize} · Shared by {r.uploadedByName} · {r.downloads}{' '}
                      downloads
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 sm:self-center">
                  <button
                    type="button"
                    onClick={() => incrementDownload(r.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-[#0B192C] bg-white hover:border-[#0B192C] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                  {canDelete ? (
                    <button
                      type="button"
                      onClick={() => deleteResource(r.id)}
                      aria-label="Delete resource"
                      className="p-2 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Academic Resource"
        description="Saves resource details and optional link directly to Cloud Firestore."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="res-title" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Resource title
            </label>
            <input
              id="res-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Week 9 Lecture Slides: Graph Algorithms"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="res-code" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Course code
              </label>
              <input
                id="res-code"
                type="text"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                placeholder="CS-304"
                className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
            </div>
            <div>
              <label htmlFor="res-type" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Resource type
              </label>
              <select
                id="res-type"
                value={type}
                onChange={(e) => setType(e.target.value as AcademicResource['type'])}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              >
                {TYPES.filter((t) => t !== 'All').map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="res-sem" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Semester
              </label>
              <input
                id="res-sem"
                type="text"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
            </div>
            <div>
              <label htmlFor="res-file" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Reference filename
              </label>
              <input
                id="res-file"
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="Lecture9_Graphs.pdf"
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="res-desc" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Summary
            </label>
            <textarea
              id="res-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe what topics or problem sets are included..."
              className="w-full p-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>

          {error ? <p className="text-xs font-medium text-red-700">{error}</p> : null}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0B192C] rounded-lg hover:bg-[#173054] cursor-pointer"
            >
              Save Resource Entry
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
