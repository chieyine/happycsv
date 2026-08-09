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

- Next.js 14.2.33 (Static Export)
- Web Workers for isolated processing
- Modern browser APIs (FileReader, Blob, TextEncoder/Decoder)
- Crypto.subtle API for hashing operations

---

## Known Vulnerabilities

### Current Status

**Last Updated:** December 5, 2025  
**Total Vulnerabilities:** 4 (High Severity)

### 1. glob (Dev Dependency)

**Package:** `glob@10.2.0-10.4.5`  
**Severity:** High  
**CVE:** GHSA-5j98-mcp5-4vw2

**Issue:** Command injection via CLI with `shell:true`

**Risk Assessment:** ✅ **LOW RISK - ACCEPTED**

**Rationale:**

- Only used during development and build process
- Not included in production bundle
- Not exposed to user input
- No runtime security implications

**Mitigation:**

- Monitor for updates
- Locked to specific version in package-lock.json
- Build environment is controlled

---

### 2. xlsx Library

**Package:** `xlsx@*`  
**Severity:** High  
**CVEs:**

- GHSA-4r6h-8v6p-xvw6 (Prototype Pollution)
- GHSA-5pgg-2g8v-p4x9 (ReDoS)

**Issue:**

1. Prototype pollution vulnerability in SheetJS
2. Regular Expression Denial of Service

**Risk Assessment:** ⚠️ **MITIGATED, MONITORED**

**Rationale:**

1. **Client-Side Only:** No server-side exposure
2. **User's Own Data:** Users only process their own files
3. **Isolated Processing:** Workbook parsing is confined to the processing worker; the React UI does not parse workbooks directly
4. **No Alternative:** Industry-standard library, alternatives have similar issues
5. **No Fix Available:** Maintainer has not released patch

**Impact If Exploited:**

- Worst case: Browser tab crash or slowdown
- User data remains on their device
- No data exfiltration possible
- No impact on other users

**Mitigation:**

- Web Worker isolation limits impact
- Monitor for updates regularly
- Consider alternatives if patches become available
- Strict 100 MB per-file limit and worker-only workbook parsing
- Monitor for updates and replace the dependency when a maintained, patched parser is available

**Alternatives Considered:**

- `exceljs`: Similar vulnerabilities, larger bundle
- `js-xlsx`: Unmaintained
- Custom implementation: Not practical for Excel support complexity

---

## Security Best Practices Implemented

### 1. Content Security Policy (CSP)

- Implemented via meta tags and deployment headers
- Restricts script execution and external resources
- Allows only necessary CDN resources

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
- No external API calls
- No data persistence (except user-initiated downloads)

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

- Use modern, updated browsers (Chrome 90+, Firefox 88+, Safari 14+)
- Enable automatic browser updates
- Use HTTPS when accessing the site

---

## Incident Response

### Reporting Security Issues

If you discover a security vulnerability:

1. **Do NOT** create a public GitHub issue
2. Email: security@happycsv.com (if applicable)
3. Include: Description, steps to reproduce, potential impact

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

### GDPR Compliance

✅ **No file-data collection** - Uploaded content is processed locally
✅ **Aggregate analytics only** - No file contents or user-entered values are sent
✅ **Client-side only** - No data processing agreements needed

### Accessibility

- WCAG 2.1 Level AA compliance (intended)
- Keyboard navigation support
- Screen reader friendly

---

## Changelog

### December 5, 2025

- Updated Next.js from 14.1.0 to 14.2.33
- Reduced vulnerabilities from 5 to 4
- Documented known xlsx vulnerabilities
- Assessed and accepted glob vulnerability risk

---

## Contact

For security inquiries: [Create GitHub Issue or Contact Form]

**Last Security Audit:** December 5, 2025  
**Next Scheduled Audit:** March 5, 2026
