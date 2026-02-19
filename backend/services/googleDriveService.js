const { google } = require('googleapis');
const path = require('path');
const FailedLog = require('../models/FailedLog');

const SCOPES = [
	'https://www.googleapis.com/auth/drive',
	'https://www.googleapis.com/auth/documents',
];

const auth = new google.auth.GoogleAuth({
	keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
	scopes: SCOPES,
});

const drive = google.drive({ version: 'v3', auth });
const docs = google.docs({ version: 'v1', auth });

const retry = async (fn, contextStr, retries = 3, delay = 1000) => {
	try {
		return await fn();
	} catch (err) {
		if (retries > 0) {
			console.warn(
				`Retrying ${contextStr}... attempts left: ${retries}. Error: ${err.message}`,
			);
			await new Promise((res) => setTimeout(res, delay));
			return retry(fn, contextStr, retries - 1, delay * 2);
		} else {
			// Log final failure
			try {
				if (process.env.NODE_ENV !== 'test') {
					await FailedLog.create({
						type: 'DRIVE',
						error: err.message,
						context: { operation: contextStr },
					});
				}
			} catch (dbErr) {
				console.error('Failed to log Drive error:', dbErr);
			}
			throw err;
		}
	}
};

exports.copyFile = async (fileId, name, parents = []) => {
	return retry(async () => {
		const response = await drive.files.copy({
			fileId: fileId,
			requestBody: {
				name: name,
				parents: parents,
			},
		});
		return response.data.id;
	}, 'copyFile');
};

exports.createFolder = async (name, parents = []) => {
	return retry(async () => {
		const fileMetadata = {
			name: name,
			mimeType: 'application/vnd.google-apps.folder',
			parents: parents,
		};
		const response = await drive.files.create({
			requestBody: fileMetadata,
			fields: 'id',
		});
		return response.data.id;
	}, 'createFolder');
};

exports.generateWebViewLink = async (fileId) => {
	return retry(async () => {
		const response = await drive.files.get({
			fileId: fileId,
			fields: 'webViewLink',
		});
		return response.data.webViewLink;
	}, 'generateWebViewLink');
};

exports.addPermission = async (fileId, emailAddress, role) => {
	return retry(async () => {
		await drive.permissions.create({
			fileId: fileId,
			requestBody: {
				role: role,
				type: 'user',
				emailAddress: emailAddress,
			},
		});
	}, 'addPermission');
};

exports.replaceTextInFile = async (fileId, replacements) => {
	const requests = [];
	for (const [key, value] of Object.entries(replacements)) {
		requests.push({
			replaceAllText: {
				containsText: {
					text: key,
					matchCase: true,
				},
				replaceText: value,
			},
		});
	}

	if (requests.length === 0) return;

	return retry(async () => {
		await docs.documents.batchUpdate({
			documentId: fileId,
			requestBody: {
				requests: requests,
			},
		});
	}, 'replaceTextInFile');
};
