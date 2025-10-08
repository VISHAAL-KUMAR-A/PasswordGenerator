# Password Manager - Secure Vault

A privacy-first password manager web application with client-side encryption. Generate strong passwords and store them securely in your encrypted vault.

## Features

- **Strong Password Generator**: Create secure passwords with customizable options
  - Adjustable length (8-32 characters)
  - Include/exclude uppercase, lowercase, numbers, and symbols
  - Option to exclude look-alike characters (il1Lo0O)

- **Client-Side Encryption**: All vault data is encrypted on your device before being sent to the server
  - AES encryption using CryptoJS
  - Server never sees plaintext passwords
  - Encryption key derived from your master password

- **Secure Authentication**: Email and password-based authentication with JWT tokens

- **Vault Management**:
  - Store: title, username, password, URL, and notes
  - Create, read, update, and delete vault items
  - Search and filter functionality
  - Show/hide password visibility

- **Copy to Clipboard**: One-click copy with auto-clear after 15 seconds

## Tech Stack

### Frontend
- Next.js 14 (App Router)
- TypeScript
- React
- CryptoJS for encryption
- Lucide React for icons

### Backend
- Node.js
- Express
- MongoDB with Mongoose
- JWT authentication
- bcryptjs for password hashing

## Prerequisites

- Node.js 18+ 
- MongoDB Atlas account (or local MongoDB instance)
- npm or yarn

## Setup Instructions

### 1. Backend Setup

```bash
cd Backend

# Install dependencies
npm install

# The .env file is already configured with:
# - MongoDB connection string
# - JWT secret
# - Port configuration

# Start the backend server
npm run dev
```

The backend will run on `http://localhost:5000`

### 2. Frontend Setup

```bash
cd Frontend

# Install dependencies
npm install

# The .env.local file is already configured
# It points to http://localhost:5000/api

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:3000`

## Usage

### 1. Sign Up
- Navigate to `http://localhost:3000`
- Click "Get Started" or "Sign Up"
- Enter your email and password
- Your encryption key will be derived from your password

### 2. Generate a Password
- After logging in, click "Add Item"
- Use the password generator to create a strong password
- Customize length and character types
- Click "Generate Password"

### 3. Save to Vault
- Fill in the form with:
  - Title (required)
  - Username (required)
  - Password (required)
  - URL (optional)
  - Notes (optional)
- Click "Save Item"
- Your data is encrypted before being sent to the server

### 4. Manage Vault Items
- **Search**: Use the search bar to filter items by title, username, or URL
- **View**: Click the eye icon to show/hide passwords
- **Copy**: Click the copy icon to copy username or password to clipboard (auto-clears in 15s)
- **Edit**: Click the edit icon to modify an item
- **Delete**: Click the trash icon to remove an item

## Security Features

### Client-Side Encryption
All sensitive vault data is encrypted on the client before transmission:

```typescript
// Encryption key is derived from user password
const encryptionKey = deriveKey(userPassword, email);

// Data is encrypted with AES-256
const { encryptedData, iv } = encryptData(vaultData, encryptionKey);

// Server only stores encrypted blobs
```

### What the Server Sees
When you inspect the database or network traffic, you'll only see:
- Encrypted data blobs (base64 encoded)
- Initialization vectors (IVs)
- No plaintext passwords or sensitive information

### Authentication
- Passwords are hashed with bcrypt (10 salt rounds) before storage
- JWT tokens for session management
- Tokens expire after 7 days

## Project Structure

```
PasswordGenerator/
├── Backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── middleware/
│   │   └── auth.js                # JWT authentication middleware
│   ├── models/
│   │   ├── User.js                # User schema
│   │   └── VaultItem.js           # Encrypted vault item schema
│   ├── routes/
│   │   ├── auth.js                # Auth endpoints (signup, login)
│   │   └── vault.js               # Vault CRUD endpoints
│   ├── .env                       # Environment variables
│   ├── server.js                  # Express server
│   └── package.json
│
└── Frontend/
    ├── app/
    │   ├── login/
    │   │   ├── page.tsx           # Login page
    │   │   └── Auth.module.css
    │   ├── signup/
    │   │   ├── page.tsx           # Signup page
    │   │   └── Auth.module.css
    │   ├── vault/
    │   │   ├── page.tsx           # Vault dashboard
    │   │   └── Vault.module.css
    │   ├── layout.tsx             # Root layout
    │   ├── page.tsx               # Home page
    │   ├── Home.module.css
    │   └── globals.css            # Global styles
    ├── components/
    │   ├── PasswordGenerator.tsx  # Password generator component
    │   └── PasswordGenerator.module.css
    ├── utils/
    │   ├── api.ts                 # API client with interceptors
    │   ├── auth.ts                # Auth utilities
    │   └── crypto.ts              # Encryption utilities
    ├── .env.local                 # Frontend environment variables
    ├── tsconfig.json
    ├── next.config.js
    └── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login user

### Vault (Protected)
- `GET /api/vault` - Get all vault items for logged-in user
- `POST /api/vault` - Create a new vault item
- `PUT /api/vault/:id` - Update a vault item
- `DELETE /api/vault/:id` - Delete a vault item

## Environment Variables

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## Testing

### Verify Client-Side Encryption

1. Sign up and create a vault item
2. Open MongoDB Compass or MongoDB Atlas
3. Navigate to the `vaultitems` collection
4. Observe that the `encryptedData` field contains only encrypted blobs
5. Check network requests in browser DevTools - POST/PUT requests only send encrypted data

### Test Password Generator

1. Open the Add Item modal
2. Adjust length slider (8-32 characters)
3. Toggle character type checkboxes
4. Click "Generate Password"
5. Verify password meets selected criteria
6. Test "Exclude look-alikes" option

### Test Copy to Clipboard

1. Create a vault item
2. Click copy icon next to username or password
3. Verify "Copied!" message appears
4. Paste to confirm it was copied
5. Wait 15 seconds and check if clipboard still contains the value

### Test Search/Filter

1. Create multiple vault items with different titles
2. Use search bar to filter by title, username, or URL
3. Verify results update instantly

## Production Deployment

### Backend Deployment (e.g., Heroku, Railway, Render)

1. Set environment variables in your hosting platform
2. Deploy the Backend folder
3. Update `FRONTEND_URL` in backend CORS settings

### Frontend Deployment (e.g., Vercel, Netlify)

1. Update `NEXT_PUBLIC_API_URL` to your backend URL
2. Deploy the Frontend folder
3. Ensure API calls use HTTPS in production

## Security Considerations

⚠️ **Important**: This is a demonstration project. For production use:

- Use HTTPS for all communications
- Implement rate limiting on API endpoints
- Add CSRF protection
- Implement 2FA/MFA
- Use a more secure key derivation function (PBKDF2 with higher iterations or Argon2)
- Add password strength requirements
- Implement session timeout
- Add audit logging
- Consider using hardware security keys
- Regular security audits

## License

MIT

## Author

Built as a demonstration of client-side encryption for secure password management.

