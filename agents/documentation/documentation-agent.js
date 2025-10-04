/**
 * Documentation Agent - Generate and maintain documentation
 *
 * Features:
 * - Generate README files
 * - Create API documentation
 * - Generate inline code comments
 * - Create user guides and tutorials
 * - Update existing documentation
 * - Cross-reference documentation
 */

const BaseAgent = require('../shared/base-agent');
const fs = require('fs').promises;
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

class DocumentationAgent extends BaseAgent {
  constructor() {
    super('Documentation Agent', 'Generate and maintain project documentation');

    // Register tools
    this.registerTool({
      name: 'generateReadme',
      description: 'Generate README.md file',
      execute: this.generateReadme.bind(this)
    });

    this.registerTool({
      name: 'generateApiDocs',
      description: 'Generate API documentation',
      execute: this.generateApiDocs.bind(this)
    });

    this.registerTool({
      name: 'addCodeComments',
      description: 'Add inline comments to code',
      execute: this.addCodeComments.bind(this)
    });

    this.registerTool({
      name: 'generateGuide',
      description: 'Generate user guide or tutorial',
      execute: this.generateGuide.bind(this)
    });

    // Documentation tracking
    this.docsCreated = [];
  }

  /**
   * Step 1: Gather Context
   */
  async gatherContext(task) {
    const context = {
      task,
      timestamp: new Date().toISOString(),
      docType: this.determineDocType(task),
      projectInfo: {},
      codeFiles: [],
      existingDocs: []
    };

    // Analyze project
    context.projectInfo = await this.analyzeProject();

    // Find existing documentation
    context.existingDocs = await this.findExistingDocs();

    // Scan code files for documentation
    if (context.docType === 'api' || context.docType === 'comments') {
      context.codeFiles = await this.scanCodeFiles();
    }

    console.log(`📚 Documentation type: ${context.docType}`);
    console.log(`📁 Project: ${context.projectInfo.name || 'Unknown'}`);
    console.log(`📝 Existing docs: ${context.existingDocs.length}`);

    return context;
  }

  /**
   * Step 2: Take Action
   */
  async takeAction(context) {
    const action = {
      type: `generate_${context.docType}`,
      startTime: Date.now(),
      docs: [],
      filesCreated: []
    };

    try {
      switch (context.docType) {
        case 'readme':
          action.result = await this.generateReadme({
            projectInfo: context.projectInfo,
            codeFiles: context.codeFiles
          });
          break;

        case 'api':
          action.result = await this.generateApiDocs({
            codeFiles: context.codeFiles,
            projectInfo: context.projectInfo
          });
          break;

        case 'comments':
          action.result = await this.addCodeComments({
            codeFiles: context.codeFiles
          });
          break;

        case 'guide':
          action.result = await this.generateGuide({
            task: context.task,
            projectInfo: context.projectInfo
          });
          break;

        default:
          action.result = await this.generateReadme({
            projectInfo: context.projectInfo
          });
      }

      action.endTime = Date.now();
      action.duration = action.endTime - action.startTime;

      return action;

    } catch (error) {
      action.error = error.message;
      return action;
    }
  }

  /**
   * Step 3: Verify Work
   */
  async verifyWork(action) {
    const verification = {
      status: 'pending',
      isComplete: false,
      result: null,
      issues: [],
      feedback: []
    };

    // Rule 1: Check if documentation was generated
    if (!action.result || !action.result.content) {
      verification.issues.push('No documentation generated');
      verification.status = 'failed';
      return verification;
    }

    // Rule 2: Check documentation quality
    const qualityCheck = this.checkDocQuality(action.result.content);

    if (qualityCheck.score < 60) {
      verification.issues.push('Documentation quality below threshold');
      verification.feedback.push(...qualityCheck.suggestions);
      verification.status = 'needs_improvement';
    }

    // Rule 3: Check for completeness
    const completenessCheck = this.checkCompleteness(action.result.content, action.type);

    if (!completenessCheck.complete) {
      verification.issues.push('Documentation incomplete');
      verification.feedback.push(...completenessCheck.missing);
      verification.status = 'needs_improvement';
    }

    // Rule 4: Check formatting
    const formatCheck = this.checkFormatting(action.result.content);

    if (!formatCheck.valid) {
      verification.issues.push('Formatting issues found');
      verification.feedback.push(...formatCheck.issues);
    }

    // All checks passed
    if (verification.issues.length === 0 || qualityCheck.score >= 80) {
      verification.status = 'success';
      verification.isComplete = true;
      verification.result = {
        content: action.result.content,
        filePath: action.result.filePath,
        summary: action.result.summary
      };
    }

    return verification;
  }

