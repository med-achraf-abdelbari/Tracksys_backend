#!/bin/bash

echo "🚀 Starting Traksys Backend Setup..."

# Check if MongoDB is running
if ! pgrep mongod > /dev/null; then
    echo "⚠️  MongoDB is not running. Please start MongoDB first:"
    echo "   - On macOS with Homebrew: brew services start mongodb-community"
    echo "   - On Ubuntu: sudo systemctl start mongod"
    echo "   - Or start MongoDB manually: mongod"
    echo ""
    read -p "Press Enter once MongoDB is running..."
fi

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env file created. Please update it with your configuration."
    echo ""
fi

# Create upload directories
echo "📁 Creating upload directories..."
mkdir -p uploads/temp
mkdir -p uploads/designs
mkdir -p uploads/pictures

# Install dependencies if node_modules doesn't exist
if [ ! -d node_modules ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo "🎯 Setup complete! Starting development server..."
echo ""
echo "🌐 The application will be available at:"
echo "   - API: http://localhost:3000"
echo "   - Documentation: http://localhost:3000/api/docs"
echo ""
echo "📚 To get started:"
echo "   1. Make sure MongoDB is running"
echo "   2. Update your .env file with proper configuration"
echo "   3. Use the API documentation at /api/docs to explore endpoints"
echo ""

# Start the development server
npm run start:dev
