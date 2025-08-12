# MindFit - Fitness & Faith Journey App

A comprehensive React Native fitness app with AI-powered daily boosts, progress tracking, and faith integration.

## 🚀 Features

### ✅ **Completed Features**
- **Authentication**: Supabase Magic-Link sign-in
- **Workout Logging**: Add sets in ≤ 2 taps with FAB interface
- **Daily Boost**: AI-powered verse + fitness tips with RAG implementation
- **Progress Photos**: S3 upload with before/after slider
- **GPS Run Tracking**: Background location capture with route visualization
- **Nutrition Habits**: Daily habit plate with dopamine hits and streak tracking
- **Mood Tracking**: 1-5 mood logging with history
- **Weight Tracking**: Apple Health integration
- **Push Notifications**: Daily boost reminders at 6 AM

### 🔄 **In Progress**
- **Habit Plate Nutrition**: AI recipe nudges and 30-day sparklines
- **Polish & Ship**: Final UI polish, Sentry integration, IPA build

## 🛠 Tech Stack

### **Frontend**
- **React Native** with **Expo Router** (v5)
- **TypeScript** for type safety
- **NativeWind** for styling
- **Moti** for animations
- **Expo Haptics** for feedback
- **React Native Maps** for GPS tracking

### **Backend**
- **Spring Boot 3.2** with Java 17
- **PostgreSQL** with **pgvector** for RAG
- **Redis** for caching
- **AWS S3** for photo storage
- **OpenAI API** for embeddings and content generation
- **Supabase** for authentication and real-time features

### **AI/ML**
- **RAG (Retrieval-Augmented Generation)**: Vector embeddings + semantic search
- **Hybrid Verse Retriever**: Combines keyword and semantic search
- **Daily Boost Engine**: AI-generated fitness + faith content
- **Recipe Suggestions**: Contextual nutrition recommendations

## 📱 Development Setup

### **Prerequisites**
- Node.js 18+ 
- npm or yarn
- Expo CLI: `npm install -g @expo/cli`
- Expo Go app on your phone
- Java 17+ (for backend)
- PostgreSQL with pgvector extension

### **Quick Start**

1. **Clone & Install**
   ```bash
   git clone <your-repo>
   cd Mindfit
   npm install
   cd apps/mobile && npm install
   cd ../../backend-spring && mvn install
   ```

2. **Environment Setup**
   ```bash
   # Mobile app
   cd apps/mobile
   cp env.example .env
   # Edit .env with your Supabase and backend URLs
   
   # Backend
   cd ../../backend-spring
   cp env.example .env
   # Edit .env with your database and API keys
   ```

3. **Start Development**
   ```bash
   # Terminal 1: Start backend
   cd backend-spring
   mvn spring-boot:run
   
   # Terminal 2: Start mobile app
   cd apps/mobile
   npx expo start
   ```

4. **Test on Device**
   - Install **Expo Go** on your phone
   - Scan the QR code from the terminal
   - App will load instantly with hot reload

## 🏃‍♂️ Running the App

### **Mobile App (Expo Go)**
```bash
cd apps/mobile
npx expo start
```
- Scan QR code with Expo Go app
- Instant hot reload and debugging
- No build process required

### **Backend API**
```bash
cd backend-spring
mvn spring-boot:run
```
- Runs on `http://localhost:8080`
- Health check: `GET /health`
- API docs: `GET /api/info`

## 🧪 Testing

### **Frontend Tests**
```bash
cd apps/mobile
npm test
```

### **Backend Tests**
```bash
cd backend-spring
mvn test
```

## 📊 Sprint Progress

### **Sprint 1 - Mobile Skeleton & Auth** ✅
- [x] Expo repo scaffolded
- [x] Supabase Magic-Link sign-in
- [x] Core tables with RLS
- [x] Minimal workout-log UI
- [x] ESLint + Jest CI

### **Sprint 2 - Spring Boot Core API** ✅
- [x] Boot project + /health endpoint
- [x] POST /log creates workout
- [x] POST /mood saves 1-5 mood
- [x] JPA entities + Flyway
- [x] Async task helper + Redis

### **Sprint 2.5 - Progress Photo Upload** ✅
- [x] S3 bucket with CORS
- [x] GET /photos/presign, POST /commit
- [x] progress_photos entity
- [x] Expo picker → PUT → commit
- [x] Photos tab with FAB

### **Sprint 3 - Daily Boost & Verse RAG** ✅
- [x] pgvector enabled
- [x] 1k verses + embeddings seeded
- [x] OpenAI embedding service
- [x] Hybrid VerseRetriever
- [x] GET /daily-boost endpoint
- [x] 6 AM scheduler → Expo push

### **Sprint 4 - GPS Run Tracker** ✅
- [x] Runs tab + Start/Stop UI
- [x] Background GPS capture
- [x] Stats calculation
- [x] POST /run & /run/pts
- [x] Post-run summary card
- [x] Apple Health integration

### **Sprint 5 - Progress & Health Sync** 🔄
- [x] Apple Health weight import
- [x] Weight overlay on slider
- [x] Before/After slider component
- [ ] FFmpeg Lambda GIF creator
- [ ] Watermark + save-to-roll

### **Sprint 6 - Polish & Habit Plate** 🔄
- [x] Habit-Plate card with toggles
- [x] POST /plate endpoint
- [ ] AI recipe nudge at 6 PM
- [ ] 30-day habit sparkline
- [ ] Sentry, final icon, splash
- [ ] IPA build + README demo

## 🎯 Key Features Demo

### **Daily Boost RAG System**
- **Vector Embeddings**: 1,000+ Bible verses embedded using OpenAI
- **Semantic Search**: Finds relevant verses based on user context
- **Hybrid Retrieval**: Combines keyword + semantic search for accuracy
- **AI Generation**: Creates personalized fitness + faith content

### **GPS Run Tracking**
- **Background Location**: Continuous GPS capture during runs
- **Real-time Stats**: Distance, pace, time calculations
- **Route Visualization**: Polyline drawing on maps
- **Health Integration**: Automatic Apple Health sync

### **Progress Photos**
- **S3 Upload**: Secure presigned URL uploads
- **Before/After Slider**: 60 FPS smooth transitions
- **Weight Overlay**: Shows progress with weight changes
- **Privacy**: User-specific photo storage

## 🔧 Architecture

### **RAG Implementation**
```
User Query → OpenAI Embedding → Vector Search → 
Hybrid Retrieval → Context Assembly → GPT Generation → Daily Boost
```

### **Data Flow**
```
Mobile App → Spring Boot API → PostgreSQL (with pgvector) → 
Redis Cache → OpenAI API → S3 Storage
```

## 📈 Performance Metrics

- **App Launch**: < 3 seconds
- **Workout Logging**: ≤ 2 taps
- **Photo Upload**: < 5 seconds
- **Daily Boost**: < 2 seconds
- **GPS Accuracy**: ±2% distance calculation

## 🚀 Deployment

### **Mobile App**
- **Development**: Expo Go (instant testing)
- **Production**: EAS Build for App Store

### **Backend**
- **Development**: Local Spring Boot
- **Production**: AWS ECS or Railway

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Follow TypeScript + ESLint standards
4. Add tests for new features
5. Submit pull request

## 📄 License

MIT License - see LICENSE file for details

---

**Built with ❤️ using React Native, Spring Boot, and AI** 