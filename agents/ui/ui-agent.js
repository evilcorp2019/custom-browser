/**
 * UI Specialist Agent - Frontend and UI expert
 *
 * Features:
 * - Generate UI components (React, Vue, vanilla JS)
 * - Create responsive CSS/styling
 * - Build complete page layouts
 * - Generate HTML templates
 * - Visual testing and feedback
 * - UI refactoring and optimization
 * - Accessibility checks
 * - Component documentation
 */

const BaseAgent = require('../shared/base-agent');
const fs = require('fs').promises;
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

class UIAgent extends BaseAgent {
  constructor() {
    super('UI Specialist Agent', 'Expert in frontend UI/UX development');

    // Register tools
    this.registerTool({
      name: 'generateComponent',
      description: 'Generate UI component (React/Vue/Vanilla)',
      execute: this.generateComponent.bind(this)
    });

    this.registerTool({
      name: 'generateCSS',
      description: 'Generate CSS styles',
      execute: this.generateCSS.bind(this)
    });

    this.registerTool({
      name: 'generateHTML',
      description: 'Generate HTML template',
      execute: this.generateHTML.bind(this)
    });

    this.registerTool({
      name: 'createLayout',
      description: 'Create complete page layout',
      execute: this.createLayout.bind(this)
    });

    this.registerTool({
      name: 'refactorUI',
      description: 'Refactor and optimize UI code',
      execute: this.refactorUI.bind(this)
    });

    this.registerTool({
      name: 'checkAccessibility',
      description: 'Check accessibility compliance',
      execute: this.checkAccessibility.bind(this)
    });

    // UI tracking
    this.componentsCreated = [];
    this.framework = null;
  }

  /**
   * Step 1: Gather Context
   */
  async gatherContext(task) {
    const context = {
      task,
      timestamp: new Date().toISOString(),
      uiType: this.determineUIType(task),
      framework: await this.detectFramework(),
      existingStyles: [],
      componentName: this.extractComponentName(task)
    };

    // Detect project structure
    context.projectStructure = await this.analyzeProjectStructure();

    // Check for existing UI files
    if (context.componentName) {
      context.existingComponent = await this.findExistingComponent(context.componentName);
    }

    // Scan for existing styles
    context.existingStyles = await this.scanExistingStyles();

    console.log(`🎨 UI Type: ${context.uiType}`);
    console.log(`⚛️  Framework: ${context.framework}`);
    console.log(`📦 Component: ${context.componentName || 'New component'}`);

    return context;
  }

