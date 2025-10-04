# 🤖 Super Agents - AI Agent System

A powerful collection of **5 specialized AI agents** built on the **Agent Loop Pattern** from Claude Agent SDK.

## 🎯 Agent Loop Pattern

All agents follow this core loop:

```
Gather Context → Take Action → Verify Work → Repeat
```

This ensures:
- ✅ Self-correcting behavior
- ✅ Iterative improvement
- ✅ Reliable results
- ✅ Production-ready code

---

## 🔍 1. Research Agent

Deep research capabilities across codebases and documents.

### Features
- 📂 File system search (agentic search)
- 🔎 Content search with grep
- 🌲 Code structure analysis
- 🔀 Parallel subagents for specialized searches
- 📊 Cross-reference data across files
- 📝 Generate detailed research reports

### Example Usage

```javascript
const ResearchAgent = require('./research/research-agent');

const agent = new ResearchAgent();
const result = await agent.run('Find all JavaScript files containing "agent"');

console.log(result.result); // Detailed research report
```

### Tools
- `searchFiles` - Search file contents using grep
- `searchFilesByName` - Find files by name pattern
- `readFile` - Read file contents
- `listFiles` - List files in directory
- `analyzeCode` - Analyze code structure

---

## 💻 2. Coding Agent

Generate, refactor, and debug code with built-in verification.

### Features
- ⚡ Generate new code from specifications
- 🔧 Refactor existing code
- 🐛 Fix bugs and errors
- ✅ Run tests automatically
- 🎨 Code linting and formatting
- 🔄 Iterative improvement based on feedback

### Example Usage

```javascript
const CodingAgent = require('./coding/coding-agent');

const agent = new CodingAgent();
const result = await agent.run('Create a class User in models/user.js');

console.log(result.result.code); // Generated code
```

### Verification Rules
1. ✅ Code syntax validation
2. ✅ Linting checks
3. ✅ Test execution
4. ✅ Error detection

---

## 📚 3. Documentation Agent

Generate and maintain comprehensive project documentation.

### Features
- 📖 Generate README files
- 🔗 Create API documentation
- 💬 Add inline code comments
- 📘 Create user guides and tutorials
- 🔄 Update existing documentation
- 🔗 Cross-reference documentation

### Example Usage

```javascript
const DocumentationAgent = require('./documentation/documentation-agent');

const agent = new DocumentationAgent();
const result = await agent.run('Generate README for this project');

console.log(result.result.filePath); // README.md
```

### Quality Checks
- ✅ Documentation completeness
- ✅ Proper markdown formatting
- ✅ Code examples included
- ✅ Section structure

---

## 🧹 4. Cleaning Agent

Clean test files and unnecessary files with safety rules.

### Features
- 🗑️ Remove test files
- 🧽 Clean temporary files
- 📦 Delete build artifacts
- 📚 Find unused dependencies
- 🛡️ Safety rules to protect critical files
- 📊 Space savings report

### Example Usage

```javascript
const CleaningAgent = require('./cleaning/cleaning-agent');

const agent = new CleaningAgent();
const result = await agent.run('Clean temporary files');

console.log(result.result.spaceFreed); // "1.5 MB"
```

### Safety Rules
- ❌ **Never Delete**: package.json, .git, README.md, LICENSE
- ⚠️ **Review Required**: .env, config files, database files
- ✅ **Safe to Delete**: .tmp, .log, .bak, test files, build artifacts

---

## 🎨 5. UI Specialist Agent

Generate and manage UI components across multiple frameworks.

### Features
- ⚛️ Generate React components
- 🟢 Generate Vue components
- ⚡ Generate Electron-compatible HTML
- 🌐 Generate vanilla JavaScript components
- 🎨 Create responsive CSS stylesheets
- 📄 Build complete HTML templates
- ♿ Built-in accessibility checks
- 📱 Responsive design by default

### Example Usage

```javascript
const UIAgent = require('./agents/ui/ui-agent');

const agent = new UIAgent();
const result = await agent.run('Create a LoginForm component');

console.log(result.result.code); // Generated UI code
```

### Tools
- `generateComponent` - Generate UI component (React/Vue/Vanilla)
- `generateCSS` - Generate CSS stylesheets
- `generateHTML` - Generate HTML templates
- `createLayout` - Create complete page layouts
- `refactorUI` - Refactor UI code
- `checkAccessibility` - Check accessibility compliance

### Framework Auto-Detection
Agent automatically detects your project's framework from `package.json`:
- React → Generates JSX components
- Vue → Generates .vue files
- Electron → Generates HTML files
- Otherwise → Vanilla JavaScript

### Quality Checks
1. ✅ Syntax validation
2. ✅ Accessibility compliance (ARIA labels)
3. ✅ Responsive design verification
4. ✅ Visual feedback suggestions

---

## 🎼 Agent Orchestrator

Manage and coordinate multiple agents.

### Features
- 🔀 Run agents in parallel
- ➡️ Run agents sequentially
- 🔀 Create complex workflows
- 🤖 Spawn subagents
- 📊 Generate execution reports

### Example Usage

