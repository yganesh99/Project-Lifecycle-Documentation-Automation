'use client';

import Link from 'next/link';
import { AppHeader } from '@/components/layout/app-header';
import { StatusBadge } from '@/components/common/status-badge';
import { mockProjects, mockRoles, mockStages, mockTemplates } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import {
  BarChart3,
  Users,
  Layers,
  LayoutTemplate,
  Bell,
  Eye,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

export default function DashboardPage() {
  const totalProjects = mockProjects.length;
  const inProgressProjects = mockProjects.filter(
    (p) => p.status === 'In Progress'
  ).length;
  const totalDocuments = mockProjects.reduce(
    (acc, p) => acc + p.documents.length,
    0
  );
  const completedDocuments = mockProjects.reduce(
    (acc, p) => acc + p.documents.filter((d) => d.status === 'Completed').length,
    0
  );
  const overdueDocs = mockProjects.reduce((acc, p) => {
    return (
      acc +
      p.documents.filter(
        (d) =>
          new Date(d.dueDate) < new Date() && d.status !== 'Completed'
      ).length
    );
  }, 0);

  const quickActions = [
    {
      title: 'Projects',
      count: totalProjects,
      href: '/dashboard/projects',
      icon: BarChart3,
      color: 'text-blue-500'
    },
    {
      title: 'Roles',
      count: mockRoles.length,
      href: '/dashboard/roles',
      icon: Users,
      color: 'text-purple-500'
    },
    {
      title: 'Stages',
      count: mockStages.length,
      href: '/dashboard/stages',
      icon: Layers,
      color: 'text-green-500'
    },
    {
      title: 'Templates',
      count: mockTemplates.length,
      href: '/dashboard/templates',
      icon: LayoutTemplate,
      color: 'text-orange-500'
    }
  ];

  const recentProjects = mockProjects.slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <AppHeader
        title="Dashboard"
        subtitle="Welcome to DocFlow - Document Management System"
      />

      <div className="p-8">
        {/* Overview Stats */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-border bg-card p-6">
            <p className="text-sm font-medium text-muted-foreground">
              Total Projects
            </p>
            <p className="mt-2 text-3xl font-bold text-foreground">
              {totalProjects}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {inProgressProjects} in progress
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <p className="text-sm font-medium text-muted-foreground">
              Documents
            </p>
            <p className="mt-2 text-3xl font-bold text-foreground">
              {totalDocuments}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {completedDocuments} completed
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <p className="text-sm font-medium text-muted-foreground">
              Completion Rate
            </p>
            <p className="mt-2 text-3xl font-bold text-foreground">
              {totalDocuments > 0
                ? Math.round((completedDocuments / totalDocuments) * 100)
                : 0}
              %
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {totalDocuments - completedDocuments} remaining
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Overdue Docs
                </p>
                <p className="mt-2 text-3xl font-bold text-foreground">
                  {overdueDocs}
                </p>
              </div>
              {overdueDocs > 0 && (
                <AlertCircle className="h-6 w-6 text-red-500" />
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="mb-8">
          <h2 className="mb-4 text-xl font-bold text-foreground">Quick Access</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.title}
                  href={action.href}
                  className="group rounded-lg border border-border bg-card p-6 hover:border-primary transition-all hover:shadow-lg"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
                        {action.title}
                      </p>
                      <p className="mt-4 text-3xl font-bold text-foreground">
                        {action.count}
                      </p>
                    </div>
                    <Icon className={`h-8 w-8 ${action.color} opacity-60 group-hover:opacity-100 transition-opacity`} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Projects */}
        <div className="mb-8 rounded-lg border border-border bg-card overflow-hidden">
          <div className="border-b border-border bg-muted/50 px-6 py-4 flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Recent Projects</h3>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/projects">View All</Link>
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                    Project Name
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                    Documents
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentProjects.map((project) => {
                  const completed = project.documents.filter(
                    (d) => d.status === 'Completed'
                  ).length;
                  return (
                    <tr
                      key={project.id}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-6 py-4 font-medium text-foreground">
                        {project.name}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={project.status as any} />
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {completed}/{project.documents.length}
                      </td>
                      <td className="px-6 py-4">
                        <Link
                          href={`/dashboard/projects/${project.id}`}
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            href="/dashboard/reminders"
            className="group rounded-lg border border-border bg-card p-6 hover:border-primary transition-all hover:shadow-lg"
          >
            <div className="flex items-center gap-3">
              <Bell className="h-6 w-6 text-primary opacity-60 group-hover:opacity-100 transition-opacity" />
              <div>
                <h3 className="font-semibold text-foreground">
                  Configure Reminders
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Set up document completion reminders
                </p>
              </div>
            </div>
          </Link>

          <Link
            href="/dashboard/observability"
            className="group rounded-lg border border-border bg-card p-6 hover:border-primary transition-all hover:shadow-lg"
          >
            <div className="flex items-center gap-3">
              <Eye className="h-6 w-6 text-primary opacity-60 group-hover:opacity-100 transition-opacity" />
              <div>
                <h3 className="font-semibold text-foreground">
                  System Status
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Monitor automation and reminders
                </p>
              </div>
            </div>
          </Link>

          <Link
            href="/dashboard/templates"
            className="group rounded-lg border border-border bg-card p-6 hover:border-primary transition-all hover:shadow-lg"
          >
            <div className="flex items-center gap-3">
              <LayoutTemplate className="h-6 w-6 text-primary opacity-60 group-hover:opacity-100 transition-opacity" />
              <div>
                <h3 className="font-semibold text-foreground">
                  Templates
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Manage document templates
                </p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
