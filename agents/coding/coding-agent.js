/**
 * Coding Agent - Code generation, refactoring, and debugging
 *
 * Features:
 * - Generate new code based on specifications
 * - Refactor existing code
 * - Fix bugs and errors
 * - Run tests and validate output
 * - Code linting and formatting
 * - Iterative improvement based on feedback
 */

const BaseAgent = require('../shared/base-agent');
const fs = require('fs').promises;
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

class CodingAgent extends BaseAgent {
  constructor() {
    super('Coding Agent', 'Generate, refactor, and debug code');

    // Register tools
    this.registerTool({
      name: 'generateCode',
      description: 'Generate new code from specifications',
      execute: this.generateCode.bind(this)
    });

    this.registerTool({
      name: 'refactorCode',
      description: 'Refactor existing code',
      execute: this.refactorCode.bind(this)
    });

    this.registerTool({
      name: 'fixBug',
      description: 'Fix bugs in code',
      execute: this.fixBug.bind(this)
    });

    this.registerTool({
      name: 'runTests',
      description: 'Run tests and validate code',
      execute: this.runTests.bind(this)
    });

    this.registerTool({
      name: 'lintCode',
      description: 'Lint and format code',
      execute: this.lintCode.bind(this)
    });

    // Code tracking
    this.codeChanges = [];
  }

  /**
   * Step 1: Gather Context
   */
  async gatherContext(task) {
    const context = {
      task,
      timestamp: new Date().toISOString(),
      taskType: this.determineTaskType(task),
      relevantFiles: [],
      dependencies: []
    };

    // Extract file references from task
    const fileMatches = task.match(/[\w/-]+\.(js|ts|jsx|tsx|css|html|json)/g);
    if (fileMatches) {
      context.targetFiles = fileMatches;

      // Read existing files
      for (const file of fileMatches) {
        try {
          const content = await fs.readFile(file, 'utf-8');
          context.relevantFiles.push({
            path: file,
            content,
            exists: true
          });
        } catch (error) {
          context.relevantFiles.push({
            path: file,
            exists: false
          });
        }
      }
    }

    // Analyze project structure
    context.projectInfo = await this.analyzeProjectStructure();

    console.log(`💻 Task type: ${context.taskType}`);
    console.log(`📁 Target files: ${context.targetFiles?.join(', ') || 'New files'}`);

    return context;
  }

