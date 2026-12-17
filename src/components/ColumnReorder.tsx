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
        "flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-lg shadow-sm mb-2 select-none transition-colors",
        isDragging ? "shadow-lg ring-2 ring-blue-500/20 bg-blue-50/50" : "hover:border-blue-300"
      )}
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none rounded active:cursor-grabbing text-slate-500 hover:text-slate-700 p-1"
        aria-label={`Reorder ${id}`}
      >
        <GripVertical className="w-5 h-5" aria-hidden="true" />
      </div>
      <span className="font-medium text-slate-700 text-sm truncate flex-1">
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
      <div className="text-center p-6 bg-slate-50 rounded-lg border border-dashed border-slate-200 text-slate-500 text-sm">
        No columns found to reorder.
      </div>
    );
  }

  return (
    <div className={cn("bg-slate-50/50 p-4 rounded-xl border border-slate-200/60", className)}>
      <div className="flex items-center justify-between mb-3 px-1">
        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Drag to Reorder Columns
        </h4>
        <span className="text-xs text-slate-500">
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
