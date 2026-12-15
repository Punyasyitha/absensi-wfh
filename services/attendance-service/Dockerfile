# ---- Tahap 1: build (butuh devDependencies untuk kompilasi TypeScript) ----
FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---- Tahap 2: runtime (hanya dependencies produksi + hasil build) ----
FROM node:22-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
# Folder upload dibuat dengan pemilik "node" agar volume Docker bisa ditulis tanpa root
RUN mkdir -p /app/uploads && chown -R node:node /app/uploads
USER node
EXPOSE 3002
CMD ["node", "dist/main"]
