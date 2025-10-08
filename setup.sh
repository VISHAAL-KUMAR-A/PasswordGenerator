#!/bin/bash

echo "=========================================="
echo "Password Manager - Setup Script"
echo "=========================================="
echo ""

echo "[1/4] Installing Backend dependencies..."
cd Backend
npm install
if [ $? -ne 0 ]; then
    echo "Failed to install backend dependencies"
    exit 1
fi

echo ""
echo "[2/4] Installing Frontend dependencies..."
cd ../Frontend
npm install
if [ $? -ne 0 ]; then
    echo "Failed to install frontend dependencies"
    exit 1
fi

echo ""
echo "=========================================="
echo "Installation Complete!"
echo "=========================================="
echo ""
echo "To start the application:"
echo ""
echo "1. Backend: cd Backend && npm run dev"
echo "2. Frontend: cd Frontend && npm run dev"
echo ""
echo "Backend will run on: http://localhost:5000"
echo "Frontend will run on: http://localhost:3000"
echo ""

