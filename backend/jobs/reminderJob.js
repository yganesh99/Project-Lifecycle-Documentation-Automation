const cron = require('node-cron');
const ProjectDocument = require('../models/ProjectDocument');
const ReminderRule = require('../models/ReminderRule');
const DocumentTemplate = require('../models/DocumentTemplate');
const emailService = require('../services/emailService');

const checkReminders = async () => {
	console.log('Running reminder job...');
	try {
		const rules = await ReminderRule.find({ isActive: true });

		// Fetch pending
		const pendingDocs = await ProjectDocument.find({
			status: 'Pending',
		}).populate('template project');

		const today = new Date();
		today.setHours(0, 0, 0, 0);

		for (const doc of pendingDocs) {
			if (!doc.dueDate) continue;

			const dueDate = new Date(doc.dueDate);
			dueDate.setHours(0, 0, 0, 0);

			const diffTime = dueDate.getTime() - today.getTime();
			const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

			for (const rule of rules) {
				if (diffDays === rule.daysBeforeDue) {
					const recipient =
						doc.assignedToEmail || 'admin@example.com';
					const subject = `Reminder: ${doc.template.name} for ${doc.project.name} is due in ${diffDays} days`;
					const body = `Please complete the document here: ${doc.webViewLink}`;

					await emailService.sendEmail(recipient, subject, body);

					doc.reminderSentCount += 1;
					doc.lastReminderSentAt = new Date();
					await doc.save();
					console.log(`Reminder sent for doc ${doc._id}`);
				}
			}

			// Escalate if overdue
			if (diffDays < 0 && doc.status !== 'Overdue') {
				doc.status = 'Overdue';
				await doc.save();
				console.log(`Doc ${doc._id} marked as Overdue`);

				await emailService.sendEmail(
					'manager@example.com',
					`OVERDUE: ${doc.template.name}`,
					`Document for project ${doc.project.name} is overdue by ${Math.abs(diffDays)} days.`,
				);
			}
		}
	} catch (error) {
		console.error('Error in reminder job:', error);
	}
};

const startJob = () => {
	cron.schedule('0 8 * * *', checkReminders);
};

module.exports = { startJob, checkReminders };
