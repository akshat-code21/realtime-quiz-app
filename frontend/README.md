# Quiz Pro - Frontend

A modern, real-time quiz application frontend built with React, TypeScript, Tailwind CSS, and shadcn/ui components.

## Features

- 🎨 **Modern Dark-First Design** - Premium 2026 SaaS aesthetic with complete light mode support
- 📊 **Multiple Question Types** - MCQ, Polls, and Word Clouds
- 🎯 **Real-time Results** - Live result visualization with smooth animations
- 👥 **Dual User Roles** - Separate interfaces for hosts and participants
- 🌙 **Full Theme Support** - Complete light/dark mode with persistent preferences
- 📱 **Responsive Design** - Mobile-first approach for all screen sizes
- ⚡ **Production Ready** - TypeScript strict mode, clean architecture, proper typing

## Tech Stack

- **React 18.3** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS 3.4** - Styling with dark mode
- **shadcn/ui** - High-quality UI components
- **React Router v6** - Client-side routing
- **Lucide React** - Modern icons
- **Vite** - Fast build tool
- **Bun** - Package manager and runtime

## Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ui/             # Base UI components (Button, Card, Input, etc.)
│   │   ├── Layout.tsx      # Main layout wrapper
│   │   ├── Navbar.tsx      # Navigation bar
│   │   ├── QuizCard.tsx    # Quiz display card
│   │   ├── MCQQuestion.tsx # Multiple choice question
│   │   ├── PollQuestion.tsx # Poll question
│   │   ├── WordCloudQuestion.tsx # Word cloud question
│   │   └── ResultsChart.tsx # Results visualization
│   ├── pages/              # Page components
│   │   ├── Home.tsx        # Landing page
│   │   ├── host/
│   │   │   ├── Dashboard.tsx # Host quiz management
│   │   │   └── Quiz.tsx    # Host quiz view
│   │   └── participant/
│   │       ├── Join.tsx    # Join quiz screen
│   │       └── Quiz.tsx    # Participant quiz view
│   ├── context/            # React Context
│   │   └── ThemeContext.tsx # Theme management
│   ├── data/               # Mock data
│   │   └── mockData.ts     # Sample quizzes and results
│   ├── types/              # TypeScript types
│   │   └── index.ts        # Type definitions
│   ├── lib/                # Utilities
│   │   └── utils.ts        # Helper functions
│   ├── App.tsx             # Main app component
│   ├── main.tsx            # Entry point
│   └── index.css           # Global styles
├── tailwind.config.ts      # Tailwind configuration
├── vite.config.ts          # Vite configuration
├── postcss.config.js       # PostCSS configuration
├── tsconfig.json           # TypeScript configuration
├── package.json            # Dependencies
└── index.html              # HTML template
```

## Installation

### Prerequisites
- Bun runtime (recommended) or Node.js 18+

### Setup Steps

1. **Install dependencies**
```bash
cd frontend
bun install
# or with npm/yarn
npm install
yarn install
```

2. **Start development server**
```bash
bun run dev
# or
npm run dev
```

The app will open at `http://localhost:5173`

3. **Build for production**
```bash
bun run build
# or
npm run build
```

4. **Preview production build**
```bash
bun run preview
# or
npm run preview
```

## Key Features

### Theme System
- **Dark Mode First** - Deep charcoal backgrounds (#0f0f12) with soft contrast
- **Light Mode** - Clean white backgrounds
- **Persistent** - Theme preference saved to localStorage
- **Tailwind Dark** - Uses class-based dark mode (`dark:` prefix)

### User Roles

**Host (Admin)**
- Create and manage quizzes
- Launch quizzes and go live
- View live participant count
- Display real-time results
- Navigate between questions

**Participant**
- Join quizzes with code
- Answer questions (MCQ, Poll, Word Cloud)
- View progress
- Submit completed quiz

### Question Types

1. **MCQ (Multiple Choice)**
   - Single correct answer
   - Visual feedback on selection
   - Results shown after submission

2. **Poll**
   - Opinion-based questions
   - Visual percentage bars
   - Live result updates

3. **Word Cloud**
   - Free text responses
   - Visual size-based representation
   - Aggregated community response

## Customization

### Colors
Edit `tailwind.config.ts` to modify the color scheme:
```typescript
colors: {
  accent: {
    primary: '#6366f1',  // Primary brand color
    secondary: '#ec4899', // Secondary accent
  },
  // ... other colors
}
```

### Typography
Modify fonts in `App.tsx` and `tailwind.config.ts`:
```typescript
fontFamily: {
  sans: ['var(--font-inter)'],
  mono: ['var(--font-space-mono)'],
}
```

### Components
All UI components are in `src/components/ui/` and can be customized:
- Button variants (primary, secondary, outline, ghost, danger)
- Card layouts (Header, Body, Footer)
- Input states (error, disabled)
- Badge variations

## API Integration (Future)

Currently using mock data from `src/data/mockData.ts`. To integrate with backend:

1. Replace mock data with API calls
2. Add environment variables in `.env.local`:
```
VITE_API_URL=http://localhost:3000/api
```

3. Use fetch or axios for API requests

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## Performance

- **Vite** - Extremely fast build times
- **Code Splitting** - Automatic route-based splitting
- **Tailwind CSS** - Optimized CSS output
- **Tree Shaking** - Removes unused code

## Accessibility

- Semantic HTML elements
- ARIA labels where needed
- Keyboard navigation support
- Focus visible states
- Screen reader friendly

## Development Notes

- TypeScript strict mode enabled
- No `any` types allowed
- Component-based architecture
- Proper prop typing
- Custom hooks for logic reuse

## Future Enhancements

- [ ] WebSocket integration for real-time updates
- [ ] Analytics dashboard
- [ ] Quiz export/import
- [ ] Team collaboration features
- [ ] Advanced question types
- [ ] Custom branding options
- [ ] Analytics and reporting
- [ ] Mobile app version

## License

MIT
