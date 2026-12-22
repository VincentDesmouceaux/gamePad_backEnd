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

## Security controls (candidate)

Helmet, explicit CORS origins, authentication request limits and JSON payload limits.
Run `yarn test` and `yarn audit` before deployment. Configure `CORS_ORIGINS` for additional authorized origins. Verify the Render proxy topology before setting `TRUST_PROXY=1`. The in-memory limiter is instance-local. Existing password hashes and tokens are unchanged.
