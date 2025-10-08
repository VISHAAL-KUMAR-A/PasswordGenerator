# Frontend - Password Manager

Next.js frontend for the Password Manager application with TypeScript and client-side encryption.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Environment Variables

Create a `.env.local` file with:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## Features

- Password generation with customization
- Client-side AES encryption
- Vault CRUD operations
- Search and filter
- Copy to clipboard with auto-clear
- Show/hide password visibility
- Responsive design

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- React
- CryptoJS
- Lucide React Icons
- CSS Modules

## Project Structure

```
Frontend/
├── app/                    # Next.js app directory
│   ├── login/             # Login page
│   ├── signup/            # Signup page
│   ├── vault/             # Vault dashboard
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # Reusable components
│   └── PasswordGenerator.tsx
├── utils/                 # Utility functions
│   ├── api.ts            # API client
│   ├── auth.ts           # Authentication
│   └── crypto.ts         # Encryption
└── public/               # Static assets
```

## Client-Side Encryption

All vault data is encrypted before being sent to the server:

1. User's password is used to derive an encryption key
2. Vault data is encrypted with AES-256
3. Only encrypted blobs are sent to the server
4. Decryption happens client-side when viewing data

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

Requires modern browser with:
- Web Crypto API
- Clipboard API
- LocalStorage

