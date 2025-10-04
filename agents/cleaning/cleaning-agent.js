/**
 * Cleaning Agent - Clean test files and unnecessary files
 *
 * Features:
 * - Remove unused dependencies
 * - Delete test files that are no longer needed
 * - Clean up temporary files
 * - Remove duplicate code
 * - Organize file structure
 * - Clean build artifacts
 * - Remove old log files
 */

const BaseAgent = require('../shared/base-agent');
const fs = require('fs').promises;
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

class CleaningAgent extends BaseAgent {
  constructor() {
    super('Cleaning Agent', 'Clean test files and unnecessary files');

    // Register tools
    this.registerTool({
      name: 'findTestFiles',
      description: 'Find test files in the project',
      execute: this.findTestFiles.bind(this)
    });

    this.registerTool({
      name: 'findTempFiles',
      description: 'Find temporary files',
      execute: this.findTempFiles.bind(this)
    });

    this.registerTool({
      name: 'findUnusedDeps',
      description: 'Find unused dependencies',
      execute: this.findUnusedDeps.bind(this)
    });

    this.registerTool({
      name: 'deleteFiles',
      description: 'Delete specified files',
      execute: this.deleteFiles.bind(this)
    });

    this.registerTool({
      name: 'cleanBuildArtifacts',
      description: 'Clean build artifacts',
      execute: this.cleanBuildArtifacts.bind(this)
    });

    // Cleaning tracking
    this.cleaningReport = {
      filesScanned: 0,
      filesDeleted: 0,
      spaceFreed: 0,
      categories: {}
    };

    // Safety rules
    this.safetyRules = {
      neverDelete: [
        'package.json',
        'package-lock.json',
        '.git',
        '.gitignore',
        'README.md',
        'LICENSE',
        'node_modules'
      ],
      requireConfirmation: [
        '.env',
        'config',
        'database'
      ]
    };
  }

  /**
   * Step 1: Gather Context
   */
  async gatherContext(task) {
    const context = {
      task,
      timestamp: new Date().toISOString(),
      cleaningType: this.determineCleaningType(task),
      targetFiles: [],
      safeToDelete: [],
      requireReview: []
    };

    console.log(`🧹 Cleaning type: ${context.cleaningType}`);

    // Scan project for files to clean
    switch (context.cleaningType) {
      case 'test_files':
        context.targetFiles = await this.findTestFiles();
        break;

      case 'temp_files':
        context.targetFiles = await this.findTempFiles();
        break;

      case 'build_artifacts':
        context.targetFiles = await this.findBuildArtifacts();
        break;

      case 'unused_deps':
        context.targetFiles = await this.findUnusedDeps();
        break;

      case 'all':
        const [tests, temps, builds] = await Promise.all([
          this.findTestFiles(),
          this.findTempFiles(),
          this.findBuildArtifacts()
        ]);
        context.targetFiles = [...tests, ...temps, ...builds];
        break;

      default:
        context.targetFiles = await this.findTempFiles();
    }

    // Categorize files by safety
    for (const file of context.targetFiles) {
      if (this.isSafeToDelete(file)) {
        context.safeToDelete.push(file);
      } else {
        context.requireReview.push(file);
      }
    }

    console.log(`📊 Found ${context.targetFiles.length} files`);
    console.log(`✅ Safe to delete: ${context.safeToDelete.length}`);
    console.log(`⚠️  Require review: ${context.requireReview.length}`);

    return context;
  }

