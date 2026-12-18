import { Annotation } from '@langchain/langgraph';

export const AgentState = Annotation.Root({
  // Run metadata
  runId: Annotation({ reducer: (_a, b) => b, default: () => '' }),
  userId: Annotation({ reducer: (_a, b) => b, default: () => '' }),
  queryId: Annotation({ reducer: (_a, b) => b, default: () => '' }),
  language: Annotation({ reducer: (_a, b) => b, default: () => 'en' }),

  // Raw user inputs
  question: Annotation({ reducer: (_a, b) => b, default: () => '' }),
  inputCropName: Annotation({ reducer: (_a, b) => b, default: () => '' }),
  inputLocation: Annotation({ reducer: (_a, b) => b, default: () => '' }),
  imagePath: Annotation({ reducer: (_a, b) => b, default: () => null }),
  imageMimeType: Annotation({ reducer: (_a, b) => b, default: () => 'image/jpeg' }),
  imageOriginalName: Annotation({ reducer: (_a, b) => b, default: () => null }),
  isDemo: Annotation({ reducer: (_a, b) => b, default: () => false }),

  // Database context
  dbContext: Annotation({ reducer: (_a, b) => b, default: () => null }),

  // Step 1 & 2: Understanding & missing info
  understood: Annotation({ reducer: (_a, b) => b, default: () => null }),
  cropName: Annotation({ reducer: (_a, b) => b, default: () => '' }),
  location: Annotation({ reducer: (_a, b) => b, default: () => '' }),
  symptoms: Annotation({ reducer: (_a, b) => b, default: () => [] }),
  intent: Annotation({ reducer: (_a, b) => b, default: () => 'general_farming' }),
  missingFields: Annotation({ reducer: (_a, b) => b, default: () => [] }),
  followUpQuestion: Annotation({ reducer: (_a, b) => b, default: () => null }),
  requiresUserInput: Annotation({ reducer: (_a, b) => b, default: () => false }),

  // Step 3: Supervisor Plan
  executionPlan: Annotation({ reducer: (_a, b) => b, default: () => [] }),
  selectedAgents: Annotation({ reducer: (_a, b) => b, default: () => [] }),
  agentQueue: Annotation({ reducer: (_a, b) => b, default: () => [] }),

  // Step 4 & 5: Tool observations from specialized agents
  cropHealthResult: Annotation({ reducer: (_a, b) => b, default: () => null }),
  weatherResult: Annotation({ reducer: (_a, b) => b, default: () => null }),
  knowledgeResult: Annotation({ reducer: (_a, b) => b, default: () => null }),
  schemeResult: Annotation({ reducer: (_a, b) => b, default: () => null }),

  // Step 6-9: Action plan & verification
  actionPlan: Annotation({ reducer: (_a, b) => b, default: () => null }),
  verificationResult: Annotation({ reducer: (_a, b) => b, default: () => null }),
  toolsUsed: Annotation({
    reducer: (a, b) => Array.from(new Set([...(a || []), ...(b || [])])),
    default: () => [],
  }),
  traceSteps: Annotation({
    reducer: (a, b) => (Array.isArray(b) ? b : a),
    default: () => [],
  }),
  overallStatus: Annotation({ reducer: (_a, b) => b, default: () => 'running' }),
});
