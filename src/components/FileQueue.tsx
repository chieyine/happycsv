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

// Stable per-File ids keep focus and dnd-kit state attached to the right file after a reorder.
const fileIds = new WeakMap<File, string>();
let nextFileId = 0;
function fileId(file: File): string {
  let id = fileIds.get(file);
  if (!id) { id = `file-${++nextFileId}`; fileIds.set(file, id); }
  return id;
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
  } = useSortable({ id: fileId(file) });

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
        "flex items-center gap-3 border-b border-line bg-card py-2.5 pr-1 select-none last:border-b-0",
        isDragging && "rounded-lg border border-ink shadow-lg"
      )}
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none rounded p-1.5 text-muted hover:text-ink active:cursor-grabbing"
        aria-label={`Reorder ${file.name}`}
      >
        <GripVertical className="w-5 h-5" aria-hidden="true" />
      </div>
      
      {/* Order Number */}
      {showOrder && (
        <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink text-xs font-bold text-ink">
          {index + 1}
        </div>
      )}
      
      {/* File Icon */}
      <FileText className="h-4 w-4 flex-shrink-0 text-ink" aria-hidden="true" />
      
      {/* File Info */}
      <div className="flex-1 min-w-0">
        <span className="block truncate text-[15px] font-semibold text-ink">
          {file.name}
        </span>
        <span className="text-[13px] text-muted">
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
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-sunk hover:text-ink"
        title="Remove file"
        aria-label={`Remove ${file.name}`}
      >
        <X className="w-4 h-4" aria-hidden="true" />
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
      const activeIndex = files.findIndex((file) => fileId(file) === active.id);
      const overIndex = files.findIndex((file) => fileId(file) === over.id);
      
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
  const nameFor = (id: string | number) => files.find((file) => fileId(file) === id)?.name ?? 'File';
  const positionFor = (id: string | number) => files.findIndex((file) => fileId(file) === id) + 1;

  return (
    <div className={cn("space-y-4", className)}>
      {/* File List Header */}
      <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
        <h4 className="text-sm font-semibold text-ink">
          {showOrder ? "Files, in order" : files.length === 1 ? "Your file" : "Your files"}
        </h4>
        <span className="text-[13px] text-muted">
          {files.length} of {maxFiles}
        </span>
      </div>

      {/* Sortable File List */}
      <div>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          accessibility={{
            announcements: {
              onDragStart: ({ active }) => `Picked up ${nameFor(active.id)}.`,
              onDragOver: ({ active, over }) => over ? `${nameFor(active.id)} is over position ${positionFor(over.id)} of ${files.length}.` : `${nameFor(active.id)} is no longer over a position.`,
              onDragEnd: ({ active, over }) => over ? `${nameFor(active.id)} dropped at position ${positionFor(over.id)} of ${files.length}.` : `${nameFor(active.id)} dropped.`,
              onDragCancel: ({ active }) => `Reordering cancelled. ${nameFor(active.id)} returned to its position.`,
            },
          }}
        >
          <SortableContext
            items={files.map(fileId)}
            strategy={verticalListSortingStrategy}
          >
            <div className="max-h-[260px] overflow-y-auto">
              {files.map((file, index) => (
                <SortableFileItem
                  key={fileId(file)}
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
            {...getRootProps({ role: 'button', 'aria-label': `Add more files (${maxFiles - files.length} more allowed)` })}
            className={cn(
              "mt-3 flex min-h-[48px] cursor-pointer flex-wrap items-center justify-center gap-x-3 gap-y-0.5 rounded-lg border-[1.5px] border-dashed px-4 py-2 text-center transition-colors",
              isDragActive
                ? "border-signal bg-vermilion-50"
                : "border-line hover:border-ink/40"
            )}
          >
            <input {...getInputProps()} />
            <span className="flex items-center gap-2 text-[15px] font-medium text-ink">
              <Plus className="h-4 w-4" aria-hidden="true" />
              {isDragActive ? "Drop to add" : "Add more files"}
            </span>
            <span className="text-[13px] text-muted">
              {maxFiles - files.length} more allowed
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
