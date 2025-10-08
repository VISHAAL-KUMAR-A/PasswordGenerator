# Backend - Password Manager API

Backend API for the Password Manager application with MongoDB and JWT authentication.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start
```

## Environment Variables

Create a `.env` file with:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
```

## API Documentation

### Health Check
- `GET /api/health` - Check server status

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user

### Vault (Protected)
- `GET /api/vault` - Get all vault items
- `POST /api/vault` - Create vault item
- `PUT /api/vault/:id` - Update vault item
- `DELETE /api/vault/:id` - Delete vault item

## Database Schema

### User
- email (unique, required)
- password (hashed, required)
- createdAt

### VaultItem
- user (reference to User)
- encryptedData (encrypted blob)
- iv (initialization vector)
- createdAt
- updatedAt

## Security

- Passwords hashed with bcrypt
- JWT tokens for authentication
- Server only stores encrypted vault data
- CORS enabled for frontend

