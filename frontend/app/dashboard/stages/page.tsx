'use client';

import { useState } from 'react';
import { AppHeader } from '@/components/layout/app-header';
import { mockStages, mockRoles } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, GripVertical } from 'lucide-react';

export default function StagesPage() {
  const [stages, setStages] = useState(mockStages);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    responsibilityType: 'Role' as 'Role' | 'Email',
    responsibilityValue: ''
  });

  const handleAddStage = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name.trim() && formData.responsibilityValue.trim()) {
      if (editingId) {
        setStages(
          stages.map((s) =>
            s.id === editingId
              ? {
                  ...s,
                  name: formData.name,
                  responsibilityType: formData.responsibilityType,
                  responsibilityValue: formData.responsibilityValue
                }
              : s
          )
        );
        setEditingId(null);
      } else {
        const newStage = {
          id: `s${stages.length + 1}`,
          name: formData.name,
          order: stages.length + 1,
          responsibilityType: formData.responsibilityType,
          responsibilityValue: formData.responsibilityValue
        };
        setStages([...stages, newStage]);
      }
      setFormData({ name: '', responsibilityType: 'Role', responsibilityValue: '' });
      setIsCreateOpen(false);
    }
  };

  const handleDeleteStage = (id: string) => {
    setStages(stages.filter((s) => s.id !== id));
  };

  const handleEdit = (stage: (typeof stages)[0]) => {
    setEditingId(stage.id);
    setFormData({
      name: stage.name,
      responsibilityType: stage.responsibilityType as 'Role' | 'Email',
      responsibilityValue: stage.responsibilityValue
    });
    setIsCreateOpen(true);
  };

  const moveStage = (id: string, direction: 'up' | 'down') => {
    const index = stages.findIndex((s) => s.id === id);
    if (
      (direction === 'up' && index > 0) ||
      (direction === 'down' && index < stages.length - 1)
    ) {
      const newStages = [...stages];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      [newStages[index].order, newStages[targetIndex].order] = [
        newStages[targetIndex].order,
        newStages[index].order
      ];
      [newStages[index], newStages[targetIndex]] = [
        newStages[targetIndex],
        newStages[index]
      ];
      setStages(newStages);
    }
  };

  const getRoleOrEmailDisplay = (type: string, value: string) => {
    if (type === 'Role') {
      const role = mockRoles.find((r) => r.id === value);
      return role ? role.name : 'Unknown Role';
    }
    return value;
  };

  const sortedStages = [...stages].sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-screen bg-background">
      <AppHeader title="Stages" subtitle="Manage project lifecycle stages" />

      <div className="p-8">
        {/* Toolbar */}
        <div className="mb-8 flex justify-end">
          <Button
            onClick={() => {
              setEditingId(null);
              setFormData({ name: '', responsibilityType: 'Role', responsibilityValue: '' });
              setIsCreateOpen(!isCreateOpen);
            }}
            className="bg-primary hover:bg-primary/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Stage
          </Button>
        </div>

        {/* Create/Edit Form */}
        {isCreateOpen && (
          <div className="mb-8 rounded-lg border border-border bg-card p-6">
            <h3 className="mb-4 text-lg font-semibold">
              {editingId ? 'Edit Stage' : 'Create New Stage'}
            </h3>
            <form onSubmit={handleAddStage} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground">
                  Stage Name
                </label>
                <Input
                  placeholder="e.g., Planning, Design, Development"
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
                    Responsibility Type
                  </label>
                  <select
                    value={formData.responsibilityType}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        responsibilityType: e.target.value as 'Role' | 'Email',
                        responsibilityValue: ''
                      })
                    }
                    className="mt-2 w-full rounded-md border border-input bg-input px-3 py-2 text-foreground"
                  >
                    <option value="Role">Role</option>
                    <option value="Email">Direct Email</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground">
                    {formData.responsibilityType === 'Role'
                      ? 'Select Role'
                      : 'Email Address'}
                  </label>
                  {formData.responsibilityType === 'Role' ? (
                    <select
                      value={formData.responsibilityValue}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          responsibilityValue: e.target.value
                        })
                      }
                      className="mt-2 w-full rounded-md border border-input bg-input px-3 py-2 text-foreground"
                    >
                      <option value="">Select a role...</option>
                      {mockRoles.map((role) => (
                        <option key={role.id} value={role.id}>
                          {role.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Input
                      type="email"
                      placeholder="email@company.com"
                      value={formData.responsibilityValue}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          responsibilityValue: e.target.value
                        })
                      }
                      className="mt-2"
                    />
                  )}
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

        {/* Stages List */}
        <div className="space-y-3">
          {sortedStages.length > 0 ? (
            sortedStages.map((stage, index) => (
              <div
                key={stage.id}
                className="flex items-center gap-4 rounded-lg border border-border bg-card p-4 hover:bg-muted/30 transition-colors"
              >
                <GripVertical className="h-5 w-5 text-muted-foreground flex-shrink-0" />

                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                      {index + 1}
                    </span>
                    <h3 className="text-lg font-semibold text-foreground">
                      {stage.name}
                    </h3>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Responsible:{' '}
                    {getRoleOrEmailDisplay(
                      stage.responsibilityType,
                      stage.responsibilityValue
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {index > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => moveStage(stage.id, 'up')}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      ↑
                    </Button>
                  )}
                  {index < sortedStages.length - 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => moveStage(stage.id, 'down')}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      ↓
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(stage)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteStage(stage.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-lg border border-border bg-card p-12 text-center">
              <p className="text-muted-foreground">
                No stages yet. Create one to get started.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
