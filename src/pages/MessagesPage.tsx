import React, { useMemo, useState } from 'react';
import { Plus, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState, Modal, PageHeader, roleLabel } from '../components/ui/Primitives';

export function MessagesPage() {
  const { db, currentUser, sendMessage, startConversation, markThreadRead } = useApp();

  const myThreads = useMemo(() => {
    if (!currentUser) return [];
    return db.conversations
      .filter((t) => t.participantIds.includes(currentUser.id) || currentUser.role === 'admin')
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [db.conversations, currentUser]);

  const [selectedId, setSelectedId] = useState<string | null>(() => myThreads[0]?.id ?? null);
  const [reply, setReply] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const recipients = useMemo(
    () => db.users.filter((u) => u.id !== currentUser?.id),
    [db.users, currentUser]
  );

  const [recipientId, setRecipientId] = useState(recipients[0]?.id ?? '');
  const [subject, setSubject] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [initialBody, setInitialBody] = useState('');
  const [error, setError] = useState<string | null>(null);

  const activeThread =
    myThreads.find((t) => t.id === selectedId) ?? myThreads[0] ?? null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !reply.trim()) return;
    sendMessage(activeThread.id, reply);
    setReply('');
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!recipientId || subject.trim().length < 3 || initialBody.trim().length < 5) {
      setError('Select a recipient and enter both a subject and message.');
      return;
    }
    const id = startConversation(recipientId, subject, courseCode, initialBody);
    if (id) {
      setSelectedId(id);
      setSubject('');
      setCourseCode('');
      setInitialBody('');
      setModalOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta={`${myThreads.length} active threads`}
        title="Student–Teacher Communication"
        description="Structured course inquiries, office-hour requests, and advising threads kept separate from informal chat apps."
        action={
          <button
            type="button"
            onClick={() => {
              if (!recipientId && recipients[0]) setRecipientId(recipients[0].id);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Message</span>
          </button>
        }
      />

      {myThreads.length === 0 ? (
        <EmptyState
          title="Your academic inbox is empty"
          description="Start a thread with a faculty advisor, course instructor, or project teammate."
          actionLabel="Start Conversation"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200 rounded-xl overflow-hidden min-h-[540px]">
          {/* Thread list */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 overflow-y-auto max-h-[320px] lg:max-h-[600px] thin-scroll">
            <div className="px-4 py-3 border-b border-slate-100 text-xs font-semibold text-slate-500">
              Conversations
            </div>
            <div className="divide-y divide-slate-100">
              {myThreads.map((t) => {
                const otherId =
                  t.participantIds.find((pid) => pid !== currentUser?.id) ?? t.participantIds[0];
                const otherName = t.participantNames[otherId] ?? 'Campus Member';
                const unread = currentUser ? t.unreadFor.includes(currentUser.id) : false;
                const active = activeThread?.id === t.id;
                const last = t.messages[t.messages.length - 1];
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(t.id);
                      markThreadRead(t.id);
                    }}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                      active ? 'bg-[#EEF2FF]/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-[#0B192C] truncate">{otherName}</span>
                      <span className={unread ? 'font-semibold text-[#3730A3]' : 'text-slate-400'}>
                        {unread ? 'Unread' : t.courseCode ?? 'Thread'}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-800 mt-1 truncate">
                      {t.subject}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{last?.body}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active thread view */}
          <div className="lg:col-span-8 flex flex-col">
            {activeThread ? (
              <>
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-bold text-[#0B192C] truncate">
                      {activeThread.subject}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {activeThread.courseCode ? (
                        <>
                          <span className="font-mono text-[#3730A3]">
                            {activeThread.courseCode}
                          </span>
                          {' · '}
                        </>
                      ) : null}
                      {activeThread.participantIds
                        .map((pid) => activeThread.participantNames[pid])
                        .join(', ')}
                    </p>
                  </div>
                </div>

                <div className="flex-1 p-6 space-y-4 overflow-y-auto max-h-[420px] bg-slate-50/40 thin-scroll">
                  {activeThread.messages.map((m) => {
                    const isMe = m.senderId === currentUser?.id;
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <p className="text-[11px] text-slate-500 mb-1">
                          <span className="font-semibold text-slate-700">{m.senderName}</span> ·{' '}
                          {roleLabel(m.senderRole)}
                        </p>
                        <div
                          className={`max-w-[82%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                            isMe
                              ? 'bg-[#0B192C] text-white'
                              : 'bg-white border border-slate-200 text-slate-800'
                          }`}
                        >
                          {m.body}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleSend}
                  className="p-4 border-t border-slate-200 bg-white flex items-center gap-2.5"
                >
                  <input
                    type="text"
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="Write a reply..."
                    aria-label="Reply message"
                    className="flex-1 h-10 px-3.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#3730A3]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 h-10 px-4 text-sm font-semibold rounded-lg bg-[#3730A3] text-white hover:bg-[#312E81] transition-colors cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </>
            ) : null}
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Start New Academic Thread"
        description="Send a message to a faculty member, advisor, or peer."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label htmlFor="msg-rec" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Recipient
            </label>
            <select
              id="msg-rec"
              value={recipientId}
              onChange={(e) => setRecipientId(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            >
              {recipients.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({roleLabel(u.role)} · {u.department})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label htmlFor="msg-subj" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Subject
              </label>
              <input
                id="msg-subj"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Office hours appointment request"
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
            </div>
            <div>
              <label htmlFor="msg-code" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Course (opt.)
              </label>
              <input
                id="msg-code"
                type="text"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                placeholder="CS-304"
                className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="msg-body" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Message
            </label>
            <textarea
              id="msg-body"
              rows={4}
              value={initialBody}
              onChange={(e) => setInitialBody(e.target.value)}
              placeholder="Write your question clearly..."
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
              Send Message
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
