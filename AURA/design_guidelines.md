# GreenGuard by AlertX - Design Guidelines

## Design Approach
**Enterprise Sustainability Dashboard** with clean, modern eco-theme inspired by IBM Cloud and Microsoft Sustainability Manager, emphasizing environmental responsibility through green-centric visual language.

## Color Palette
- **Background**: #F0F7F4 (soft sage)
- **Cards**: #FFFFFF (clean white)
- **Primary Green**: #2ECC71 (vibrant eco-green)
- **Dark Forest**: #1E7A4C (authority actions, headers)
- **Mint Accent**: #A8E6CF (highlights, hover states)
- **Neutral Gray**: #4B5C77 (text, icons)
- **Borders**: #D5E8DF (soft green-tinted)
- **Alert Red**: #E74C3C (hazards)
- **Warning Amber**: #F39C12 (in-review status)

## Typography
- **Primary**: Inter or IBM Plex Sans
- **Headings**: 600-700 weight, forest green (#1E7A4C)
- **Body**: 400 weight, neutral gray (#4B5C77)
- **Metrics**: 700 weight, large size for impact

## Layout System
- **Spacing Units**: Tailwind scale - primarily p-4, p-6, p-8, gap-4, gap-6
- **Card Radius**: 16px rounded corners
- **Shadows**: Soft, subtle (0 2px 8px rgba(30, 122, 76, 0.08))

## Core Components

### Left Sidebar (240px fixed)
- White background with soft shadow
- Navigation items with leaf icons (minimal line style)
- Active state: mint background (#A8E6CF) with dark forest text
- Hover: light mint tint
- Sections: Dashboard, Live Map Planner, Incident Reports, Community Feed, Saved Incidents, Logout

### Top Header
- White background, full-width
- Large search bar with placeholder: "Search activities, incidents, or ask AI…"
- Icons: Microphone (voice), Notification bell (with green badge), AI agent, User avatar
- Green accent highlights on active elements

### Dashboard Page (Home)
**4 Metric Cards** (grid layout):
- Carbon Saved This Month (12.4 kg, +8% trend with green arrow)
- Carbon On Track (82% with green progress ring)
- Incidents Reported (3 this month)
- Resolved by Authorities (2 resolved with checkmark)
- Style: White cards, green gradient borders on hover, large numbers, small trend indicators

**Carbon Analytics Section**:
- Title: "Your Carbon Performance"
- 3 charts side-by-side: Line chart (daily carbon), Bar chart (travel comparison), Pie chart (contribution categories)
- Green color scheme: primary green for positive, amber for neutral, gray for baseline
- Clean grid lines, rounded corners

**Recent Activity Feed**:
- Timeline-style list with green connector dots
- Icons for each action type (leaf for eco-route, droplet for leak, flame for fire)
- Timestamps in small gray text
- Alternating subtle background tints

### Live Map Planner (70/30 Split)
**70% Map Area**:
- Interactive city map with custom green-themed markers
- Marker types: Water droplet (blue), Flame (red), Tree (green), Warning triangle (amber), User pin (primary green)
- Tooltips on hover: white cards with incident details, AI confidence scores
- Legend in top-right corner with marker key

**30% AI Chat Panel**:
- White panel with green accent border
- Chat bubbles: User (mint background), AI (white with border)
- Input area with text field, voice icon, "Upload Image" and "Upload Video" green buttons
- Conversation flows naturally with timestamps
- AI responses automatically place markers on map with animation

### Incident Reports Page
**My Incidents Table**:
- Column headers: Thumbnail | Title | Status | Location | Time
- Status badges: Active (green), In Review (amber), Resolved (gray with checkmark)
- Thumbnail images 80x80px with rounded corners
- "Report New Incident" prominent green button top-right

**Report Modal**:
- Large upload zone with dashed green border
- Location field with map pin icon
- Description textarea
- Green "Submit Incident" button with subtle shadow

### Community Feed
- Card-based layout (2-column grid on desktop)
- Each card: Large thumbnail, username, title, small map preview, status badge, engagement counts (comments/likes with green hearts)
- Hover effect: slight lift with shadow increase
- "Load More" button at bottom

### Saved Incidents
- List view with larger thumbnails (120x120px)
- Each item: Image | Title + Status + Description | "View on Map" green outline button
- Empty state: Green illustration with "No saved incidents yet"

## Component Details
- **Buttons**: Primary (green solid), Secondary (green outline), text buttons for tertiary actions
- **Cards**: White with 1px green-tinted border, 16px radius, 8px padding
- **Badges**: Rounded-full, small text, colored backgrounds (green/amber/gray)
- **Charts**: Clean axes, green primary color, subtle grid lines, rounded bars
- **Icons**: Heroicons (outline style), 20-24px size, consistent stroke width

## Footer
Minimal centered text: "Powered by AlertX | GreenGuard Platform 2025" in gray, small padding

## Imagery Strategy
No hero images needed - dashboard is utility-focused. Use:
- User-uploaded incident photos (mock: environmental issues)
- Map interface with green-themed UI elements
- Icon library for navigation and status indicators
- Optional: Subtle leaf/plant pattern watermark on empty states