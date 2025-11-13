const AWS = require('aws-sdk');
const nodemailer = require('nodemailer');
const { Campaign, CampaignRecipient, Contact } = require('../models');

// Configure AWS SES
const ses = new AWS.SES({
  apiVersion: '2010-12-01',
  region: process.env.AWS_REGION
});

// Configure SendGrid
let sendGridTransporter = null;
if (process.env.SENDGRID_API_KEY) {
  sendGridTransporter = nodemailer.createTransport({
    host: 'smtp.sendgrid.net',
    port: 587,
    auth: {
      user: 'apikey',
      pass: process.env.SENDGRID_API_KEY
    }
  });
}

async function sendEmail(to, subject, htmlContent, textContent, trackingToken) {
  const provider = process.env.EMAIL_PROVIDER || 'ses';

  // Add tracking pixel for opens
  const trackingPixel = `<img src="${process.env.FRONTEND_URL}/api/track/open/${trackingToken}" width="1" height="1" style="display:none;" />`;
  const htmlWithTracking = htmlContent + trackingPixel;

  // Add tracking to links for clicks
  const htmlWithClickTracking = addClickTracking(htmlWithTracking, trackingToken);

  if (provider === 'ses') {
    return sendWithSES(to, subject, htmlWithClickTracking, textContent);
  } else if (provider === 'sendgrid') {
    return sendWithSendGrid(to, subject, htmlWithClickTracking, textContent);
  } else {
    throw new Error('Invalid email provider configuration');
  }
}

async function sendWithSES(to, subject, htmlContent, textContent) {
  const params = {
    Source: process.env.AWS_SES_FROM_EMAIL,
    Destination: {
      ToAddresses: [to]
    },
    Message: {
      Subject: {
        Data: subject,
        Charset: 'UTF-8'
      },
      Body: {
        Html: {
          Data: htmlContent,
          Charset: 'UTF-8'
        },
        Text: {
          Data: textContent || stripHtml(htmlContent),
          Charset: 'UTF-8'
        }
      }
    }
  };

  try {
    const result = await ses.sendEmail(params).promise();
    return { success: true, messageId: result.MessageId };
  } catch (error) {
    console.error('SES send error:', error);
    return { success: false, error: error.message };
  }
}

async function sendWithSendGrid(to, subject, htmlContent, textContent) {
  if (!sendGridTransporter) {
    throw new Error('SendGrid not configured');
  }

  const mailOptions = {
    from: process.env.SENDGRID_FROM_EMAIL,
    to: to,
    subject: subject,
    html: htmlContent,
    text: textContent || stripHtml(htmlContent)
  };

  try {
    const result = await sendGridTransporter.sendMail(mailOptions);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('SendGrid send error:', error);
    return { success: false, error: error.message };
  }
}

async function sendCampaign(campaignId) {
  try {
    const campaign = await Campaign.findByPk(campaignId);

    if (!campaign) {
      throw new Error('Campaign not found');
    }

    if (campaign.status !== 'sending') {
      throw new Error('Campaign is not in sending state');
    }

    const recipients = await CampaignRecipient.findAll({
      where: {
        campaignId: campaign.id,
        status: 'pending'
      },
      include: [Contact]
    });

    let sentCount = 0;
    let failedCount = 0;

    for (const recipient of recipients) {
      const contact = recipient.Contact;

      if (contact.subscriptionStatus !== 'subscribed') {
        await recipient.update({ status: 'failed', errorMessage: 'Contact unsubscribed' });
        continue;
      }

      // Personalize content
      let htmlContent = campaign.htmlContent;
      let textContent = campaign.textContent;
      let subject = campaign.subject;

      // Add unsubscribe link
      const unsubscribeLink = `${process.env.FRONTEND_URL}/unsubscribe/${contact.unsubscribeToken}`;
      htmlContent += `<br><br><small><a href="${unsubscribeLink}">Unsubscribe</a></small>`;

      // Replace merge tags
      htmlContent = replaceMergeTags(htmlContent, contact);
      textContent = replaceMergeTags(textContent || '', contact);
      subject = replaceMergeTags(subject, contact);

      // Send email
      const result = await sendEmail(
        contact.email,
        subject,
        htmlContent,
        textContent,
        recipient.trackingToken
      );

      if (result.success) {
        await recipient.update({
          status: 'sent',
          sentAt: new Date()
        });
        sentCount++;
      } else {
        await recipient.update({
          status: 'failed',
          errorMessage: result.error
        });
        failedCount++;
      }

      // Rate limiting - wait 100ms between emails
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // Update campaign status
    await campaign.update({
      status: 'sent',
      sentCount: campaign.sentCount + sentCount,
      sentAt: new Date()
    });

    return {
      success: true,
      sent: sentCount,
      failed: failedCount
    };
  } catch (error) {
    console.error('Send campaign error:', error);

    const campaign = await Campaign.findByPk(campaignId);
    if (campaign) {
      await campaign.update({ status: 'failed' });
    }

    return {
      success: false,
      error: error.message
    };
  }
}

function replaceMergeTags(content, contact) {
  if (!content) return '';

  return content
    .replace(/\{\{firstName\}\}/g, contact.firstName || '')
    .replace(/\{\{lastName\}\}/g, contact.lastName || '')
    .replace(/\{\{email\}\}/g, contact.email || '')
    .replace(/\{\{company\}\}/g, contact.company || '')
    .replace(/\{\{phone\}\}/g, contact.phone || '');
}

function addClickTracking(html, trackingToken) {
  // Replace all links with tracking links
  return html.replace(
    /<a\s+(?:[^>]*?\s+)?href="([^"]*)"/gi,
    (match, url) => {
      const trackingUrl = `${process.env.FRONTEND_URL}/api/track/click/${trackingToken}?url=${encodeURIComponent(url)}`;
      return match.replace(url, trackingUrl);
    }
  );
}

function stripHtml(html) {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

module.exports = {
  sendEmail,
  sendCampaign
};
