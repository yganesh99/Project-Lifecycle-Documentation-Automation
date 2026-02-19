const ProjectDocument = require('../models/ProjectDocument');
const DocumentTemplate = require('../models/DocumentTemplate');
const Stage = require('../models/Stage');
const mongoose = require('mongoose');
const googleDriveService = require('./googleDriveService');
const emailService = require('./emailService');

exports.generateDocumentsForProject = async (project, session) => {
	const localSession = session || null;

	try {
		const documents = [];

		const stages = await Stage.find({})
			.session(localSession)
			.populate('requiredDocuments');

		for (const stage of stages) {
			if (
				!stage.requiredDocuments ||
				stage.requiredDocuments.length === 0
			)
				continue;

			for (const template of stage.requiredDocuments) {
				let assignedToEmail = null;
				let assignedToRole = template.responsibleRole;

				if (assignedToRole) {
					const member = project.members.find(
						(m) =>
							m.role &&
							m.role.toString() === assignedToRole.toString(),
					);
					if (member) {
						assignedToEmail = member.email;
					}
				}

				const newFileName = `${project.name} - ${template.name}`;

				const driveFileId = await googleDriveService.copyFile(
					template.driveFileId,
					newFileName,
				);
				const webViewLink =
					await googleDriveService.generateWebViewLink(driveFileId);

				const dueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

				const replacements = {};
				if (template.placeholders && template.placeholders.length > 0) {
					for (const p of template.placeholders) {
						if (p === '{{ProjectName}}')
							replacements[p] = project.name;
						if (p === '{{DueDate}}')
							replacements[p] = dueDate
								.toISOString()
								.split('T')[0];
						if (p === '{{AssignedTo}}')
							replacements[p] = assignedToEmail || 'Unassigned';
					}
				}

				if (Object.keys(replacements).length > 0) {
					await googleDriveService.replaceTextInFile(
						driveFileId,
						replacements,
					);
				}

				if (assignedToEmail) {
					try {
						await googleDriveService.addPermission(
							driveFileId,
							assignedToEmail,
							'writer',
						);
					} catch (permError) {
						console.warn(
							`Failed to add permission for ${assignedToEmail}:`,
							permError.message,
						);
					}
				}

				const doc = new ProjectDocument({
					project: project._id,
					template: template._id,
					status: 'Pending',
					driveFileId: driveFileId,
					webViewLink: webViewLink,
					assignedToRole: assignedToRole,
					assignedToEmail: assignedToEmail,
					dueDate: dueDate,
				});

				await doc.save({ session: localSession });

				// Send Assignment Email
				if (assignedToEmail) {
					const subject = `New Document Assigned: ${template.name}`;
					const body = `You have been assigned to complete ${template.name} for project ${project.name}.\nDue Date: ${dueDate.toDateString()}\nLink: ${webViewLink}`;
					try {
						await emailService.sendEmail(
							assignedToEmail,
							subject,
							body,
						);
					} catch (emailErr) {
						console.error(
							`Failed to send assignment email to ${assignedToEmail}:`,
							emailErr,
						);
					}
				}

				documents.push(doc._id);
			}
		}

		project.documents = documents;
		await project.save({ session: localSession });

		return documents;
	} catch (error) {
		throw error;
	}
};
