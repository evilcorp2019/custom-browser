/**
 * Agent Orchestrator - Manages and coordinates multiple agents
 *
 * Features:
 * - Spawn and manage agents
 * - Parallel agent execution
 * - Agent communication
 * - Task distribution
 * - Result aggregation
 */

const ResearchAgent = require('./research/research-agent');
const CodingAgent = require('./coding/coding-agent');
const DocumentationAgent = require('./documentation/documentation-agent');
const CleaningAgent = require('./cleaning/cleaning-agent');
const UIAgent = require('./ui/ui-agent');

class AgentOrchestrator {
  constructor() {
    this.agents = new Map();
    this.tasks = [];
    this.results = [];

    // Register available agents
    this.registerAgent('research', ResearchAgent);
    this.registerAgent('coding', CodingAgent);
    this.registerAgent('documentation', DocumentationAgent);
    this.registerAgent('cleaning', CleaningAgent);
    this.registerAgent('ui', UIAgent);

    console.log('🤖 Agent Orchestrator initialized with 5 agents');
  }

  /**
   * Register an agent type
   */
  registerAgent(name, AgentClass) {
    this.agents.set(name, AgentClass);
  }

  /**
   * Create agent instance
   */
  createAgent(type) {
    const AgentClass = this.agents.get(type);

    if (!AgentClass) {
      throw new Error(`Unknown agent type: ${type}`);
    }

    return new AgentClass();
  }

  /**
   * Run a single agent
   */
  async runAgent(type, task) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`🚀 Starting ${type} agent`);
    console.log(`📋 Task: ${task}`);
    console.log(`${'='.repeat(60)}\n`);

    const agent = this.createAgent(type);
    const startTime = Date.now();

    try {
      const result = await agent.run(task);

      const duration = Date.now() - startTime;

      console.log(`\n${'='.repeat(60)}`);
      if (result.success) {
        console.log(`✅ ${type} agent completed successfully`);
      } else {
        console.log(`❌ ${type} agent failed`);
      }
      console.log(`⏱️  Duration: ${duration}ms`);
      console.log(`${'='.repeat(60)}\n`);

      return {
        agent: type,
        task,
        success: result.success,
        result: result.result,
        error: result.error,
        duration
      };

    } catch (error) {
      console.error(`\n❌ ${type} agent crashed: ${error.message}\n`);

      return {
        agent: type,
        task,
        success: false,
        error: error.message,
        duration: Date.now() - startTime
      };
    }
  }

  /**
   * Run multiple agents in parallel
   */
  async runParallel(tasks) {
    console.log(`\n🔄 Running ${tasks.length} agents in parallel...\n`);

    const promises = tasks.map(({ type, task }) =>
      this.runAgent(type, task)
    );

    const results = await Promise.allSettled(promises);

    const successful = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
    const failed = results.length - successful;

    console.log(`\n📊 Parallel execution complete:`);
    console.log(`   ✅ Successful: ${successful}`);
    console.log(`   ❌ Failed: ${failed}\n`);

    return results.map(r => r.status === 'fulfilled' ? r.value : { success: false, error: r.reason });
  }

  /**
   * Run agents sequentially (one after another)
   */
  async runSequential(tasks) {
    console.log(`\n➡️  Running ${tasks.length} agents sequentially...\n`);

    const results = [];

    for (const { type, task } of tasks) {
      const result = await this.runAgent(type, task);
      results.push(result);

      // Stop if a critical task fails
      if (!result.success && task.includes('critical')) {
        console.log(`\n⚠️  Critical task failed, stopping execution\n`);
        break;
      }
    }

    return results;
  }

  /**
   * Run workflow (combination of parallel and sequential)
   */
  async runWorkflow(workflow) {
    console.log(`\n🔀 Running workflow: ${workflow.name}\n`);

    const allResults = [];

    for (const step of workflow.steps) {
      console.log(`\n📍 Step: ${step.name}`);

      let stepResults;

      if (step.parallel) {
        stepResults = await this.runParallel(step.tasks);
      } else {
        stepResults = await this.runSequential(step.tasks);
      }

      allResults.push({
        step: step.name,
        results: stepResults
      });

      // Check if step failed
      const failed = stepResults.filter(r => !r.success).length;
      if (failed > 0 && step.critical) {
        console.log(`\n⚠️  Critical step failed, stopping workflow\n`);
        break;
      }
    }

    return {
      workflow: workflow.name,
      steps: allResults,
      success: allResults.every(step =>
        step.results.every(r => r.success)
      )
    };
  }

  /**
   * Create subagent
   */
  async createSubagent(type, task) {
    const agent = this.createAgent(type);

    return {
      type,
      task,
      execute: async () => {
        return await agent.run(task);
      }
    };
  }

  /**
   * Get agent status
   */
  getStatus() {
    return {
      availableAgents: Array.from(this.agents.keys()),
      totalAgents: this.agents.size,
      tasksCompleted: this.results.length
    };
  }

  /**
   * Generate report
   */
  generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        totalTasks: this.results.length,
        successful: this.results.filter(r => r.success).length,
        failed: this.results.filter(r => !r.success).length
      },
      byAgent: {}
    };

    // Group by agent type
    for (const result of this.results) {
      if (!report.byAgent[result.agent]) {
        report.byAgent[result.agent] = {
          total: 0,
          successful: 0,
          failed: 0
        };
      }

      report.byAgent[result.agent].total++;
      if (result.success) {
        report.byAgent[result.agent].successful++;
      } else {
        report.byAgent[result.agent].failed++;
      }
    }

    return report;
  }
}

module.exports = AgentOrchestrator;
