# Macify

**McMaster Platform Assistant** - Navigate McMaster. Clearly.

Macify is a student-led Chrome extension and web platform designed to help students access and safely navigate McMaster's core systems — Mosaic and OSCARplus.

## Features

### Chrome Extension

#### Smart Navigation
- **Context-Aware Interface**: The extension adapts based on your current location
  - When on McMaster platforms (OSCARplus/Mosaic): Shows shortcuts menu
  - When on other sites: Shows navigation buttons to access McMaster platforms

#### Quick Shortcuts
- **Job Board**: Direct access to OSCARplus job postings
- **Events**: Quick navigation to OSCARplus events
- **Engagement Opportunities**: Fast access to engagement opportunities

#### Navigation Options
- **Visit Our Site**: Opens the Macify web app in a new tab
- **OSCARplus**: Navigate to OSCARplus from anywhere
- **Mosaic**: Navigate to Mosaic from anywhere

#### User Experience
- Clean, modern popup interface with Macify branding
- Smooth view transitions between menus
- External navigation opens in new tabs (preserves your current page)
- Shortcut navigation updates the current tab (for seamless workflow)

### Web Application

#### Landing Page
- **Hero Section**: Introduction to Macify with call-to-action buttons
- **Features Section**: Overview of current capabilities
- **How It Works**: Step-by-step guide to using Macify
- **Roadmap**: Future features and vision
- **About Section**: Information about the student-led project

#### Interactive Elements
- Smooth scrolling navigation throughout the page
- Functional buttons with user feedback
- Responsive design for desktop and mobile
- Macify logo integration in header and footer

## Installation

### Chrome Extension

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked" and select the `extension` folder
4. The extension icon will appear in your toolbar

### Web Application

1. Navigate to the `webapp` directory:
   ```bash
   cd webapp
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Extension

1. Click the Macify icon in your Chrome toolbar
2. If you're on a McMaster site:
   - Click "Shortcuts" to see quick navigation options
   - Click "Visit Our Site" to open the web app
3. If you're on another site:
   - Click "OSCARplus" or "Mosaic" to navigate to those platforms
4. Use shortcuts to quickly jump to specific sections within OSCARplus

### Web App

- Navigate using the header menu or footer links
- Click "View Project Vision" to see the roadmap
- All navigation links provide smooth scrolling to sections
- Buttons provide feedback and information

## Project Structure

```
Macify/
├── extension/          # Chrome extension files
│   ├── manifest.json   # Extension configuration
│   ├── popup.html      # Popup UI structure
│   ├── popup.js        # Popup functionality
│   ├── popup.css       # Popup styling
│   ├── background.js   # Background service worker
│   └── icons/          # Extension icons
└── webapp/             # Next.js web application
    ├── app/            # Next.js app directory
    ├── components/     # React components
    └── public/        # Static assets
```

## Technical Details

### Extension
- **Manifest Version**: 3
- **Permissions**: Tabs (for navigation)
- **Host Permissions**: OSCARplus and Mosaic domains
- **Architecture**: Service worker background script with popup interface

### Web App
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Components**: React Server Components and Client Components

## Current Status

✅ **MVP Complete**
- Extension popup with navigation and shortcuts
- Web app landing page with all sections
- Functional buttons and navigation
- Logo integration
- Responsive design

## Future Roadmap

- Academic Planning Tools (GPA projection)
- Resume & Cover Letter Support
- Personalized Workflows
- Companion Dashboard
- Enhanced navigation assistance within McMaster systems

## Privacy & Security

- Macify works without accessing credentials
- Does not bypass security measures
- Respects institutional privacy policies
- Independent student-led project (not an official McMaster product)

## License

This is a student-led innovation project.
