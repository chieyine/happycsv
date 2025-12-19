"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Save, 
  FolderOpen, 
  Trash2, 
  Plus,
  Check,
  X,
  Settings
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Template {
  id: string;
  name: string;
  toolSlug: string;
  options: Record<string, unknown>;
  createdAt: number;
}

interface TemplateManagerProps {
  toolSlug: string;
  currentOptions: Record<string, unknown>;
  onApplyTemplate: (options: Record<string, unknown>) => void;
  className?: string;
}

const STORAGE_KEY = 'happycsv_templates';

function getTemplates(): Template[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveTemplates(templates: Template[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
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

  useEffect(() => {
    setTemplates(getTemplates().filter(t => t.toolSlug === toolSlug));
  }, [toolSlug]);

  const handleSave = () => {
    if (!newName.trim()) return;
    
    const newTemplate: Template = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: newName.trim(),
      toolSlug,
      options: currentOptions,
      createdAt: Date.now()
    };
    
    const allTemplates = getTemplates();
    saveTemplates([newTemplate, ...allTemplates]);
    setTemplates([newTemplate, ...templates]);
    setNewName('');
    setIsNaming(false);
  };

  const handleDelete = (id: string) => {
    const allTemplates = getTemplates().filter(t => t.id !== id);
    saveTemplates(allTemplates);
    setTemplates(templates.filter(t => t.id !== id));
  };

  const handleApply = (template: Template) => {
    onApplyTemplate(template.options);
    setShowList(false);
  };

  // Don't show if no configurable options
  if (Object.keys(currentOptions).length === 0 && templates.length === 0) {
    return null;
  }

  return (
    <div className={cn("relative", className)}>
      <div className="flex items-center gap-2">
        {/* Save Button */}
        {Object.keys(currentOptions).length > 0 && (
          <div className="relative">
            {isNaming ? (
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg p-1 shadow-lg">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Template name..."
                  className="w-32 px-2 py-1 text-sm border-0 focus:ring-0 focus:outline-none"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                />
                <button
                  onClick={handleSave}
                  className="p-1 rounded hover:bg-emerald-50 text-emerald-600"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  onClick={() => { setIsNaming(false); setNewName(''); }}
                  className="p-1 rounded hover:bg-red-50 text-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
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
              onClick={() => setShowList(!showList)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <FolderOpen className="w-4 h-4" />
              Load ({templates.length})
            </button>

            {/* Template List Dropdown */}
            <AnimatePresence>
              {showList && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-50"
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
                          onClick={() => handleApply(template)}
                          className="flex-1 text-left text-sm text-slate-700 hover:text-emerald-600"
                        >
                          {template.name}
                        </button>
                        <button
                          onClick={() => handleDelete(template.id)}
                          className="p-1 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
