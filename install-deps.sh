#!/bin/bash

echo "Installing NestJS dependencies..."

# Install all dependencies
npm install

# Install additional dependencies if needed
npm install @nestjs/swagger swagger-ui-express

echo "Dependencies installed successfully!"
echo "To start the development server, run: npm run start:dev"
