"use client";

import { cn } from "@/lib/utils";
import {
closestCenter,
DndContext,
DragEndEvent,
KeyboardSensor,
PointerSensor,
useSensor,
useSensors,
} from "@dnd-kit/core";
import {
arrayMove,
SortableContext,
sortableKeyboardCoordinates,
useSortable,
verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

interface ColumnReorderProps {
  columns: string[];
  onReorder: (newOrder: string[]) => void;
  className?: string;
}

function SortableItem({ id }: { id: string }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "mb-1.5 flex min-h-[44px] select-none items-center gap-2 rounded-md border bg-card px-2 transition-colors",
        isDragging ? "border-ink shadow-[4px_4px_0_rgb(var(--c-ink)/0.15)]" : "border-line hover:border-ink/40"
      )}
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none rounded p-1.5 text-muted hover:text-ink active:cursor-grabbing"
        aria-label={`Reorder ${id}`}
      >
        <GripVertical className="w-5 h-5" aria-hidden="true" />
      </div>
      <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-ink">
        {id}
      </span>
    </div>
  );
}

export default function ColumnReorder({ columns, onReorder, className }: ColumnReorderProps) {
  const items = columns;

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = items.indexOf(active.id as string);
      const newIndex = items.indexOf(over.id as string);
      if (oldIndex >= 0 && newIndex >= 0) onReorder(arrayMove(items, oldIndex, newIndex));
    }
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-line p-6 text-center text-sm text-muted">
        No columns found to reorder.
      </div>
    );
  }

  return (
    <div className={cn("opt-panel", className)}>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h4 className="text-sm font-semibold text-ink">
          Column order: drag to rearrange
        </h4>
        <span className="text-[13px] text-muted">
          {items.length} columns
        </span>
      </div>
      
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={items}
          strategy={verticalListSortingStrategy}
        >
          <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {items.map((id) => (
              <SortableItem key={id} id={id} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
