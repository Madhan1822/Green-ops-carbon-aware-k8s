FROM node:18-alpine

WORKDIR /app

# Install curl
RUN apk add --no-cache curl

# Install kubectl
RUN curl -LO "https://dl.k8s.io/release/v1.32.2/bin/linux/amd64/kubectl" \
    && install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl \
    && rm kubectl

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source
COPY . .

CMD ["node", "arbitrator.js"]