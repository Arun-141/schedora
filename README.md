# Schedora – Smart Appointment Booking System

## About the Project

Schedora is a web-based appointment booking and management system developed using TypeScript. It provides a simple and organized interface for scheduling appointments, managing bookings, and monitoring appointment activities through a dashboard.

The project focuses on making appointment management easier through a clean interface and straightforward navigation.

## Features

- **Dashboard:** View appointment statistics and upcoming schedules.
- **Appointment Management:** Create, view, edit, reschedule, and cancel appointments.
- **Search and Filter:** Find appointments and filter them by status.
- **Calendar:** View appointments based on selected dates.
- **Service Management:** View available services.
- **Data Persistence:** Save appointment information using browser local storage.
- **Export:** Export appointment data in JSON format.
- **Responsive Interface:** Designed to work across different screen sizes.

## Technologies Used

- TypeScript
- HTML5
- CSS3
- Vite
- Browser Local Storage

## Project Structure

```text
schedora/
├── src/
│   └── app.ts
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

1. Clone the repository:

```bash
git clone https://github.com/YOUR-USERNAME/schedora.git
```

2. Navigate to the project folder:

```bash
cd schedora
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed in your terminal.

## Build the Project

To create a production build, run:

```bash
npm run build
```

## Data Storage

Schedora currently uses browser Local Storage to save appointment information. It does not yet use a server-side database or user authentication.

## Future Improvements

- Backend and database integration
- User authentication and authorization
- Email and SMS appointment notifications
- Admin and customer roles
- Online appointment confirmation

## Author

Developed as a learning project to explore TypeScript and frontend web development.

## License

This project is available for educational and learning purposes.
