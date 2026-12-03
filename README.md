# Dating App

This repository contains the full-stack monorepo for the office Dating App.

## Workspaces

-   `/frontend`: The React frontend application.
-   `/backend`: The NestJS backend application.

## Local Development Setup

Follow these instructions to set up and run the project on your local machine for development and testing purposes.

### Prerequisites

-   [Node.js](https://nodejs.org/) (v18 or later recommended)
-   [npm](https://www.npmjs.com/) (v9 or later recommended)

### Installation & Setup

1.  **Clone the repository:**
    ```sh
    git clone <repository-url>
    cd dating-app
    ```

2.  **Install dependencies:**
    Run the following command in the root directory. This will install dependencies for the root, frontend, and backend workspaces.
    ```sh
    npm install
    ```

### Running the Application

1.  **Start both frontend and backend servers:**
    Run the `dev` script from the root directory to start both the React and NestJS development servers concurrently.
    ```sh
    npm run dev
    ```

2.  **Access the applications:**
    -   The **Frontend** will be running on `http://localhost:5173`.
    -   The **Backend** will be running on `http://localhost:3000`.

The frontend application is configured with Hot-Module Replacement (HMR), and the backend server will automatically restart upon file changes.