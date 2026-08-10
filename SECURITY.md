# Security Documentation

## Overview

HappyCSV is a privacy-first, client-side data processing platform. All file processing happens locally in the user's browser using Web Workers. No data is ever transmitted to servers.

---

## Security Architecture

### Client-Side Processing

- **Technology:** Web Workers API
- **Data Flow:** File → Browser Memory → Web Worker → Processed File → Download
- **Server Interaction:** None (static files only)
- **Privacy:** All data remains on user's device

### Technologies Used

- Next.js 16.3 (Static Export)
- Web Workers for isolated processing
- Modern browser APIs (FileReader, Blob, TextEncoder/Decoder)
- Crypto.subtle API for hashing operations

---

## Known Vulnerabilities

### Current Status

**Last Updated:** August 10, 2026
**Known package vulnerabilities:** 0 (`npm audit`, August 10, 2026)

The project uses SheetJS Community Edition 0.20.3 from SheetJS's official
distribution URL because the public npm registry package is frozen at the
vulnerable 0.18.5 release. PDF.js is pinned to the fixed 6.2.108 release.

File parsers still process untrusted, complex formats. Workbook and PDF parsing
therefore remains isolated in a Web Worker and subject to the 100 MB per-file
limit. A deliberately oversized or malformed document may still consume enough
memory or CPU to slow or terminate its browser tab.

---

## Security Best Practices Implemented

### 1. Content Security Policy (CSP)

- Implemented via deployment headers
- Restricts script execution and external resources
- Allows only the analytics endpoints and browser capabilities the site uses

### 2. Input Validation

- File type validation via `accept` attributes
- MIME type checking
- 100 MB hard limit with large-file warning

### 3. Isolation

- Web Workers provide process isolation
- No shared state between tools
- Each upload starts fresh context

### 4. Privacy

- Aggregate Vercel Analytics only; uploaded file contents never leave the browser
- No file-processing API calls; aggregate analytics may contact Vercel
- No uploaded file-content persistence; optional templates and activity metadata use browser local storage

### 5. Modern APIs

- Uses secure browser APIs only
- No deprecated features
- Regular dependency updates

---

## Recommended Security Practices for Users

### File Sources

✅ **Safe:**

- Your own data files
- Files from trusted colleagues
- Files you created

⚠️ **Caution:**

- Files from unknown sources
- Files from email attachments
- Files from untrusted websites

### Browser Security

- Use a current, supported release of Chrome, Edge, Firefox, or Safari
- Enable automatic browser updates
- Use HTTPS when accessing the site

---

## Incident Response

### Reporting Security Issues

If you discover a security vulnerability:

1. **Do NOT** create a public GitHub issue
2. Use the HappyCSV contact page to request a private reporting channel
3. Include: description, minimal steps to reproduce, and potential impact—never real sensitive data

### Vulnerability Disclosure Timeline

- **Day 0:** Issue reported
- **Day 1-7:** Acknowledgment and assessment
- **Day 7-30:** Fix development and testing
- **Day 30:** Public disclosure (if applicable)

---

## Security Maintenance

### Regular Tasks

- [ ] Monthly: `npm audit` review
- [ ] Monthly: Dependency updates
- [ ] Quarterly: Security review
- [ ] Annually: Penetration testing (if budget allows)

### Update Policy

- **Critical vulnerabilities:** Patch within 48 hours
- **High vulnerabilities:** Patch within 7 days
- **Medium/Low vulnerabilities:** Patch in next release

---

## Deployment Security

### Recommended Headers

**For Netlify (\_headers file):**

```
/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://vitals.vercel-insights.com; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
```

**For Vercel (vercel.json):**

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ]
}
```

---

## Compliance

### Privacy and Regulatory Use

- Uploaded file content is processed locally by the browser.
- Aggregate analytics events exclude file contents and user-entered cell values.
- Local processing alone does not establish GDPR, HIPAA, PCI DSS, or other regulatory compliance. Users must assess their own legal, organizational, and device-security requirements.

### Accessibility

- WCAG 2.1 Level AA compliance (intended)
- Keyboard navigation support
- Screen reader friendly

---

## Changelog

### August 10, 2026

- Updated Next.js to 16.3 and React to 19.2
- Moved all workbook parsing behind a Web Worker boundary
- Updated SheetJS to 0.20.3 and PDF.js to 6.2.108
- Reached zero known package vulnerabilities in `npm audit`

---

## Contact

For security inquiries, use the contact form and request a private reporting channel.

**Last Security Audit:** August 10, 2026
