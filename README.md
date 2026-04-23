# Knowledge Hub

## Prerequisites

- Git - [Download & Install Git](https://git-scm.com/downloads).
- Node.js - [Download & Install Node.js](https://nodejs.org/en/download/) and the npm package manager.

## Downloading

```
git clone {repository URL}
```

## Installing NPM modules

```
npm install
```

## Running application

```
npm start
```

After starting the app on port (4000 as default) you can open
in your browser OpenAPI documentation by typing http://localhost:4000/doc/.
For more information about OpenAPI/Swagger please visit https://swagger.io/.

## Testing

After application running open new terminal and enter:

To run all tests without authorization

```
npm run test:noauth
```

To run all tests with authorization

```
npm run test
```

To run only unit tests

```
npm run test:unit
```

To see coverage of unit tests

```
npm run test:coverage
```

To run only one of all test suites

```
npm run test -- <path to suite>
```

To run all test with authorization

```
npm run test:auth
```

To run only specific test suite with authorization

```
npm run test:auth -- <path to suite>
```

To run refresh token tests

```
npm run test:refresh
```

To run RBAC (role-based access control) tests

```
npm run test:rbac
```

### Auto-fix and format

```
npm run lint
```

```
npm run format
```

### Debugging in VSCode

Press <kbd>F5</kbd> to debug.

For more information, visit: https://code.visualstudio.com/docs/editor/debugging

## Assumptions

- article's categoryId can be nullified by request, not only by category delete
- if user-editor creates an article or a comment, it's authorId should match userId, such user can not update article's authorId

## Docker

### To run containers

```
docker compose up
```

To ensure user is not root:

```
docker compose exec app id
```

To stop containers:

```
docker compose down
```

### To run with Adminer

```
docker compose --profile debug up
```

Open Adminer URL:
http://localhost:8080

To stop with Adminer:

```
docker compose --profile debug down
```

### Image URL at DockerHub:

https://hub.docker.com/r/monreposdocker/knowledge-hub
