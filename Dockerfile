# Build Stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# Production Stage
FROM node:20-alpine
WORKDIR /app
# Run as a non-root user for security
USER node
COPY --chown=node:node --from=builder /app/node_modules ./node_modules
COPY --chown=node:node src ./src
COPY --chown=node:node package.json ./

# We expose the new port we chose earlier!
EXPOSE 3001
CMD ["npm", "start"]