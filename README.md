# gamePad_backEnd


## Production deployment

Production API: https://gamepad-backend-dmdy.onrender.com

### Technology stack

- Node.js 22
- Express
- MongoDB Atlas
- Mongoose
- Yarn
- Render
- GitHub Actions

### Health check

    curl https://gamepad-backend-dmdy.onrender.com/health

### Local development

    yarn install --frozen-lockfile
    yarn start

### Security

Database credentials are managed through environment variables.
Never commit passwords or MongoDB connection strings.

### Hosting

The application is hosted on Render.
MongoDB Atlas provides persistent database storage.
The free hosting instance may experience cold starts.
