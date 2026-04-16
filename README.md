# HNG DevOps Stage 1 - Personal API Deployment

![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white) ![Nginx](https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white) ![Nodejs](https://img.shields.io/badge/Nodejs-339933?style=for-the-badge&logo=node.js&logoColor=white) ![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white) ![AWS](https://img.shields.io/badge/AWS-FF9900?style=for-the-badge&logo=amazon-aws&logoColor=white)

A high-performance, containerized Personal API built for the HNG Internship DevOps Track. This project demonstrates a secure infrastructure-as-code approach, utilizing a multi-stage Docker build and an Nginx reverse proxy on AWS EC2.

---

## 🌐 Live Deployment
- **API Root:** [http://100.52.242.173](http://100.52.242.173)
- **Health Check:** [http://100.52.242.173/health](http://100.52.242.173/health)
- **Profile Endpoint:** [http://100.52.242.173/me](http://100.52.242.173/me)

---

## 🏗️ Architectural Plan
1.  **Application Layer:** Node.js Express API optimized for <500ms latency.
2.  **Containerization:** Multi-stage Docker build to minimize image size and maximize security.
3.  **Process Management:** Docker Compose with `restart: always` for service persistence and self-healing.
4.  **Network Security:** Strict `127.0.0.1` binding to prevent direct public access to the app port.
5.  **Reverse Proxy:** Nginx frontend for secure traffic routing and header management.

---

## 🧠 Design Reasoning & Tool Choices

### Cost & Performance
- **Alpine Linux:** Used as the base image to keep the footprint under 100MB, reducing storage costs and improving cold-start performance.
- **Multi-stage Build:** Separates build-time dependencies (like `npm install`) from the production runtime, resulting in a lean, fast-loading container.

### Security
- **Least Privilege:** The application runs under a non-root `node` user.
- **Port Masking:** The application port (3001) is not exposed to the public internet; only Nginx (Port 80) is accessible.

---

## 🛠️ Configuration Files

### 1. Dockerfile
*Optimized for security and size.*
```dockerfile
# Stage 1: Build dependencies
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
# Install only production dependencies
RUN npm ci --only=production

# Stage 2: Production runtime
FROM node:20-alpine
WORKDIR /app
# Set environment to production
ENV NODE_ENV=production
# Run as non-root user for security
USER node
# Copy artifacts from builder
COPY --chown=node:node --from=builder /app/node_modules ./node_modules
COPY --chown=node:node src ./src
COPY --chown=node:node package.json ./

EXPOSE 3001
CMD ["npm", "start"]
```

### 2. Docker Compose
*Ensures service persistence and isolation.*
```yaml
version: '3.8'
services:
  api:
    build: .
    container_name: devops_api
    restart: always # Persistence: Auto-restart on failure/reboot
    ports:
      - "127.0.0.1:3001:3001" # Security: Bind to localhost only
    environment:
      - NODE_ENV=production
      - PORT=3001
```

### 3. Nginx Configuration
*Located at /etc/nginx/sites-available/default*
```nginx
server {
    listen 80;
    server_name 100.52.242.173;

    location / {
        # Proxy traffic to the Docker container
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        
        # Ensure fast response times are maintained
        proxy_read_timeout 60s;
        proxy_connect_timeout 60s;
    }
}
```

---

## 📖 API Documentation

### 1. Root Endpoint (`GET /`)
- **Response:** `200 OK`
- **Body:** `{"message": "API is running"}`

### 2. Health Check (`GET /health`)
- **Response:** `200 OK`
- **Body:** `{"message": "healthy"}`

### 3. Profile Endpoint (`GET /me`)
- **Response:** `200 OK`
- **Body:**
  ```json
  {
    "name": "Ibraheem Bello",
    "email": "belloibrahimolawale@gmail.com",
    "github": "https://github.com/ibraheembello"
  }
  ```

---

## 🚀 Runbook: Setup, Deployment & Teardown

### Local Setup
```bash
# Clone the repository
git clone https://github.com/ibraheembello/hng-devops-stage1.git
cd hng-devops-stage1

# Run with Docker Compose
docker-compose up -d --build
```

### Server Deployment (Ubuntu/EC2)
1. **Prepare Server:**
   ```bash
   sudo apt update && sudo apt install -y docker.io docker-compose nginx
   ```
2. **Deploy Application:**
   ```bash
   sudo docker-compose up -d --build
   ```
3. **Configure Nginx:**
   Update the Nginx default config with the block provided above, then restart:
   ```bash
   sudo systemctl restart nginx
   ```

### Verification
```bash
# Check container status
docker ps

# Test endpoints and latency
curl -w "\nTime: %{time_total}s\n" http://100.52.242.173/me
```

### Teardown
```bash
# Stop and remove containers/images
docker-compose down --rmi all
```

---

## 👤 Author
- **Name:** Ibraheem Bello
- **GitHub:** [@ibraheembello](https://github.com/ibraheembello)
- **HNG Stage:** 1 (DevOps Track)
