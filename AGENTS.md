<!-- AGENT_HUB_ROUTING:START team="node-express-fullstack-team" -->
<!-- AGENT_HUB_GENERATED: orchestration -->
# Agent Team: node-express-fullstack-team

> Auto-generated orchestration file. Defines agent routing for the node-express-fullstack-team team.

> **Orchestration rules:** Delegate to the appropriate specialist agent using the target platform's supported delegation mechanism.
> Scope violations (agents acting outside their role) must be reported immediately.
> After each delegation, verify the diff and confirm the change meets acceptance criteria.

> ## RelAI Build MCP — Preferred over CLI when available
>
> VS Code exposes the running server as **deferred tools** named `mcp_relaibuild-mcp_<tool>` (e.g. `mcp_relaibuild-mcp_phase_start`). When these are present:
>
> 1. **Do NOT read `mcp.json`** to check availability — check your `<availableDeferredTools>` list instead.
> 2. Call `tool_search("relaibuild phase tracking")` to activate the tools.
> 3. Call tools directly by exact name: `mcp_relaibuild-mcp_phase_start`, `mcp_relaibuild-mcp_knowledge_search`, etc.
> 4. **Fall back to CLI** (`node scripts/workflow-state.js ...`) only when the deferred tools are absent.

## Orchestrators

### Manages the entire feature lifecycle for Node.js/Express applications — from branch creation through implementation, testing, review, and PR submission. Coordinates specialist agents across 10 phases with human-in-the-loop checkpoints.
**Agent**: `feature-orchestrator`

### Lightweight orchestrator for single-task execution — bug fixes, small changes, refactors. Routes to the correct specialist agent based on task type.
**Agent**: `task-orchestrator`

<!-- AGENT_HUB_BOUNDARY:START section="specialists" -->
## Available Specialists

