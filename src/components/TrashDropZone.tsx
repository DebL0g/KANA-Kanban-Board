import { useDroppable } from '@dnd-kit/core';
import { Trash2 } from 'lucide-react';

export const TRASH_DROP_ID = 'trash-drop-zone';

export function TrashDropZone({ visible }: { visible: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id: TRASH_DROP_ID });

  return (
    <div
      ref={setNodeRef}
      className={`fixed bottom-6 left-1/2 z-40 -translate-x-1/2 transition-[transform,opacity] duration-200 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-24 opacity-0'
      }`}
    >
      <div
        className={`flex items-center gap-3 rounded-md border-2 border-dashed px-5 py-3 shadow-xl transition-colors ${
          isOver ? 'border-[#f0566b] bg-[#3a141c] text-white' : 'border-line-strong bg-surface-2 text-ink'
        }`}
      >
        <Trash2 className={`h-5 w-5 ${isOver ? 'text-white' : 'text-[#f0566b]'}`} />
        <div>
          <p className="font-display text-sm leading-tight">{isOver ? 'Let go to delete' : 'Drop here to delete'}</p>
          <p className="text-[11px] opacity-70">You can undo right after</p>
        </div>
      </div>
    </div>
  );
}
