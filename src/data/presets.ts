import type { CompanyPreset } from '../types/support';

export const COMPANY_PRESETS: CompanyPreset[] = [
  {
    id: 'tallyprime',
    label: 'TallyPrime (GST & Accounting)',
    company: {
      id: 'tallyprime',
      name: 'TallyPrime Support Desk',
      tagline: 'GST billing, e-Invoicing, accounting, and inventory software for Indian businesses.',
      industry: 'Accounting & GST Software (India)',
      overview:
        'TallyPrime is widely used across Indian MSMEs, Chartered Accountants, and enterprises for GST-compliant invoicing, e-Way bills, TDS/TCS returns, payroll, and multi-godown inventory management.',
      supportHours: 'Monday – Saturday, 9:00 AM – 7:00 PM IST',
      supportEmail: 'support@tallyhelp-desk.in',
      supportPhone: '1800-425-8859',
      website: 'https://tallyhelp-desk.in',
      returnPolicy:
        'Annual Tally Software Services (TSS) renewals and perpetual licenses are non-refundable once activated against a GSTIN/Serial Number, except in cases of duplicate billing within 7 days.',
      shippingOrServicePolicy:
        'Digital license keys and TSS activations are delivered instantly to your registered email with 18% GST tax invoice.',
      brandTone: 'Clear, practical, familiar with Indian GST and accounting workflows',
      welcomeMessage:
        'Welcome to TallyPrime Support. Ask about GST e-Invoicing, e-Way bills, TSS renewal, Silver vs. Gold multi-user licenses, or data backup.',
    },
    faqs: [
      {
        id: 'tp-1',
        category: 'Licensing',
        question: 'What is the difference between TallyPrime Silver and Gold?',
        answer:
          'TallyPrime Silver is a single-user edition for one PC (Rs. 22,500 + 18% GST), ideal for small businesses and independent practitioners. TallyPrime Gold is an unlimited multi-user edition on a LAN (Rs. 67,500 + 18% GST) for teams accessing company data simultaneously across multiple systems.',
        active: true,
        updatedAt: '2026-12-10',
      },
      {
        id: 'tp-2',
        category: 'GST & Compliance',
        question: 'How do I generate e-Invoices and e-Way bills directly from TallyPrime?',
        answer:
          'Enable e-Invoicing under F11 Features > GST Details and configure your NIC API credentials. When you save a B2B sales voucher, TallyPrime connects directly to the IRP portal to fetch the IRN, QR code, and e-Way bill number in a single step.',
        active: true,
        updatedAt: '2026-12-11',
      },
      {
        id: 'tp-3',
        category: 'TSS Renewal',
        question: 'What happens if my Tally Software Services (TSS) subscription expires?',
        answer:
          'Your perpetual TallyPrime license continues to work for offline billing and accounting. However, connected services like direct GSTR-1/GSTR-2B reconciliation, e-Invoicing, banking auto-reconciliation, remote browser access, and product updates pause until TSS is renewed.',
        active: true,
        updatedAt: '2026-12-11',
      },
      {
        id: 'tp-4',
        category: 'Billing & GST',
        question: 'Will I receive a GST tax invoice to claim Input Tax Credit (ITC)?',
        answer:
          'Yes. Enter your 15-digit GSTIN during purchase or TSS renewal, and a compliant B2B tax invoice with HSN/SAC code and 18% GST breakup is emailed immediately and reflected in your GSTR-2B.',
        active: true,
        updatedAt: '2026-12-12',
      },
      {
        id: 'tp-5',
        category: 'Data & Backup',
        question: 'How do I move my Tally company data to a new office computer?',
        answer:
          'First surrender your license from Help > Settings > License > Manage License on the old PC. Copy the company data folder (numeric folder such as 10001) to the new PC, install TallyPrime, reactivate your serial number, and select the copied folder path.',
        active: true,
        updatedAt: '2026-12-12',
      },
      {
        id: 'tp-6',
        category: 'Troubleshooting',
        question: 'Why is GSTR-1 showing vouchers under Incomplete or Mismatch?',
        answer:
          'This usually occurs when a party ledger has a missing or invalid GSTIN, an incorrect state selection, or a missing HSN/SAC code on stock items. Open Display More Reports > GST Reports > GSTR-1, drill into Uncertain Transactions, and fix the highlighted fields.',
        active: true,
        updatedAt: '2026-12-14',
      },
    ],
  },
  {
    id: 'razorpay',
    label: 'Razorpay (UPI & Payments)',
    company: {
      id: 'razorpay',
      name: 'Razorpay Merchant Support',
      tagline: 'UPI, payment gateway, payment links, and corporate payouts for Indian companies.',
      industry: 'Fintech & Payment Gateway (India)',
      overview:
        'Razorpay enables Indian startups, D2C brands, and enterprises to accept UPI, RuPay/Visa/Mastercard cards, Netbanking, EMI, and wallets, as well as disburse vendor payouts via RazorpayX.',
      supportHours: 'Monday – Sunday, 8:00 AM – 10:00 PM IST',
      supportEmail: 'merchant-help@paydesk-india.in',
      supportPhone: '1800-123-1272',
      website: 'https://paydesk-india.in',
      returnPolicy:
        'Customer refunds initiated from the Merchant Dashboard are processed within 5–7 working days to the original UPI/card/bank account. Gateway platform fees are non-refundable on refunded transactions.',
      shippingOrServicePolicy:
        'Standard settlements credit to your verified current bank account in T+2 working days (Instant Settlement available 24x7 including bank holidays for eligible merchants).',
      brandTone: 'Crisp, reassuring, transparent on RBI/UPI rules and settlement timelines',
      welcomeMessage:
        'Hi! Welcome to Razorpay Merchant Support. Ask about UPI charges, settlement cycles, KYC documents, payment links, or customer refunds.',
    },
    faqs: [
      {
        id: 'rp-1',
        category: 'Pricing & MDR',
        question: 'What are the transaction charges for UPI, cards, and Netbanking?',
        answer:
          'Standard platform fee is 2% per transaction (+ 18% GST on the fee) across Domestic Credit/Debit Cards, Netbanking, and Wallets. International cards and Amex are billed at 3%. UPI pricing depends on your active merchant plan and RBI/NPCI guidelines—check Settings > Pricing in your dashboard for your exact rate.',
        active: true,
        updatedAt: '2026-12-08',
      },
      {
        id: 'rp-2',
        category: 'Settlements',
        question: 'How long does it take for settled money to reach my bank account?',
        answer:
          'Standard settlements follow a T+2 working days cycle (excluding bank holidays and 2nd/4th Saturdays). Eligible merchants with active transaction history can enable Instant Settlements in the Dashboard to receive funds within minutes via IMPS/NEFT, 24x7.',
        active: true,
        updatedAt: '2026-12-09',
      },
      {
        id: 'rp-3',
        category: 'KYC & Onboarding',
        question: 'What documents are required to activate a business account?',
        answer:
          'For a Private Limited, LLP, or Partnership firm, keep your Company PAN, Certificate of Incorporation/Partnership Deed, GST Certificate (or Shop & Establishment certificate), cancelled cheque of your business current account, and Director/Partner Aadhaar & PAN ready for digital KYC.',
        active: true,
        updatedAt: '2026-12-10',
      },
      {
        id: 'rp-4',
        category: 'Refunds',
        question: 'How long do UPI and card refunds take to reach the customer?',
        answer:
          'Once you trigger a refund from the Transactions tab, Instant Refunds (where enabled) credit UPI and supported bank accounts within minutes. Standard refunds take 5–7 working days depending on the customer’s issuing bank.',
        active: true,
        updatedAt: '2026-12-11',
      },
      {
        id: 'rp-5',
        category: 'GST & Reports',
        question: 'Where do I download my monthly GST invoice for gateway fees?',
        answer:
          'Open Dashboard > My Account > Tax Invoices to download your monthly GST invoice (with SAC 997159) and Form 26AS/TDS reconciliation statement. Ensure your company GSTIN is verified under Business Details so Input Tax Credit is mapped correctly.',
        active: true,
        updatedAt: '2026-12-12',
      },
      {
        id: 'rp-6',
        category: 'Tools',
        question: 'Can I collect payments without building a website?',
        answer:
          'Yes. Use Payment Links or Payment Pages directly from your dashboard to share a custom URL via WhatsApp, SMS, or email and collect UPI, card, or Netbanking payments without writing any code.',
        active: true,
        updatedAt: '2026-12-13',
      },
    ],
  },
  {
    id: 'zohoworkplace',
    label: 'Zoho Workplace (Business Suite)',
    company: {
      id: 'zohoworkplace',
      name: 'Zoho Workplace Support',
      tagline: 'Custom domain business email, team chat, cloud storage, and office suite.',
      industry: 'Enterprise Productivity SaaS (India)',
      overview:
        'Zoho Workplace powers business email (@yourcompany.in), Cliq team messaging, WorkDrive cloud storage, and Writer/Sheet/Show collaboration for Indian SMEs and mid-market enterprises with India data center residency.',
      supportHours: 'Monday – Friday, 9:00 AM – 8:00 PM IST (24x7 Priority for Enterprise)',
      supportEmail: 'care@workplace-india.in',
      supportPhone: '1800-103-1123',
      website: 'https://workplace-india.in',
      returnPolicy:
        'Monthly plans can be downgraded or canceled before the next billing cycle. Annual subscriptions include a 15-day full refund window from initial purchase.',
      shippingOrServicePolicy:
        '99.9% uptime SLA with data hosted in Mumbai and Chennai data centers for Indian compliance.',
      brandTone: 'Friendly, structured, admin-friendly, and clear',
      welcomeMessage:
        'Hello from Zoho Workplace Support! Ask about custom domain email setup, INR pricing, Google Workspace migration, storage limits, or security controls.',
    },
    faqs: [
      {
        id: 'zw-1',
        category: 'Pricing & Plans',
        question: 'How much does Zoho Workplace cost in INR per user?',
        answer:
          'Zoho Workplace Standard starts at Rs. 99/user/month (billed annually, + 18% GST) with 30 GB mail storage and 100 GB WorkDrive team storage. Professional is Rs. 299/user/month (+ 18% GST) with 100 GB mail storage, 1 TB team storage, and advanced admin controls.',
        active: true,
        updatedAt: '2026-12-09',
      },
      {
        id: 'zw-2',
        category: 'Email Setup',
        question: 'How do I connect my company domain and verify MX/SPF/DKIM records?',
        answer:
          'In the Admin Console, add your domain under Domains > Add Domain, verify ownership via TXT record, and update your DNS with Zoho’s MX, SPF, and DKIM records. Mail routing usually activates within 15–30 minutes after DNS propagation.',
        active: true,
        updatedAt: '2026-12-10',
      },
      {
        id: 'zw-3',
        category: 'Migration',
        question: 'Can we migrate existing emails from Google Workspace or Microsoft 365?',
        answer:
          'Yes. Use the built-in One-Click Migration Wizard in Admin Console > Data Migration to transfer emails, folders, contacts, and calendars from Google Workspace, Microsoft 365, or IMAP servers with zero downtime.',
        active: true,
        updatedAt: '2026-12-11',
      },
      {
        id: 'zw-4',
        category: 'Data Residency',
        question: 'Is our company data stored inside India?',
        answer:
          'Yes. Accounts created on the India (.in) region store emails, WorkDrive files, and Cliq chat logs exclusively in our Mumbai and Chennai ISO 27001 / SOC 2 Type II certified data centers.',
        active: true,
        updatedAt: '2026-12-12',
      },
      {
        id: 'zw-5',
        category: 'Security',
        question: 'Can admins enforce two-factor authentication (2FA) for all employees?',
        answer:
          'Yes. Go to Admin Console > Security & Compliance > TFA Policy and enforce mandatory OneAuth, TOTP authenticator app, or hardware key verification across your entire organization or specific departments.',
        active: true,
        updatedAt: '2026-12-14',
      },
    ],
  },
];
