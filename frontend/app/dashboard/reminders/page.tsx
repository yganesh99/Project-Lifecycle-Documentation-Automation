'use client';

import { useState } from 'react';
import { AppHeader } from '@/components/layout/app-header';
import { mockReminderSettings, mockTemplates } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CheckCircle2, Clock } from 'lucide-react';

export default function RemindersPage() {
  const [settings, setSettings] = useState(mockReminderSettings);
  const [offsetDays, setOffsetDays] = useState(String(settings.offsetDays));
  const [escalationEnabled, setEscalationEnabled] = useState(
    settings.escalationEnabled
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      setSettings({
        ...settings,
        offsetDays: parseInt(offsetDays),
        escalationEnabled
      });
      setIsSaving(false);
    }, 500);
  };

  const generateReminderSchedule = () => {
    return mockTemplates.map((template) => {
      const daysBeforeDue = parseInt(offsetDays);
      const reminderDate = new Date();
      reminderDate.setDate(reminderDate.getDate() + daysBeforeDue);

      return {
        ...template,
        reminderDate
      };
    });
  };

  const schedule = generateReminderSchedule();
  const lastReminderTime = new Date(settings.lastReminderSent);
  const timeSinceLastReminder = Math.floor(
    (Date.now() - lastReminderTime.getTime()) / (1000 * 60)
  );

  return (
    <div className="min-h-screen bg-background">
      <AppHeader
        title="Reminders Configuration"
        subtitle="Configure document completion reminders"
      />

      <div className="p-8">
        {/* Settings Card */}
        <div className="mb-8 rounded-lg border border-border bg-card p-6">
          <h2 className="mb-6 text-xl font-bold text-foreground">
            Reminder Settings
          </h2>

          <div className="space-y-6">
            {/* Offset Days */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-foreground">
                  Reminder Offset (Days Before Due)
                </label>
                <div className="mt-2 flex items-center gap-3">
                  <Input
                    type="number"
                    value={offsetDays}
                    onChange={(e) => setOffsetDays(e.target.value)}
                    className="max-w-xs"
                    min="1"
                    max="30"
                  />
                  <span className="text-sm text-muted-foreground">days</span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Team members will be reminded this many days before the due
                  date
                </p>
              </div>

              {/* Escalation */}
              <div>
                <label className="text-sm font-medium text-foreground">
                  Escalation
                </label>
                <div className="mt-2 flex items-center gap-4">
                  <button
                    onClick={() => setEscalationEnabled(!escalationEnabled)}
                    className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                      escalationEnabled
                        ? 'bg-primary'
                        : 'bg-muted'
                    }`}
                  >
                    <span
                      className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                        escalationEnabled ? 'translate-x-7' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span className="text-sm text-muted-foreground">
                    {escalationEnabled
                      ? 'Enabled'
                      : 'Disabled'}
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Automatically escalate to managers if documents are overdue
                </p>
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-4 border-t border-border">
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="bg-primary hover:bg-primary/90"
              >
                {isSaving ? 'Saving...' : 'Save Settings'}
              </Button>
            </div>
          </div>
        </div>

        {/* Last Reminder Info */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Last Reminder Sent
                </p>
                <p className="mt-1 text-lg font-semibold text-foreground">
                  {timeSinceLastReminder} minutes ago
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {lastReminderTime.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Configuration Status
                </p>
                <p className="mt-1 text-lg font-semibold text-green-600 dark:text-green-400">
                  Active
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Reminders are being sent automatically
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Reminder Schedule Preview */}
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="border-b border-border bg-muted/50 px-6 py-4">
            <h3 className="font-semibold text-foreground">
              Reminder Schedule Preview
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              When reminders will be sent for each template based on current settings
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                    Template
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                    Stage
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                    Default Due
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                    Reminder Will Send
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {schedule.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-foreground">
                      {item.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {item.stageName}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {item.defaultDueDays} days after creation
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {item.defaultDueDays - parseInt(offsetDays)} days after creation
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-8 rounded-lg border border-primary/20 bg-primary/5 p-6">
          <h3 className="font-semibold text-foreground">How Reminders Work</h3>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>
              • Documents are automatically generated when projects reach each
              stage
            </li>
            <li>
              • Reminders are sent {offsetDays} days before each document due
              date
            </li>
            <li>
              • Team members receive email notifications with document links
            </li>
            {escalationEnabled && (
              <li>
                • If documents are overdue, managers are automatically notified
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