  /**
   * Determine documentation type
   */
  determineDocType(task) {
    const taskLower = task.toLowerCase();

    if (taskLower.includes('readme')) {
      return 'readme';
    } else if (taskLower.includes('api') || taskLower.includes('reference')) {
      return 'api';
    } else if (taskLower.includes('comment') || taskLower.includes('inline')) {
      return 'comments';
    } else if (taskLower.includes('guide') || taskLower.includes('tutorial')) {
      return 'guide';
    } else {
      return 'readme';
    }
  }

  /**
   * Analyze project structure
   */
  async analyzeProject() {
    const info = {
      name: '',
      description: '',
      version: '',
      dependencies: [],
      scripts: {},
      structure: {},
      features: []
    };

    try {
      // Read package.json
      const packageJson = await fs.readFile('package.json', 'utf-8');
      const pkg = JSON.parse(packageJson);

      info.name = pkg.name || 'Unnamed Project';
      info.description = pkg.description || '';
      info.version = pkg.version || '1.0.0';
      info.dependencies = Object.keys(pkg.dependencies || {});
      info.devDependencies = Object.keys(pkg.devDependencies || {});
      info.scripts = pkg.scripts || {};

    } catch (error) {
      info.name = 'Unnamed Project';
    }

    // Analyze directory structure
    try {
      const dirs = await fs.readdir('.', { withFileTypes: true });
      info.structure = {
        hasSrc: dirs.some(d => d.isDirectory() && d.name === 'src'),
        hasTests: dirs.some(d => d.isDirectory() && (d.name === 'test' || d.name === 'tests')),
        hasDocs: dirs.some(d => d.isDirectory() && d.name === 'docs'),
        hasAgents: dirs.some(d => d.isDirectory() && d.name === 'agents')
      };
    } catch (error) {
      // Ignore
    }

    // Detect features
    if (info.dependencies.includes('electron')) {
      info.features.push('Electron app');
    }
    if (info.dependencies.includes('react')) {
      info.features.push('React');
    }
    if (info.structure.hasAgents) {
      info.features.push('AI Agents');
    }

    return info;
  }

  /**
   * Find existing documentation files
   */
  async findExistingDocs() {
    const docs = [];
    const docPatterns = ['*.md', 'docs/**/*.md', 'README*', 'CHANGELOG*', 'CONTRIBUTING*'];

    try {
      const { stdout } = await execAsync(
        'find . -type f \\( -name "*.md" -o -name "README*" -o -name "CHANGELOG*" \\) -not -path "*/node_modules/*" 2>/dev/null || true'
      );

      if (stdout.trim()) {
        docs.push(...stdout.trim().split('\n'));
      }
    } catch (error) {
      // Ignore
    }

    return docs;
  }

  /**
   * Scan code files for documentation
   */
  async scanCodeFiles() {
    const files = [];

    try {
      const { stdout } = await execAsync(
        'find . -type f \\( -name "*.js" -o -name "*.ts" \\) -not -path "*/node_modules/*" 2>/dev/null || true'
      );

      if (stdout.trim()) {
        const filePaths = stdout.trim().split('\n');

        for (const filePath of filePaths.slice(0, 20)) { // Limit to 20 files
          try {
            const content = await fs.readFile(filePath, 'utf-8');
            const analysis = this.analyzeCodeFile(content, filePath);

            files.push({
              path: filePath,
              ...analysis
            });
          } catch (error) {
            // Skip file
          }
        }
      }
    } catch (error) {
      // Ignore
    }

    return files;
  }

