FROM node:22-slim

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy NestJS config and source, then build dist/main.js
COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY src ./src
RUN npm run build

# Copy TypeORM CLI data-source config after build for runtime migrations
COPY data-source.ts ./

EXPOSE 8085

# Run pending TypeORM migrations, then start the production server
CMD ["sh", "-c", "npm run db:migration:run && npm run start:prod"]
