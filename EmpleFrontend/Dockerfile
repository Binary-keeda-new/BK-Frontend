# Stage 1: Install dependencies
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package manifests and lockfile
COPY package.json package-lock.json ./
# npm ci runs a postinstall script that copies the Monaco editor assets
COPY scripts ./scripts
RUN npm ci

# Stage 2: Rebuild the source code only when needed
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Use the Monaco assets that match the installed package
COPY --from=deps /app/public/monaco-editor ./public/monaco-editor

# Declare build-time arguments
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_API_BASE_URL
ARG NEXT_PUBLIC_DESCOPE_PROJECT_ID
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_BASE_URL

# Set build-time environment variables (Required for Next.js client-side bundle)
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL
ENV NEXT_PUBLIC_DESCOPE_PROJECT_ID=$NEXT_PUBLIC_DESCOPE_PROJECT_ID

# Run build command
RUN npm run build

# Stage 3: Production image, copy all the files and run next
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# Copy built standalone artifacts and static assets
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

# Set host and port configurations
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
EXPOSE 3000

# Start Next.js server using the standalone node server
CMD ["node", "server.js"]
