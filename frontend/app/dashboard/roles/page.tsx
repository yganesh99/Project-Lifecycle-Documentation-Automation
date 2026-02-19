'use client';

import { useState } from 'react';
import { AppHeader } from '@/components/layout/app-header';
import { StatusBadge } from '@/components/common/status-badge';
import { mockRoles } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Edit2 } from 'lucide-react';

export default function RolesPage() {
  const [roles, setRoles] = useState(mockRoles);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: ''
  });

  const handleAddRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name.trim() && formData.email.trim()) {
      if (editingId) {
        setRoles(
          roles.map((r) =>
            r.id === editingId
              ? {
                  ...r,
                  name: formData.name,
                  emails: [formData.email, ...r.emails.slice(1)]
                }
              : r
          )
        );
        setEditingId(null);
      } else {
        const newRole = {
          id: `r${roles.length + 1}`,
          name: formData.name,
          emails: [formData.email],
          status: 'Active' as const
        };
        setRoles([...roles, newRole]);
      }
      setFormData({ name: '', email: '' });
      setIsCreateOpen(false);
    }
  };

  const handleDeleteRole = (id: string) => {
    setRoles(roles.filter((r) => r.id !== id));
  };

  const handleToggleStatus = (id: string) => {
    setRoles(
      roles.map((r) =>
        r.id === id
          ? { ...r, status: r.status === 'Active' ? 'Inactive' : 'Active' }
          : r
      )
    );
  };

  const handleEdit = (role: (typeof roles)[0]) => {
    setEditingId(role.id);
    setFormData({ name: role.name, email: role.emails[0] || '' });
    setIsCreateOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader title="Roles" subtitle="Manage team roles and responsibilities" />

      <div className="p-8">
        {/* Toolbar */}
        <div className="mb-8 flex justify-end">
          <Button
            onClick={() => {
              setEditingId(null);
              setFormData({ name: '', email: '' });
              setIsCreateOpen(!isCreateOpen);
            }}
            className="bg-primary hover:bg-primary/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Role
          </Button>
        </div>

        {/* Create/Edit Form */}
        {isCreateOpen && (
          <div className="mb-8 rounded-lg border border-border bg-card p-6">
            <h3 className="mb-4 text-lg font-semibold">
              {editingId ? 'Edit Role' : 'Create New Role'}
            </h3>
            <form onSubmit={handleAddRole} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-foreground">
                    Role Name
                  </label>
                  <Input
                    placeholder="e.g., Project Manager"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="mt-2"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    placeholder="email@company.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="mt-2"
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

        {/* Roles Table */}
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                    Role Name
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                    Emails
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {roles.map((role) => (
                  <tr key={role.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-foreground">
                      {role.name}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        {role.emails.map((email, idx) => (
                          <span key={idx} className="text-sm text-muted-foreground">
                            {email}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={role.status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(role)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleStatus(role.id)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          {role.status === 'Active' ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteRole(role.id)}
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

        {roles.length === 0 && (
          <div className="mt-8 rounded-lg border border-border bg-card p-12 text-center">
            <p className="text-muted-foreground">
              No roles yet. Create one to get started.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