```javascript
const AgentOrchestrator = require('./agent-orchestrator');

const orchestrator = new AgentOrchestrator();

// Run single agent
await orchestrator.runAgent('research', 'Find all agents');

// Run multiple agents in parallel
await orchestrator.runParallel([
  { type: 'research', task: 'Analyze code' },
  { type: 'documentation', task: 'Generate docs' },
  { type: 'cleaning', task: 'Clean temp files' }
]);

// Run workflow
const workflow = {
  name: 'Complete Setup',
  steps: [
    {
      name: 'Research',
      parallel: false,
      tasks: [{ type: 'research', task: 'Analyze project' }]
    },
    {
      name: 'Development',
      parallel: true,
      tasks: [
        { type: 'coding', task: 'Generate code' },
        { type: 'documentation', task: 'Generate docs' }
      ]
    }
  ]
};

await orchestrator.runWorkflow(workflow);
```

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Run Quick Start Example

```bash
node agents/examples/quick-start.js
```

### 3. Run Full Test Suite

```bash
node agents/examples/test-agents.js
```

### 4. Use Individual Agents

```javascript
// Research
const ResearchAgent = require('./agents/research/research-agent');
const research = new ResearchAgent();
await research.run('Your research task');

// Coding
const CodingAgent = require('./agents/coding/coding-agent');
const coding = new CodingAgent();
await coding.run('Your coding task');

// Documentation
const DocumentationAgent = require('./agents/documentation/documentation-agent');
const docs = new DocumentationAgent();
await docs.run('Your documentation task');

// Cleaning
const CleaningAgent = require('./agents/cleaning/cleaning-agent');
const cleaning = new CleaningAgent();
await cleaning.run('Your cleaning task');

// UI
const UIAgent = require('./agents/ui/ui-agent');
const ui = new UIAgent();
await ui.run('Create a UserCard component');
```

---

## 📁 Project Structure

```
agents/
├── shared/
│   └── base-agent.js           # Base agent class with core loop
├── research/
│   └── research-agent.js       # Research agent implementation
├── coding/
│   └── coding-agent.js         # Coding agent implementation
├── documentation/
│   └── documentation-agent.js  # Documentation agent
├── cleaning/
│   └── cleaning-agent.js       # Cleaning agent
├── ui/
│   └── ui-agent.js             # UI Specialist agent
├── examples/
│   ├── quick-start.js          # Quick start guide
│   ├── test-agents.js          # Full test suite
│   ├── ui-quick-demo.js        # UI agent demo
│   └── test-ui-agent.js        # UI agent tests
├── agent-orchestrator.js       # Agent coordination
└── README.md                   # This file
```

---

## 🔧 Customization

### Add Custom Tools

```javascript
class MyAgent extends BaseAgent {
  constructor() {
    super('My Agent', 'Description');

    this.registerTool({
      name: 'myTool',
      description: 'My custom tool',
      execute: this.myToolFunction.bind(this)
    });
  }

  async myToolFunction({ param1, param2 }) {
    // Your tool implementation
    return result;
  }
}
```

### Create Custom Agent

```javascript
const BaseAgent = require('./shared/base-agent');

class CustomAgent extends BaseAgent {
  async gatherContext(task) {
    // Gather necessary context
    return context;
  }

  async takeAction(context) {
    // Perform the action
    return action;
  }

  async verifyWork(action) {
    // Verify the work was done correctly
    return verification;
  }
}
```

---

## 🎯 Key Concepts

### 1. Agent Loop
All agents implement the **Gather → Act → Verify → Repeat** pattern.

### 2. Subagents
Agents can spawn subagents for:
- Parallel execution
- Context management
- Specialized tasks

### 3. Context Management
Agents use **compaction** to summarize history when context grows too large.

### 4. Self-Correction
Agents verify their own work and iterate to improve.

### 5. Tools
Tools are the primary building blocks for agent actions.

---

## 🌟 Use Cases

### Research Agent
- Analyze large codebases
- Find code patterns
- Generate code reports
- Dependency analysis

### Coding Agent
- Generate boilerplate code
- Refactor legacy code
- Fix common bugs
- Create new features

### Documentation Agent
- Auto-generate README files
- Create API documentation
- Add code comments
- Generate user guides

### Cleaning Agent
- Remove unused test files
- Clean build artifacts
- Find unused dependencies
- Free up disk space

---

## 📊 Performance

- **Parallel Execution**: Run multiple agents simultaneously
- **Subagents**: Distribute work across isolated contexts
- **Context Compaction**: Manage long-running agent sessions
- **Error Handling**: Automatic retry and self-correction

---

## 🤝 Contributing

Want to add more agents? Follow this pattern:

1. Create new agent class extending `BaseAgent`
2. Implement the three core methods:
   - `gatherContext(task)`
   - `takeAction(context)`
   - `verifyWork(action)`
3. Register tools for the agent
4. Add to orchestrator
5. Create examples

---

## 📝 License

MIT

---

## 🎉 Credits

Built with insights from **Claude Agent SDK** and **Building Agents with Claude Code**.

Based on the agent harness that powers **Claude Code**.

---

**Happy Agent Building! 🤖🚀**
