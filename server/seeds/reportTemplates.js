// Default report templates for different property types

const reportTemplates = [
  {
    name: 'Residential Market Analysis',
    description: 'Comprehensive market analysis for residential properties',
    propertyType: 'residential',
    reportType: 'market_analysis',
    isDefault: true,
    htmlTemplate: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background-color: {{primaryColor}};
      color: white;
      padding: 30px;
      text-align: center;
      margin-bottom: 30px;
    }
    .logo {
      max-width: 200px;
      margin-bottom: 20px;
    }
    .section {
      margin-bottom: 30px;
      padding: 20px;
      background-color: #f8f9fa;
      border-radius: 8px;
    }
    .section h2 {
      color: {{primaryColor}};
      border-bottom: 2px solid {{primaryColor}};
      padding-bottom: 10px;
    }
    .property-details {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      margin: 20px 0;
    }
    .detail-item {
      padding: 10px;
      background: white;
      border-radius: 4px;
    }
    .detail-label {
      font-weight: bold;
      color: #666;
      font-size: 12px;
      text-transform: uppercase;
    }
    .detail-value {
      font-size: 18px;
      color: #333;
      margin-top: 5px;
    }
    .footer {
      text-align: center;
      margin-top: 40px;
      padding-top: 20px;
      border-top: 2px solid #ddd;
      color: #666;
    }
  </style>
</head>
<body>
  <div class="header">
    {{#if logo}}<img src="{{logo}}" class="logo" alt="Company Logo">{{/if}}
    <h1>{{companyName}}</h1>
    <h2>Residential Market Analysis</h2>
  </div>

  <div class="section">
    <h2>Property Information</h2>
    <div class="property-details">
      <div class="detail-item">
        <div class="detail-label">Address</div>
        <div class="detail-value">{{propertyAddress}}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Location</div>
        <div class="detail-value">{{city}}, {{state}} {{zipCode}}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Price</div>
        <div class="detail-value">{{price}}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Square Footage</div>
        <div class="detail-value">{{squareFeet}} sq ft</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Bedrooms</div>
        <div class="detail-value">{{bedrooms}}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Bathrooms</div>
        <div class="detail-value">{{bathrooms}}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Year Built</div>
        <div class="detail-value">{{yearBuilt}}</div>
      </div>
    </div>
  </div>

  <div class="section">
    <h2>Property Description</h2>
    <p>{{description}}</p>
  </div>

  <div class="section">
    <h2>Market Trends</h2>
    <p>{{marketTrends}}</p>
  </div>

  <div class="section">
    <h2>Comparable Properties</h2>
    <p>{{comparables}}</p>
  </div>

  <div class="section">
    <h2>Recommendations</h2>
    <p>{{recommendations}}</p>
  </div>

  <div class="footer">
    <p>&copy; 2024 {{companyName}}. All rights reserved.</p>
    <p>This report is confidential and prepared exclusively for the intended recipient.</p>
  </div>
</body>
</html>
    `,
    dataSchema: {
      propertyAddress: 'string',
      city: 'string',
      state: 'string',
      zipCode: 'string',
      price: 'string',
      squareFeet: 'string',
      bedrooms: 'number',
      bathrooms: 'number',
      yearBuilt: 'string',
      description: 'text',
      marketTrends: 'text',
      comparables: 'text',
      recommendations: 'text'
    }
  },
  {
    name: 'Commercial Property Listing',
    description: 'Professional listing report for commercial properties',
    propertyType: 'commercial',
    reportType: 'property_listing',
    isDefault: true,
    htmlTemplate: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background-color: {{primaryColor}};
      color: white;
      padding: 30px;
      text-align: center;
      margin-bottom: 30px;
    }
    .logo {
      max-width: 200px;
      margin-bottom: 20px;
    }
    .section {
      margin-bottom: 30px;
      padding: 20px;
      background-color: #f8f9fa;
      border-radius: 8px;
    }
    .section h2 {
      color: {{primaryColor}};
      border-bottom: 2px solid {{primaryColor}};
      padding-bottom: 10px;
    }
    .property-details {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      margin: 20px 0;
    }
    .detail-item {
      padding: 10px;
      background: white;
      border-radius: 4px;
    }
    .detail-label {
      font-weight: bold;
      color: #666;
      font-size: 12px;
      text-transform: uppercase;
    }
    .detail-value {
      font-size: 18px;
      color: #333;
      margin-top: 5px;
    }
    .highlight-box {
      background-color: {{primaryColor}};
      color: white;
      padding: 20px;
      border-radius: 8px;
      text-align: center;
      margin: 20px 0;
    }
    .highlight-box h3 {
      margin: 0 0 10px 0;
      font-size: 24px;
    }
    .footer {
      text-align: center;
      margin-top: 40px;
      padding-top: 20px;
      border-top: 2px solid #ddd;
      color: #666;
    }
  </style>
</head>
<body>
  <div class="header">
    {{#if logo}}<img src="{{logo}}" class="logo" alt="Company Logo">{{/if}}
    <h1>{{companyName}}</h1>
    <h2>Commercial Property Listing</h2>
  </div>

  <div class="highlight-box">
    <h3>{{propertyAddress}}</h3>
    <p>{{city}}, {{state}} {{zipCode}}</p>
  </div>

  <div class="section">
    <h2>Property Details</h2>
    <div class="property-details">
      <div class="detail-item">
        <div class="detail-label">Asking Price</div>
        <div class="detail-value">{{price}}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Total Square Footage</div>
        <div class="detail-value">{{squareFeet}} sq ft</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Year Built</div>
        <div class="detail-value">{{yearBuilt}}</div>
      </div>
    </div>
  </div>

  <div class="section">
    <h2>Property Description</h2>
    <p>{{description}}</p>
  </div>

  <div class="section">
    <h2>Market Analysis</h2>
    <p>{{marketTrends}}</p>
  </div>

  <div class="section">
    <h2>Investment Opportunity</h2>
    <p>{{recommendations}}</p>
  </div>

  <div class="footer">
    <p>&copy; 2024 {{companyName}}. All rights reserved.</p>
    <p>For more information, please contact us.</p>
  </div>
</body>
</html>
    `,
    dataSchema: {
      propertyAddress: 'string',
      city: 'string',
      state: 'string',
      zipCode: 'string',
      price: 'string',
      squareFeet: 'string',
      yearBuilt: 'string',
      description: 'text',
      marketTrends: 'text',
      recommendations: 'text'
    }
  },
  {
    name: 'Industrial Property Report',
    description: 'Detailed report for industrial properties',
    propertyType: 'industrial',
    reportType: 'property_listing',
    isDefault: true,
    htmlTemplate: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background-color: {{primaryColor}};
      color: white;
      padding: 30px;
      text-align: center;
      margin-bottom: 30px;
    }
    .logo {
      max-width: 200px;
      margin-bottom: 20px;
    }
    .section {
      margin-bottom: 30px;
      padding: 20px;
      background-color: #f8f9fa;
      border-radius: 8px;
    }
    .section h2 {
      color: {{primaryColor}};
      border-bottom: 2px solid {{primaryColor}};
      padding-bottom: 10px;
    }
    .property-details {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      margin: 20px 0;
    }
    .detail-item {
      padding: 10px;
      background: white;
      border-radius: 4px;
    }
    .detail-label {
      font-weight: bold;
      color: #666;
      font-size: 12px;
      text-transform: uppercase;
    }
    .detail-value {
      font-size: 18px;
      color: #333;
      margin-top: 5px;
    }
    .footer {
      text-align: center;
      margin-top: 40px;
      padding-top: 20px;
      border-top: 2px solid #ddd;
      color: #666;
    }
  </style>
</head>
<body>
  <div class="header">
    {{#if logo}}<img src="{{logo}}" class="logo" alt="Company Logo">{{/if}}
    <h1>{{companyName}}</h1>
    <h2>Industrial Property Report</h2>
  </div>

  <div class="section">
    <h2>Property Information</h2>
    <div class="property-details">
      <div class="detail-item">
        <div class="detail-label">Location</div>
        <div class="detail-value">{{propertyAddress}}<br>{{city}}, {{state}} {{zipCode}}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Price</div>
        <div class="detail-value">{{price}}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Total Area</div>
        <div class="detail-value">{{squareFeet}} sq ft</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Year Built</div>
        <div class="detail-value">{{yearBuilt}}</div>
      </div>
    </div>
  </div>

  <div class="section">
    <h2>Facility Description</h2>
    <p>{{description}}</p>
  </div>

  <div class="section">
    <h2>Market Conditions</h2>
    <p>{{marketTrends}}</p>
  </div>

  <div class="section">
    <h2>Analysis & Recommendations</h2>
    <p>{{recommendations}}</p>
  </div>

  <div class="footer">
    <p>&copy; 2024 {{companyName}}. All rights reserved.</p>
  </div>
</body>
</html>
    `,
    dataSchema: {
      propertyAddress: 'string',
      city: 'string',
      state: 'string',
      zipCode: 'string',
      price: 'string',
      squareFeet: 'string',
      yearBuilt: 'string',
      description: 'text',
      marketTrends: 'text',
      recommendations: 'text'
    }
  }
];

module.exports = reportTemplates;
