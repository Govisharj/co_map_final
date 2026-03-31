# Command Reference

## 🚀 Quick Commands

### Initial Setup

```bash
# Install all dependencies
cd server && npm install && cd ../client && npm install

# Seed database with initial data
cd server && npm run seed

# Start everything (run in separate terminals)
cd server && npm start
cd client && npm start
```

### Development

```bash
# Start backend (development mode with auto-reload)
cd server
npm run dev

# Start frontend
cd client
npm start

# Seed/Reset database
cd server
npm run seed
```

### MongoDB Commands

```bash
# Start MongoDB
# Windows
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Stop MongoDB
# Windows
net stop MongoDB

# macOS
brew services stop mongodb-community

# Linux
sudo systemctl stop mongod

# Check MongoDB status
# Windows
sc query MongoDB

# macOS/Linux
sudo systemctl status mongod
```

### Database Operations

```bash
# Connect to MongoDB shell
mongosh

# Use the database
use curriculum_mapping

# View collections
show collections

# View teachers
db.teachers.find().pretty()

# View regulations
db.regulations.find().pretty()

# View subjects
db.subjects.find().pretty()

# Clear a collection
db.teachers.deleteMany({})

# Drop database (careful!)
db.dropDatabase()
```

### Port Management

```bash
# Check what's using a port
# Windows
netstat -ano | findstr :3000
netstat -ano | findstr :5000

# macOS/Linux
lsof -ti:3000
lsof -ti:5000

# Kill process on port
# Windows
taskkill /PID <PID> /F

# macOS/Linux
kill -9 <PID>
# or
lsof -ti:3000 | xargs kill -9
```

### Git Commands

```bash
# Initialize repository
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Smart Curriculum Mapping System"

# Add remote
git remote add origin <your-repo-url>

# Push to GitHub
git push -u origin main

# Create .gitignore (already created)
# Ensure .env files are not committed
```

### NPM Commands

```bash
# Install specific package
npm install <package-name>

# Install dev dependency
npm install --save-dev <package-name>

# Update packages
npm update

# Check for outdated packages
npm outdated

# Audit security
npm audit

# Fix security issues
npm audit fix

# Clean install (delete node_modules and reinstall)
rm -rf node_modules package-lock.json
npm install
```

### Production Build

```bash
# Build React app for production
cd client
npm run build

# The build folder will contain optimized production files
# Deploy the build folder to your hosting service
```

### Testing API with cURL

```bash
# Test server is running
curl http://localhost:5000

# Login
curl -X POST http://localhost:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@college.edu","password":"admin123"}'

# Get regulations (replace TOKEN with actual JWT)
curl http://localhost:5000/api/regulations \
  -H "Authorization: Bearer TOKEN"

# Create subject
curl -X POST http://localhost:5000/api/create-subject \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "college": "ABC College",
    "department": "Computer Science",
    "regulation": "R2023",
    "semester": 1,
    "yearLevel": 1,
    "academicYear": "2024-2025",
    "subjectCode": "CS101",
    "subjectName": "Programming Fundamentals",
    "credits": 4,
    "subjectType": "Theory",
    "threshold": 50
  }'
```

### Environment Variables

```bash
# View environment variables
# Windows
echo %MONGO_URI%

# macOS/Linux
echo $MONGO_URI

# Set environment variable temporarily
# Windows
set MONGO_URI=mongodb://localhost:27017/curriculum_mapping

# macOS/Linux
export MONGO_URI=mongodb://localhost:27017/curriculum_mapping
```

### Logs and Debugging

```bash
# View server logs (if using PM2)
pm2 logs

# View specific app logs
pm2 logs curriculum-api

# Clear logs
pm2 flush

# Monitor server
pm2 monit

# View Node.js version
node --version

# View npm version
npm --version

# View MongoDB version
mongod --version
```

### Backup and Restore

```bash
# Backup MongoDB database
mongodump --db curriculum_mapping --out ./backup

# Restore MongoDB database
mongorestore --db curriculum_mapping ./backup/curriculum_mapping

# Export collection to JSON
mongoexport --db curriculum_mapping --collection subjects --out subjects.json

# Import collection from JSON
mongoimport --db curriculum_mapping --collection subjects --file subjects.json
```

### Docker Commands (if using Docker)

```bash
# Build and start containers
docker-compose up -d

# Stop containers
docker-compose down

# View logs
docker-compose logs -f

# Rebuild containers
docker-compose up -d --build

# Remove all containers and volumes
docker-compose down -v
```

### Useful Shortcuts

```bash
# Clear terminal
# Windows
cls

# macOS/Linux
clear

# Stop running process
Ctrl + C

# Exit MongoDB shell
exit

# Exit Node REPL
.exit
```

## 📝 Common Tasks

### Add a New Admin User

```bash
# 1. Connect to MongoDB
mongosh

# 2. Use database
use curriculum_mapping

# 3. Insert new admin (password will need to be hashed)
# Better to use the register API endpoint or seed script
```

### Reset Admin Password

```bash
# Run seed script again
cd server
npm run seed

# Or manually update in MongoDB
mongosh
use curriculum_mapping
db.teachers.updateOne(
  { email: "admin@college.edu" },
  { $set: { password: "<hashed-password>" } }
)
```

### View All API Endpoints

```bash
# In server.js, add this to see all routes:
app._router.stack.forEach(function(r){
  if (r.route && r.route.path){
    console.log(r.route.path)
  }
})
```

### Check Server Health

```bash
# Simple health check
curl http://localhost:5000

# Should return:
# {
#   "message": "Smart Curriculum Mapping System API",
#   "version": "1.0.0",
#   "status": "running"
# }
```

## 🆘 Troubleshooting Commands

### MongoDB Connection Issues

```bash
# Check if MongoDB is running
# Windows
sc query MongoDB

# macOS/Linux
sudo systemctl status mongod

# Check MongoDB logs
# Windows
type "C:\Program Files\MongoDB\Server\<version>\log\mongod.log"

# macOS/Linux
tail -f /var/log/mongodb/mongod.log
```

### Port Already in Use

```bash
# Find and kill process
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

### Clear Browser Cache

```bash
# Chrome DevTools
Ctrl + Shift + Delete (Windows/Linux)
Cmd + Shift + Delete (macOS)

# Or in DevTools Console:
localStorage.clear()
sessionStorage.clear()
```

### Reinstall Dependencies

```bash
# Server
cd server
rm -rf node_modules package-lock.json
npm install

# Client
cd client
rm -rf node_modules package-lock.json
npm install
```

## 📚 Documentation Commands

```bash
# Generate API documentation (if using tools like Swagger)
npm install -g swagger-jsdoc swagger-ui-express

# View package documentation
npm docs <package-name>

# View package repository
npm repo <package-name>
```

## 🎯 Quick Reference

| Task | Command |
|------|---------|
| Start backend | `cd server && npm start` |
| Start frontend | `cd client && npm start` |
| Seed database | `cd server && npm run seed` |
| Build for production | `cd client && npm run build` |
| View MongoDB data | `mongosh` then `use curriculum_mapping` |
| Check port usage | `netstat -ano \| findstr :5000` (Windows) |
| Kill process | `taskkill /PID <PID> /F` (Windows) |
| Clear npm cache | `npm cache clean --force` |
| Update all packages | `npm update` |

---

**Tip:** Keep this file handy for quick reference during development!
