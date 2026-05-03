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

## AI

1. How to obtain Gemini API key (step-by-step)

- visit https://aistudio.google.com/app/apikey
- login to a google account (works for US, EU, perhaps other regions)
- press “Create API key”
- choose “Default Gemini Project”
- press “Create key”
- copy the API key

2. Which Gemini model is used

- gemini-2.5-flash-lite

3. Required .env variables

3.1. for Gemini:

GEMINI_API_KEY=<paste_copied_API_key_here>
GEMINI_API_BASE_URL=https://generativelanguage.googleapis.com
GEMINI_MODEL=gemini-2.5-flash-lite
AI_RATE_LIMIT_RPM=<any_number_for_example_5>

3.2. for the testing process:
PORT=4000
TEST_AUTH_MODE=yes
POSTGRES_HOST=db
POSTGRES_PORT=5435
DATABASE_URL=postgresql://db_user:db_password@db:5435/knowledge_hub?schema=public

4. how to run the app and test AI endpoints

- run command: docker compose up

5. when the app got started, in another terminal run commands.

5.1. Create admin user

curl -i -X POST http://localhost:4000/auth/signup \
 -H "Content-Type: application/json" \
 -d '{"login":"TEST_AUTH_LOGIN","password":"TestAdmin123!"}'

5.2. Login + save access token

TOKEN_RESPONSE=$(curl -s -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login":"TEST_AUTH_LOGIN","password":"TestAdmin123!"}')
export ACCESS_TOKEN=$(node -e "const data = JSON.parse(process.argv[1]); console.log(data.accessToken || '');" "$TOKEN_RESPONSE")

5.3. Create test article + save article id

ARTICLE_RESPONSE=$(curl -s -X POST http://localhost:4000/article \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"AI integration test article","content":"NestJS is a Node.js framework for building server-side applications. It uses modules, controllers, and services to organize code. This article explains the basic structure but does not provide examples or mention testing.","tags":["ai-test","manual-check"]}')
export ARTICLE_ID=$(node -e "const data = JSON.parse(process.argv[1]); console.log(data.id || '');" "$ARTICLE_RESPONSE")

5.4. Check summarize

curl -i -X POST http://localhost:4000/ai/articles/$ARTICLE_ID/summarize \
 -H "Authorization: Bearer $ACCESS_TOKEN" \
 -H "Content-Type: application/json" \
 -d '{"maxLength":"short"}'

5.5. Check usage statistics

curl -i http://localhost:4000/ai/usage \
 -H "Authorization: Bearer $ACCESS_TOKEN"

5.6. Check translate

curl -i -X POST http://localhost:4000/ai/articles/$ARTICLE_ID/translate \
 -H "Authorization: Bearer $ACCESS_TOKEN" \
 -H "Content-Type: application/json" \
 -d '{"targetLanguage":"Russian"}'

5.7. Check analyze

curl -i -X POST http://localhost:4000/ai/articles/$ARTICLE_ID/analyze \
 -H "Authorization: Bearer $ACCESS_TOKEN" \
 -H "Content-Type: application/json" \
 -d '{"task":"review"}'

5.8. Check usage statistics updated & repeat several times to check rate limit

curl -i http://localhost:4000/ai/usage \
 -H "Authorization: Bearer $ACCESS_TOKEN"

6. After the test.

docker compose down -v
