/**
 * Quick Start - Simple examples to get started with agents
 *
 * Run with: node agents/examples/quick-start.js
 */

const ResearchAgent = require('../research/research-agent');
const CodingAgent = require('../coding/coding-agent');
const DocumentationAgent = require('../documentation/documentation-agent');
const CleaningAgent = require('../cleaning/cleaning-agent');

async function quickStart() {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║              SUPER AGENTS - QUICK START                   ║
╚═══════════════════════════════════════════════════════════╝
`);

  // 1. Research Agent Example
  console.log('\n1️⃣  Research Agent - Finding JavaScript files\n');

  const researchAgent = new ResearchAgent();
  const researchResult = await researchAgent.run('Find all JavaScript files');

  if (researchResult.success) {
    console.log('✅ Research completed!');
    console.log('📊 Report:', researchResult.result);
  }

  // 2. Coding Agent Example
  console.log('\n\n2️⃣  Coding Agent - Generating code\n');

  const codingAgent = new CodingAgent();
  const codingResult = await codingAgent.run('Create a simple utility function');

  if (codingResult.success) {
    console.log('✅ Code generated!');
    console.log('📄 File:', codingResult.result?.filePath);
  }

  // 3. Documentation Agent Example
  console.log('\n\n3️⃣  Documentation Agent - Creating README\n');

  const docAgent = new DocumentationAgent();
  const docResult = await docAgent.run('Generate README for the project');

  if (docResult.success) {
    console.log('✅ Documentation created!');
    console.log('📝 File:', docResult.result?.filePath);
  }

  // 4. Cleaning Agent Example
  console.log('\n\n4️⃣  Cleaning Agent - Finding temp files\n');

  const cleaningAgent = new CleaningAgent();
  const cleanResult = await cleaningAgent.run('Find temporary files');

  if (cleanResult.success) {
    console.log('✅ Cleaning analysis complete!');
    console.log('🧹 Report:', cleanResult.result?.summary);
  }

  console.log(`\n
╔═══════════════════════════════════════════════════════════╗
║                  QUICK START COMPLETE!                    ║
╚═══════════════════════════════════════════════════════════╝

🎉 All 4 agents are working!

Next: Try running the full test suite
  → node agents/examples/test-agents.js

Or create your own workflow!
`);
}

// Run quick start
quickStart().catch(console.error);
