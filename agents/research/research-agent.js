/**
 * Research Agent - Deep research capabilities
 *
 * Features:
 * - Searches through file systems
 * - Analyzes and synthesizes information from multiple sources
 * - Cross-references data across files
 * - Generates detailed reports
 * - Uses subagents for parallel search
 */

const BaseAgent = require('../shared/base-agent');
const fs = require('fs').promises;
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

class ResearchAgent extends BaseAgent {
  constructor() {
    super('Research Agent', 'Deep research across codebases and documents');

    // Register tools
    this.registerTool({
      name: 'searchFiles',
      description: 'Search for patterns in files using grep',
      execute: this.searchFiles.bind(this)
    });

    this.registerTool({
      name: 'readFile',
      description: 'Read file contents',
      execute: this.readFile.bind(this)
    });

    this.registerTool({
      name: 'listFiles',
      description: 'List files in a directory',
      execute: this.listFiles.bind(this)
    });

    this.registerTool({
      name: 'analyzeCode',
      description: 'Analyze code structure and dependencies',
      execute: this.analyzeCode.bind(this)
    });

    // Research storage
    this.researchData = {
      findings: [],
      sources: [],
      crossReferences: {}
    };
  }

  /**
   * Step 1: Gather Context
   */
  async gatherContext(task) {
    const context = {
      task,
      timestamp: new Date().toISOString(),
      searchPaths: [],
      relevantFiles: []
    };

    // Determine search scope
    if (task.includes('code') || task.includes('function')) {
      context.searchPaths = ['.', './src', './lib', './agents'];
      context.fileExtensions = ['.js', '.ts', '.jsx', '.tsx'];
    } else if (task.includes('documentation') || task.includes('docs')) {
      context.searchPaths = ['.', './docs'];
      context.fileExtensions = ['.md', '.txt', '.rst'];
    } else {
      context.searchPaths = ['.'];
      context.fileExtensions = ['.js', '.ts', '.md', '.json'];
    }

    // Extract keywords from task
    context.keywords = this.extractKeywords(task);

    console.log(`🔍 Research scope: ${context.searchPaths.join(', ')}`);
    console.log(`🔑 Keywords: ${context.keywords.join(', ')}`);

    return context;
  }

  /**
   * Step 2: Take Action
   */
  async takeAction(context) {
    const action = {
      type: 'research',
      startTime: Date.now(),
      results: []
    };

    try {
      // Parallel search using multiple strategies
      const searchPromises = [];

      // Strategy 1: File name search
      for (const keyword of context.keywords) {
        searchPromises.push(
          this.searchFilesByName(keyword, context.searchPaths)
        );
      }

      // Strategy 2: Content search
      for (const keyword of context.keywords) {
        searchPromises.push(
          this.searchFiles({ pattern: keyword, paths: context.searchPaths })
        );
      }

      // Execute all searches in parallel
      const searchResults = await Promise.allSettled(searchPromises);

      // Collect successful results
      for (const result of searchResults) {
        if (result.status === 'fulfilled' && result.value) {
          action.results.push(result.value);
        }
      }

      // Analyze findings
      action.analysis = await this.analyzefindings(action.results);

      // Store findings
      this.researchData.findings.push({
        timestamp: new Date().toISOString(),
        task: context.task,
        results: action.results,
        analysis: action.analysis
      });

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
      issues: []
    };

    // Check if we have results
    if (!action.results || action.results.length === 0) {
      verification.issues.push('No results found');
      verification.status = 'incomplete';
      return verification;
    }

    // Check if we have meaningful analysis
    if (!action.analysis || Object.keys(action.analysis).length === 0) {
      verification.issues.push('Analysis incomplete');
      verification.status = 'incomplete';
      return verification;
    }

    // Generate research report
    const report = await this.generateReport(action);

    verification.status = 'complete';
    verification.isComplete = true;
    verification.result = report;

    return verification;
  }

  /**
   * Extract keywords from task description
   */
  extractKeywords(task) {
    // Remove common words
    const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];

