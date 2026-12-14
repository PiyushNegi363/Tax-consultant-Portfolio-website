# Negi Tax Consultant — Website & Enquiry Console

Static portfolio website and enquiry console for **Negi Tax Consultant** in Haldwani, Nainital, Uttarakhand. Client enquiries are logged to a Google Sheet via Google Apps Script and dispatched by email via EmailJS.

---

## Key Capabilities

1. **Responsive Static Architecture**
   - Shared earth-tone design tokens via CSS custom properties (`css/style.css`).
   - Numbered ledger service index, rule-divided team and credential layouts, and print stylesheet support.
   - Accessible interactive patterns (`<dialog>` team modal, `aria-pressed` service filters, `grid-template-rows` FAQ accordion).

2. **Dual-Channel Enquiry Pipeline**
   - **Database Logging:** Captures validated contact form enquiries and posts them to a Google Sheets backend via `POST` (`Content-Type: text/plain`).
   - **Email Notifications:** Sends client enquiry details and optional auto-replies via EmailJS.

3. **Enquiry Admin Console (`admin.html`)**
   - Unified enquiry summary strip (Total Enquiries, ITR Filings, GST Compliance, Registrations, Other Services).
   - Searchable, filterable enquiry table with reviewed status tracking, single/bulk record deletion, and sanitized CSV exports.
   - Detail drawer with direct Call, Email, WhatsApp, and click-to-copy actions.

---

## File Architecture

```text
├── about.html          # About page layout (Team profiles, Practice values)
├── admin.html          # Enquiry admin console (Metrics, Query listing, Search)
├── contact.html        # Contact page (Map, Contact Form, FAQs)
├── index.html          # Home landing page (Hero details, Quick-action services)
├── services.html       # Services directory (GST, ITR, Audits, Accounting)
├── css/
│   ├── about.css       # About page grid and profiles styling
│   ├── admin.css       # Metrics panel, data tables, and slide drawers
│   ├── contact.css     # FAQ card styling and inputs layout
│   ├── home.css        # Hero slideshow, grid layouts, animations
│   ├── services.css    # Center-aligned tabs and listing cards
│   └── style.css       # Global base CSS variables, fonts, reset styles
├── js/
│   ├── about.js        # Dynamic modal content injector for team members
│   ├── admin.js        # Admin auth, dashboard metrics, filter table, exports
│   ├── components.js   # Dynamic header/footer loading logic
│   ├── contact-form.js # Form submits interceptor, Google Sheet & EmailJS hooks
│   ├── nav.js          # Responsive navigation dropdown toggle, sticky header
│   └── scroll-reveal.js# Scroll animation scroll observer trigger
├── data/
│   ├── config.js       # Local credentials file (GIT-IGNORED)
│   └── site-data.js    # Global site configuration, values, team details JSON
└── partials/
    ├── header.html     # Reused navigation header template
    └── footer.html     # Reused footer with copyright script anchor
```

---

## Security & Separation of Credentials

To protect sensitive keys (such as EmailJS IDs or Google Sheets Web App URLs), the repository separates configuration parameters into local files:
- **`data/config.js`**: Contains local, private variables (e.g. EmailJS template keys, API endpoint).
- **`.gitignore`**: Excludes `data/config.js` from Git version control to prevent pushing private keys to public GitHub repositories.
- **Dynamic Check System**: `data/site-data.js` automatically checks if the `config` object is defined, falling back to placeholder strings to prevent crashes on new code checkouts.

---

## Setup & Deployment Guide

### Step 1: Configure Credentials File
Create a `data/config.js` file in the root `data/` directory and structure it as follows:
```javascript
// data/config.js
const config = {
  emailjs: {
    serviceId: "YOUR_EMAILJS_SERVICE_ID",
    adminTemplateId: "YOUR_ADMIN_NOTIFICATION_TEMPLATE_ID",
    clientTemplateId: "YOUR_CLIENT_AUTO_REPLY_TEMPLATE_ID", // Set to "" to disable
    publicKey: "YOUR_PUBLIC_KEY"
  },
  googleSheetsUrl: "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL"
};
```

