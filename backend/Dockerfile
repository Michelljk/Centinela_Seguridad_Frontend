FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY src ./src
COPY test ./test
EXPOSE 3001
USER node
CMD ["node", "src/server.js"]