  /**
   * Step 2: Take Action
   */
  async takeAction(context) {
    const action = {
      type: `clean_${context.cleaningType}`,
      startTime: Date.now(),
      filesDeleted: [],
      spaceFreed: 0,
      errors: []
    };

    try {
      // Delete safe files automatically
      for (const file of context.safeToDelete) {
        try {
          const stats = await fs.stat(file.path || file);
          const size = stats.size;

          await this.deleteFile(file.path || file);

          action.filesDeleted.push(file.path || file);
          action.spaceFreed += size;

          console.log(`🗑️  Deleted: ${file.path || file} (${this.formatBytes(size)})`);

        } catch (error) {
          action.errors.push({
            file: file.path || file,
            error: error.message
          });
        }
      }

      // Generate report for files requiring review
      if (context.requireReview.length > 0) {
        action.reviewReport = {
          files: context.requireReview,
          recommendation: 'Manual review recommended before deletion'
        };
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

    // Rule 1: Check if any files were processed
    if (action.filesDeleted.length === 0 && (!action.reviewReport || action.reviewReport.files.length === 0)) {
      verification.issues.push('No files found to clean');
      verification.status = 'nothing_to_do';
      verification.isComplete = true;
      verification.result = {
        message: 'Project is already clean!',
        filesDeleted: 0,
        spaceFreed: 0
      };
      return verification;
    }

    // Rule 2: Check for errors
    if (action.errors && action.errors.length > 0) {
      verification.issues.push(`${action.errors.length} files could not be deleted`);
      verification.feedback.push('Review error log');
    }

    // Rule 3: Verify files are actually deleted
    const verificationChecks = await Promise.allSettled(
      action.filesDeleted.slice(0, 10).map(async (file) => {
        try {
          await fs.access(file);
          return { file, exists: true };
        } catch {
          return { file, exists: false };
        }
      })
    );

    const stillExist = verificationChecks
      .filter(r => r.status === 'fulfilled' && r.value.exists)
      .map(r => r.value.file);

    if (stillExist.length > 0) {
      verification.issues.push(`${stillExist.length} files still exist after deletion`);
      verification.status = 'partial_success';
    }

    // Rule 4: Safety check - ensure critical files weren't deleted
    for (const criticalFile of this.safetyRules.neverDelete) {
      try {
        await fs.access(criticalFile);
      } catch {
        verification.issues.push(`CRITICAL: ${criticalFile} may have been deleted!`);
        verification.status = 'critical_error';
        return verification;
      }
    }

    // Generate cleaning report
    const report = {
      summary: `Cleaned ${action.filesDeleted.length} files, freed ${this.formatBytes(action.spaceFreed)}`,
      filesDeleted: action.filesDeleted,
      spaceFreed: this.formatBytes(action.spaceFreed),
      duration: `${action.duration}ms`,
      errors: action.errors,
      reviewRequired: action.reviewReport?.files || []
    };

    // Success!
    if (verification.issues.length === 0 || verification.status === 'nothing_to_do') {
      verification.status = 'success';
      verification.isComplete = true;
      verification.result = report;
    }

    return verification;
  }

  /**
   * Determine cleaning type
   */
  determineCleaningType(task) {
    const taskLower = task.toLowerCase();

    if (taskLower.includes('test')) {
      return 'test_files';
    } else if (taskLower.includes('temp') || taskLower.includes('temporary')) {
      return 'temp_files';
    } else if (taskLower.includes('build') || taskLower.includes('dist')) {
      return 'build_artifacts';
    } else if (taskLower.includes('dep') || taskLower.includes('dependency')) {
      return 'unused_deps';
    } else if (taskLower.includes('all') || taskLower.includes('everything')) {
      return 'all';
    } else {
      return 'temp_files';
    }
  }

  /**
   * Find test files
   */
  async findTestFiles() {
    const testFiles = [];

    try {
      const patterns = [
        '*.test.js',
        '*.spec.js',
        '*.test.ts',
        '*.spec.ts',
        '__tests__/**/*'
      ];

      const { stdout } = await execAsync(
        'find . -type f \\( -name "*.test.js" -o -name "*.spec.js" -o -name "*.test.ts" -o -name "*.spec.ts" \\) -not -path "*/node_modules/*" 2>/dev/null || true'
      );

      if (stdout.trim()) {
        const files = stdout.trim().split('\n');

        for (const file of files) {
          const stats = await fs.stat(file);
          testFiles.push({
            path: file,
            type: 'test',
            size: stats.size,
            modified: stats.mtime
          });
        }
      }
    } catch (error) {
      console.error('Error finding test files:', error.message);
    }

    return testFiles;
  }

  /**
   * Find temporary files
   */
  async findTempFiles() {
    const tempFiles = [];

    try {
      const patterns = [
        '*.tmp',
        '*.temp',
        '*.log',
        '*.swp',
        '*.swo',
        '.DS_Store',
        'Thumbs.db',
        '*.bak',
        '*.old'
      ];

      const findCommand = patterns
        .map(p => `-name "${p}"`)
        .join(' -o ');

      const { stdout } = await execAsync(
        `find . -type f \\( ${findCommand} \\) -not -path "*/node_modules/*" 2>/dev/null || true`
      );

      if (stdout.trim()) {
        const files = stdout.trim().split('\n');

        for (const file of files) {
          try {
            const stats = await fs.stat(file);
            tempFiles.push({
              path: file,
              type: 'temporary',
              size: stats.size,
              modified: stats.mtime
            });
          } catch {
            // File might have been deleted
          }
        }
      }
    } catch (error) {
      console.error('Error finding temp files:', error.message);
    }

    return tempFiles;
  }

  /**
   * Find build artifacts
   */
  async findBuildArtifacts() {
    const artifacts = [];

    const artifactPaths = [
      'dist',
      'build',
      'out',
      '.cache',
      'coverage',
      '.nyc_output'
    ];

    for (const artifactPath of artifactPaths) {
      try {
        const stats = await fs.stat(artifactPath);
        if (stats.isDirectory()) {
          const size = await this.getDirectorySize(artifactPath);
          artifacts.push({
            path: artifactPath,
            type: 'build_artifact',
            size,
            isDirectory: true
          });
        }
      } catch {
        // Directory doesn't exist
      }
    }

    return artifacts;
  }

  /**
   * Find unused dependencies
   */
  async findUnusedDeps() {
    const unused = [];

    try {
      // Read package.json
      const packageJson = await fs.readFile('package.json', 'utf-8');
      const pkg = JSON.parse(packageJson);

      const dependencies = Object.keys(pkg.dependencies || {});

      // Search for each dependency in code
      for (const dep of dependencies) {
        const { stdout } = await execAsync(
          `grep -r "require.*${dep}\\|import.*${dep}" --include="*.js" --include="*.ts" --exclude-dir=node_modules . 2>/dev/null || true`
        );

        if (!stdout.trim()) {
          unused.push({
            name: dep,
            type: 'unused_dependency',
            recommendation: 'Not found in code - may be unused'
          });
        }
      }
    } catch (error) {
      console.error('Error checking dependencies:', error.message);
    }

    return unused;
  }

  /**
   * Check if file is safe to delete
   */
  isSafeToDelete(file) {
    const filePath = file.path || file;
    const fileName = path.basename(filePath);

    // Never delete critical files
    for (const critical of this.safetyRules.neverDelete) {
      if (filePath.includes(critical) || fileName === critical) {
        return false;
      }
    }

    // Files requiring confirmation
    for (const sensitive of this.safetyRules.requireConfirmation) {
      if (filePath.includes(sensitive)) {
        return false;
      }
    }

    // Safe to delete if:
    // 1. It's a temporary file
    // 2. It's a test file
    // 3. It's a build artifact
    const safeTypes = ['temporary', 'test', 'build_artifact'];
    if (file.type && safeTypes.includes(file.type)) {
      return true;
    }

    // Check file extension
    const safeExtensions = ['.tmp', '.temp', '.log', '.bak', '.old', '.swp', '.swo'];
    const ext = path.extname(fileName);
    if (safeExtensions.includes(ext)) {
      return true;
    }

    return false;
  }

  /**
   * Delete file or directory
   */
  async deleteFile(filePath) {
    try {
      const stats = await fs.stat(filePath);

      if (stats.isDirectory()) {
        await fs.rm(filePath, { recursive: true, force: true });
      } else {
        await fs.unlink(filePath);
      }

      this.cleaningReport.filesDeleted++;
      this.cleaningReport.spaceFreed += stats.size;

    } catch (error) {
      throw new Error(`Failed to delete ${filePath}: ${error.message}`);
    }
  }

  /**
   * Delete multiple files
   */
  async deleteFiles({ files }) {
    const results = [];

    for (const file of files) {
      try {
        await this.deleteFile(file);
        results.push({ file, success: true });
      } catch (error) {
        results.push({ file, success: false, error: error.message });
      }
    }

    return results;
  }

  /**
   * Clean build artifacts
   */
  async cleanBuildArtifacts() {
    const artifacts = await this.findBuildArtifacts();

    const results = [];

    for (const artifact of artifacts) {
      try {
        await this.deleteFile(artifact.path);
        results.push({
          path: artifact.path,
          success: true,
          spaceFreed: artifact.size
        });
      } catch (error) {
        results.push({
          path: artifact.path,
          success: false,
          error: error.message
        });
      }
    }

    return results;
  }

  /**
   * Get directory size
   */
  async getDirectorySize(dirPath) {
    let totalSize = 0;

    try {
      const files = await fs.readdir(dirPath, { withFileTypes: true });

      for (const file of files) {
        const fullPath = path.join(dirPath, file.name);

        if (file.isDirectory()) {
          totalSize += await this.getDirectorySize(fullPath);
        } else {
          const stats = await fs.stat(fullPath);
          totalSize += stats.size;
        }
      }
    } catch (error) {
      // Ignore errors
    }

    return totalSize;
  }

  /**
   * Format bytes to human readable
   */
  formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Generate cleaning report
   */
  generateReport() {
    return {
      timestamp: new Date().toISOString(),
      filesScanned: this.cleaningReport.filesScanned,
      filesDeleted: this.cleaningReport.filesDeleted,
      spaceFreed: this.formatBytes(this.cleaningReport.spaceFreed),
      categories: this.cleaningReport.categories
    };
  }
}

module.exports = CleaningAgent;
