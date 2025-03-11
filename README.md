# Portfolio Builder

A web-based application that enables users to create customized portfolios using a component-based drag-and-drop system.

## Features

- **Component-Based Building**: Drag and drop pre-designed components to build your portfolio
- **Real-Time Preview**: See your changes as you build
- **Firebase Integration**: Store components and portfolios in Firebase
- **Admin Panel**: Create, edit, and manage components
- **HTML Export**: Generate and download the final HTML for your portfolio

## Technologies Used

- React + TypeScript
- TailwindCSS for styling
- Firebase for backend (Firestore, Authentication, Storage)
- hello-pangea/dnd for drag-and-drop functionality

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Firebase account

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

4. Create a `.env` file in the root directory with your Firebase configuration:
```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

5. Start the development server
```
npm run dev
```

## Usage

1. Register an account or log in
2. Create a new portfolio
3. Drag components from the sidebar to the canvas
4. Rearrange components as needed
5. Preview and export your portfolio

## Project Structure

- `/src/components`: React components
- `/src/context`: Context providers for state management
- `/src/pages`: Application pages
- `/src/services`: Firebase service functions
- `/src/types`: TypeScript type definitions

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Development Setup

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
