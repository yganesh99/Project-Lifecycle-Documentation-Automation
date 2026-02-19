'use client';

import { useState } from 'react';
import { AppHeader } from '@/components/layout/app-header';
import { mockTemplates, mockStages } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Edit2, ExternalLink } from 'lucide-react';

export default function TemplatesPage() {
  const [templates, setTemplates] = useState(mockTemplates);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    stage: '',
    defaultDueDays: ''
  });

  const handleAddTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      formData.name.trim() &&
      formData.stage &&
      formData.defaultDueDays
    ) {
      const stage = mockStages.find((s) => s.id === formData.stage);
      if (editingId) {
        setTemplates(
          templates.map((t) =>
            t.id === editingId
              ? {
                  ...t,
                  name: formData.name,
                  stage: formData.stage,
                  stageName: stage?.name || '',
                  defaultDueDays: parseInt(formData.defaultDueDays)
                }
              : t
          )
        );
        setEditingId(null);
      } else {
        const newTemplate = {
          id: `t${templates.length + 1}`,
          name: formData.name,
          stage: formData.stage,
          stageName: stage?.name || '',
          defaultDueDays: parseInt(formData.defaultDueDays),
          driveLink: '#'
        };
        setTemplates([...templates, newTemplate]);
      }
      setFormData({ name: '', stage: '', defaultDueDays: '' });
      setIsCreateOpen(false);
    }
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(templates.filter((t) => t.id !== id));
  };

  const handleEdit = (template: (typeof templates)[0]) => {
    setEditingId(template.id);
    setFormData({
      name: template.name,
      stage: template.stage,
      defaultDueDays: String(template.defaultDueDays)
    });
    setIsCreateOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader
        title="Templates"
        subtitle="Manage document templates for each stage"
      />

      <div className="p-8">
        {/* Toolbar */}
        <div className="mb-8 flex justify-end">
          <Button
            onClick={() => {
              setEditingId(null);
              setFormData({ name: '', stage: '', defaultDueDays: '' });
              setIsCreateOpen(!isCreateOpen);
            }}
            className="bg-primary hover:bg-primary/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Template
          </Button>
        </div>

        {/* Create/Edit Form */}
        {isCreateOpen && (
          <div className="mb-8 rounded-lg border border-border bg-card p-6">
            <h3 className="mb-4 text-lg font-semibold">
              {editingId ? 'Edit Template' : 'Create New Template'}
            </h3>
            <form onSubmit={handleAddTemplate} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground">
                  Template Name
                </label>
                <Input
                  placeholder="e.g., Project Kickoff Document"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="mt-2"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-foreground">
                    Assigned Stage
                  </label>
                  <select
                    value={formData.stage}
                    onChange={(e) =>
                      setFormData({ ...formData, stage: e.target.value })
                    }
                    className="mt-2 w-full rounded-md border border-input bg-input px-3 py-2 text-foreground"
                  >
                    <option value="">Select a stage...</option>
                    {mockStages.map((stage) => (
                      <option key={stage.id} value={stage.id}>
                        {stage.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground">
                    Default Due Days
                  </label>
                  <Input
                    type="number"
                    placeholder="e.g., 5"
                    value={formData.defaultDueDays}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        defaultDueDays: e.target.value
                      })
                    }
                    className="mt-2"
                    min="1"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button type="submit" className="bg-primary hover:bg-primary/90">
                  {editingId ? 'Update' : 'Create'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsCreateOpen(false);
                    setEditingId(null);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Templates Table */}
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                    Template Name
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                    Assigned Stage
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                    Default Due Days
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                    Drive Link
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {templates.map((template) => (
                  <tr
                    key={template.id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-6 py-4 font-medium text-foreground">
                      {template.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {template.stageName}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {template.defaultDueDays} days
                    </td>
                    <td className="px-6 py-4">
                      <a
                        href={template.driveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                      >
                        Open
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(template)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteTemplate(template.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {templates.length === 0 && (
          <div className="mt-8 rounded-lg border border-border bg-card p-12 text-center">
            <p className="text-muted-foreground">
              No templates yet. Create one to get started.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
