const { Report, ReportTemplate } = require('../models');
const { validationResult } = require('express-validator');
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const getAllReports = async (req, res) => {
  try {
    const { propertyType, reportType, status } = req.query;
    const where = { userId: req.user.id };

    if (propertyType) where.propertyType = propertyType;
    if (reportType) where.reportType = reportType;
    if (status) where.status = status;

    const reports = await Report.findAll({
      where,
      order: [['createdAt', 'DESC']]
    });

    res.json(reports);
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
};

const getReport = async (req, res) => {
  try {
    const report = await Report.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json(report);
  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({ error: 'Failed to fetch report' });
  }
};

const createReport = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, propertyType, reportType, data, isScheduled, scheduleFrequency, brandingSettings } = req.body;

    const report = await Report.create({
      title,
      propertyType,
      reportType,
      data,
      isScheduled: isScheduled || false,
      scheduleFrequency,
      nextScheduledDate: isScheduled ? calculateNextScheduledDate(scheduleFrequency) : null,
      brandingSettings: brandingSettings || {},
      userId: req.user.id
    });

    res.status(201).json(report);
  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({ error: 'Failed to create report' });
  }
};

const updateReport = async (req, res) => {
  try {
    const report = await Report.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const { title, data, isScheduled, scheduleFrequency, brandingSettings } = req.body;

    await report.update({
      title: title || report.title,
      data: data || report.data,
      isScheduled: isScheduled !== undefined ? isScheduled : report.isScheduled,
      scheduleFrequency: scheduleFrequency || report.scheduleFrequency,
      brandingSettings: brandingSettings || report.brandingSettings
    });

    res.json(report);
  } catch (error) {
    console.error('Update report error:', error);
    res.status(500).json({ error: 'Failed to update report' });
  }
};

const deleteReport = async (req, res) => {
  try {
    const report = await Report.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Delete PDF file if exists
    if (report.pdfUrl) {
      const pdfPath = path.join(__dirname, '../../', report.pdfUrl);
      if (fs.existsSync(pdfPath)) {
        fs.unlinkSync(pdfPath);
      }
    }

    await report.destroy();
    res.json({ message: 'Report deleted successfully' });
  } catch (error) {
    console.error('Delete report error:', error);
    res.status(500).json({ error: 'Failed to delete report' });
  }
};

const generateReport = async (req, res) => {
  try {
    const report = await Report.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    await report.update({ status: 'generating' });

    // Get template
    const template = await ReportTemplate.findOne({
      where: {
        propertyType: report.propertyType,
        reportType: report.reportType,
        isDefault: true
      }
    });

    if (!template) {
      await report.update({ status: 'failed' });
      return res.status(404).json({ error: 'No template found for this report type' });
    }

    // Generate HTML content
    const htmlContent = generateHtmlFromTemplate(template.htmlTemplate, report.data, report.brandingSettings);

    // Generate PDF
    const pdfPath = await generatePdf(htmlContent, report.id);

    await report.update({
      htmlContent,
      pdfUrl: `/uploads/${path.basename(pdfPath)}`,
      status: 'completed'
    });

    res.json({
      message: 'Report generated successfully',
      report: await Report.findByPk(report.id)
    });
  } catch (error) {
    console.error('Generate report error:', error);

    const report = await Report.findByPk(req.params.id);
    if (report) {
      await report.update({ status: 'failed' });
    }

    res.status(500).json({ error: 'Failed to generate report' });
  }
};

const downloadReport = async (req, res) => {
  try {
    const report = await Report.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    if (!report.pdfUrl) {
      return res.status(400).json({ error: 'Report PDF not available' });
    }

    const pdfPath = path.join(__dirname, '../../', report.pdfUrl);

    if (!fs.existsSync(pdfPath)) {
      return res.status(404).json({ error: 'PDF file not found' });
    }

    res.download(pdfPath, `${report.title}.pdf`);
  } catch (error) {
    console.error('Download report error:', error);
    res.status(500).json({ error: 'Failed to download report' });
  }
};

// Helper functions
function calculateNextScheduledDate(frequency) {
  const now = new Date();
  switch (frequency) {
    case 'weekly':
      return new Date(now.setDate(now.getDate() + 7));
    case 'biweekly':
      return new Date(now.setDate(now.getDate() + 14));
    case 'monthly':
      return new Date(now.setMonth(now.getMonth() + 1));
    default:
      return null;
  }
}

function generateHtmlFromTemplate(template, data, branding) {
  let html = template;

  // Replace placeholders with actual data
  Object.keys(data).forEach(key => {
    const placeholder = `{{${key}}}`;
    html = html.replace(new RegExp(placeholder, 'g'), data[key] || '');
  });

  // Apply branding
  if (branding.logo) {
    html = html.replace('{{logo}}', branding.logo);
  }
  if (branding.primaryColor) {
    html = html.replace(/{{primaryColor}}/g, branding.primaryColor);
  }
  if (branding.companyName) {
    html = html.replace('{{companyName}}', branding.companyName);
  }

  return html;
}

async function generatePdf(htmlContent, reportId) {
  const uploadsDir = path.join(__dirname, '../../uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const pdfPath = path.join(uploadsDir, `report-${reportId}-${Date.now()}.pdf`);

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

  await page.pdf({
    path: pdfPath,
    format: 'A4',
    printBackground: true,
    margin: {
      top: '20mm',
      right: '20mm',
      bottom: '20mm',
      left: '20mm'
    }
  });

  await browser.close();

  return pdfPath;
}

module.exports = {
  getAllReports,
  getReport,
  createReport,
  updateReport,
  deleteReport,
  generateReport,
  downloadReport
};
