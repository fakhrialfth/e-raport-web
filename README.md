# e-raportk

This project is TK e-Rapor platform makes it easier for teachers and schools to manage, complete, and share student report cards digitally. Practical, efficient, and integrated!

## Features
- Profile School, Manage Students, Input Learning Achievements, Export Rapor, etc.
- Seamless integration between Laravel and React, Tailwind CSS, and Shadcn/ui.

## Requirements
- PHP >= 8.2 or higher
- Composer
- Node.js >= 14.x
- npm or yarn

## if build as desktop app
- electron = 29.3.0
- electron packger (npm install electron-packager --save-dev)

## Installation

1. Clone the repository:
    ```bash
    git clone https://github.com/your-username/lara-react-crud.git
    cd lara-react-crud
    ```

2. Install backend dependencies:
    ```bash
    composer install
    ```

3. Set up the `.env` file:
    ```bash
    cp .env.example .env
    php artisan key:generate
    ```

4. Configure your database in the `.env` file and run migrations:
    ```bash
    php artisan migrate
    php artisan storage:links
    ```

5. Configure your database in the `.env` file and run seeders:
    ```bash
    php artisan db:seed
    ```

6. Install frontend dependencies:
    ```bash
    npm install
    ```

7. Build the frontend and backend assets and start the development server:
    ```bash
    composer run dev
    ```

## Usage
- Access the application at `http://localhost:8000`.
- Server running on `http://127.0.0.1:8000`.
## Contributing
Contributions are welcome! Please fork the repository and submit a pull request.

## License
This project is licensed under the [MIT License](LICENSE).