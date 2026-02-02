# Resume & Career Development Platform

A comprehensive web application built with Next.js that helps students manage their resumes, practice interviews, track internships and placements, and receive AI-powered career feedback.

## Features

### For Students
- **Resume Management**
  - Create, edit, and manage multiple resumes
  - AI-powered resume analysis with ATS (Applicant Tracking System) scoring
  - Real-time feedback on formatting, keywords, and content
  - Resume import/export capabilities

- **Interview Practice**
  - AI-powered mock interviews
  - Practice-specific role-based questions
  - Real-time feedback and performance metrics
  - Interview session history and tracking

- **Career Tracking**
  - Track internship applications and status
  - Monitor placement opportunities
  - Manage certifications and skills
  - Build and showcase projects
  - View personalized notifications

- **Profile Management**
  - Maintain detailed student profile
  - Skills management with categorization
  - Experience and education tracking
  - Project portfolio management

### For Administrators
- **Dashboard Overview**
  - View all students and their progress
  - Monitor internship and placement statistics
  - Track system reports and analytics

- **Content Management**
  - Manage internship listings
  - Create placement opportunities
  - View and respond to student notifications
  - Generate reports

## Tech Stack

### Frontend
- **Framework**: Next.js 16 (with Turbopack)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + PostCSS
- **UI Components**: Radix UI + shadcn/ui
- **State Management**: React Hooks

### Backend
- **Runtime**: Node.js (via Next.js API Routes)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **AI Integration**: Google Generative AI (Gemini 2.0 Flash)

