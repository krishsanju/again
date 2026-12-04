# Stage 1: Build Vite React application
FROM node:22-slim AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_API_URL=http://localhost:8085
ENV VITE_API_URL=${VITE_API_URL}

RUN npm run build

# Stage 2: Serve static files and reverse-proxy API/WebSockets with Nginx
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

