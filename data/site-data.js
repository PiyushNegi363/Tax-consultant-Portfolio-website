const siteData = {
  firmName: "Negi Tax Consultant",
  principal: {
    name: "N.S. Negi",
    role: "Tax & Financial Documentation Consultant",
    qualification: "B.Com",
    experience: "20+",
    experienceDetail: "20+ years of hands-on experience",
    bio: [
      "N. S. Negi is a tax and financial documentation consultant based in Haldwani, with over 20 years of hands-on experience in taxation, accounting compliance, and bank loan project report preparation. Operating directly across Haldwani, Nainital, and the wider Uttarakhand region, he specializes in simplifying regulatory filings and paperwork for local traders, salaried professionals, and growing business firms.",
      "Having worked closely with diverse clients for two decades, he brings deep practical knowledge of GST registrations, monthly returns, and Income Tax Return (ITR) filings. He is particularly expert in preparing projected balance sheets, CMA data, and detailed project documentation that banks require to evaluate and sanction business and MSME loans.",
      "His practice is built through two decades of direct, on-ground experience rather than classroom theory alone, providing reliable, accurate, and accessible guidance. By working closely and directly with each client, he ensures personalized attention and compliance integrity, making sure every filing is accurate, transparent, and aligned with current guidelines."
    ],
    avatarInitials: "NSN"
  },
  contact: {
    phone: "+91 96908 22761",
    phoneTel: "tel:+919690822761",
    whatsapp: "+91 96908 22761",
    whatsappLink: "https://wa.me/919690822761",
    email: "nsnegi.hld@gmail.com",
    emailMailto: "mailto:nsnegi.hld@gmail.com",
    address: "Near Block Office, Haldwani, Nainital, Uttarakhand",
    addressMapQuery: "29.2330320,79.4969530",
    officeHours: "Mon – Sat, 10:00 AM – 6:00 PM"
  },
  services: [
    {
      id: "accounts-book-keeping",
      number: "01",
      title: "Accounts Book Keeping",
      tag: "Accounting",
      category: "Other",
      desc: "Ongoing recording and organization of financial transactions. We provide structured bookkeeping services available on a yearly or monthly schedule, ensuring your accounts are accurate and complete.",
      audience: "Small businesses and local traders needing regular bookkeeping support."
    },
    {
      id: "gst-registration",
      number: "02",
      title: "GST Registration",
      tag: "Registration",
      category: "GST",
      desc: "Complete support for obtaining a new GST registration and managing amendments to existing registrations. We guide you through documentation to ensure hassle-free regulatory compliance.",
      audience: "New businesses starting operations, or existing businesses formalizing their GST compliance."
    },
    {
      id: "gst-return-filing",
      number: "03",
      title: "GST Return Filing",
      tag: "Compliance",
      category: "GST",
      desc: "End-to-end preparation, verification, and filing of monthly and quarterly GST returns. We help monitor transaction details to ensure files are submitted accurately and on time.",
      audience: "GST-registered businesses requiring regular, ongoing compliance support."
    },
    {
      id: "firm-company-registration",
      number: "04",
      title: "Firm / Company Registration",
      tag: "Registration",
      category: "Other",
      desc: "Structured registration and incorporation services for new business entities. We handle the process details for partnership agreements, LLPs, and private limited companies.",
      audience: "Entrepreneurs and founders looking to legally register a new business entity."
    },
    {
      id: "income-tax-return-filing",
      number: "05",
      title: "Income Tax Return Filing",
      tag: "Taxation",
      category: "ITR",
      desc: "Accurate preparation and filing of annual income tax returns. We review deductions, income details, and capital gains to ensure fully compliant filings aligned with the latest rules.",
      audience: "Individuals, salaried professionals, partners, and businesses filing their yearly taxes."
    },
    {
      id: "msme-udyam-registration",
      number: "06",
      title: "MSME / Udyam Registration",
      tag: "Registration",
      category: "Other",
      desc: "Official registration support under the Udyam portal. This registration enables small and medium enterprises to become eligible for government schemes, subsidies, and credit benefits.",
      audience: "Small, micro, and medium enterprise owners seeking official MSME registration benefits."
    },
    {
      id: "e-tds-filing-bank-loan-assistance",
      number: "07",
      title: "E-TDS Filing & Bank Loan Assistance",
      tag: "Compliance",
      category: "Other",
      desc: "Quarterly submission of E-TDS returns for compliant tax deduction tracking. We also provide documentation assistance and project report support for bank loan applications.",
      audience: "Employers with TDS obligations, and businesses/individuals applying for credit lines."
    },
    {
      id: "tax-statutory-audit",
      number: "08",
      title: "Tax & Audit Assistance",
      tag: "Audit Support",
      category: "Audit",
      desc: "Preparation of financial statements, tax computations, and audit readiness documentation. Statutory and tax audits under the Income Tax Act are coordinated with an empanelled Chartered Accountant.",
      audience: "Partnership firms, companies, and business owners needing audit preparation and CA-coordinated statutory filings."
    }
  ],
  team: [
    {
      name: "Ankit Negi",
      role: "Associate",
      phone: "+91 84778 65564",
      tel: "tel:+918477865564",
      avatarInitials: "AN",
      focus: "GST Registration, Return Filing & Compliance",
      experience: "5+ years in tax compliance",
      bio: "Ankit specializes in GST compliance and registrations. He assists clients in navigating the GST portal, filing monthly and quarterly returns, and resolving registration queries for local businesses."
    },
    {
      name: "Manoj Tiwari",
      role: "Associate",
      phone: "+91 95680 21752",
      tel: "tel:+919568021752",
      avatarInitials: "MT",
      focus: "Accounts, Bookkeeping & E-TDS Filing",
      experience: "6+ years in accounting services",
      bio: "Manoj manages accounting and bookkeeping for local traders and small businesses. He is experienced in preparing financial statements, handling payroll accounts, and managing e-TDS return filing."
    }
  ],
  checklists: {
    itr: {
      title: "Income Tax (ITR)",
      docs: [
        "PAN Card & Aadhaar Card",
        "Form 16 (from employer, if salaried)",
        "Bank Account Statements (for the financial year)",
        "Investment proofs (80C, 80D, etc. to claim deductions)"
      ]
    },
    gst: {
      title: "GST Registration",
      docs: [
        "PAN Card of the Business / Proprietor",
        "Aadhaar Card of the Proprietor",
        "Proof of Business Address (Rent Agreement / Electricity Bill)",
        "Bank details (Cancelled Cheque / Passbook)"
      ]
    },
    company: {
      title: "Company Registration",
      docs: [
        "PAN Card & Aadhaar of all Directors",
        "Proposed Company Names (1-2 choices)",
        "Proof of Registered Office Address",
        "Digital Signature Certificate (DSC) request details"
      ]
    }
  },
  situations: {
    salaried: {
      label: "Salaried / Individual",
      summary: "Annual Income Tax Return (ITR) preparation, Form 16 reconciliation, and Chapter VI-A deduction verification.",
      recommendedService: "Income Tax Return Filing",
      turnaround: "1–3 working days once documents are complete",
      deliverables: [
        "AIS / 26AS & Form 16 reconciliation",
        "Old vs. New tax regime comparison",
        "Filed ITR-V acknowledgement & tax computation"
      ]
    },
    trader: {
      label: "Shop / Local Trader",
      summary: "Monthly or quarterly GST compliance, ledger bookkeeping, and timely GSTR-1 / GSTR-3B return filing.",
      recommendedService: "GST Return Filing",
      turnaround: "Monthly / quarterly cycle aligned with statutory dates",
      deliverables: [
        "Sales & purchase invoice reconciliation (GSTR-2B)",
        "Timely GSTR-1 & GSTR-3B return submission",
        "Structured monthly accounts & tax summary"
      ]
    },
    startup: {
      label: "New Business / Firm",
      summary: "Legal registration for proprietorships, partnerships, LLPs, or companies alongside GST and Udyam setup.",
      recommendedService: "Firm / Company Registration",
      turnaround: "3–10 working days depending on entity structure",
      deliverables: [
        "Entity registration / incorporation filing",
        "GSTIN & MSME / Udyam registration setup",
        "Initial compliance & invoicing checklist"
      ]
    },
    loan: {
      label: "Bank Loan / Credit",
      summary: "Projected balance sheets, CMA data, and project report documentation prepared for bank credit evaluation.",
      recommendedService: "E-TDS Filing & Bank Loan Assistance",
      turnaround: "3–5 working days for draft project report",
      deliverables: [
        "Bank-ready CMA data & projected financials",
        "Detailed project report & profitability ratios",
        "Supporting ITR & GST compliance records"
      ]
    }
  },
  emailjs: {
    serviceId: typeof config !== "undefined" ? config.emailjs.serviceId : "YOUR_SERVICE_ID",         // Set service ID from config or fallback
    adminTemplateId: typeof config !== "undefined" ? config.emailjs.adminTemplateId : "YOUR_TEMPLATE_ID",  // Set admin template ID
    clientTemplateId: typeof config !== "undefined" ? config.emailjs.clientTemplateId : "YOUR_TEMPLATE_ID", // Set client template ID
    publicKey: typeof config !== "undefined" ? config.emailjs.publicKey : "YOUR_PUBLIC_KEY"          // Set public key
  },
  googleSheetsUrl: typeof config !== "undefined" ? config.googleSheetsUrl : "YOUR_GOOGLE_SHEETS_WEB_APP_URL" // Set Sheets URL
};

// Backwards compatibility wrappers
const servicesList = siteData.services.map(s => s.title);
const teamMembers = siteData.team;
