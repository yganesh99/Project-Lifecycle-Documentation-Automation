const nodemailer = require('nodemailer');
const FailedLog = require('../models/FailedLog');

// Initialize Transporter
const transporter = nodemailer.createTransport({
	host: process.env.SMTP_HOST || 'smtp.ethereal.email',
	port: 587,
	auth: {
		user: process.env.SMTP_USER || 'ethereal',
		pass: process.env.SMTP_PASS || 'ethereal',
	},
});

const isMock = !process.env.SMTP_HOST;

const sendEmail = async (to, subject, text, html) => {
	if (isMock) {
		console.log(
			`[EMAIL MOCK] To: ${to}\nSubject: ${subject}\nBody: ${text}`,
		);
		return { messageId: 'mock-id' };
	}

	try {
		const info = await transporter.sendMail({
			from:
				process.env.FROM_EMAIL ||
				'"Project Tracker" <noreply@example.com>',
			to,
			subject,
			text,
			html: html || text,
		});
		console.log('Message sent: %s', info.messageId);
		return info;
	} catch (error) {
		console.error('Error sending email:', error);

		// Log failure
		try {
			if (process.env.NODE_ENV !== 'test') {
				await FailedLog.create({
					type: 'EMAIL',
					error: error.message,
					context: { to, subject },
				});
			}
		} catch (dbErr) {
			console.error('Failed to log email error:', dbErr);
		}

		throw error;
	}
};

module.exports = { sendEmail };
