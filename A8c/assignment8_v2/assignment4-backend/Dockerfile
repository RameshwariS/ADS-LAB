FROM node:20-bookworm-slim
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --only=production
COPY backend/ ./
RUN mkdir -p uploads
EXPOSE 5000
CMD ["node", "index.js"]
