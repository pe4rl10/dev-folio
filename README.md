# DevFolio - Portfolio Builder

A web-based application that enables users to create customized portfolios using a component-based drag-and-drop system.

## Features

- **Component-Based Building**: Drag and drop pre-designed components to build your portfolio
- **Real-Time Preview**: See your changes as you build
- **Firebase Integration**: Store components and portfolios in Firebase
- **Authentication**: User registration, login and password reset
- **Design Management**: Create, edit, and manage design components
- **Animated Page Transitions**: Smooth transitions between pages using Framer Motion
- **Responsive Design**: Built with TailwindCSS v4
- **Monaco Editor**: Powerful code editor with syntax highlighting and auto-completion
- **Export Options**: Download as HTML file, separate files (HTML/CSS/JS), or React project
- **Resizable Panels**: Split view editing experience with customizable layout
- **Color Picker**: Advanced color selection tool for styling elements
- **Global Styles and Scripts**: Add custom CSS and JavaScript to your portfolio
- **Responsive Preview**: Test your design in different screen sizes (desktop, tablet, mobile)

## Current Implementation Status

- ✅ User authentication (Register, Login, Reset Password)
- ✅ Dashboard interface
- ✅ Sections management
- ✅ Design components management
- ✅ Portfolio builder interface
- ✅ Toast notifications
- ✅ Page transitions and animations
- ✅ Protection for authenticated routes
- ✅ Code editor with Monaco
- ✅ Project export functionality
- ✅ Supabase storage integration
- ✅ Responsive preview modes

## Technologies Used

- React 19 + TypeScript
- TailwindCSS v4 for styling
- Firebase v11 for backend (Firestore, Authentication)
- Supabase for storage bucket
- @hello-pangea/dnd for drag-and-drop functionality
- Framer Motion v12 for animations
- Monaco Editor for code editing
- React Router v7 for routing
- React Toastify v11 for notifications
- React Resizable Panels for split view editing
- JSZip for generating downloadable project files
- HTML2Canvas for capturing portfolio previews
- Emmet support for HTML/CSS editing

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Firebase account
- Supabase account

### Installation

1. Clone the repository
```
git clone <repository-url>
cd portfolio-builder
```

2. Install dependencies
```
npm install
```

3. Create a Firebase project and enable:
   - Firestore Database
   - Authentication (Email/Password)
   - Storage

4. Create a Supabase project and set up:
   - Storage buckets for template images and uploaded images

5. Create a `.env` file in the root directory with your configuration:
```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

6. Start the development server
```
npm run dev
```

## Usage

1. Register an account or log in
2. Navigate through the dashboard to manage sections and designs
3. Use the Builder page to create your portfolio
4. Add, arrange, and customize components as needed
5. Preview your changes in real-time
6. Export your portfolio in your preferred format

## Project Structure

- `/src/assets`: Static assets like images and icons
- `/src/components`: Reusable React components
- `/src/constants`: Application constants
- `/src/context`: Context providers for state management
- `/src/hooks`: Custom React hooks
- `/src/pages`: Application pages (Home, Login, Dashboard, Builder, etc.)
- `/src/services`: Firebase and Supabase service functions
- `/src/styles`: CSS and style-related files
- `/src/types`: TypeScript type definitions
- `/src/utils`: Utility functions including export generators

## Development Details

### Fast Refresh with SWC

This project uses [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) which leverages [SWC](https://swc.rs/) for Fast Refresh. SWC is approximately 20x faster than Babel, providing a significantly improved development experience.

### ESLint Configuration

The project is configured with type-aware lint rules using:
- TypeScript ESLint for static type checking
- eslint-react for React-specific linting rules
- eslint-plugin-react-hooks for React Hooks linting

#### Common Linting Issues

The ESLint configuration identifies several types of issues:

1. **Missing button types**: Add `type="button"` (or submit/reset) to all button elements
2. **Dangerous HTML**: Be cautious with `dangerouslySetInnerHTML` as it may have security implications
3. **Direct setState in useEffect**: Avoid calling state setters directly in useEffect
4. **Missing dependencies**: Ensure all dependencies are included in useEffect dependency arrays
5. **Context API best practices**: Follow React 19 recommendations for Context API usage

To run the linter:
```bash
npm run lint
```

To automatically fix some issues:
```bash
npm run lint -- --fix
```
