/**
 * UI Agent Quick Demo
 *
 * Run with: node agents/examples/ui-quick-demo.js
 */

const UIAgent = require('../ui/ui-agent');

async function quickDemo() {
  console.log(`
┌─────────────────────────────────────────┐
│   🎨 UI SPECIALIST AGENT - QUICK DEMO   │
└─────────────────────────────────────────┘
`);

  const agent = new UIAgent();

  // Demo 1: Create a simple component
  console.log('🚀 Creating a LoginForm component...\n');

  const result = await agent.run('Create a LoginForm component with form inputs');

  if (result.success) {
    console.log('✅ Success!');
    console.log('📁 Component created at:', result.result.filePath);
    console.log('⚛️  Framework:', result.result.type);
    console.log('\n📝 Preview:\n');
    console.log(result.result.code.substring(0, 500) + '...\n');

    console.log('💡 Suggestions:', result.result.suggestions?.join(', ') || 'None');
  } else {
    console.log('❌ Failed:', result.error);
  }

  console.log(`
┌─────────────────────────────────────────┐
│         ✅ DEMO COMPLETE!               │
│                                         │
│  Check the generated files in:         │
│  → src/components/                      │
│                                         │
│  Open them in your browser/editor!     │
└─────────────────────────────────────────┘
`);
}

quickDemo().catch(console.error);