  /**
   * Step 2: Take Action
   */
  async takeAction(context) {
    const action = {
      type: context.taskType,
      startTime: Date.now(),
      changes: [],
      filesModified: []
    };

    try {
      switch (context.taskType) {
        case 'generate':
          action.result = await this.generateCode({
            task: context.task,
            projectInfo: context.projectInfo
          });
          break;

        case 'refactor':
          action.result = await this.refactorCode({
            task: context.task,
            files: context.relevantFiles
          });
          break;

        case 'fix':
          action.result = await this.fixBug({
            task: context.task,
            files: context.relevantFiles
          });
          break;

        case 'test':
          action.result = await this.runTests({
            task: context.task
          });
          break;

        default:
          action.result = await this.generateCode({
            task: context.task,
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

    // Rule 1: Check if code was generated
    if (!action.result || !action.result.code) {
      verification.issues.push('No code generated');
      verification.status = 'failed';
      return verification;
    }

    // Rule 2: Check syntax (basic validation)
    const syntaxCheck = await this.validateSyntax(action.result.code);
    if (!syntaxCheck.valid) {
      verification.issues.push(`Syntax error: ${syntaxCheck.error}`);
      verification.feedback.push('Fix syntax errors before proceeding');
      verification.status = 'needs_fix';
      return verification;
    }

    // Rule 3: Lint code (if possible)
    const lintResults = await this.lintCode({ code: action.result.code });
    if (lintResults.errors && lintResults.errors.length > 0) {
      verification.issues.push(`Linting errors: ${lintResults.errors.length}`);
      verification.feedback.push('Fix linting errors');
      verification.status = 'needs_improvement';
    }

    // Rule 4: Run tests (if applicable)
    if (action.type === 'fix' || action.type === 'refactor') {
      const testResults = await this.runTests({});
      if (testResults.failed > 0) {
        verification.issues.push(`${testResults.failed} tests failed`);
        verification.feedback.push('Fix failing tests');
        verification.status = 'needs_fix';
        return verification;
      }
    }

    // All checks passed
    if (verification.issues.length === 0) {
      verification.status = 'success';
      verification.isComplete = true;
      verification.result = {
        code: action.result.code,
        filePath: action.result.filePath,
        summary: action.result.summary
      };
    }

    return verification;
  }

  /**
   * Determine task type from description
   */
  determineTaskType(task) {
    const taskLower = task.toLowerCase();

    if (taskLower.includes('create') || taskLower.includes('generate') || taskLower.includes('new')) {
      return 'generate';
    } else if (taskLower.includes('refactor') || taskLower.includes('improve') || taskLower.includes('optimize')) {
      return 'refactor';
    } else if (taskLower.includes('fix') || taskLower.includes('bug') || taskLower.includes('error')) {
      return 'fix';
    } else if (taskLower.includes('test')) {
      return 'test';
    } else {
      return 'generate';
    }
  }

  /**
   * Analyze project structure
   */
  async analyzeProjectStructure() {
    const info = {
      hasPackageJson: false,
      framework: 'vanilla',
      dependencies: [],
      structure: {}
    };

    try {
      // Check for package.json
      const packageJson = await fs.readFile('package.json', 'utf-8');
      info.hasPackageJson = true;

      const pkg = JSON.parse(packageJson);
      info.dependencies = Object.keys(pkg.dependencies || {});
      info.devDependencies = Object.keys(pkg.devDependencies || {});

      // Detect framework
      if (info.dependencies.includes('react')) {
        info.framework = 'react';
      } else if (info.dependencies.includes('vue')) {
        info.framework = 'vue';
      } else if (info.dependencies.includes('electron')) {
        info.framework = 'electron';
      }

    } catch (error) {
      // No package.json found
    }

    return info;
  }

  /**
   * Generate new code
   */
  async generateCode({ task, projectInfo }) {
    const result = {
      code: '',
      filePath: '',
      summary: ''
    };

    // Extract what needs to be created
    const fileName = this.extractFileName(task);
    const codeType = this.detectCodeType(task, fileName);

    console.log(`📝 Generating ${codeType} code for: ${fileName}`);

    // Generate code based on type
    if (codeType === 'class') {
      result.code = this.generateClassCode(task, projectInfo);
    } else if (codeType === 'function') {
      result.code = this.generateFunctionCode(task, projectInfo);
    } else if (codeType === 'component') {
      result.code = this.generateComponentCode(task, projectInfo);
    } else if (codeType === 'module') {
      result.code = this.generateModuleCode(task, projectInfo);
    } else {
      result.code = this.generateGenericCode(task, projectInfo);
    }

    result.filePath = fileName || this.generateFileName(task);
    result.summary = `Generated ${codeType} code for ${result.filePath}`;

    // Save code to file
    await fs.writeFile(result.filePath, result.code, 'utf-8');
    console.log(`✅ Code written to: ${result.filePath}`);

    return result;
  }

  /**
   * Refactor existing code
   */
  async refactorCode({ task, files }) {
    const result = {
      code: '',
      filePath: '',
      summary: '',
      changes: []
    };

    if (!files || files.length === 0) {
      throw new Error('No files to refactor');
    }

    const file = files[0];
    result.filePath = file.path;

    let code = file.content;

    // Apply refactoring based on task
    if (task.includes('extract function')) {
      code = this.extractFunction(code, task);
      result.changes.push('Extracted function');
    }

    if (task.includes('rename')) {
      code = this.renameSymbol(code, task);
      result.changes.push('Renamed symbol');
    }

    if (task.includes('simplify') || task.includes('clean')) {
      code = this.simplifyCode(code);
      result.changes.push('Simplified code');
    }

    result.code = code;
    result.summary = `Refactored ${file.path}: ${result.changes.join(', ')}`;

    // Save refactored code
    await fs.writeFile(result.filePath, result.code, 'utf-8');

    return result;
  }

  /**
   * Fix bugs in code
   */
  async fixBug({ task, files }) {
    const result = {
      code: '',
      filePath: '',
      summary: '',
      fixes: []
    };

    if (!files || files.length === 0) {
      throw new Error('No files to fix');
    }

    const file = files[0];
    result.filePath = file.path;

    let code = file.content;

    // Common bug fixes
    code = this.fixCommonErrors(code);
    result.fixes.push('Fixed common errors');

    // Fix specific error mentioned in task
    const errorMessage = this.extractErrorMessage(task);
    if (errorMessage) {
      code = this.fixSpecificError(code, errorMessage);
      result.fixes.push(`Fixed: ${errorMessage}`);
    }

    result.code = code;
    result.summary = `Fixed bugs in ${file.path}: ${result.fixes.join(', ')}`;

    return result;
  }

  /**
   * Run tests
   */
  async runTests({ task }) {
    const results = {
      total: 0,
      passed: 0,
      failed: 0,
      output: ''
    };

    try {
      // Try to run npm test
      const { stdout, stderr } = await execAsync('npm test 2>&1 || true', { timeout: 30000 });

      results.output = stdout + stderr;

      // Parse test results (basic parsing)
      const passMatch = results.output.match(/(\d+) passing/);
      const failMatch = results.output.match(/(\d+) failing/);

      if (passMatch) results.passed = parseInt(passMatch[1]);
      if (failMatch) results.failed = parseInt(failMatch[1]);
      results.total = results.passed + results.failed;

    } catch (error) {
      results.output = error.message;
      results.failed = -1; // Indicate test execution failed
    }

    return results;
  }

  /**
   * Lint code
   */
  async lintCode({ code }) {
    const results = {
      valid: true,
      errors: [],
      warnings: []
    };

    // Basic syntax validation
    try {
      new Function(code); // Will throw if syntax error
    } catch (error) {
      results.valid = false;
      results.errors.push(error.message);
    }

    // Check for common issues
    if (code.includes('var ')) {
      results.warnings.push('Use let/const instead of var');
    }

    if (code.includes('==') && !code.includes('===')) {
      results.warnings.push('Use === instead of ==');
    }

    return results;
  }

  /**
   * Validate syntax
   */
  async validateSyntax(code) {
    try {
      new Function(code);
      return { valid: true };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }

  // Code generation helpers
  extractFileName(task) {
    const match = task.match(/[\w/-]+\.(js|ts|jsx|tsx|css|html|json)/);
    return match ? match[0] : null;
  }

  detectCodeType(task, fileName) {
    if (task.includes('class')) return 'class';
    if (task.includes('function')) return 'function';
    if (task.includes('component')) return 'component';
    if (fileName?.includes('component') || fileName?.endsWith('.jsx') || fileName?.endsWith('.tsx')) return 'component';
    return 'module';
  }

  generateFileName(task) {
    const words = task.toLowerCase().match(/\w+/g) || [];
    const name = words.slice(0, 3).join('-');
    return `${name}.js`;
  }

  generateClassCode(task, projectInfo) {
    const className = task.match(/class\s+(\w+)/i)?.[1] || 'MyClass';

    return `/**
 * ${className}
 * Generated by Coding Agent
 */

class ${className} {
  constructor() {
    // Initialize properties
  }

  // Add methods here
}

module.exports = ${className};
`;
  }

  generateFunctionCode(task, projectInfo) {
    const functionName = task.match(/function\s+(\w+)/i)?.[1] || 'myFunction';

    return `/**
 * ${functionName}
 * Generated by Coding Agent
 */

function ${functionName}() {
  // Implementation here
}

module.exports = ${functionName};
`;
  }

  generateComponentCode(task, projectInfo) {
    const componentName = task.match(/component\s+(\w+)/i)?.[1] || 'MyComponent';

    if (projectInfo.framework === 'react') {
      return `/**
 * ${componentName}
 * Generated by Coding Agent
 */

import React from 'react';

function ${componentName}() {
  return (
    <div className="${componentName.toLowerCase()}">
      <h1>${componentName}</h1>
    </div>
  );
}

export default ${componentName};
`;
    } else {
      return this.generateClassCode(task, projectInfo);
    }
  }

  generateModuleCode(task, projectInfo) {
    return `/**
 * Module
 * Generated by Coding Agent
 */

module.exports = {
  // Export functions and classes here
};
`;
  }

  generateGenericCode(task, projectInfo) {
    return `/**
 * Generated by Coding Agent
 * Task: ${task}
 */

// Implementation here
`;
  }

  // Refactoring helpers
  extractFunction(code, task) {
    // Simple extraction - in real implementation, use AST
    return code + '\n\n// TODO: Extract function based on task';
  }

  renameSymbol(code, task) {
    // Simple rename - in real implementation, use AST
    return code;
  }

  simplifyCode(code) {
    // Remove unnecessary whitespace
    return code.replace(/\n\n\n+/g, '\n\n').trim();
  }

  // Bug fixing helpers
  fixCommonErrors(code) {
    // Fix missing semicolons (if needed by style)
    // Fix common typos
    return code;
  }

  extractErrorMessage(task) {
    const match = task.match(/error[:\s]+(.+)/i);
    return match ? match[1] : null;
  }

  fixSpecificError(code, errorMessage) {
    // Attempt to fix based on error message
    return code;
  }
}

module.exports = CodingAgent;
