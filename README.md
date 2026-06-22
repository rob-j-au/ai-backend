# Prove AI Backend

This is a core API of **Prove AI** platform

## How to SetUp & Install?

```sh
# Clone the repository
git clone

# update the configurations in .env file;
cp .env.example .env

# Install NPM dependencies
npm install

# Build and run
npm run build
npm start
```

Swagger API documentation is available at http://localhost:5010/braveai/v1/api-docs

## Running ESLint & Prettier

- Eslint

```sh
npm run lint
```

- Prettier

```sh
npm run format
```

## Running application through a docker container

```sh
# Create initial dev environment
cp .env.example .env

# Build the app:
# - as the repo is bind mounted from host into the container at /ai-backend, run the build on the host
# - rebuild the app whenever package.json changes

npm run build

# Run the docker stack:
# - ai-backend (running in dev mode with live-reload of code changes)
# - postgres database
# - postgres admin interface (adminer)

docker compose up -d

# If this is a new Dev Environment the database needs to be initialised:
# - create aibackend user, database, schema
# - run database migrations
# - restart the ai-backend app to pick up the newly created database

docker compose exec ai-backend npm run initialise_dev_postgres_db
docker compose exec ai-backend npm run db:migrate 
docker compose restart ai-backend

# Inspect runtime container logs
docker compose logs -f ai-backend

# Inspect postgres logs
docker compose logs -f ai-backend-postgres

# Load the postgres database admin interface (adminer)
http://localhost:5433

# Test application is running by hitting its Swagger URL in a browser
http://localhost:5010/braveai/v1/api-docs

# Run tests
docker compose exec ai-backend npm run test

# Run a shell in the ai-backend container
docker compose exec ai-backend bash

# Run psql, connecting to aibackend_dev database
docker compose exec ai-backend npm run psql

aibackend_dev=> \dt
               List of relations
  Schema   |      Name      | Type  |   Owner
-----------+----------------+-------+-----------
 aibackend | dataset_access | table | aibackend
 aibackend | datasets       | table | aibackend

# Stop the ai-backend stack
docker compose down

# Stop the ai-backend stack and wipe the database volume
docker compose down -v

```

## Running Sequelize migrations to add/update/delete postgres tables

```sh
# Compile code to generate migration js files and pg_config.js file in dist folder
npm run build

# Run migrations that haven't run yet
npm run db:migrate

# Revert the most recent migration
npm run db:migrate:undo

# Undo all migrations
npm run db:migrate:undo:all

# Reference:https://sequelize.org/docs/v6/other-topics/migrations/
```
