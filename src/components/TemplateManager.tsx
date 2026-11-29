"use client";
import type { ToolOptions } from '@/lib/tools/types';

import { reusableOptions } from "@/lib/tool-options";
import { cn } from "@/lib/utils";
import {
Check,
FolderOpen,
Save,
Settings,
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
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg p-1 shadow-lg">
                <input
                  type="text"
                  aria-label="Template name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Template name..."
                  maxLength={MAX_TEMPLATE_NAME_LENGTH}
                  className="w-32 px-2 py-1 text-sm border-0 focus:ring-0 focus:outline-none"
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
                  className="p-1 rounded hover:bg-emerald-50 text-emerald-600"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => { setIsNaming(false); setNewName(''); }}
                  aria-label="Cancel template"
                  className="p-1 rounded hover:bg-red-50 text-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsNaming(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                <Save className="w-4 h-4" />
                Save Template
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
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <FolderOpen className="w-4 h-4" />
              Load ({templates.length})
            </button>

            {/* Template List Dropdown */}
            {showList && (
              <div
                className="anim-fade-in absolute top-full right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-50"
              >
                  <div className="p-2 text-xs font-bold text-slate-400 uppercase tracking-wide border-b border-slate-100">
                    <Settings className="w-3 h-3 inline mr-1" />
                    Saved Templates
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {templates.map((template) => (
                      <div
                        key={template.id}
                        className="flex items-center justify-between p-2 hover:bg-slate-50 group"
                      >
                        <button
                          type="button"
                          onClick={() => handleApply(template)}
                          className="flex-1 text-left text-sm text-slate-700 hover:text-emerald-600"
                        >
                          {template.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(template.id)}
                          aria-label={`Delete ${template.name}`}
                          className="p-1 text-slate-500 hover:text-red-500 transition-all"
                        >
                          <Trash2 className="w-3 h-3" />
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
