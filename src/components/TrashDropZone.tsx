import { useDroppable } from '@dnd-kit/core';
import { Trash2 } from 'lucide-react';
import type { BoardTheme } from '../types';

export const TRASH_DROP_ID = 'trash-drop-zone';

export function TrashDropZone({ visible, theme }: { visible: boolean; theme: BoardTheme }) {
  const { setNodeRef, isOver } = useDroppable({ id: TRASH_DROP_ID });

  return (
    <div
      ref={setNodeRef}
      className={`fixed left-1/2 z-40 -translate-x-1/2 transition-transform duration-200 ${
        visible ? 'bottom-6 translate-y-0 opacity-100' : 'bottom-6 translate-y-24 opacity-0 pointer-events-none'
      }`}
    >
      <div
        className={`flex items-center gap-3 rounded-xl border-2 border-dashed px-5 py-3 font-display text-sm font-semibold shadow-xl transition-colors duration-150 ${
          isOver
            ? 'border-rose-500 bg-rose-950 text-rose-100'
            : theme.isDark
              ? 'border-slate-600 bg-slate-900 text-slate-200'
              : 'border-slate-400 bg-white text-slate-700'
        }`}
      >
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-lg ${
            isOver ? 'bg-rose-500 text-white' : 'bg-rose-500/15 text-rose-400'
          }`}
        >
          <Trash2 className="h-4 w-4" />
        </span>
        <div>
          <p className="leading-tight">{isOver ? 'Release to delete quest' : 'Drop here to delete'}</p>
          <p className="text-[11px] opacity-65">Move back to a column to cancel</p>
        </div>
      </div>
    </div>
  );
}