  /**
   * Step 2: Take Action
   */
  async takeAction(context) {
    const action = {
      type: `create_${context.uiType}`,
      startTime: Date.now(),
      files: [],
      components: []
    };

    try {
      switch (context.uiType) {
        case 'component':
          action.result = await this.generateComponent({
            name: context.componentName,
            framework: context.framework,
            task: context.task
          });
          break;

        case 'layout':
          action.result = await this.createLayout({
            task: context.task,
            framework: context.framework
          });
          break;

        case 'css':
          action.result = await this.generateCSS({
            task: context.task,
            componentName: context.componentName
          });
          break;

        case 'html':
          action.result = await this.generateHTML({
            task: context.task
          });
          break;

        case 'refactor':
          action.result = await this.refactorUI({
            task: context.task,
            component: context.existingComponent
          });
          break;

        default:
          action.result = await this.generateComponent({
            name: context.componentName || 'UIComponent',
            framework: context.framework,
            task: context.task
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

    // Rule 1: Check if UI code was generated
    if (!action.result || !action.result.code) {
      verification.issues.push('No UI code generated');
      verification.status = 'failed';
      return verification;
    }

    // Rule 2: Validate HTML/JSX syntax
    const syntaxCheck = this.validateUICode(action.result.code, action.result.type);
    if (!syntaxCheck.valid) {
      verification.issues.push(`Syntax error: ${syntaxCheck.error}`);
      verification.feedback.push('Fix syntax errors');
      verification.status = 'needs_fix';
      return verification;
    }

    // Rule 3: Check for accessibility
    const a11yCheck = this.checkAccessibility({ code: action.result.code });
    if (a11yCheck.issues.length > 0) {
      verification.issues.push(`Accessibility issues: ${a11yCheck.issues.length}`);
      verification.feedback.push('Consider adding ARIA labels and semantic HTML');
    }

    // Rule 4: Check for responsive design
    const responsiveCheck = this.checkResponsive(action.result.code);
    if (!responsiveCheck.isResponsive) {
      verification.feedback.push('Consider adding responsive design');
    }

    // Rule 5: Visual feedback (if applicable)
    if (action.result.filePath && action.result.filePath.endsWith('.html')) {
      verification.feedback.push('Visual review recommended - open file in browser');
    }

    // Success!
    if (syntaxCheck.valid) {
      verification.status = 'success';
      verification.isComplete = true;
      verification.result = {
        code: action.result.code,
        filePath: action.result.filePath,
        type: action.result.type,
        summary: action.result.summary,
        suggestions: verification.feedback
      };
    }

    return verification;
  }

  /**
   * Determine UI type from task
   */
  determineUIType(task) {
    const taskLower = task.toLowerCase();

    if (taskLower.includes('component')) {
      return 'component';
    } else if (taskLower.includes('layout') || taskLower.includes('page')) {
      return 'layout';
    } else if (taskLower.includes('css') || taskLower.includes('style')) {
      return 'css';
    } else if (taskLower.includes('html') || taskLower.includes('template')) {
      return 'html';
    } else if (taskLower.includes('refactor') || taskLower.includes('improve')) {
      return 'refactor';
    } else {
      return 'component';
    }
  }

  /**
   * Detect framework from project
   */
  async detectFramework() {
    try {
      const packageJson = await fs.readFile('package.json', 'utf-8');
      const pkg = JSON.parse(packageJson);

      const deps = {
        ...pkg.dependencies,
        ...pkg.devDependencies
      };

      if (deps['react']) return 'react';
      if (deps['vue']) return 'vue';
      if (deps['electron']) return 'electron';
      if (deps['@angular/core']) return 'angular';

      return 'vanilla';

    } catch {
      return 'vanilla';
    }
  }

  /**
   * Extract component name from task
   */
  extractComponentName(task) {
    // Try to find component name patterns
    const patterns = [
      /component\s+(\w+)/i,
      /create\s+(\w+)/i,
      /(\w+)\s+component/i,
      /build\s+(\w+)/i
    ];

    for (const pattern of patterns) {
      const match = task.match(pattern);
      if (match) {
        return this.capitalize(match[1]);
      }
    }

    return null;
  }

  /**
   * Analyze project structure
   */
  async analyzeProjectStructure() {
    const structure = {
      hasComponents: false,
      hasStyles: false,
      hasPublic: false,
      hasViews: false,
      directories: []
    };

    try {
      const dirs = await fs.readdir('.', { withFileTypes: true });

      for (const dir of dirs) {
        if (dir.isDirectory()) {
          structure.directories.push(dir.name);

          if (dir.name === 'components') structure.hasComponents = true;
          if (dir.name === 'styles' || dir.name === 'css') structure.hasStyles = true;
          if (dir.name === 'public') structure.hasPublic = true;
          if (dir.name === 'views' || dir.name === 'pages') structure.hasViews = true;
        }
      }
    } catch (error) {
      // Ignore
    }

    return structure;
  }

  /**
   * Find existing component
   */
  async findExistingComponent(componentName) {
    const possiblePaths = [
      `src/components/${componentName}.jsx`,
      `src/components/${componentName}.js`,
      `components/${componentName}.jsx`,
      `components/${componentName}.js`,
      `src/${componentName}.jsx`,
      `src/${componentName}.js`
    ];

    for (const filePath of possiblePaths) {
      try {
        const content = await fs.readFile(filePath, 'utf-8');
        return { path: filePath, content };
      } catch {
        // File doesn't exist
      }
    }

    return null;
  }

  /**
   * Scan existing styles
   */
  async scanExistingStyles() {
    const styles = [];

    try {
      const { stdout } = await execAsync(
        'find . -type f \\( -name "*.css" -o -name "*.scss" -o -name "*.less" \\) -not -path "*/node_modules/*" 2>/dev/null || true'
      );

      if (stdout.trim()) {
        styles.push(...stdout.trim().split('\n'));
      }
    } catch {
      // Ignore
    }

    return styles;
  }

  /**
   * Generate UI Component
   */
  async generateComponent({ name, framework, task }) {
    const result = {
      code: '',
      filePath: '',
      type: framework,
      summary: ''
    };

    const componentName = name || 'UIComponent';

    console.log(`🎨 Generating ${framework} component: ${componentName}`);

    // Generate based on framework
    switch (framework) {
      case 'react':
        result.code = this.generateReactComponent(componentName, task);
        result.filePath = `src/components/${componentName}.jsx`;
        break;

      case 'vue':
        result.code = this.generateVueComponent(componentName, task);
        result.filePath = `src/components/${componentName}.vue`;
        break;

      case 'electron':
        result.code = this.generateElectronComponent(componentName, task);
        result.filePath = `src/${componentName}.html`;
        break;

      default:
        result.code = this.generateVanillaComponent(componentName, task);
        result.filePath = `components/${componentName}.html`;
    }

    result.summary = `Generated ${framework} component: ${componentName}`;

    // Ensure directory exists
    const dir = path.dirname(result.filePath);
    await fs.mkdir(dir, { recursive: true });

    // Save file
    await fs.writeFile(result.filePath, result.code, 'utf-8');
    console.log(`✅ Component saved to: ${result.filePath}`);

    this.componentsCreated.push({
      name: componentName,
      path: result.filePath,
      framework
    });

    return result;
  }

  /**
   * Generate React Component
   */
  generateReactComponent(name, task) {
    const hasForm = task.toLowerCase().includes('form');
    const hasButton = task.toLowerCase().includes('button');
    const hasCard = task.toLowerCase().includes('card');

    let jsxContent = '';

    if (hasForm) {
      jsxContent = `
      <form className="${name.toLowerCase()}-form">
        <div className="form-group">
          <label htmlFor="input">Input Label</label>
          <input
            type="text"
            id="input"
            className="form-control"
            placeholder="Enter text"
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Submit
        </button>
      </form>`;
    } else if (hasCard) {
      jsxContent = `
      <div className="${name.toLowerCase()}-card">
        <div className="card-header">
          <h3>Card Title</h3>
        </div>
        <div className="card-body">
          <p>Card content goes here.</p>
        </div>
        <div className="card-footer">
          <button className="btn">Action</button>
        </div>
      </div>`;
    } else if (hasButton) {
      jsxContent = `
      <button
        className="${name.toLowerCase()}-button"
        onClick={handleClick}
      >
        Click Me
      </button>`;
    } else {
      jsxContent = `
      <div className="${name.toLowerCase()}">
        <h2>${name}</h2>
        <p>Component content goes here.</p>
      </div>`;
    }

    return `/**
 * ${name} Component
 * Generated by UI Specialist Agent
 */

import React, { useState } from 'react';
import './${name}.css';

function ${name}() {
  const [state, setState] = useState({});

  const handleClick = () => {
    console.log('Button clicked');
  };

  return (${jsxContent}
  );
}

export default ${name};
`;
  }

  /**
   * Generate Vue Component
   */
  generateVueComponent(name, task) {
    return `<template>
  <div class="${name.toLowerCase()}">
    <h2>{{ title }}</h2>
    <p>{{ message }}</p>
    <button @click="handleClick">Click Me</button>
  </div>
</template>

<script>
export default {
  name: '${name}',
  data() {
    return {
      title: '${name}',
      message: 'Component content goes here.'
    };
  },
  methods: {
    handleClick() {
      console.log('Button clicked');
    }
  }
};
</script>

<style scoped>
.${name.toLowerCase()} {
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

h2 {
  color: #333;
  margin-bottom: 10px;
}

button {
  background: #4CAF50;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

button:hover {
  background: #45a049;
}
</style>
`;
  }

  /**
   * Generate Electron/Vanilla Component
   */
  generateElectronComponent(name, task) {
    return this.generateVanillaComponent(name, task);
  }

  /**
   * Generate Vanilla JS Component
   */
  generateVanillaComponent(name, task) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${name}</title>
  <style>
    .${name.toLowerCase()} {
      padding: 20px;
      max-width: 600px;
      margin: 0 auto;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    .${name.toLowerCase()}-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
      border-radius: 8px;
      margin-bottom: 20px;
    }

    .${name.toLowerCase()}-content {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }

    .btn {
      background: #4CAF50;
      color: white;
      padding: 12px 24px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
      transition: background 0.3s;
    }

    .btn:hover {
      background: #45a049;
    }

    @media (max-width: 768px) {
      .${name.toLowerCase()} {
        padding: 10px;
      }
    }
  </style>
</head>
<body>
  <div class="${name.toLowerCase()}">
    <div class="${name.toLowerCase()}-header">
      <h1>${name}</h1>
      <p>Generated by UI Specialist Agent</p>
    </div>

    <div class="${name.toLowerCase()}-content">
      <h2>Welcome!</h2>
      <p>This is your ${name} component.</p>
      <button class="btn" onclick="handleClick()">Click Me</button>
    </div>
  </div>

  <script>
    function handleClick() {
      alert('Button clicked!');
    }

    // Component initialization
    document.addEventListener('DOMContentLoaded', () => {
      console.log('${name} component loaded');
    });
  </script>
</body>
</html>
`;
  }

  /**
   * Generate CSS
   */
  async generateCSS({ task, componentName }) {
    const result = {
      code: '',
      filePath: '',
      type: 'css',
      summary: ''
    };

    const className = componentName ? componentName.toLowerCase() : 'component';

    result.code = `/**
 * Styles for ${componentName || 'Component'}
 * Generated by UI Specialist Agent
 */

.${className} {
  padding: 20px;
  margin: 20px auto;
  max-width: 1200px;
}

.${className}-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 30px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.${className}-content {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.${className} h1, .${className} h2, .${className} h3 {
  margin-top: 0;
  color: #333;
}

.${className} p {
  line-height: 1.6;
  color: #666;
}

.${className}-button {
  background: #4CAF50;
  color: white;
  padding: 12px 24px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.3s ease;
}

.${className}-button:hover {
  background: #45a049;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
}

/* Responsive Design */
@media (max-width: 768px) {
  .${className} {
    padding: 10px;
  }

  .${className}-header {
    padding: 20px;
  }
}

@media (max-width: 480px) {
  .${className}-button {
    width: 100%;
  }
}
`;

    result.filePath = `src/styles/${componentName || 'component'}.css`;
    result.summary = `Generated CSS for ${componentName || 'component'}`;

    // Ensure directory exists
    await fs.mkdir('src/styles', { recursive: true });

    // Save file
    await fs.writeFile(result.filePath, result.code, 'utf-8');
    console.log(`✅ CSS saved to: ${result.filePath}`);

    return result;
  }

  /**
   * Generate HTML Template
   */
  async generateHTML({ task }) {
    const result = {
      code: '',
      filePath: 'index.html',
      type: 'html',
      summary: 'Generated HTML template'
    };

    result.code = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Generated by UI Specialist Agent">
  <title>My App</title>
  <link rel="stylesheet" href="styles/main.css">
</head>
<body>
  <header class="app-header">
    <nav class="navbar">
      <div class="logo">MyApp</div>
      <ul class="nav-menu">
        <li><a href="#home">Home</a></li>
        <li><a href="#about">About</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </nav>
  </header>

  <main class="app-main">
    <section class="hero">
      <h1>Welcome to MyApp</h1>
      <p>Generated by UI Specialist Agent</p>
      <button class="cta-button">Get Started</button>
    </section>

    <section class="features">
      <div class="feature-card">
        <h3>Feature 1</h3>
        <p>Description of feature 1</p>
      </div>
      <div class="feature-card">
        <h3>Feature 2</h3>
        <p>Description of feature 2</p>
      </div>
      <div class="feature-card">
        <h3>Feature 3</h3>
        <p>Description of feature 3</p>
      </div>
    </section>
  </main>

  <footer class="app-footer">
    <p>&copy; 2025 MyApp. All rights reserved.</p>
  </footer>

  <script src="scripts/main.js"></script>
</body>
</html>
`;

    await fs.writeFile(result.filePath, result.code, 'utf-8');
    console.log(`✅ HTML saved to: ${result.filePath}`);

    return result;
  }

  /**
   * Create Layout
   */
  async createLayout({ task, framework }) {
    return await this.generateComponent({
      name: 'Layout',
      framework,
      task
    });
  }

  /**
   * Refactor UI
   */
  async refactorUI({ task, component }) {
    if (!component) {
      throw new Error('No component found to refactor');
    }

    const result = {
      code: component.content,
      filePath: component.path,
      type: 'refactor',
      summary: 'Refactored UI code',
      improvements: []
    };

    // Apply refactoring improvements
    let code = component.content;

    // Add accessibility improvements
    if (!code.includes('aria-')) {
      code = code.replace(/<button/g, '<button aria-label="Button"');
      result.improvements.push('Added ARIA labels');
    }

    // Add responsive meta tag if missing
    if (code.includes('<head>') && !code.includes('viewport')) {
      code = code.replace('</head>', '  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n</head>');
      result.improvements.push('Added viewport meta tag');
    }

    result.code = code;

    return result;
  }

  /**
   * Check Accessibility
   */
  checkAccessibility({ code }) {
    const issues = [];

    // Check for alt attributes on images
    if (code.includes('<img') && !code.includes('alt=')) {
      issues.push('Images missing alt attributes');
    }

    // Check for ARIA labels
    if (code.includes('<button') && !code.includes('aria-')) {
      issues.push('Buttons missing ARIA labels');
    }

    // Check for semantic HTML
    if (!code.includes('<header') && !code.includes('<main') && !code.includes('<footer')) {
      issues.push('Consider using semantic HTML elements');
    }

    return { issues };
  }

  /**
   * Check Responsive Design
   */
  checkResponsive(code) {
    const isResponsive =
      code.includes('viewport') ||
      code.includes('@media') ||
      code.includes('max-width') ||
      code.includes('min-width');

    return { isResponsive };
  }

  /**
   * Validate UI Code
   */
  validateUICode(code, type) {
    try {
      // Basic validation
      if (type === 'react' || type === 'jsx') {
        // Check for balanced JSX tags
        const openTags = (code.match(/<[^/][^>]*>/g) || []).length;
        const closeTags = (code.match(/<\/[^>]+>/g) || []).length;

        if (openTags !== closeTags) {
          return { valid: false, error: 'Unbalanced JSX tags' };
        }
      }

      if (type === 'html') {
        // Check for basic HTML structure
        if (!code.includes('<!DOCTYPE') && !code.includes('<html')) {
          return { valid: false, error: 'Missing HTML structure' };
        }
      }

      return { valid: true };

    } catch (error) {
      return { valid: false, error: error.message };
    }
  }

  /**
   * Helper: Capitalize string
   */
  capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
}

module.exports = UIAgent;
