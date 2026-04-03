# JU Bus Tracker - Full-Stack Upgrade TODO

## Phase 1: Resolve Conflicts & Setup
- [ ] Resolve Home.tsx conflict (keep bus tracker UI, add auth integration)
- [ ] Run `pnpm db:push` to sync database schema
- [ ] Verify dev server starts without errors
- [ ] Test OAuth login flow

## Phase 2: Database Schema & File Storage
- [ ] Create `documents` table for storing file metadata
- [ ] Create `bus_schedules` table for managing uploaded schedules
- [ ] Create `user_files` table for user-uploaded documents
- [ ] Add relationships between tables
- [ ] Push migrations with `pnpm db:push`

## Phase 3: Backend API Endpoints
- [ ] Create file upload endpoint (POST /api/trpc/files.upload)
- [ ] Create file list endpoint (GET /api/trpc/files.list)
- [ ] Create file delete endpoint (DELETE /api/trpc/files.delete)
- [ ] Create bus schedule upload endpoint
- [ ] Create bus schedule fetch endpoint
- [ ] Implement S3 storage integration

## Phase 4: Frontend UI Components
- [ ] Create FileUploadDialog component
- [ ] Create FileManager page
- [ ] Create BusScheduleManager page
- [ ] Add file upload to Home page
- [ ] Create document viewer component
- [ ] Add download functionality

## Phase 5: Integration & Testing
- [ ] Test file uploads to S3
- [ ] Test file downloads
- [ ] Test file deletion
- [ ] Test bus schedule updates
- [ ] Verify offline functionality still works
- [ ] Test with different file types

## Phase 6: Deployment
- [ ] Create checkpoint
- [ ] Deploy to production
- [ ] Test all features on live site
