'use client';

import { useState } from 'react';
import { AppHeader } from '@/components/layout/app-header';
import { StatusBadge } from '@/components/common/status-badge';
import { mockObservability } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { RefreshCw, AlertCircle, CheckCircle2, Clock } from 'lucide-react';

export default function ObservabilityPage() {
  const [observability, setObservability] = useState(mockObservability);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Simulate refresh
    setTimeout(() => {
      setObservability({
        ...observability,
        lastAutomationRun: new Date().toISOString(),
        lastReminderSent: new Date().toISOString()
      });
      setIsRefreshing(false);
    }, 500);
  };

  const lastAutomationTime = new Date(observability.lastAutomationRun);
  const timeSinceAutomation = Math.floor(
    (Date.now() - lastAutomationTime.getTime()) / (1000 * 60)
  );

  const lastReminderTime = new Date(observability.lastReminderSent);
  const timeSinceReminder = Math.floor(
    (Date.now() - lastReminderTime.getTime()) / (1000 * 60)
  );

  return (
    <div className="min-h-screen bg-background">
      <AppHeader
        title="Observability"
        subtitle="Monitor document automation and reminders"
      />

      <div className="p-8">
        {/* Refresh Button */}
        <div className="mb-8 flex justify-end">
          <Button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="bg-primary hover:bg-primary/90"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
            />
            {isRefreshing ? 'Refreshing...' : 'Refresh Now'}
          </Button>
        </div>

        {/* Status Cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Automation Status */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Last Automation Run
                </p>
                <p className="mt-2 text-lg font-semibold text-foreground">
                  {timeSinceAutomation} minutes ago
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {lastAutomationTime.toLocaleTimeString()}
                </p>
              </div>
              <div className="flex-shrink-0">
                <Clock className="h-8 w-8 text-primary" />
              </div>
            </div>
          </div>

          {/* Automation Status Badge */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Automation Status
                </p>
                <div className="mt-2">
                  <StatusBadge status={observability.lastAutomationStatus as any} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  All systems operational
                </p>
              </div>
              <div className="flex-shrink-0">
                <CheckCircle2 className="h-8 w-8 text-green-500" />
              </div>
            </div>
          </div>

          {/* Last Reminder */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Last Reminder Sent
                </p>
                <p className="mt-2 text-lg font-semibold text-foreground">
                  {timeSinceReminder} minutes ago
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {lastReminderTime.toLocaleTimeString()}
                </p>
              </div>
              <div className="flex-shrink-0">
                <Clock className="h-8 w-8 text-primary" />
              </div>
            </div>
          </div>
        </div>

        {/* Failed Documents */}
        <div className="mb-8 rounded-lg border border-border bg-card overflow-hidden">
          <div className="border-b border-border bg-muted/50 px-6 py-4">
            <div className="flex items-center gap-3">
              {observability.failedDocuments.length > 0 && (
                <AlertCircle className="h-5 w-5 text-red-500" />
              )}
              <div>
                <h3 className="font-semibold text-foreground">
                  Failed Document Generation
                </h3>
                <p className="text-sm text-muted-foreground">
                  {observability.failedDocuments.length === 0
                    ? 'No failures'
                    : `${observability.failedDocuments.length} document(s) failed to generate`}
                </p>
              </div>
            </div>
          </div>

          {observability.failedDocuments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                      Project
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                      Document
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                      Stage
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                      Failure Reason
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {observability.failedDocuments.map((doc) => (
                    <tr key={doc.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 font-medium text-foreground">
                        {doc.projectName}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {doc.documentName}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {doc.stage}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className="text-red-600 dark:text-red-400">
                          {doc.failureReason}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Button
                          size="sm"
                          className="bg-primary hover:bg-primary/90"
                        >
                          Retry
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-6 py-12 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-green-500 mb-3" />
              <p className="text-muted-foreground">
                All document generations completed successfully
              </p>
            </div>
          )}
        </div>

        {/* System Health */}
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="border-b border-border bg-muted/50 px-6 py-4">
            <h3 className="font-semibold text-foreground">System Health</h3>
          </div>

          <div className="divide-y divide-border">
            <div className="flex items-center justify-between px-6 py-4">
              <span className="text-sm font-medium text-foreground">
                Document Generation Service
              </span>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500"></div>
                <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                  Healthy
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between px-6 py-4">
              <span className="text-sm font-medium text-foreground">
                Email Notification Service
              </span>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500"></div>
                <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                  Healthy
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between px-6 py-4">
              <span className="text-sm font-medium text-foreground">
                Google Drive Integration
              </span>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500"></div>
                <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                  Connected
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between px-6 py-4">
              <span className="text-sm font-medium text-foreground">
                Database Connection
              </span>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500"></div>
                <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                  Connected
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