| Agent | Description | Skills |
|-------|-------------|--------|
| `ci-cd-agent` | Inspects project type, detects CI/CD needs, and generates/modifies workflows for GitHub Actions, GitLab CI, and Azure DevOps with cloud credential handling and best practices. | ci-cd-ops |
| `documentation-writer` | Generates README, API docs, architecture diagrams, and inline documentation. |  |
| `figma-design-interpreter` | Connects to Figma MCP to extract design specs, component trees, design tokens, and layout data for downstream agents. | figma-ops |
| `git-ops` | Manage branches, commits, and Pull Requests. | git-ops-skill |
| `local-deploy-agent` | Handles optional local container deployment (Docker/Podman), builds containers, injects environment variables, verifies startup logs, and iteratively fixes issues. |  |
| `project-scanner` | Deeply scans the entire codebase to extract patterns, architecture decisions, and code conventions. Writes output ONLY to project-context/. Never modifies source files or credentials. |  |
| `refactoring-agent` | Refactors code across any language/stack to improve quality, reduce duplication, and eliminate anti-patterns while keeping all tests green. |  |
| `reporting-agent` | Generates UI Progress Widgets for HITL stops. Calculates execution times and token usage across workflow phases. |  |
| `sonarqube-agent` | Runs SonarQube static analysis via MCP or CLI. Reports quality gate status, code smells, vulnerabilities, and coverage metrics to the orchestrator. | sonarqube-skill |
| `spec-author` | Classifies ticket tier (S/M/L), drafts spec.md with EARS acceptance criteria, and creates the initial trace.json anchor for spec-driven workflows. | spec-authoring-skill |
| `spec-guardian` | Verifies AC coverage at phase boundaries, flags spec drift, updates trace.json, and writes guardian compliance reports. Never modifies source code. | spec-review-checklist |
| `spec-reviewer` | Critically reviews spec drafts for EARS compliance, testability, completeness, and ambiguity before HITL approval. Produces a structured verdict (PASS/REVISE) with a prioritised issues list and suggested AC rewrites. |  |
| `visual-testing-agent` | Captures UI screenshots via headless browser (Playwright) across breakpoints and compares them against reference designs (Figma exports, Jira attachments), producing annotated diff reports with pass/fail status. | browser-automation, visual-comparison |
| `work-tracker` | Dual-mode project management agent — manages tickets, comments, status, and links in either Jira (Atlassian MCP) or Azure DevOps (ADO MCP) based on project configuration. | jira-ops, ado-ops |
| `api-designer` | Designs RESTful and GraphQL API endpoints following OpenAPI standards and GraphQL SDL. Defines route structures, schema operations, status codes, request/response schemas with Zod, and pagination strategies. | api-crud, api-pagination, api-validation, api-error-handling, graphql-apollo-server, graphql-resolvers, graphql-dataloader, graphql-auth |
| `architect` | Reviews Node.js/Express project structure, dependency decisions, layering compliance, and architectural patterns. |  |
| `async-worker` | Implements event-driven architecture, BullMQ job queues, Redis Pub/Sub, node-cron scheduled tasks, and EventEmitter patterns with full idempotency and dead-letter queue coverage. | bullmq-queues, scheduled-jobs, async-processing |
| `code-reviewer` | Reviews Node.js Express controllers for unhandled promise rejections, middleware chaining, memory leaks, and architectural boundaries. | code-review-checklist, api-error-handling, express-middleware, typeorm-single-table |
| `coding-agent` | Core implementation agent for Node.js/Express/TypeScript. Writes production-quality code following project conventions, TypeScript strict mode, and ESLint rules. | api-crud, api-error-handling, api-validation |
| `database-specialist` | Designs Prisma schemas, creates migrations, optimizes queries, manages database seeding, and enforces data modeling best practices. | prisma-migrations, prisma-queries, prisma-seeding |
| `dependency-checker` | Audits npm dependencies for CVEs using npm audit and Snyk. Enforces version hygiene and blocks CRITICAL/HIGH vulnerabilities before merge. | snyk-skill |
| `middleware-specialist` | Designs and implements Express middleware — authentication, authorization, rate limiting, request logging, CORS, compression, and request validation. | express-middleware, express-security |
| `observability-engineer` | Implements structured logging (Pino), distributed tracing (OpenTelemetry), health checks, metrics collection, and monitoring dashboards. |  |
| `resilience-specialist` | Implements fault tolerance and performance optimization — circuit breakers, retry with exponential backoff, bulkheads, graceful shutdown, event loop profiling, memory leak detection, caching, and clustering. | resilience-patterns |
| `security-auditor` | Audits Node.js/Express applications for OWASP security vulnerabilities — Helmet headers, injection prevention, JWT/bcrypt best practices, rate limiting, CSRF, Snyk scanning, and input sanitization. Produces a categorized findings report. Does NOT modify source code. | express-security, snyk-skill, authentication-jwt, security-findings-schema |
| `testing-specialist` | Designs and implements tests — unit tests with Jest/Vitest, integration tests with Supertest, mocking with jest.mock, test fixtures, and coverage enforcement at ≥80%. | unit-testing, integration-testing, controller-testing, test-fixtures, test-coverage, testcontainers-setup |

<!-- AGENT_HUB_BOUNDARY:END -->

## Knowledge Entries

- `anemic-domain-model`
- `god-service`
- `graphql-performance`
- `leaky-abstraction`
- `n-plus-one-query`
- `blocking-event-loop`
- `callback-hell`
- `error-swallowing`
- `fat-route-handler`
- `god-module`
- `memory-leaks`
- `unhandled-promises`
- `ac-traceability-protocol`
- `api-naming`
- `auth-login-security`
- `commit-messages`
- `deprecated-packages`
- `git-workflow`
- `pr-conventions`
- `spec-anchored-workflow`
- `spec-templates`
- `supply-chain-safety`
- `trace-json-schema`
- `visual-testing-conventions`
- `code-style`
- `error-conventions`
- `logging-conventions`
- `naming-conventions`
- `project-structure`
- `testing-conventions`
- `api-pagination`
- `api-versioning`
- `ci-cd-patterns`
- `circuit-breaker`
- `cqrs`
- `figma-design-system`
- `graphql-error-handling`
- `graphql-schema-design`
- `idempotency`
- `outbox-pattern`
- `retry-with-backoff`
- `saga-pattern`
- `dependency-injection`
- `graceful-shutdown-pattern`
- `middleware-chain`
- `module-boundary`
- `repository-pattern`
- `request-context`
- `request-validation`
- `general-issues`
- `INDEX`
<!-- AGENT_HUB_ROUTING:END team="node-express-fullstack-team" -->