  /**
   * Analyze code file
   */
  analyzeCodeFile(content, filePath) {
    const analysis = {
      functions: [],
      classes: [],
      exports: [],
      hasComments: false
    };

    // Extract functions
    const functionRegex = /(?:async\s+)?(?:function\s+(\w+)|(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>)/g;
    let match;
    while ((match = functionRegex.exec(content)) !== null) {
      analysis.functions.push(match[1] || match[2]);
    }

    // Extract classes
    const classRegex = /class\s+(\w+)/g;
    while ((match = classRegex.exec(content)) !== null) {
      analysis.classes.push(match[1]);
    }

    // Check for comments
    analysis.hasComments = content.includes('/**') || content.includes('//');

    return analysis;
  }

  /**
   * Generate README.md
   */
  async generateReadme({ projectInfo, codeFiles = [] }) {
    const result = {
      content: '',
      filePath: 'README.md',
      summary: 'Generated README.md'
    };

    const sections = [];

    // Title
    sections.push(`# ${projectInfo.name}\n`);

    // Description
    if (projectInfo.description) {
      sections.push(`${projectInfo.description}\n`);
    }

    // Features
    if (projectInfo.features && projectInfo.features.length > 0) {
      sections.push(`## Features\n`);
      projectInfo.features.forEach(feature => {
        sections.push(`- ${feature}`);
      });
      sections.push('');
    }

    // Installation
    sections.push(`## Installation\n`);
    sections.push('```bash');
    sections.push('npm install');
    sections.push('```\n');

    // Usage
    sections.push(`## Usage\n`);
    if (projectInfo.scripts && Object.keys(projectInfo.scripts).length > 0) {
      sections.push('```bash');
      Object.keys(projectInfo.scripts).forEach(script => {
        sections.push(`npm run ${script}  # ${projectInfo.scripts[script]}`);
      });
      sections.push('```\n');
    }

    // Project Structure
    if (projectInfo.structure) {
      sections.push(`## Project Structure\n`);
      sections.push('```');
      sections.push('.');
      if (projectInfo.structure.hasSrc) sections.push('├── src/          # Source code');
      if (projectInfo.structure.hasTests) sections.push('├── tests/        # Test files');
      if (projectInfo.structure.hasDocs) sections.push('├── docs/         # Documentation');
      if (projectInfo.structure.hasAgents) sections.push('├── agents/       # AI Agents');
      sections.push('└── package.json  # Project configuration');
      sections.push('```\n');
    }

    // Dependencies
    if (projectInfo.dependencies && projectInfo.dependencies.length > 0) {
      sections.push(`## Dependencies\n`);
      projectInfo.dependencies.forEach(dep => {
        sections.push(`- ${dep}`);
      });
      sections.push('');
    }

    // License
    sections.push(`## License\n`);
    sections.push('MIT\n');

    result.content = sections.join('\n');

    // Save to file
    await fs.writeFile(result.filePath, result.content, 'utf-8');
    console.log(`✅ README.md created`);

    return result;
  }

  /**
   * Generate API documentation
   */
  async generateApiDocs({ codeFiles, projectInfo }) {
    const result = {
      content: '',
      filePath: 'docs/API.md',
      summary: 'Generated API documentation'
    };

    const sections = [];

    sections.push(`# API Documentation\n`);
    sections.push(`Project: ${projectInfo.name}\n`);
    sections.push(`Generated: ${new Date().toISOString()}\n`);
    sections.push('---\n');

    // Document each file
    for (const file of codeFiles) {
      if (file.functions.length > 0 || file.classes.length > 0) {
        sections.push(`## ${file.path}\n`);

        // Classes
        if (file.classes.length > 0) {
          sections.push(`### Classes\n`);
          file.classes.forEach(className => {
            sections.push(`#### ${className}\n`);
            sections.push('Description: TODO\n');
          });
        }

        // Functions
        if (file.functions.length > 0) {
          sections.push(`### Functions\n`);
          file.functions.forEach(funcName => {
            sections.push(`#### ${funcName}\n`);
            sections.push('```javascript');
            sections.push(`${funcName}()`);
            sections.push('```\n');
            sections.push('Description: TODO\n');
          });
        }

        sections.push('---\n');
      }
    }

    result.content = sections.join('\n');

    // Ensure docs directory exists
    await fs.mkdir('docs', { recursive: true });

    // Save to file
    await fs.writeFile(result.filePath, result.content, 'utf-8');
    console.log(`✅ API documentation created at ${result.filePath}`);

    return result;
  }

  /**
   * Add comments to code
   */
  async addCodeComments({ codeFiles }) {
    const result = {
      content: '',
      filePath: '',
      summary: '',
      filesUpdated: []
    };

    for (const file of codeFiles.slice(0, 5)) { // Limit to 5 files
      try {
        const content = await fs.readFile(file.path, 'utf-8');

        // Add file-level comment if missing
        let commented = content;

        if (!content.startsWith('/**')) {
          const fileComment = `/**
 * ${path.basename(file.path)}
 *
 * Description: TODO
 */\n\n`;
          commented = fileComment + content;
        }

        // Save updated file
        await fs.writeFile(file.path, commented, 'utf-8');
        result.filesUpdated.push(file.path);

      } catch (error) {
        console.error(`Failed to update ${file.path}: ${error.message}`);
      }
    }

    result.summary = `Added comments to ${result.filesUpdated.length} files`;
    result.content = `Updated files:\n${result.filesUpdated.join('\n')}`;

    return result;
  }

  /**
   * Generate user guide
   */
  async generateGuide({ task, projectInfo }) {
    const result = {
      content: '',
      filePath: 'docs/GUIDE.md',
      summary: 'Generated user guide'
    };

    const sections = [];

    sections.push(`# User Guide\n`);
    sections.push(`## ${projectInfo.name}\n`);

    sections.push(`## Getting Started\n`);
    sections.push('1. Install dependencies\n');
    sections.push('```bash\nnpm install\n```\n');

    sections.push('2. Run the application\n');
    sections.push('```bash\nnpm start\n```\n');

    sections.push(`## Features\n`);
    sections.push('TODO: Document features\n');

    sections.push(`## Troubleshooting\n`);
    sections.push('TODO: Common issues and solutions\n');

    result.content = sections.join('\n');

    // Ensure docs directory exists
    await fs.mkdir('docs', { recursive: true });

    // Save to file
    await fs.writeFile(result.filePath, result.content, 'utf-8');
    console.log(`✅ User guide created at ${result.filePath}`);

    return result;
  }

  /**
   * Check documentation quality
   */
  checkDocQuality(content) {
    let score = 100;
    const suggestions = [];

    // Check length
    if (content.length < 200) {
      score -= 30;
      suggestions.push('Documentation is too short');
    }

    // Check for code examples
    if (!content.includes('```')) {
      score -= 20;
      suggestions.push('Add code examples');
    }

    // Check for headings
    if (!content.includes('##')) {
      score -= 20;
      suggestions.push('Add section headings');
    }

    // Check for lists
    if (!content.includes('-') && !content.includes('*')) {
      score -= 10;
      suggestions.push('Use lists for better readability');
    }

    return { score, suggestions };
  }

  /**
   * Check completeness
   */
  checkCompleteness(content, docType) {
    const result = {
      complete: true,
      missing: []
    };

    if (docType.includes('readme')) {
      if (!content.includes('Installation')) result.missing.push('Installation section');
      if (!content.includes('Usage')) result.missing.push('Usage section');
    }

    if (docType.includes('api')) {
      if (!content.includes('Function') && !content.includes('Class')) {
        result.missing.push('API documentation');
      }
    }

    result.complete = result.missing.length === 0;

    return result;
  }

  /**
   * Check formatting
   */
  checkFormatting(content) {
    const issues = [];

    // Check for proper markdown
    if (content.includes('<br>') || content.includes('<p>')) {
      issues.push('Use Markdown instead of HTML tags');
    }

    return {
      valid: issues.length === 0,
      issues
    };
  }
}

module.exports = DocumentationAgent;
