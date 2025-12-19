"use client";

import { useState, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, X, FileText, Plus } from "lucide-react";
import { cn, formatBytes } from "@/lib/utils";
import { useDropzone } from "react-dropzone";

interface FileQueueProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  accepts: Record<string, string[]>;
  maxFiles: number;
  showOrder?: boolean;
  className?: string;
}

interface SortableFileItemProps {
  file: File;
  index: number;
  showOrder: boolean;
  onRemove: (index: number) => void;
}

function SortableFileItem({ file, index, showOrder, onRemove }: SortableFileItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `file-${index}-${file.name}` });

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
        "flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-lg shadow-sm mb-2 touch-none select-none transition-all",
        isDragging ? "shadow-lg ring-2 ring-emerald-500/20 bg-emerald-50/50 scale-[1.02]" : "hover:border-emerald-300"
      )}
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 p-1"
      >
        <GripVertical className="w-5 h-5" />
      </div>
      
      {/* Order Number */}
      {showOrder && (
        <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
          {index + 1}
        </div>
      )}
      
      {/* File Icon */}
      <FileText className="w-4 h-4 text-emerald-500 flex-shrink-0" />
      
      {/* File Info */}
      <div className="flex-1 min-w-0">
        <span className="font-medium text-slate-700 text-sm truncate block">
          {file.name}
        </span>
        <span className="text-xs text-slate-400">
          {formatBytes(file.size)}
        </span>
      </div>
      
      {/* Remove Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove(index);
        }}
        className="p-1.5 rounded-full hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
        title="Remove file"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export default function FileQueue({ 
  files, 
  onFilesChange, 
  accepts, 
  maxFiles,
  showOrder = false,
  className 
}: FileQueueProps) {
  const [items, setItems] = useState<File[]>(files);

  useEffect(() => {
    setItems(files);
  }, [files]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // Require 5px movement before starting drag
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const activeIndex = items.findIndex((_, i) => `file-${i}-${items[i].name}` === active.id);
      const overIndex = items.findIndex((_, i) => `file-${i}-${items[i].name}` === over.id);
      
      if (activeIndex !== -1 && overIndex !== -1) {
        const newOrder = arrayMove(items, activeIndex, overIndex);
        setItems(newOrder);
        onFilesChange(newOrder);
      }
    }
  }

  function handleRemove(index: number) {
    const newFiles = items.filter((_, i) => i !== index);
    setItems(newFiles);
    onFilesChange(newFiles);
  }

  function handleAddFiles(newFiles: File[]) {
    const combined = [...items, ...newFiles];
    // Limit to maxFiles
    const limited = combined.slice(0, maxFiles);
    setItems(limited);
    onFilesChange(limited);
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleAddFiles,
    accept: accepts,
    multiple: true,
    noClick: false,
    noDrag: false,
  });

  if (items.length === 0) {
    return null;
  }

  const canAddMore = items.length < maxFiles;

  return (
    <div className={cn("space-y-4", className)}>
      {/* File List Header */}
      <div className="flex items-center justify-between px-1">
        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {showOrder ? "Files (Drag to Reorder)" : "Uploaded Files"}
        </h4>
        <span className="text-xs text-slate-400">
          {items.length} of {maxFiles} files
        </span>
      </div>

      {/* Sortable File List */}
      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-200/60">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={items.map((f, i) => `file-${i}-${f.name}`)}
            strategy={verticalListSortingStrategy}
          >
            <div className="max-h-[250px] overflow-y-auto pr-1">
              {items.map((file, index) => (
                <SortableFileItem
                  key={`file-${index}-${file.name}`}
                  file={file}
                  index={index}
                  showOrder={showOrder}
                  onRemove={handleRemove}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {/* Add More Files */}
        {canAddMore && (
          <div
            {...getRootProps()}
            className={cn(
              "mt-3 p-4 border-2 border-dashed rounded-lg cursor-pointer transition-all text-center",
              isDragActive 
                ? "border-emerald-400 bg-emerald-50/50" 
                : "border-slate-200 hover:border-emerald-300 hover:bg-slate-50"
            )}
          >
            <input {...getInputProps()} />
            <div className="flex items-center justify-center gap-2 text-slate-500">
              <Plus className="w-4 h-4" />
              <span className="text-sm font-medium">
                {isDragActive ? "Drop files here..." : "Add more files"}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {maxFiles - items.length} more file(s) allowed
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
