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

## RAG

### 1. How to obtain Gemini API key (step-by-step)

- visit https://aistudio.google.com/app/apikey
- login to a google account (works for US, EU, perhaps other regions)
- press “Create API key”
- choose “Default Gemini Project”
- press “Create key”
- copy the API key

### 2. Which Gemini models are used

- for generation: gemini-2.5-flash-lite
- for embeddings: gemini-embedding-001

### 3. Required .env variables

#### 3.1. for Gemini:

GEMINI_API_KEY=<paste_copied_API_key_here>
GEMINI_API_BASE_URL=https://generativelanguage.googleapis.com
GEMINI_MODEL=gemini-2.5-flash-lite
AI_RATE_LIMIT_RPM=<any_number_for_example_5>

GEMINI_EMBEDDING_MODEL=gemini-embedding-001
RAG_VECTOR_DB_PROVIDER=qdrant
RAG_VECTOR_DB_URL=http://vectordb:6333
RAG_VECTOR_COLLECTION=knowledge_hub_articles
RAG_CHUNK_SIZE=800
RAG_CHUNK_OVERLAP=200

#### 3.2. for the testing process:

PORT=4000
TEST_AUTH_MODE=yes
POSTGRES_HOST=db
POSTGRES_PORT=5435
DATABASE_URL=postgresql://db_user:db_password@db:5435/knowledge_hub?schema=public

### 4. how to run the app and test AI endpoints

- run command: docker compose up

### 5. when the app got started, in another terminal run commands4

#### 5.1. Create admin user

```
curl -i -X POST http://localhost:4000/auth/signup \
 -H "Content-Type: application/json" \
 -d '{"login":"TEST_AUTH_LOGIN","password":"TestAdmin123!"}'
```

#### 5.2. Login + save access token

```
TOKEN_RESPONSE=$(curl -s -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login":"TEST_AUTH_LOGIN","password":"TestAdmin123!"}')
export ACCESS_TOKEN=$(node -e "const r=JSON.parse(process.argv[1]); console.log(r.accessToken)" "$TOKEN_RESPONSE")
echo "$ACCESS_TOKEN"
```

#### 5.3. Create test article + save article id

##### 5.3.1. Article 1

```
curl -s -X POST http://localhost:4000/article \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"RAG Test 1: Artemis and Gateway","content":"NASA prepares lunar logistics around the Artemis program. Orion carries crew from Earth orbit toward the Moon. The Space Launch System provides heavy launch capability, while the Gateway station is planned as a small orbital hub near the Moon. Key entities are Artemis, Orion, SLS, Gateway and NASA. Cargo must include oxygen, water, spare parts, navigation hardware and emergency repair kits. The Human Landing System connects lunar orbit with the surface. Engineers need to know which vehicle carries people, which vehicle lands, and which station stores equipment before descent. Gateway is not the same thing as a lunar base. Gateway is an orbital platform, while a surface base stands on lunar soil. Orion is not a lander. Orion is mainly the crew capsule for deep-space transport. Artemis is the program name joining these systems into one mission architecture.","status":"published","tags":["artemis","orion","gateway"]}'
```

##### 5.3.2. Article 2

```
curl -s -X POST http://localhost:4000/article \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"RAG Test 2: Starship and Propellant Depot","content":"SpaceX Starship is discussed as a large transport system for lunar logistics. In NASA planning, a lunar Starship variant is connected with the Human Landing System. Important entities are Starship, SpaceX, HLS, propellant depot, tanker flights and Mechazilla. The difficult part is not only landing. A large lunar lander needs propellant before it can leave Earth orbit and travel toward the Moon. That is why the plan mentions tanker flights and orbital refueling. A depot can be imagined as a fuel station in space. Starship tankers would bring fuel to the depot, and lunar Starship would receive it. Surface logistics are different from orbital logistics. On the lunar surface, cargo must survive dust, cold nights, radiation and uneven terrain. A rover may move containers from the landing zone to a habitat. Solar panels, batteries, antennas and drilling tools become more important than launch hardware after landing. The entity Mechazilla belongs to the launch site and booster recovery system, not to the Moon itself.","status":"published","tags":["starship","depot","rover"]}'
```

##### 5.3.3 Article 3

```
curl -s -X POST http://localhost:4000/article \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"RAG Test 3: ESA JAXA and Robotics","content":"International partners also appear in lunar logistics. ESA works on service modules and exploration infrastructure. JAXA studies pressurized rovers and surface mobility. CSA is known for robotic systems such as Canadarm technology. The key entities are ESA, JAXA, CSA, pressurized rover and robotic arm. Robotic support matters because astronauts cannot manually move every container. A robotic arm can unload cargo, inspect equipment and help assemble structures. A pressurized rover can let astronauts travel farther while staying inside a protected cabin.","status":"published","tags":["esa","jaxa","robotics"]}'
```

#### 5.4 Index articles

```
curl -i -X POST http://localhost:4000/ai/rag/index \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
```

#### 5.5. Search chunks by query

```
curl -i -X POST http://localhost:4000/ai/rag/search \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query":"Which system is used for orbital refueling and tanker flights?","limit":5}'
```

#### 5.6. Request gemini with chunks

```
curl -i -X POST http://localhost:4000/ai/rag/chat \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"question":"Which system is used for orbital refueling and tanker flights?"}'
```

6. After the test.

docker compose down -v
