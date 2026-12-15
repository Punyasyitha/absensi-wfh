# ---- Tahap 1: build aplikasi React menjadi file statis ----
FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Alamat API ikut "ditanam" saat build (aturan Vite untuk variabel VITE_*)
ARG VITE_AUTH_URL=http://localhost:3001
ARG VITE_ATTENDANCE_URL=http://localhost:3002
ENV VITE_AUTH_URL=$VITE_AUTH_URL \
    VITE_ATTENDANCE_URL=$VITE_ATTENDANCE_URL
RUN npm run build

# ---- Tahap 2: sajikan dengan nginx ----
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
