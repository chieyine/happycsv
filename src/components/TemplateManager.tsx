"use client";
import type { ToolOptions } from '@/lib/tools/types';

import { reusableOptions } from "@/lib/tool-options";
import { cn } from "@/lib/utils";
import {
Check,
FolderOpen,
Save,
Trash2,
X
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Template {
  id: string;
  name: string;
  toolSlug: string;
  options: ToolOptions;
  createdAt: number;
}

interface TemplateManagerProps {
  toolSlug: string;
  currentOptions: ToolOptions;
  onApplyTemplate: (options: ToolOptions) => void;
  className?: string;
}

const STORAGE_KEY = 'happycsv_templates';
const MAX_TEMPLATES = 50;
const MAX_TEMPLATE_NAME_LENGTH = 80;

function isTemplate(value: unknown): value is Template {
  if (!value || typeof value !== 'object') return false;
  const template = value as Partial<Template>;
  return typeof template.id === 'string' &&
    typeof template.name === 'string' &&
    template.name.length > 0 &&
    template.name.length <= MAX_TEMPLATE_NAME_LENGTH &&
    typeof template.toolSlug === 'string' &&
    Number.isFinite(template.createdAt) &&
    !!template.options &&
    typeof template.options === 'object' &&
    !Array.isArray(template.options);
}

function createTemplateId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function getTemplates(): Template[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const parsed: unknown = JSON.parse(data);
    const templates = Array.isArray(parsed) ? parsed.filter(isTemplate).slice(0, MAX_TEMPLATES) : [];
    const cleaned = templates.map((template) => ({ ...template, options: reusableOptions(template.options) as ToolOptions }));
    if (JSON.stringify(cleaned) !== JSON.stringify(templates)) saveTemplates(cleaned);
    return cleaned;
  } catch {
    return [];
  }
}

function saveTemplates(templates: Template[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(templates.slice(0, MAX_TEMPLATES)));
    return true;
  } catch (err) {
    console.warn('Failed to save templates:', err);
    return false;
  }
}

export default function TemplateManager({ 
  toolSlug, 
  currentOptions, 
  onApplyTemplate,
  className 
}: TemplateManagerProps) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isNaming, setIsNaming] = useState(false);
  const [newName, setNewName] = useState('');
  const [showList, setShowList] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTemplates(getTemplates().filter(t => t.toolSlug === toolSlug));
  }, [toolSlug]);

  useEffect(() => {
    if (!showList) return;
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowList(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowList(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showList]);

  const handleSave = () => {
    const name = newName.trim().slice(0, MAX_TEMPLATE_NAME_LENGTH);
    if (!name) return;
    
    const newTemplate: Template = {
      id: createTemplateId(),
      name,
      toolSlug,
      options: reusableOptions(currentOptions) as ToolOptions,
      createdAt: Date.now()
    };
    
    const allTemplates = getTemplates();
    if (!saveTemplates([newTemplate, ...allTemplates])) return;
    setTemplates((current) => [newTemplate, ...current].slice(0, MAX_TEMPLATES));
    setNewName('');
    setIsNaming(false);
  };

  const handleDelete = (id: string) => {
    const allTemplates = getTemplates().filter(t => t.id !== id);
    if (!saveTemplates(allTemplates)) return;
    setTemplates((current) => current.filter(t => t.id !== id));
  };

  const handleApply = (template: Template) => {
    onApplyTemplate(reusableOptions(template.options));
    setShowList(false);
  };

  // Don't show if no configurable options
  if (Object.keys(reusableOptions(currentOptions)).length === 0 && templates.length === 0) {
    return null;
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <div className="flex items-center gap-2">
        {/* Save Button */}
        {Object.keys(reusableOptions(currentOptions)).length > 0 && (
          <div className="relative">
            {isNaming ? (
              <div className="flex items-center gap-1 rounded-lg border border-ink bg-card p-1">
                <input
                  type="text"
                  aria-label="Template name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Name them…"
                  maxLength={MAX_TEMPLATE_NAME_LENGTH}
                  className="w-40 border-0 bg-transparent px-2 py-1.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-0"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                      handleSave();
                    } else if (e.key === 'Escape') {
                      setIsNaming(false);
                      setNewName('');
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleSave}
                  aria-label="Save template"
                  className="rounded p-1.5 text-ink hover:bg-sunk"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => { setIsNaming(false); setNewName(''); }}
                  aria-label="Cancel template"
                  className="rounded p-1.5 text-muted hover:bg-sunk hover:text-ink"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsNaming(true)}
                className="btn btn-line h-10 px-3.5 text-sm"
              >
                <Save className="w-4 h-4" />
                Save these settings
              </button>
            )}
          </div>
        )}

        {/* Load Button */}
        {templates.length > 0 && (
          <div className="relative">
            <button
              type="button"
              aria-expanded={showList}
              onClick={() => setShowList(!showList)}
              className="btn btn-line h-10 px-3.5 text-sm"
            >
              <FolderOpen className="w-4 h-4" />
              Load ({templates.length})
            </button>

            {/* Template List Dropdown */}
            {showList && (
              <div
                className="anim-fade-in absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-lg border border-ink bg-card shadow-[4px_4px_0_rgb(var(--c-ink)/0.12)]"
              >
                  <div className="border-b border-line px-3 py-2 text-[13px] font-medium text-muted">
                    Saved settings
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {templates.map((template) => (
                      <div
                        key={template.id}
                        className="group flex min-h-[44px] items-center justify-between border-b border-line px-1 last:border-b-0 hover:bg-sunk"
                      >
                        <button
                          type="button"
                          onClick={() => handleApply(template)}
                          className="min-w-0 flex-1 truncate px-2 py-2 text-left text-sm text-ink"
                        >
                          {template.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(template.id)}
                          aria-label={`Delete ${template.name}`}
                          className="rounded p-2 text-muted transition-colors hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