### Additional Tools
- **Package Manager**: npm / pnpm
- **Build Tool**: Turbopack (Next.js 16)
- **Form Validation**: Zod
- **HTTP Client**: Fetch API

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or pnpm package manager
- Google Generative AI API Key (get from [ai.google.dev](https://ai.google.dev))
- Supabase account and project

## Screenshots

### Landing Page
<div style="display: flex; gap: 10px; margin: 20px 0;">
  <img src="https://i.postimg.cc/V6vWQwWS/image.png" alt="Landing Page 1" width="45%">
  <img src="https://i.postimg.cc/ncJTryH3/image.png" alt="Landing Page 2" width="45%">
</div>

### Authentication Pages
<div style="display: flex; gap: 10px; margin: 20px 0;">
  <img src="https://i.postimg.cc/3w42n18k/image.png" alt="Sign Up Page" width="45%" title="Sign Up Page">
  <img src="https://i.postimg.cc/brzDc9hs/image.png" alt="Sign In Page" width="45%" title="Sign In Page">
</div>

### Student Dashboard
![Dashboard](https://i.postimg.cc/0jB8WY2S/image.png)

### Student Profile
![Profile](https://i.postimg.cc/pTvYr8vy/image.png)

### Resume Management & Analysis
<div style="display: flex; gap: 10px; margin: 20px 0;">
  <img src="https://i.postimg.cc/ryrMMrmz/image.png" alt="Resume Management" width="45%">
  <img src="https://i.postimg.cc/CxM3BBFs/image.png" alt="Resume Analysis" width="45%">
</div>

### Interview Practice
![Interview Page](https://i.postimg.cc/7hDBFdht/image.png)

## Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd <project-directory>
```

2. **Install dependencies**
```bash
npm install
# or
pnpm install
```

3. **Set up environment variables**

Create a `.env.local` file in the project root:
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Google Generative AI
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key
```

### Running the Development Server

```bash
npm run dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Building for Production

```bash
npm run build
npm run start
# or
pnpm build
pnpm start
```

## Project Structure

```
app/
├── api/                      # API Routes
│   ├── interview/
│   │   ├── chat/            # Interview chat endpoint
│   │   └── feedback/        # Interview feedback endpoint
│   └── resume/
│       ├── analyze/         # Resume analysis with AI
│       └── generate/        # Resume generation endpoint
├── auth/                     # Authentication pages
│   ├── login/
│   ├── sign-up/
│   ├── callback/
│   └── error/
├── admin/                    # Admin dashboard
│   ├── internships/
│   ├── placements/
│   ├── reports/
│   ├── students/
│   └── notifications/
├── student/                  # Student dashboard
│   ├── resume/              # Resume management
│   ├── interview/           # Interview practice
│   ├── internships/         # Internship tracking
│   ├── placements/          # Placement tracking
│   ├── profile/             # Student profile
│   ├── projects/            # Project portfolio
│   ├── skills/              # Skills management
│   ├── certifications/      # Certifications
│   ├── experience/          # Experience tracking
│   └── notifications/       # User notifications
└── globals.css             # Global styles

components/
├── ui/                      # Reusable UI components
│   ├── button.tsx
│   ├── card.tsx
│   ├── dialog.tsx
│   ├── form.tsx
│   ├── input.tsx
│   ├── table.tsx
│   └── ... (more components)
├── admin/                   # Admin-specific components
│   └── sidebar.tsx
├── student/                 # Student-specific components
│   └── sidebar.tsx
└── theme-provider.tsx       # Theme configuration

lib/
├── utils.ts                 # Utility functions
├── actions/
│   └── auth.ts              # Authentication actions
└── supabase/
    ├── client.ts            # Client-side Supabase
    ├── server.ts            # Server-side Supabase
    └── proxy.ts             # Middleware proxy

hooks/
├── use-toast.ts             # Toast notifications hook
└── use-mobile.ts            # Mobile detection hook

public/                       # Static assets
scripts/                      # Database scripts
styles/                       # Global stylesheets
```

## Key Features Implementation

### Resume Analysis
The resume analysis feature leverages Google Gemini AI to provide:
- **ATS Score** (0-100): Compatibility score with applicant tracking systems
- **Overall Assessment**: Summary of resume quality
- **Strengths & Weaknesses**: Detailed feedback on strengths and areas for improvement
- **Skill Gaps**: Missing skills for target roles
- **Keyword Suggestions**: ATS-optimized keywords to add
- **Action Verbs**: Recommended power verbs for bullet points
- **Formatting Issues**: Structure and formatting recommendations
- **Content Improvements**: Section-specific enhancement suggestions

### Interview Practice
- Real-time AI-powered interview simulation
- Role-specific and skill-based question practice
- Instant feedback on responses
- Performance metrics and historical tracking

### Authentication
- Email/password authentication via Supabase
- OAuth support
- Protected routes and role-based access control (Student/Admin)

## API Endpoints

### Resume
- `POST /api/resume/analyze` - Analyze resume with AI
- `POST /api/resume/generate` - Generate resume suggestions

### Interview
- `POST /api/interview/chat` - Chat with AI interviewer
- `POST /api/interview/feedback` - Get interview feedback

## Configuration Files

- `tsconfig.json` - TypeScript configuration
- `next.config.mjs` - Next.js configuration
- `tailwind.config.js` - Tailwind CSS configuration
- `postcss.config.mjs` - PostCSS configuration
- `components.json` - Component library configuration

## Development Notes

- The project uses Next.js 16 with Turbopack for fast builds
- All sensitive API keys should be stored in `.env.local`
- The application uses Supabase for real-time database operations
- Google Gemini AI is used for intelligent resume analysis and interview feedback

## Troubleshooting

### API Quota Exceeded
If you see "You exceeded your current quota" error:
1. Check your Google AI API usage at [ai.google.dev/rate-limit](https://ai.google.dev/rate-limit)
2. Upgrade to a paid plan for higher quota limits
3. The application has a fallback mock analysis feature if API quota is exceeded

### Database Connection Issues
- Verify Supabase credentials in `.env.local`
- Check Supabase project status
- Ensure database migrations are up to date

### Build Errors
```bash
# Clear build cache and rebuild
rm -rf .next
npm run build
```

## Performance Optimization

- Uses Turbopack for fast development builds
- Next.js image optimization
- API response caching where applicable
- Component-level code splitting
- Lazy loading for heavy components

## Future Enhancements

- [ ] Mock interview recordings and playback
- [ ] Resume template library
- [ ] Integration with job boards
- [ ] Advanced analytics dashboard
- [ ] Mobile app version
- [ ] Collaborative resume editing

## License

This project is part of the career development platform system.

## Support

For issues, feature requests, or questions, please contact the development team or create an issue in the project repository.

---

**Last Updated**: February 2, 2026  
**Next.js Version**: 16.0.10  
**Node Version**: 18+
