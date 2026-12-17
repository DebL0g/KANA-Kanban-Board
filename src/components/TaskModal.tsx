import { useMemo, useState, type ReactNode } from 'react';
import { Check, ImageOff, Plus, Trash2, X } from 'lucide-react';
import { ART_LIST } from '../data/art';
import { COLUMNS, PRIORITY_META, PRIORITY_ORDER, TAG_LIST, TAG_META } from '../data/board';
import { newId } from '../store';
import type { Task } from '../types';
import { addDays, toDateKey } from '../utils/dates';
import { Modal } from './Modal';

interface TaskModalProps {
  task: Task;
  isNew: boolean;
  onClose: () => void;
  onSave: (task: Task) => void;
  onDelete: (id: string) => void;
}

function Label({ children }: { children: ReactNode }) {
  return <p className="mb-1.5 font-pixel text-[10px] uppercase tracking-wider text-muted">{children}</p>;
}

export function TaskModal({ task, isNew, onClose, onSave, onDelete }: TaskModalProps) {
  const [draft, setDraft] = useState<Task>(task);
  const [newStep, setNewStep] = useState('');
  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(task) || newStep.trim() !== '', [draft, task, newStep]);
  const set = <K extends keyof Task>(key: K, value: Task[K]) => setDraft((d) => ({ ...d, [key]: value }));

  function requestClose() {
    if (!dirty || window.confirm('Discard your changes to this task?')) onClose();
  }

  function addStep() {
    const text = newStep.trim();
    if (!text) return;
    set('checklist', [...draft.checklist, { id: newId('step'), text, done: false }]);
    setNewStep('');
  }

  function save() {
    const title = draft.title.trim();
    if (!title) return;
    const pending = newStep.trim();
    const checklist = pending ? [...draft.checklist, { id: newId('step'), text: pending, done: false }] : draft.checklist;
    onSave({ ...draft, title, description: draft.description.trim(), checklist });
  }

  const today = new Date();
  const quickDates = [
    { label: 'Today', value: toDateKey(today) },
    { label: 'Tomorrow', value: toDateKey(addDays(today, 1)) },
    { label: 'Next week', value: toDateKey(addDays(today, 7)) },
  ];

  return (
    <Modal
      title={isNew ? 'New task' : 'Edit task'}
      subtitle="Ctrl + Enter to save"
      onClose={requestClose}
      footer={
        <div className="flex items-center justify-between">
          {!isNew ? (
            <button type="button" onClick={() => onDelete(task.id)} className="btn text-[#f0566b] hover:border-[#f0566b]">
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button type="button" onClick={requestClose} className="btn">
              Cancel
            </button>
            <button type="button" onClick={save} disabled={!draft.title.trim()} className="btn-accent disabled:opacity-40">
              {isNew ? 'Create task' : 'Save'}
            </button>
          </div>
        </div>
      }
    >
      <div
        className="space-y-4"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) save();
        }}
      >
        <div>
          <Label>Title</Label>
          <input
            data-autofocus
            type="text"
            value={draft.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder="What needs doing?"
            className="field w-full px-3 py-2 text-sm font-semibold"
          />
        </div>

        <div>
          <Label>Notes</Label>
          <textarea
            rows={3}
            value={draft.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="Details, links, reminders…"
            className="field w-full resize-y px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Column</Label>
            <div className="seg w-full">
              {COLUMNS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={draft.columnId === c.id}
                  onClick={() => set('columnId', c.id)}
                  className={`seg-btn flex-1 ${draft.columnId === c.id ? 'seg-btn-active' : ''}`}
                >
                  {c.title}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label>Priority</Label>
            <div className="flex flex-wrap gap-1.5">
              {PRIORITY_ORDER.map((p) => {
                const meta = PRIORITY_META[p];
                const active = draft.priority === p;
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={active}
                    onClick={() => set('priority', p)}
                    className="chip"
                    style={active ? { color: meta.color, borderColor: meta.color, background: `${meta.color}1f` } : undefined}
                  >
                    <span className="h-2 w-2" style={{ background: meta.color }} />
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Due date</Label>
            <div className="flex gap-1.5">
              <input
                type="date"
                value={draft.dueDate ?? ''}
                onChange={(e) => set('dueDate', e.target.value || undefined)}
                className="field flex-1 px-2.5 py-1.5 text-xs"
                aria-label="Due date"
              />
              {draft.dueDate && (
                <button type="button" onClick={() => set('dueDate', undefined)} className="icon-btn h-8 w-8" aria-label="Clear due date">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="mt-1.5 flex gap-1.5">
              {quickDates.map((q) => (
                <button key={q.label} type="button" onClick={() => set('dueDate', q.value)} className="chip text-[10px]">
                  {q.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label>Repeat</Label>
            <div className="seg w-full">
              {(['none', 'daily', 'weekly'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={draft.repeat === r}
                  onClick={() => set('repeat', r)}
                  className={`seg-btn flex-1 capitalize ${draft.repeat === r ? 'seg-btn-active' : ''}`}
                >
                  {r === 'none' ? 'Once' : r}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-muted">
              {draft.repeat === 'none' ? 'A one-off task.' : `When done, a fresh copy appears in To Do, due ${draft.repeat === 'daily' ? 'the next day' : 'a week later'}.`}
            </p>
          </div>
        </div>

        <div>
          <Label>Category</Label>
          <div className="flex flex-wrap gap-1.5">
            {TAG_LIST.map((t) => {
              const active = draft.tag === t;
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={active}
                  onClick={() => set('tag', t)}
                  className="chip"
                  style={active ? { color: TAG_META[t].color, borderColor: TAG_META[t].color, background: `${TAG_META[t].color}1f` } : undefined}
                >
                  {TAG_META[t].label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <Label>
            Steps ({draft.checklist.filter((c) => c.done).length}/{draft.checklist.length})
          </Label>
          <ul className="space-y-1.5">
            {draft.checklist.map((item) => (
              <li key={item.id} className="flex items-center gap-2 rounded-md border border-line bg-surface-2 px-2.5 py-1.5">
                <button
                  type="button"
                  aria-pressed={item.done}
                  aria-label={`Toggle ${item.text}`}
                  onClick={() => set('checklist', draft.checklist.map((c) => (c.id === item.id ? { ...c, done: !c.done } : c)))}
                  className={`check ${item.done ? 'check-on' : ''}`}
                >
                  {item.done && <Check className="h-2.5 w-2.5" strokeWidth={4} />}
                </button>
                <input
                  value={item.text}
                  onChange={(e) => set('checklist', draft.checklist.map((c) => (c.id === item.id ? { ...c, text: e.target.value } : c)))}
                  className={`flex-1 bg-transparent text-xs outline-none ${item.done ? 'text-muted line-through' : ''}`}
                  aria-label="Step text"
                />
                <button
                  type="button"
                  onClick={() => set('checklist', draft.checklist.filter((c) => c.id !== item.id))}
                  className="text-muted hover:text-[#f0566b]"
                  aria-label={`Remove step ${item.text}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-1.5 flex gap-2">
            <input
              value={newStep}
              onChange={(e) => setNewStep(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
                  e.preventDefault();
                  addStep();
                }
              }}
              placeholder="Add a step…"
              className="field flex-1 px-2.5 py-1.5 text-xs"
            />
            <button type="button" onClick={addStep} className="btn">
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
        </div>

        <div>
          <Label>Cover art</Label>
          <div className="grid max-h-36 grid-cols-5 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-7">
            <button
              type="button"
              onClick={() => set('coverArt', undefined)}
              aria-pressed={!draft.coverArt}
              className={`flex h-11 flex-col items-center justify-center rounded border text-[10px] text-muted ${
                !draft.coverArt ? 'border-line-strong' : 'border-line'
              }`}
            >
              <ImageOff className="h-3.5 w-3.5" />
              None
            </button>
            {ART_LIST.map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => set('coverArt', art.id)}
                aria-pressed={draft.coverArt === art.id}
                title={art.name}
                className={`h-11 overflow-hidden rounded border-2 ${
                  draft.coverArt === art.id ? 'border-accent' : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                <img src={art.thumb} alt={art.name} loading="lazy" decoding="async" className="h-full w-full object-cover" style={{ objectPosition: art.focalPoint }} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