### Step 2: Set Up Google Sheets Logging Database
To securely capture and fetch enquiry data, deploy a Google Apps Script linked to a Google Sheet:
1. Create a new Google Sheet named `Enquiries Database`.
2. Enter the following headers in Row 1:
   - Column A: `Timestamp` | Column B: `Name` | Column C: `Phone` | Column D: `Email` | Column E: `Service` | Column F: `Message`
3. Go to **Extensions > Apps Script**. Paste the database hook code into the script editor:
   ```javascript
    var SHEET_NAME = "Sheet1";
    var ADMIN_PASSWORD = "YOUR_DESIRED_ADMIN_PASSWORD"; // Change to your admin console password

    function jsonResponse(obj) {
      return ContentService.createTextOutput(JSON.stringify(obj))
        .setMimeType(ContentService.MimeType.JSON);
    }

    function normalizeTimestamp(val) {
      if (val instanceof Date) {
        return val.toISOString();
      }
      var parsed = new Date(val);
      return isNaN(parsed.getTime()) ? String(val) : parsed.toISOString();
    }

    function getTargetSheet() {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      return ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
    }

    function doPost(e) {
      try {
        var sheet = getTargetSheet();
        var data = JSON.parse((e && e.postData && e.postData.contents) ? e.postData.contents : "{}");

        // Admin-authenticated actions (password sent in POST body, never in URL query string)
        if (data.action === "fetch" || data.action === "delete" || data.action === "deleteAll") {
          if (data.p !== ADMIN_PASSWORD) {
            return jsonResponse({ result: "unauthorized", status: "unauthorized" });
          }

          if (data.action === "fetch") {
            var rows = sheet.getDataRange().getValues();
            var headers = rows[0] || [];
            var list = [];
            for (var i = 1; i < rows.length; i++) {
              var row = rows[i];
              var obj = {};
              for (var j = 0; j < headers.length; j++) {
                var key = String(headers[j]).toLowerCase();
                obj[key] = (row[j] instanceof Date) ? row[j].toISOString() : row[j];
              }
              list.push(obj);
            }
            return jsonResponse({ result: "success", data: list });
          }

          if (data.action === "delete") {
            var allRows = sheet.getDataRange().getValues();
            var targetTs = normalizeTimestamp(data.timestamp);
            var deleted = false;
            for (var r = 1; r < allRows.length; r++) {
              if (normalizeTimestamp(allRows[r][0]) === targetTs) {
                sheet.deleteRow(r + 1);
                deleted = true;
                break;
              }
            }
            return jsonResponse({ status: "success", deleted: deleted });
          }

          if (data.action === "deleteAll") {
            var lastRow = sheet.getLastRow();
            if (lastRow > 1) {
              sheet.deleteRows(2, lastRow - 1);
            }
            return jsonResponse({ status: "success" });
          }
        }

        // Default: Log New Client Enquiry from public contact form
        sheet.appendRow([
          new Date().toISOString(),
          data.name || data.from_name || "",
          "'" + (data.phone || data.from_phone || ""), // Prefix with quote to preserve leading zeros
          data.email || data.from_email || "",
          data.service || data.service_required || "",
          data.message || ""
        ]);
        return jsonResponse({ status: "success" });
      } catch (err) {
        return jsonResponse({ status: "error", message: err.message });
      }
    }

    function doGet() {
      return jsonResponse({ result: "method_not_allowed", message: "Use POST." });
    }
   ```
4. Click **Deploy > New deployment** (or **Manage deployments > Edit > New version** if updating an existing deployment). Select type **Web app**.
   - **Execute as**: `Me (your-gmail-account@gmail.com)`
   - **Who has access**: `Anyone` (required to allow client-side contact forms and admin POST requests).
