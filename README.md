# TAB_PARKING_LOT://

```
 ___________    ____     ____  ___    ____
|           |  /    \   |    \|   \  |    \
`---|  |----` |  /\  |  |  _  \    \ |  _  \
    |  |      |  __  |  |  |_)  |\  \|  |_)
    |  |      | |  | |  |   __/  \ \_\   __/
    |__|      |_|  |_|  |__|      \__/|__|

    P A R K I N G   L O T   v1.0.0
    ================================
    > Your browser tabs, organized.
```

A retro terminal-style tab manager for developers. Save, organize, and manage your browser tabs with keyboard-first UX and a distinctive CRT aesthetic.

[![Build Status](https://img.shields.io/badge/build-passing-00ff00?style=flat-square)](#)
[![License](https://img.shields.io/badge/license-MIT-00ff00?style=flat-square)](#license)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-00ff00?style=flat-square)](#)

## ✨ Features

### 🚀 Core Functionality
- **Quick Tab Saving**: Add URLs with optional titles, notes, and categories
- **Smart Domain Extraction**: Auto-populates domain as title when not provided
- **LocalStorage Persistence**: Your tabs survive browser restarts
- **Real-time Search**: Filter tabs by title, URL, categories, or notes
- **Category Organization**: Tag and filter tabs by context (Work, Shopping, etc.)
- **Batch Operations**: Open all tabs in a category, bulk delete/archive

### ⌨️ Keyboard-First UX
```
[Cmd+Enter] Save new tab      [/] Focus search
[Esc]       Clear form/search [↑↓] Navigate tabs
[n]         New tab input     [d] Delete focused tab
[o]         Open focused tab  [a] Archive focused tab
[e]         Export all data
```

### 🎨 Retro Terminal Design
- Dark CRT terminal background (#0a0e0f)
- Green phosphor text (#00ff00) with glow effects
- Scanline overlay and CRT screen effects
- Blinking cursor animations
- CLI-style button formatting `[ACTION]`
- Monospace typography (JetBrains Mono/Fira Code)

### 🛡️ Production-Ready Features
- **Error Handling**: Graceful validation with helpful error messages
- **Storage Management**: Real-time quota monitoring with warnings at 80%
- **Character Limits**: URL (500), Title (500), Notes (1000) with live counters
- **Export/Import**: Backup and restore your entire tab collection as JSON
- **Performance**: Virtualized rendering for 100+ tabs with React.memo optimization
- **Edge Cases**: Pop-up blocker handling, empty states, duplicate URL support

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm/yarn/pnpm
- Modern browser (Chrome, Firefox, Safari, Edge)

### Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd tab-parking-lot

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The app will be available at `http://localhost:5173`

## 🎯 Usage

### Adding a Tab

1. **Paste URL** in the input field (must include protocol: `https://`)
2. **[Optional]** Click `[+]` to expand advanced options:
   - Custom title
   - Categories (comma-separated)
   - Notes
3. Press `Cmd+Enter` or click `[SAVE TAB]`

### Organizing Tabs

**Categories:**
- Add categories when creating/editing tabs
- Click categories in sidebar to filter
- Multiple category selection supported

**Search:**
- Type in search bar to filter in real-time
- Searches across: title, URL, categories, notes
- Press `/` to focus search from anywhere

### Managing Tabs

**Individual Actions:**
- `[OPEN]`: Open URL in new tab
- `[ARCHIVE]`: Hide from main view (recoverable)
- `[DELETE]`: Permanently remove (with confirmation)

**Batch Operations:**
- Click `[BATCH SELECT]` to enable multi-select
- Select tabs with checkboxes
- Use `[SELECT ALL]`, `[ARCHIVE SELECTED]`, or `[DELETE SELECTED]`

**Batch Opening:**
- `[OPEN ALL]` in category sidebar: Opens all tabs in that category
- Main view: Opens all filtered tabs
- Warning shown for 20+ tabs

### Keyboard Navigation

1. Press `↑` or `↓` to navigate between tabs
2. Focused tab shows green border with glow effect
3. Press `d`/`o`/`a` to act on focused tab

### Data Management

**Export:**
- Click `[EXPORT DATA]` in tools bar
- Press `e` keyboard shortcut
- Downloads JSON file: `tab-parking-lot-{timestamp}.json`

**Import:**
- Click `[IMPORT DATA]` and select JSON file
- Validates schema before importing
- Overwrites current data (export first!)

## 🏗️ Technology Stack

- **Framework**: React 18.3.1 + TypeScript 5+
- **Build Tool**: Vite 6.4.1
- **Styling**: Tailwind CSS 3.x with custom terminal theme
- **Performance**: react-window for virtualization
- **Storage**: Browser LocalStorage API
- **ID Generation**: UUID v4

## 📁 Project Structure

```
tab-parking-lot/
├── public/
│   └── terminal-icon.svg          # Favicon
├── src/
│   ├── components/
│   │   ├── CategorySidebar.tsx    # Category filter sidebar
│   │   ├── EmptyState.tsx         # No tabs/results states
│   │   ├── Header.tsx             # Top nav with search
│   │   ├── InputForm.tsx          # Add tab form
│   │   ├── TabItem.tsx            # Individual tab display
│   │   └── TabList.tsx            # Tab list with virtualization
│   ├── context/
│   │   └── TabContext.tsx         # Global state management
│   ├── hooks/
│   │   └── useKeyboardShortcuts.ts # Keyboard navigation
│   ├── types/
│   │   └── tab.types.ts           # TypeScript definitions
│   ├── utils/
│   │   ├── constants.ts           # App constants
│   │   ├── storageUtils.ts        # LocalStorage helpers
│   │   └── urlUtils.ts            # URL validation/parsing
│   ├── App.tsx                    # Main app component
│   ├── index.css                  # Global styles + CRT effects
│   └── main.tsx                   # App entry point
├── index.html
├── package.json
├── tailwind.config.js             # Tailwind custom theme
├── tsconfig.json
└── vite.config.ts
```

## 🎨 Customization

### Tailwind Theme

Customize colors in `tailwind.config.js`:

```javascript
colors: {
  'terminal-bg': '#0a0e0f',       // Background
  'terminal-green': '#00ff00',    // Primary text
  'terminal-green-dim': '#00aa00', // Secondary text
  'terminal-green-bright': '#66ff66', // Highlights
}
```

### Storage Limits

Adjust in `src/utils/constants.ts`:

```typescript
export const MAX_URL_LENGTH = 500;
export const MAX_TITLE_LENGTH = 500;
export const MAX_NOTES_LENGTH = 1000;
export const STORAGE_QUOTA_WARNING_PERCENT = 80;
export const VIRTUALIZATION_THRESHOLD = 100;
```

## 🚀 Performance

- **Bundle Size**: ~186KB JS (gzipped: ~58KB)
- **CSS**: ~18KB (gzipped: ~4.5KB)
- **Optimization Techniques**:
  - React.memo on TabItem for re-render prevention
  - useCallback for stable function references
  - useMemo for expensive computations
  - Virtualized rendering with react-window for 100+ tabs

## 🐛 Known Issues & Limitations

- **LocalStorage Quota**: ~5-10MB depending on browser (warning at 80%)
- **Pop-up Blockers**: "Open All" may be blocked; user must allow pop-ups
- **URL Validation**: Requires protocol (https://) in URL
- **Browser Support**: Modern browsers only (ES2020+)

## 📝 Development

### Available Scripts

```bash
npm run dev      # Start dev server with HMR
npm run build    # Production build
npm run preview  # Preview production build
npm run lint     # Run ESLint (if configured)
```

### Adding New Features

1. **Types**: Define in `src/types/tab.types.ts`
2. **State**: Add to `TabContext.tsx`
3. **Components**: Create in `src/components/`
4. **Styling**: Use Tailwind classes + custom CSS utilities

### Code Style

- **Naming**: PascalCase for components, camelCase for functions
- **Components**: Functional components with TypeScript
- **Hooks**: Prefix with `use` (e.g., `useKeyboardShortcuts`)
- **Styling**: Tailwind utility classes, custom CSS for animations

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see below for details:

```
MIT License

Copyright (c) 2025 Tab Parking Lot

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 🙏 Acknowledgments

- Inspired by classic terminal aesthetics and CRT monitors
- Built with love for keyboard-first workflows
- Font: JetBrains Mono, Fira Code

---

```
> System.status()
  ✓ All systems operational
  ✓ Tab parking lot ready
  ✓ Retro vibes enabled

> Ready to park some tabs? 🚀
```

**[⬆ back to top](#tab_parking_lot)**
