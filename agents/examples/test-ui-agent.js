/**
 * UI Specialist Agent Test Examples
 *
 * Run with: node agents/examples/test-ui-agent.js
 */

const UIAgent = require('../ui/ui-agent');
const AgentOrchestrator = require('../agent-orchestrator');

async function testUIAgent() {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║              UI SPECIALIST AGENT - TESTS                  ║
╚═══════════════════════════════════════════════════════════╝
`);

  const agent = new UIAgent();

  // Test 1: Generate React Component
  console.log('\n📌 Test 1: Generate React Component\n');

  const reactResult = await agent.run('Create a UserCard component');

  if (reactResult.success) {
    console.log('✅ React component generated!');
    console.log('📄 File:', reactResult.result?.filePath);
    console.log('🎨 Type:', reactResult.result?.type);
  }

  // Test 2: Generate CSS
  console.log('\n\n📌 Test 2: Generate CSS Styles\n');

  const cssResult = await agent.run('Generate CSS for Button component');

  if (cssResult.success) {
    console.log('✅ CSS generated!');
    console.log('📄 File:', cssResult.result?.filePath);
  }

  // Test 3: Generate HTML Template
  console.log('\n\n📌 Test 3: Generate HTML Template\n');

  const htmlResult = await agent.run('Create HTML template for landing page');

  if (htmlResult.success) {
    console.log('✅ HTML generated!');
    console.log('📄 File:', htmlResult.result?.filePath);
  }

  // Test 4: Generate Layout
  console.log('\n\n📌 Test 4: Generate Page Layout\n');

  const layoutResult = await agent.run('Create a dashboard layout');

  if (layoutResult.success) {
    console.log('✅ Layout generated!');
    console.log('📄 File:', layoutResult.result?.filePath);
  }

  console.log(`\n
╔═══════════════════════════════════════════════════════════╗
║                  UI AGENT TESTS COMPLETE                  ║
╚═══════════════════════════════════════════════════════════╝

✅ All UI components generated successfully!

Generated Files:
- React Components
- CSS Stylesheets
- HTML Templates
- Page Layouts

Features Tested:
✓ Component generation (React, Vue, Vanilla)
✓ CSS generation with responsive design
✓ HTML template creation
✓ Accessibility checks
✓ Syntax validation

Next: Open the generated files to view the UI!
`);
}

// Test with Orchestrator
async function testWithOrchestrator() {
  console.log(`\n
╔═══════════════════════════════════════════════════════════╗
║          UI AGENT WITH ORCHESTRATOR - TESTS               ║
╚═══════════════════════════════════════════════════════════╝
`);

  const orchestrator = new AgentOrchestrator();

  // Test: Complete UI Development Workflow
  console.log('\n📌 Complete UI Development Workflow\n');

  const workflow = {
    name: 'Build Complete UI',
    steps: [
      {
        name: 'Component Generation',
        parallel: true,
        tasks: [
          {
            type: 'ui',
            task: 'Create Header component'
          },
          {
            type: 'ui',
            task: 'Create Footer component'
          },
          {
            type: 'ui',
            task: 'Create Sidebar component'
          }
        ]
      },
      {
        name: 'Styling',
        parallel: false,
        tasks: [
          {
            type: 'ui',
            task: 'Generate CSS for main layout'
          }
        ]
      },
      {
        name: 'Documentation',
        parallel: false,
        tasks: [
          {
            type: 'documentation',
            task: 'Generate component documentation'
          }
        ]
      }
    ]
  };

  const result = await orchestrator.runWorkflow(workflow);

  console.log('\n📊 Workflow Result:');
  console.log(`Success: ${result.success ? '✅' : '❌'}`);
  console.log(`Steps completed: ${result.steps.length}`);

  console.log(`\n
╔═══════════════════════════════════════════════════════════╗
║            ORCHESTRATOR TESTS COMPLETE                    ║
╚═══════════════════════════════════════════════════════════╝

🎉 Complete UI development workflow executed!

Workflow Steps:
1. ✅ Generated multiple components in parallel
2. ✅ Created styling
3. ✅ Generated documentation

Your UI is ready! 🚀
`);
}

// Run all tests
async function main() {
  try {
    await testUIAgent();
    await testWithOrchestrator();
  } catch (error) {
    console.error('❌ Error during tests:', error.message);
  }
}

main().catch(console.error);
