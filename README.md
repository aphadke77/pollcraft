# 📊 Pollcraft

A fully configurable polling application built with React and Vite.

## Features

- ✅ Create, edit, and delete polls
- ✅ Single-choice and multi-select poll types
- ✅ Real-time vote counts with animated result bars
- ✅ Search and filter polls
- ✅ Admin mode toggle
- ✅ Accessible (ARIA, keyboard navigation, reduced-motion support)
- ✅ Fully responsive (mobile-first)

## Getting Started

### Prerequisites
- Node.js 18+ installed

### Install & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

## Usage

| Mode        | How to activate              | Capabilities                        |
|-------------|------------------------------|-------------------------------------|
| Viewer mode | Default on load              | Vote, search, filter polls          |
| Admin mode  | Click ⚙️ Admin mode (top right) | Create, edit, delete polls       |

### Creating a Poll
1. Enable **Admin mode** (top right)
2. Click **＋ New Poll**
3. Enter your question, options (one per line), and choose single or multi-select
4. Click **Create Poll**

## Tech Stack

- **React 18** – UI framework
- **Vite 5** – Build tool & dev server
- **Google Fonts** – Fraunces + DM Sans
- No external UI libraries — pure CSS

## License

MIT
# pollcraft
