# HappyCSV

**Free, Private, Client-Side CSV Processing Tools**

HappyCSV is a privacy-first web application that processes CSV and Excel files entirely in your browser. No data is ever uploaded to servers - everything happens locally on your device.

## 🌟 Features

- **100% Client-Side Processing** - Your data never leaves your browser
- **No Sign-up Required** - Start using immediately
- **Free Forever** - No hidden costs or subscriptions
- **20+ Tools** - Merge, split, convert, clean, and optimize CSV files
- **Privacy-First** - GDPR compliant by design

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/happycsv.git
cd happycsv

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📦 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Run ESLint
npm test             # Run tests
npm run test:coverage # Run tests with coverage
npm run test:watch   # Run tests in watch mode
```

## 🛠️ Development

### Project Structure

```
HappyCSV/
├── src/
│   ├── app/              # Next.js app router pages
│   ├── components/       # React components
│   ├── lib/              # Utilities and worker logic
│   │   └── workers/      # Web Worker for file processing
│   ├── styles/           # Global styles
│   └── types/            # TypeScript type definitions
├── blog/                 # Blog markdown files
├── public/               # Static assets
└── __tests__/            # Test files
```

### Key Technologies

- **Next.js 14** - React framework with static export
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS
- **Vitest** - Fast unit testing
- **Web Workers** - Isolated file processing

### Adding a New Tool

1. Add tool configuration to `src/lib/registry.ts`:
```typescript
{
  slug: "my-new-tool",
  title: "My New Tool",
  description: "What this tool does",
  icon: 'IconName',
  accepts: { 'text/csv': ['.csv'] },
  action: "MY_ACTION",
  maxFiles: 1,
  color: "bg-blue-500",
  category: "Organize"
}
```

2. Implement the action in `src/lib/workers/worker.ts`:
```typescript
else if (action === 'MY_ACTION') {
  // Your processing logic here
  const { data, headers } = await parseFile(files[0]);
  // ... process data
  self.postMessage({ status: 'DONE', blob, fileName: 'output.csv' });
}
```

3. Add SEO content to `src/lib/seo-content.ts` (optional but recommended)

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

Test coverage targets:
- Lines: 50%+
- Functions: 50%+
- Branches: 40%+

## 🔒 Security

### Security Features

- **Client-Side Only** - No server-side data processing
- **Web Worker Isolation** - File processing in isolated context
- **Security Headers** - CSP, X-Frame-Options, etc.
- **Input Validation** - File type and size limits
- **No Data Persistence** - Files processed and discarded

### Known Vulnerabilities

See `SECURITY.md` for detailed security documentation, including:
- Dependency vulnerability status
- Risk assessments
- Mitigation strategies

## 📝 Documentation

- **SECURITY.md** - Security documentation and vulnerability status
- **AUDIT_REPORT.md** - Comprehensive code audit report
- **DEPENDENCY_UPDATE_PLAN.md** - Dependency update strategy

## 🚢 Deployment

### Static Export

The project is configured for static export:

```bash
npm run build
```

Output will be in the `out/` directory, ready for deployment to:
- Vercel
- Netlify
- GitHub Pages
- Any static hosting service

### Environment Variables

No environment variables required for basic functionality.

Optional:
- `NEXT_PUBLIC_ANALYTICS_DOMAIN` - Plausible analytics domain (defaults to 'happycsv.com')

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- Follow TypeScript best practices
- Use ESLint (run `npm run lint`)
- Write tests for new features
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- CSV parsing with [PapaParse](https://www.papaparse.com/)
- Excel support with [SheetJS](https://sheetjs.com/)
- Icons from [Lucide](https://lucide.dev/)

## 📧 Contact

For security issues, please see `SECURITY.md` for reporting procedures.

For general inquiries, open an issue on GitHub.

---

**Made with ❤️ for privacy-conscious data processing**

