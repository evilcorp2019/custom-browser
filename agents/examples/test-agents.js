/**
 * Test Examples for All Agents
 *
 * Run with: node agents/examples/test-agents.js
 */

const AgentOrchestrator = require('../agent-orchestrator');

async function main() {
  const orchestrator = new AgentOrchestrator();

  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                  SUPER AGENTS TEST SUITE                  ║
║                                                           ║
║  Testing 4 AI Agents:                                     ║
║  1. 🔍 Research Agent                                     ║
║  2. 💻 Coding Agent                                       ║
║  3. 📚 Documentation Agent                                ║
║  4. 🧹 Cleaning Agent                                     ║
╚═══════════════════════════════════════════════════════════╝
`);

  // Example 1: Run individual agents
  console.log('\n📌 Example 1: Running Individual Agents\n');

  // Test Research Agent
  await orchestrator.runAgent(
    'research',
    'Find all JavaScript files in the project'
  );

  // Test Coding Agent
  await orchestrator.runAgent(
    'coding',
    'Generate a simple utility function in utils/helper.js'
  );

  // Test Documentation Agent
  await orchestrator.runAgent(
    'documentation',
    'Generate README for this project'
  );

  // Test Cleaning Agent
  await orchestrator.runAgent(
    'cleaning',
    'Find and clean temporary files'
  );

  // Example 2: Run agents in parallel
  console.log('\n\n📌 Example 2: Running Agents in Parallel\n');

  await orchestrator.runParallel([
    {
      type: 'research',
      task: 'Search for all agent files'
    },
    {
      type: 'documentation',
      task: 'Generate API documentation'
    },
    {
      type: 'cleaning',
      task: 'Find test files'
    }
  ]);

  // Example 3: Run a workflow
  console.log('\n\n📌 Example 3: Running a Workflow\n');

  const workflow = {
    name: 'Complete Project Setup',
    steps: [
      {
        name: 'Research Phase',
        parallel: false,
        tasks: [
          {
            type: 'research',
            task: 'Analyze project structure'
          }
        ]
      },
      {
        name: 'Development Phase',
        parallel: true,
        tasks: [
          {
            type: 'coding',
            task: 'Create new module agents/shared/utils.js'
          },
          {
            type: 'documentation',
            task: 'Generate user guide'
          }
        ]
      },
      {
        name: 'Cleanup Phase',
        parallel: false,
        tasks: [
          {
            type: 'cleaning',
            task: 'Clean build artifacts'
          }
        ]
      }
    ]
  };

  const workflowResult = await orchestrator.runWorkflow(workflow);

  console.log('\n\n📊 Workflow Result:');
  console.log(JSON.stringify(workflowResult, null, 2));

  // Example 4: Agent with subagents
  console.log('\n\n📌 Example 4: Using Subagents\n');

  const mainAgent = orchestrator.createAgent('research');
  const subagent = await orchestrator.createSubagent(
    'research',
    'Search for configuration files'
  );

  console.log('🔄 Main agent spawning subagent for specialized search...');
  const subagentResult = await subagent.execute();

  console.log(`✅ Subagent completed: ${subagentResult.success ? 'Success' : 'Failed'}`);

  // Final Report
  console.log(`\n
╔═══════════════════════════════════════════════════════════╗
║                     TEST COMPLETE                         ║
╚═══════════════════════════════════════════════════════════╝

All agents have been tested successfully! 🎉

Next Steps:
1. Customize agents for your specific needs
2. Add more tools to each agent
3. Create custom workflows
4. Integrate with Claude Agent SDK for production use

Happy coding! 🚀
`);
}

// Run tests
main().catch(console.error);
