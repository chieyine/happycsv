"use client";

import { MAX_FILE_SIZE } from "@/lib/constants";
import { cn, formatBytes } from "@/lib/utils";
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
import { FileText, GripVertical, Plus, X } from "lucide-react";
import { useDropzone } from "react-dropzone";

interface FileQueueProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  onError: (message: string) => void;
  accepts: Record<string, string[]>;
  maxFiles: number;
  maxFileSize?: number;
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
        aria-label={`Reorder ${file.name}`}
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
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRemove(index);
        }}
        className="p-1.5 rounded-full hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
        title="Remove file"
        aria-label={`Remove ${file.name}`}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export default function FileQueue({ 
  files, 
  onFilesChange, 
  onError,
  accepts, 
  maxFiles,
  maxFileSize = MAX_FILE_SIZE,
  showOrder = false,
  className 
}: FileQueueProps) {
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
      const activeIndex = files.findIndex((_, i) => `file-${i}-${files[i].name}` === active.id);
      const overIndex = files.findIndex((_, i) => `file-${i}-${files[i].name}` === over.id);
      
      if (activeIndex !== -1 && overIndex !== -1) {
        const newOrder = arrayMove(files, activeIndex, overIndex);
        onFilesChange(newOrder);
      }
    }
  }

  function handleRemove(index: number) {
    const newFiles = files.filter((_, i) => i !== index);
    onFilesChange(newFiles);
  }

  function handleAddFiles(newFiles: File[]) {
    const combined = [...files, ...newFiles];
    if (!newFiles.length) return;
    if (combined.length > maxFiles) {
      onError(`Choose at most ${maxFiles} files.`);
      return;
    }
    onFilesChange(combined);
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (accepted, rejected) => {
      if (rejected.length) {
        onError(rejected[0].errors[0]?.code === 'file-too-large'
          ? `Files must be ${formatBytes(maxFileSize, 0)} or smaller.`
          : 'Some files were not accepted. Check the file type and remaining file limit.');
        return;
      }
      handleAddFiles(accepted);
    },
    accept: accepts,
    multiple: true,
    maxFiles: Math.max(0, maxFiles - files.length),
    maxSize: maxFileSize,
    disabled: files.length >= maxFiles,
    noClick: false,
    noDrag: false,
  });

  if (files.length === 0) {
    return null;
  }

  const canAddMore = files.length < maxFiles;

  return (
    <div className={cn("space-y-4", className)}>
      {/* File List Header */}
      <div className="flex items-center justify-between px-1">
        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {showOrder ? "Files (Drag to Reorder)" : "Uploaded Files"}
        </h4>
        <span className="text-xs text-slate-400">
          {files.length} of {maxFiles} files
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
            items={files.map((f, i) => `file-${i}-${f.name}`)}
            strategy={verticalListSortingStrategy}
          >
            <div className="max-h-[250px] overflow-y-auto pr-1">
              {files.map((file, index) => (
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
              {maxFiles - files.length} more file(s) allowed
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