    const words = task
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2 && !stopWords.includes(word));

    return [...new Set(words)]; // Remove duplicates
  }

  /**
   * Search files by name pattern
   */
  async searchFilesByName(pattern, paths) {
    const results = {
      type: 'filename_search',
      pattern,
      files: []
    };

    for (const searchPath of paths) {
      try {
        const { stdout } = await execAsync(
          `find ${searchPath} -type f -iname "*${pattern}*" 2>/dev/null || true`
        );

        if (stdout.trim()) {
          results.files.push(...stdout.trim().split('\n'));
        }
      } catch (error) {
        // Ignore errors, continue with other paths
      }
    }

    return results;
  }

  /**
   * Search file contents using grep
   */
  async searchFiles({ pattern, paths }) {
    const results = {
      type: 'content_search',
      pattern,
      matches: []
    };

    for (const searchPath of paths) {
      try {
        const { stdout } = await execAsync(
          `grep -r -n -i "${pattern}" ${searchPath} 2>/dev/null || true`
        );

        if (stdout.trim()) {
          const matches = stdout.trim().split('\n').map(line => {
            const [filePath, ...rest] = line.split(':');
            return {
              file: filePath,
              match: rest.join(':')
            };
          });

          results.matches.push(...matches);
        }
      } catch (error) {
        // Ignore errors
      }
    }

    return results;
  }

  /**
   * Read file contents
   */
  async readFile({ filePath }) {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return {
        filePath,
        content,
        lines: content.split('\n').length,
        size: content.length
      };
    } catch (error) {
      return {
        filePath,
        error: error.message
      };
    }
  }

  /**
   * List files in directory
   */
  async listFiles({ dirPath, recursive = false }) {
    try {
      const files = await fs.readdir(dirPath, { withFileTypes: true });

      const results = [];

      for (const file of files) {
        const fullPath = path.join(dirPath, file.name);

        if (file.isDirectory() && recursive) {
          const subFiles = await this.listFiles({ dirPath: fullPath, recursive: true });
          results.push(...subFiles);
        } else if (file.isFile()) {
          const stats = await fs.stat(fullPath);
          results.push({
            path: fullPath,
            name: file.name,
            size: stats.size,
            modified: stats.mtime
          });
        }
      }

      return results;
    } catch (error) {
      return { error: error.message };
    }
  }

  /**
   * Analyze code structure
   */
  async analyzeCode({ filePath }) {
    try {
      const content = await fs.readFile(filePath, 'utf-8');

      const analysis = {
        filePath,
        functions: [],
        classes: [],
        imports: [],
        exports: []
      };

      // Extract functions
      const functionRegex = /(?:async\s+)?function\s+(\w+)|const\s+(\w+)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>/g;
      let match;
      while ((match = functionRegex.exec(content)) !== null) {
        analysis.functions.push(match[1] || match[2]);
      }

      // Extract classes
      const classRegex = /class\s+(\w+)/g;
      while ((match = classRegex.exec(content)) !== null) {
        analysis.classes.push(match[1]);
      }

      // Extract imports
      const importRegex = /(?:import|require)\s*\(?['"]([^'"]+)['"]\)?/g;
      while ((match = importRegex.exec(content)) !== null) {
        analysis.imports.push(match[1]);
      }

      return analysis;
    } catch (error) {
      return { error: error.message };
    }
  }

  /**
   * Analyze all findings
   */
  async analyzefindings(results) {
    const analysis = {
      totalResults: results.length,
      fileMatches: new Set(),
      patterns: {},
      summary: ''
    };

    for (const result of results) {
      if (result.files) {
        result.files.forEach(file => analysis.fileMatches.add(file));
      }

      if (result.matches) {
        result.matches.forEach(match => {
          analysis.fileMatches.add(match.file);

          if (!analysis.patterns[result.pattern]) {
            analysis.patterns[result.pattern] = 0;
          }
          analysis.patterns[result.pattern]++;
        });
      }
    }

    analysis.summary = `Found ${analysis.fileMatches.size} unique files across ${results.length} search strategies`;

    return analysis;
  }

  /**
   * Generate detailed research report
   */
  async generateReport(action) {
    const report = {
      timestamp: new Date().toISOString(),
      duration: `${action.duration}ms`,
      summary: action.analysis.summary,
      findings: {
        totalFiles: action.analysis.fileMatches.size,
        patterns: action.analysis.patterns,
        files: Array.from(action.analysis.fileMatches)
      },
      recommendations: []
    };

    // Add recommendations based on findings
    if (report.findings.totalFiles === 0) {
      report.recommendations.push('No files found - consider broadening search criteria');
    } else if (report.findings.totalFiles > 100) {
      report.recommendations.push('Large result set - consider narrowing search criteria');
    } else {
      report.recommendations.push('Optimal result set for analysis');
    }

    return report;
  }

  /**
   * Create subagent for specialized research
   */
  async createSubagent(task) {
    const subagent = new ResearchAgent();

    return {
      execute: async () => {
        return await subagent.run(task);
      }
    };
  }
}

module.exports = ResearchAgent;
