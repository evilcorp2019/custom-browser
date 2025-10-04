/**
 * Base Agent Class - Core agent loop implementation
 * Implements: Gather Context → Take Action → Verify Work → Repeat
 */

class BaseAgent {
  constructor(name, description) {
    this.name = name;
    this.description = description;
    this.context = {};
    this.tools = [];
    this.history = [];
  }

  /**
   * Main agent loop
   */
  async run(task) {
    console.log(`\n🚀 ${this.name} starting task: ${task}\n`);

    let iteration = 0;
    const maxIterations = 10;

    while (iteration < maxIterations) {
      iteration++;
      console.log(`\n📍 Iteration ${iteration}/${maxIterations}`);

      try {
        // Step 1: Gather Context
        const context = await this.gatherContext(task);
        console.log(`✅ Context gathered`);

        // Step 2: Take Action
        const action = await this.takeAction(context);
        console.log(`✅ Action taken: ${action.type}`);

        // Step 3: Verify Work
        const verification = await this.verifyWork(action);
        console.log(`✅ Verification: ${verification.status}`);

        // Step 4: Check if task is complete
        if (verification.isComplete) {
          console.log(`\n🎉 ${this.name} completed task successfully!\n`);
          return {
            success: true,
            result: verification.result,
            iterations: iteration
          };
        }

        // Store history
        this.history.push({
          iteration,
          context,
          action,
          verification
        });

      } catch (error) {
        console.error(`❌ Error in iteration ${iteration}:`, error.message);

        // Self-correction attempt
        if (iteration < maxIterations - 1) {
          console.log(`🔄 Attempting self-correction...`);
          continue;
        } else {
          return {
            success: false,
            error: error.message,
            iterations: iteration
          };
        }
      }
    }

    return {
      success: false,
      error: 'Max iterations reached',
      iterations: maxIterations
    };
  }

  /**
   * Step 1: Gather Context (Override in subclass)
   */
  async gatherContext(task) {
    throw new Error('gatherContext must be implemented by subclass');
  }

  /**
   * Step 2: Take Action (Override in subclass)
   */
  async takeAction(context) {
    throw new Error('takeAction must be implemented by subclass');
  }

  /**
   * Step 3: Verify Work (Override in subclass)
   */
  async verifyWork(action) {
    throw new Error('verifyWork must be implemented by subclass');
  }

  /**
   * Register tools for the agent
   */
  registerTool(tool) {
    this.tools.push(tool);
  }

  /**
   * Get tool by name
   */
  getTool(name) {
    return this.tools.find(t => t.name === name);
  }

  /**
   * Compact context (for long-running agents)
   */
  async compactContext() {
    // Keep only essential information from history
    if (this.history.length > 5) {
      const recent = this.history.slice(-3);
      const summary = {
        totalIterations: this.history.length,
        recentActions: recent.map(h => h.action.type)
      };

      this.history = recent;
      this.context.historySummary = summary;

      console.log(`🗜️ Context compacted. Kept last 3 iterations.`);
    }
  }
}

module.exports = BaseAgent;
