# Contributing to NovaTV

We love your input! We want to make contributing to NovaTV as easy and transparent as possible, whether it's:

- Reporting a bug
- Discussing the current state of the code
- Submitting a fix
- Proposing new features

## We Develop with Github
We use github to host code, to track issues and feature requests, and to accept pull requests.

## Quick Start for Developers

1.  **Fork the repo** and create your branch from `main`.
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Run the development server**:
    ```bash
    npm run dev
    ```
4.  **Make your changes**.
5.  **Test your changes** to ensure nothing is broken.

## Project Structure

- `src/services/iptvService.ts`: Handles fetching M3U playlists and JSON metadata.
- `src/components/VideoPlayer.tsx`: The HLS video player logic.
- `src/components/`: Reusable UI components.
- `src/App.tsx`: Main application logic and state management.

## Pull Request Process

1.  Update the `README.md` with details of changes to the interface, if applicable.
2.  Ensure your code follows the existing style (React functional components, Tailwind CSS for styling).
3.  Open a Pull Request with a clear title and description of what you fixed or added.

## License

By contributing, you agree that your contributions will be licensed under its MIT License.