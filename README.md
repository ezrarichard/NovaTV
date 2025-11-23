# NovaTV 📺

![NovaTV Banner](https://images.unsplash.com/photo-1593784991095-a205069470b6?q=80&w=1200&auto=format&fit=crop)

> A premium, open-source OTT/IPTV web application built with React, TypeScript, and Tailwind CSS.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-18-blue?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)

NovaTV is a modern, dark-mode-first streaming platform that aggregates free, publicly available IPTV channels from around the world. Designed with a Netflix-inspired UI, it features a glassmorphism aesthetic, smooth animations, and a powerful HLS video player.

**⚠️ Disclaimer:** This project is strictly a user interface. It does not host, provide, or upload any media content. All channels are sourced dynamically from the [IPTV-org](https://github.com/iptv-org/iptv) repository.

---

## ✨ Features

- **Premium UI/UX**: Cinematic dark mode, glassmorphism effects, and responsive design for mobile, tablet, and desktop.
- **Live HLS Player**: Custom video player with quality selection (Auto/1080p/720p), Picture-in-Picture, interactive volume slider, and keyboard shortcuts.
- **Smart Filtering**: Browse by category (Sports, News, Movies, etc.) or search instantly by name.
- **Favorites & History**: Persist your favorite channels and continue watching where you left off (stored locally).
- **EPG Integration**: Simulates live program guides with a real-time progress bar.
- **PWA Ready**: Installable on mobile devices with touch-optimized controls.
- **Performance**: Virtualized lists for smooth scrolling and lazy loading for images.

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/novatv.git
   cd novatv
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. Open `http://localhost:5173` in your browser.

## 🛠️ Tech Stack

- **Framework**: React + Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Video Player**: HLS.js
- **Data Source**: [iptv-org API](https://github.com/iptv-org/api)

## 🤝 How to Contribute

We welcome contributions! Whether it's fixing bugs, improving the UI, or adding new features.

1.  Read our [CONTRIBUTING.md](CONTRIBUTING.md) guide.
2.  Fork the repository.
3.  Create a new branch (`git checkout -b feature/AmazingFeature`).
4.  Commit your changes (`git commit -m 'Add some AmazingFeature'`).
5.  Push to the branch (`git push origin feature/AmazingFeature`).
6.  Open a Pull Request.

## 📦 Deployment

You can deploy this project instantly using Vercel or Netlify. Since it's a static web app, no backend configuration is required.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fyourusername%2Fnovatv)

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/yourusername/novatv)

## ⚖️ Legal Disclaimer

NovaTV is an open-source educational project.

1. **No Content Hosting**: NovaTV does not host, stream, or broadcast any channels. It is purely a media player interface.
2. **Third-Party Links**: All content is sourced from third-party URLs provided by the [IPTV-org](https://github.com/iptv-org/iptv) community.
3. **Copyright**: We do not verify the licensing of the streams. If you are a copyright holder and wish to report a stream, please contact the stream host or the maintainers of the playlist source directly.

## 📝 License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.