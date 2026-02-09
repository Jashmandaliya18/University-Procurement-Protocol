# Use official Node.js image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application source
COPY . .

# Generate Prisma Client
# We provide a dummy DATABASE_URL because prisma generate needs it to validate the schema,
# but it doesn't actually connect to the DB during generation.
RUN DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy" npx prisma generate

# Expose the API port
EXPOSE 3334

# Start the server
CMD ["npm", "start"]
