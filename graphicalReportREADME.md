# Project Documentation

## Overview

This document provides comprehensive documentation for the Pedestrian Survey application, including detailed information about the Admin Dashboard, Thank You page, and server implementation.

---

## Table of Contents

1. [User Guide](#user-guide)
   - [Admin Dashboard](#admin-dashboard)
   - [Thank You Page](#thank-you-page)
   - [Authentication](#authentication)
2. [Developer Guide](#developer-guide)
   - [Architecture Overview](#architecture-overview)
   - [Frontend Setup](#frontend-setup)
   - [Backend Setup](#backend-setup)
   - [Dependencies](#dependencies)
   - [File Structure](#file-structure)
   - [Key Components](#key-components)
3. [Modification Guide](#modification-guide)
   - [Adding New Charts](#adding-new-charts)
   - [Modifying Chart Filters](#modifying-chart-filters)
   - [Customizing Colors](#customizing-colors)

---

## User Guide

### Admin Dashboard

#### Access
- **URL**: `/admin/dashboard`
- **Authentication**: Required (see [Authentication](#authentication) section)

#### Features

1. **Total Responses Counter**
   - Displays the total number of survey responses received
   - Located at the top of the dashboard

2. **Chart Filters**
   - Filter panel allows showing/hiding specific charts
   - Available filters:
     - Marital Status
     - Gender Distribution
     - Age Distribution
     - Education Level
     - Employment Status
     - License Status
     - Country of Residency
     - Country of Origin
     - Children
     - Response Trend
   - **Select All** button: Shows all charts
   - **Deselect All** button: Hides all charts

3. **Data Visualizations (10 Charts)**

   **Demographic Charts:**
   - **Marital Status** (Doughnut Chart): Single, Married, Committed
   - **Gender Distribution** (Pie Chart): Male, Female, Prefer Not, Other
   - **Age Distribution** (Bar Chart): Age groups sorted numerically
   - **Education Level** (Bar Chart): Elementary, Secondary, Diploma, Bachelor, Master, Higher, PhD
   - **Employment Status** (Pie Chart): Student, Unemployed, Yes, No
   - **License Status** (Doughnut Chart): Yes, No
   - **Country of Residency** (Pie Chart): All countries with distinct colors
   - **Country of Origin** (Pie Chart): All countries with distinct colors
   - **Children** (Bar Chart): Children status distribution

   **Question Analysis:**
   - **Response Trend** (Bar Chart): Cross vs Wait vs Walk vs Look across all 12 questions

4. **Data Table**
   - Complete table of all survey responses
   - Columns: Email, Residence, Origin, Gender, Age, Education, Marital, Children, Employed, License, Q1-Q12
   - Scrollable for large datasets

5. **Export Functionality**
   - **Export CSV** button downloads all responses as CSV file
   - File name format: `survey-responses-YYYY-MM-DD.csv`

6. **Theme Support**
   - Dark/Light mode toggle
   - Charts automatically adapt to theme
   - Theme preference persists across sessions

#### Usage Instructions

1. **Login**: Navigate to `/admin/login` and enter credentials
2. **View Charts**: All charts are visible by default
3. **Filter Charts**: Use checkboxes in the filter panel to show/hide specific charts
4. **Export Data**: Click "Export CSV" button to download response data
5. **Logout**: Click "Logout" button in the top-right corner

---

### Thank You Page

#### Access
- **URL**: `/thank-you`
- **Access**: Automatically displayed after survey submission

#### Features

1. **Thank You Message**
   - Success confirmation with checkmark icon
   - Personalized message thanking the user

2. **Response Visualization Chart**
   - **Chart Type**: Grouped Bar Chart
   - **Comparison**: User's responses vs Total responses across all questions
   - **Response Types**: Cross, Wait, Walk, Look
   - **Questions**: Q1 through Q12

3. **Data Display**
   - Shows which response the user selected for each question
   - Compares user's choices with aggregate data from all respondents
   - Visual distinction between individual and aggregate data

4. **Navigation**
   - **Return to Home** button clears stored data and returns to homepage

#### User Flow

1. User completes survey
2. Survey data is saved to localStorage
3. User is redirected to Thank You page
4. Chart displays user's responses vs total responses
5. User can return to homepage

---

### Authentication

#### Admin Login Credentials

**Default Credentials:**
- **Username**: `qais`
- **Password**: `password7861212109`

#### Login Process

1. Navigate to `/admin/login`
2. Enter username and password
3. Session cookie is created (valid for 24 hours)
4. Redirected to `/admin/dashboard`

#### Logout Process

1. Click "Logout" button in Admin Dashboard
2. Session is destroyed
3. Redirected to `/admin/login`

---

## Developer Guide

### Architecture Overview

#### Frontend Architecture
- **Framework**: React 18.3.1 with TypeScript
- **Build Tool**: Vite 5.4.19
- **Routing**: React Router DOM 6.30.1
- **UI Components**: Radix UI + shadcn/ui
- **Styling**: Tailwind CSS 3.4.17
- **Charts**: Chart.js 4.5.1 with react-chartjs-2 5.3.1
- **State Management**: React Hooks (useState, useMemo, useEffect)

#### Backend Architecture
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Authentication**: Session-based (express-session)
- **Password Hashing**: bcrypt
- **CORS**: Enabled for frontend origin

#### Data Flow

```
User Survey → Frontend (Survey.tsx) → POST /api/submit → MongoDB
                                                          ↓
Admin Dashboard ← GET /api/responses ← Backend (index.js) ← MongoDB
```

---

### Frontend Setup

#### Prerequisites
- Node.js 18+ 
- npm or yarn

#### Installation

```bash
# Navigate to project root
cd website_psm

# Install dependencies
npm install
```

#### Development Server

```bash
# Start development server
npm run dev

# Server runs on http://localhost:8080 (or next available port)
```

#### Build for Production

```bash
# Build production bundle
npm run build

# Preview production build
npm run preview
```

#### Environment Configuration

The frontend expects the backend API at `http://localhost:5001`. If your backend runs on a different port, update the API endpoints in:
- `src/pages/AdminDashboard.tsx` (line 88)
- `src/pages/ThankYou.tsx` (line 60)
- `src/pages/Survey.tsx` (line 86)

---

### Backend Setup

#### Prerequisites
- Node.js 18+
- MongoDB instance (remote or local)

#### Installation

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install
```

#### Configuration

1. **MongoDB Connection**: Configured in `server/index.js`

2. **CORS Origin**: Configured for `http://localhost:8080` 
   - Update if frontend runs on different port

3. **Admin Credentials**: Change before production

#### Running the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start

# Server runs on http://localhost:5001
```

#### Server Endpoints

**Public Endpoints:**
- `POST /api/submit` - Submit survey response
- `POST /api/check-email` - Check if email exists

**Protected Endpoints (require authentication):**
- `POST /api/admin/login` - Admin login
- `POST /api/admin/logout` - Admin logout
- `GET /api/responses` - Get all responses
- `GET /api/download` - Download CSV

---

### Dependencies

#### Frontend Key Dependencies

```json
{
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "react-router-dom": "^6.30.1",
  "chart.js": "^4.5.1",
  "react-chartjs-2": "^5.3.1",
  "lucide-react": "^0.462.0",
  "next-themes": "^0.3.0",
  "@radix-ui/react-*": "Various versions",
  "tailwindcss": "^3.4.17"
}
```

#### Backend Key Dependencies

```json
{
  "express": "^4.x",
  "mongoose": "^6.x",
  "bcrypt": "^5.x",
  "express-session": "^1.x",
  "cors": "^2.x",
  "json2csv": "^5.x"
}
```

---

### File Structure

```
website_psm/
├── src/
│   ├── pages/
│   │   ├── AdminDashboard.tsx    # Admin dashboard with charts
│   │   ├── AdminLogin.tsx        # Admin login page
│   │   ├── ThankYou.tsx          # Thank you page with comparison chart
│   │   ├── Survey.tsx            # Main survey form
│   │   └── Index.tsx             # Homepage
│   ├── components/
│   │   ├── ui/                   # shadcn/ui components
│   │   └── survey/               # Survey-specific components
│   ├── types/
│   │   └── survey.ts             # TypeScript type definitions
│   └── data/
│       └── surveyQuestions.ts    # Survey question definitions
├── server/
│   ├── index.js                  # Express server and API routes
│   ├── models/
│   │   └── Response.js           # MongoDB schema
│   └── package.json
└── package.json
```

---

### Key Components

#### AdminDashboard.tsx

**Location**: `src/pages/AdminDashboard.tsx`

**Key Functions:**
- `fetchResponses()`: Fetches all survey responses from API
- `handleDownload()`: Downloads responses as CSV
- `handleLogout()`: Logs out admin user
- `processChartData()`: Processes and sorts response data for charts
- `createPieData()`: Creates pie/doughnut chart data
- `createBarData()`: Creates bar chart data
- `generateDistinctColors()`: Generates unique colors for country charts

**State Management:**
- `responses`: Array of all survey responses
- `loading`: Loading state
- `isDark`: Theme state (dark/light)
- `chartFilters`: Object tracking which charts to display

**Chart Types:**
- Pie Charts: Gender, Employment, License, Countries
- Doughnut Charts: Marital Status, License
- Bar Charts: Age, Education, Children, Response Trend

#### ThankYou.tsx

**Location**: `src/pages/ThankYou.tsx`

**Key Functions:**
- Fetches user's response from localStorage
- Fetches all responses from API for comparison
- Processes chart data comparing user vs total responses
- Displays grouped bar chart

**Data Flow:**
1. Reads `lastSurveyResponse` from localStorage
2. Fetches all responses from `/api/responses`
3. Calculates user's responses (1 or 0 for each question/response type)
4. Calculates total responses for each question/response type
5. Renders comparison chart

#### server/index.js

**Key Features:**
- Express server setup
- MongoDB connection
- Session management
- Admin authentication middleware
- API endpoints for survey submission and admin operations
- CSV export functionality

**Important Functions:**
- `isAuthenticated`: Middleware to check admin authentication
- Survey submission validation
- Email uniqueness check
- CSV generation using json2csv

---

## Modification Guide

### Adding New Charts

To add a new chart to the Admin Dashboard:

1. **Add data processing** in `chartData` useMemo (AdminDashboard.tsx):
```typescript
// Example: Adding a new "Occupation" chart
const occupationDataRaw = responses.reduce((acc, r) => {
  if (r.occupation) {
    acc[r.occupation] = (acc[r.occupation] || 0) + 1;
  }
  return acc;
}, {} as Record<string, number>);
```

2. **Add to return object**:
```typescript
return {
  // ... existing data
  occupation: processChartData(occupationDataRaw, 'default'),
};
```

3. **Add filter state**:
```typescript
const [chartFilters, setChartFilters] = useState({
  // ... existing filters
  occupation: true,
});
```

4. **Add filter checkbox** in the filter panel:
```typescript
<div className="flex items-center space-x-2">
  <Checkbox
    id="filter-occupation"
    checked={chartFilters.occupation}
    onCheckedChange={(checked) =>
      setChartFilters((prev) => ({ ...prev, occupation: checked as boolean }))
    }
  />
  <Label htmlFor="filter-occupation">Occupation</Label>
</div>
```

5. **Add chart component**:
```typescript
{chartFilters.occupation && (
  <Card>
    <CardHeader>
      <CardTitle className="text-base">Occupation</CardTitle>
    </CardHeader>
    <CardContent>
      <div className="h-[300px]">
        <Bar
          data={createBarData(chartData.occupation, "Occupation")}
          options={chartOptions}
        />
      </div>
    </CardContent>
  </Card>
)}
```

### Modifying Chart Filters

To modify the filter panel layout or add new filter options:

1. **Update filter state structure** in `useState`
2. **Modify filter UI** in the Chart Filters Card section
3. **Update grid layout** classes if needed (currently `grid-cols-2 md:grid-cols-3 lg:grid-cols-5`)

### Customizing Colors

#### Theme Colors

Colors are defined in `src/index.css`:
- Light mode: `--chart-1` through `--chart-5`
- Dark mode: Overrides in `.dark` class

#### Chart Colors

**Standard Charts** (Pie/Bar):
- Uses `colors.primary`, `colors.secondary`, `colors.accent` from theme
- Defined in `getChartColors()` function

**Country Charts** (Distinct Colors):
- Uses `generateDistinctColors()` function
- Creates HSL colors distributed across hue spectrum
- Varies saturation (60-90%) and lightness (45-75%)

**Thank You Page Chart**:
- User responses: Dark shades (35% lightness)
- Total responses: Light shades (65% lightness)
- Same hue family for each response type

To modify country chart colors, edit `generateDistinctColors()` function:
```typescript
const generateDistinctColors = (count: number) => {
  const colorPalette: string[] = [];
  const hueStep = 360 / count;
  
  for (let i = 0; i < count; i++) {
    const hue = (i * hueStep) % 360;
    const saturation = 60 + (i % 3) * 15; // Adjust saturation range
    const lightness = 45 + (i % 4) * 10;  // Adjust lightness range
    colorPalette.push(`hsl(${hue} ${saturation}% ${lightness}%)`);
  }
  
  return colorPalette;
};
```

### Modifying Server Endpoints

To add new API endpoints in `server/index.js`:

1. **Public Endpoint**:
```javascript
app.post('/api/new-endpoint', async (req, res) => {
  try {
    // Your logic here
    res.json({ message: 'Success' });
  } catch (error) {
    res.status(500).json({ message: 'Error' });
  }
});
```

2. **Protected Endpoint** (requires admin auth):
```javascript
app.get('/api/admin/new-endpoint', isAuthenticated, async (req, res) => {
  try {
    // Your logic here
    res.json({ data: [] });
  } catch (error) {
    res.status(500).json({ message: 'Error' });
  }
});
```

---

## Troubleshooting

### Common Issues

1. **Charts not displaying**
   - Check browser console for errors
   - Verify API endpoint is accessible
   - Ensure responses data is loaded

2. **Authentication fails**
   - Verify credentials match server configuration
   - Check session cookie settings
   - Ensure CORS is properly configured

3. **CSV download not working**
   - Check browser download settings
   - Verify API endpoint returns proper headers
   - Check server logs for errors

4. **Theme not persisting**
   - Check `next-themes` configuration
   - Verify localStorage is enabled
   - Check browser console for errors

---

## Security Considerations

### Production Checklist

- [ ] Change admin username and password
- [ ] Update session secret
- [ ] Enable HTTPS
- [ ] Set `cookie.secure: true` in session config
- [ ] Add rate limiting
- [ ] Implement input sanitization
- [ ] Use environment variables for sensitive data
- [ ] Add CORS restrictions for production domain
- [ ] Enable MongoDB authentication
- [ ] Regular security updates

---

## Support

For issues or questions:
1. Check browser console for errors
2. Check server logs for backend errors
3. Verify MongoDB connection
4. Ensure all dependencies are installed
5. Check API endpoint URLs match server configuration

---


