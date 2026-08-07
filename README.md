# 🎨 PDF UI Reader (Glassmorphic React RAG UI)

![React](https://img.shields.io/badge/React-18-cyan.svg)
![Vite](https://img.shields.io/badge/Vite-5-purple.svg)
![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)

> Premium Glassmorphic Frontend UI built with React 18 and Vite for interacting with the `pdf-back-reader` RAG API engine. Features real-time SSE streaming responses, drag-and-drop PDF uploading, and page citation pills.

---

## 🌟 Features

- **💎 Glassmorphic Dark UI:** Modern theme built with custom CSS variables and blur filters.
- **⚡ Real-Time Streaming:** Direct consumption of Server-Sent Events (SSE) from `pdf-back-reader`.
- **📖 Page Citation Badges:** Displays interactive source page numbers returned by the vector search.
- **📱 Fully Responsive:** Mobile-first layout adaptable to all screen sizes.
- **🐳 Dockerized:** Pre-configured Docker container for instant deployment.

---

## 🚀 Quick Start

```bash
# Clone the repository
git clone https://github.com/luismiguel-code/pdf-ui-reader.git
cd pdf-ui-reader

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Run development server
npm run dev
```

App running at `http://localhost:3000`.

---

## 🐳 Docker Usage

```bash
docker build -t pdf-ui-reader .
docker run -p 3000:3000 pdf-ui-reader
```
