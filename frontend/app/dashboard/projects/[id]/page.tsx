'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AppHeader } from '@/components/layout/app-header';
import { StatusBadge } from '@/components/common/status-badge';
import { mockProjects } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ExternalLink } from 'lucide-react';

interface ProjectDetailPageProps {
  params: { id: string };
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const project = mockProjects.find((p) => p.id === params.id);

  if (!project) {
    return (
      <div className="min-h-screen bg-background">
        <AppHeader title="Project Not Found" />
        <div className="p-8">
          <Button asChild variant="outline">
            <Link href="/dashboard/projects">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Projects
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  // Group documents by stage
  const documentsByStage = project.documents.reduce(
    (acc, doc) => {
      if (!acc[doc.stage]) {
        acc[doc.stage] = [];
      }
      acc[doc.stage].push(doc);
      return acc;
    },
    {} as Record<string, typeof project.documents>
  );

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader
        title={project.name}
        subtitle={`Status: ${project.status}`}
      />

      <div className="p-8">
        {/* Back Button */}
        <Button asChild variant="outline" className="mb-8">
          <Link href="/dashboard/projects">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Projects
          </Link>
        </Button>

        {/* Project Info */}
        <div className="mb-8 rounded-lg border border-border bg-card p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Project Status
              </p>
              <div className="mt-2">
                <StatusBadge status={project.status as any} />
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Created Date
              </p>
              <p className="mt-2 text-foreground">
                {new Date(project.createdDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          </div>
          {project.description && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-sm font-medium text-muted-foreground">
                Description
              </p>
              <p className="mt-2 text-foreground">{project.description}</p>
            </div>
          )}
        </div>

        {/* Documents by Stage */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-foreground">
            Project Documents
          </h2>

          {Object.entries(documentsByStage).map(([stage, docs]) => (
            <div
              key={stage}
              className="rounded-lg border border-border bg-card overflow-hidden"
            >
              {/* Stage Header */}
              <div className="border-b border-border bg-muted/50 px-6 py-4">
                <h3 className="text-lg font-semibold text-foreground">
                  {stage}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {docs.length} document{docs.length !== 1 ? 's' : ''}
                </p>
              </div>

              {/* Documents Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                        Document Name
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                        Due Date
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                        Owner
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                        Link
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {docs.map((doc) => {
                      const overdue = isOverdue(doc.dueDate);
                      return (
                        <tr
                          key={doc.id}
                          className="hover:bg-muted/30 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <p className="font-medium text-foreground">
                              {doc.name}
                            </p>
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge
                              status={
                                overdue && doc.status !== 'Completed'
                                  ? 'Overdue'
                                  : (doc.status as any)
                              }
                            />
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-sm ${
                                  overdue &&
                                  doc.status !== 'Completed'
                                    ? 'font-semibold text-red-600 dark:text-red-400'
                                    : 'text-muted-foreground'
                                }`}
                              >
                                {new Date(
                                  doc.dueDate
                                ).toLocaleDateString()}
                              </span>
                              {overdue &&
                                doc.status !== 'Completed' && (
                                  <span className="text-xs font-medium text-red-600 dark:text-red-400">
                                    OVERDUE
                                  </span>
                                )}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-muted-foreground">
                            {doc.owner}
                          </td>
                          <td className="px-6 py-4">
                            <a
                              href={doc.driveLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                            >
                              Open
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          {project.documents.length === 0 && (
            <div className="rounded-lg border border-border bg-card p-12 text-center">
              <p className="text-muted-foreground">
                No documents yet. Create templates to auto-generate documents.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
