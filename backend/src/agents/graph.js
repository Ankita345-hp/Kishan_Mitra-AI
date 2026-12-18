import { StateGraph, START, END } from '@langchain/langgraph';
import { AgentState } from './state.js';
import { retrieveFarmerDatabaseContext } from '../tools/databaseTool.js';
import { runFarmerUnderstandingAgent } from './farmerUnderstandingAgent.js';
import { runSupervisorAgent } from './supervisorAgent.js';
import { runCropHealthAgent } from './cropHealthAgent.js';
import { runWeatherIntelligenceAgent } from './weatherIntelligenceAgent.js';
import { retrieveAgriculturalKnowledge } from '../tools/knowledgeTool.js';
import { runGovernmentSchemeAgent } from './governmentSchemeAgent.js';
import { runActionPlannerAgent, verifyActionPlanSafety } from './actionPlannerAgent.js';

function createStep(id, name, agent, tool, status = 'Pending', observation = '', error = null) {
  return {
    id,
    name,
    agent,
    tool,
    status, // 'Pending' | 'Running' | 'Completed' | 'Failed' | 'Requires user input'
    observation,
    error,
    timestamp: new Date().toISOString(),
  };
}

function emitTrace(config, steps) {
  const onTrace = config?.configurable?.onTrace;
  if (typeof onTrace === 'function') {
    onTrace(steps);
  }
}

function upsertStep(steps, updatedStep) {
  const idx = steps.findIndex((s) => s.id === updatedStep.id);
  const next = [...steps];
  if (idx >= 0) {
    next[idx] = { ...next[idx], ...updatedStep, timestamp: new Date().toISOString() };
  } else {
    next.push({ ...updatedStep, timestamp: new Date().toISOString() });
  }
  return next;
}

// Node 1: Retrieve Farmer DB Context + Understand Problem (Step 1 & 2)
async function understandNode(state, config) {
  let steps = upsertStep(
    state.traceSteps,
    createStep(
      'step-understand',
      "Understanding farmer's problem & checking saved profile",
      'Farmer Understanding Agent',
      'Database Context Tool + Multilingual NLU',
      'Running'
    )
  );
  emitTrace(config, steps);

  const dbContext = await retrieveFarmerDatabaseContext(state.userId);
  const understood = await runFarmerUnderstandingAgent({
    question: state.question,
    inputCropName: state.inputCropName,
    inputLocation: state.inputLocation,
    hasImage: Boolean(state.imagePath),
    language: state.language,
    profile: dbContext?.profile || null,
  });

  steps = upsertStep(steps, {
    id: 'step-understand',
    name: "Understanding farmer's problem",
    agent: 'Farmer Understanding Agent',
    tool: understood.usedGemini ? 'Gemini NLU + Profile DB' : 'Multilingual Extractor + Profile DB',
    status: 'Completed',
    observation: `Intent: ${understood.intent} | Crop: ${understood.cropName || 'Missing'} | Location: ${
      understood.location || 'Missing'
    } | Profile loaded: ${dbContext.ok ? 'Yes' : 'No'}`,
    error: null,
  });

  // Step 2: Check missing info
  if (understood.requiresUserInput) {
    steps = upsertStep(
      steps,
      createStep(
        'step-missing-info',
        'Identifying missing information',
        'Farmer Understanding Agent',
        'Information Completeness Check',
        'Requires user input',
        `Missing fields: ${understood.missingFields.join(', ')}. Follow-up requested from farmer.`
      )
    );
    emitTrace(config, steps);

    return {
      dbContext,
      understood,
      cropName: understood.cropName,
      location: understood.location,
      symptoms: understood.symptoms,
      intent: understood.intent,
      missingFields: understood.missingFields,
      followUpQuestion: understood.followUpQuestion,
      requiresUserInput: true,
      overallStatus: 'requires_user_input',
      toolsUsed: ['Farmer Profile Database'],
      traceSteps: steps,
    };
  }

  steps = upsertStep(
    steps,
    createStep(
      'step-missing-info',
      'Identifying crop and location',
      'Farmer Understanding Agent',
      'Information Completeness Check',
      'Completed',
      `Confirmed crop="${understood.cropName || 'N/A'}" and location="${understood.location || 'N/A'}".`
    )
  );
  emitTrace(config, steps);

  return {
    dbContext,
    understood,
    cropName: understood.cropName,
    location: understood.location,
    symptoms: understood.symptoms,
    intent: understood.intent,
    missingFields: [],
    followUpQuestion: null,
    requiresUserInput: false,
    toolsUsed: ['Farmer Profile Database'],
    traceSteps: steps,
  };
}

// Node 2: Supervisor Agent creates execution plan (Step 3)
async function supervisorPlanNode(state, config) {
  let steps = upsertStep(
    state.traceSteps,
    createStep(
      'step-plan',
      'Creating execution plan',
      'Supervisor / Orchestrator Agent',
      'Dynamic Agent Router',
      'Running'
    )
  );
  emitTrace(config, steps);

  const { executionPlan, selectedAgents } = runSupervisorAgent({
    intent: state.intent,
    hasImage: Boolean(state.imagePath),
    cropName: state.cropName,
    location: state.location,
    question: state.question,
  });

  steps = upsertStep(steps, {
    id: 'step-plan',
    name: 'Creating execution plan',
    agent: 'Supervisor / Orchestrator Agent',
    tool: 'Dynamic Agent Router',
    status: 'Completed',
    observation: `Selected ${selectedAgents.length} specialized agents: ${selectedAgents.join(' → ')}`,
    error: null,
  });
  emitTrace(config, steps);

  return {
    executionPlan,
    selectedAgents,
    agentQueue: [...selectedAgents],
    traceSteps: steps,
  };
}

// Node 3: Crop Health Agent (Multimodal Vision)
async function cropHealthNode(state, config) {
  let steps = upsertStep(
    state.traceSteps,
    createStep(
      'step-crop-health',
      'Analysing uploaded crop photograph',
      'Crop Health Agent',
      'Google Gemini Multimodal Vision',
      'Running'
    )
  );
  emitTrace(config, steps);

  const result = await runCropHealthAgent({
    imagePath: state.imagePath,
    imageMimeType: state.imageMimeType,
    cropName: state.cropName,
    symptoms: state.symptoms,
    question: state.question,
    language: state.language,
  });

  if (result.ok) {
    const issueSummary = (result.possibleIssues || [])
      .map((i) => `${i.name} (${i.confidence})`)
      .join(', ');
    steps = upsertStep(steps, {
      id: 'step-crop-health',
      name: 'Analysing crop symptoms from image',
      agent: 'Crop Health Agent',
      tool: `Gemini Vision (${result.model})`,
      status: 'Completed',
      observation: `Image adequate: ${result.imageQualityAdequate}. Symptoms: ${
        (result.visibleSymptoms || []).join('; ') || 'None clearly visible'
      }. Possibilities: ${issueSummary || 'Uncertain'}.`,
      error: null,
    });
  } else {
    steps = upsertStep(steps, {
      id: 'step-crop-health',
      name: 'Analysing crop symptoms from image',
      agent: 'Crop Health Agent',
      tool: 'Google Gemini Multimodal Vision',
      status: 'Failed',
      observation: 'Visual crop analysis could not be retrieved; continuing with weather & ICAR guidance.',
      error: result.error,
    });
  }

  emitTrace(config, steps);

  return {
    cropHealthResult: result,
    agentQueue: state.agentQueue.slice(1),
    toolsUsed: ['Gemini Multimodal Vision'],
    traceSteps: steps,
  };
}

// Node 4: Weather Intelligence Agent (Open-Meteo API)
async function weatherNode(state, config) {
  let steps = upsertStep(
    state.traceSteps,
    createStep(
      'step-weather',
      `Calling weather API for ${state.location}`,
      'Weather Intelligence Agent',
      'Open-Meteo Weather & Geocoding API',
      'Running'
    )
  );
  emitTrace(config, steps);

  const result = await runWeatherIntelligenceAgent({
    location: state.location,
    cropName: state.cropName,
    language: state.language,
  });

  if (result.ok) {
    const topRisk = result.agriculturalRisks?.[0];
    steps = upsertStep(steps, {
      id: 'step-weather',
      name: 'Calling weather API',
      agent: 'Weather Intelligence Agent',
      tool: 'Open-Meteo Weather API',
      status: 'Completed',
      observation: `${result.locationResolved.name}: ${result.current.temperatureC}°C, ${result.current.humidityPercent}% humidity, ${result.current.condition}. Primary risk: ${topRisk?.type} (${topRisk?.level}).`,
      error: null,
    });
  } else {
    steps = upsertStep(steps, {
      id: 'step-weather',
      name: 'Calling weather API',
      agent: 'Weather Intelligence Agent',
      tool: 'Open-Meteo Weather API',
      status: 'Failed',
      observation: 'Weather API unavailable; no fabricated weather data used.',
      error: result.error,
    });
  }

  emitTrace(config, steps);

  return {
    weatherResult: result,
    agentQueue: state.agentQueue.slice(1),
    toolsUsed: ['Open-Meteo Weather API'],
    traceSteps: steps,
  };
}

// Node 5: Agricultural Knowledge Retrieval
async function knowledgeNode(state, config) {
  let steps = upsertStep(
    state.traceSteps,
    createStep(
      'step-knowledge',
      'Searching agricultural knowledge (ICAR / KVK)',
      'Agricultural Knowledge Retrieval',
      'ICAR / OUAT Directory + Live Web Search',
      'Running'
    )
  );
  emitTrace(config, steps);

  const result = await retrieveAgriculturalKnowledge({
    query: state.question,
    cropName: state.cropName,
    location: state.location,
  });

  steps = upsertStep(steps, {
    id: 'step-knowledge',
    name: 'Searching agricultural knowledge',
    agent: 'Agricultural Knowledge Retrieval',
    tool: 'ICAR / OUAT Reference + Live Search',
    status: 'Completed',
    observation: `Matched ${result.verifiedGuides.length} verified ICAR/OUAT guides (${result.verifiedGuides
      .map((g) => g.title)
      .join('; ')}). Live search: ${result.liveLookupStatus}.`,
    error: null,
  });
  emitTrace(config, steps);

  return {
    knowledgeResult: result,
    agentQueue: state.agentQueue.slice(1),
    toolsUsed: ['Agricultural Knowledge Retrieval'],
    traceSteps: steps,
  };
}

// Node 6: Government Scheme Agent
async function schemeNode(state, config) {
  let steps = upsertStep(
    state.traceSteps,
    createStep(
      'step-schemes',
      'Retrieving relevant government schemes',
      'Government Scheme Agent',
      'Verified Govt Scheme Registry',
      'Running'
    )
  );
  emitTrace(config, steps);

  const result = runGovernmentSchemeAgent({
    location: state.location,
    farmerCategory: state.dbContext?.profile?.farmer_category || 'small_marginal',
    question: state.question,
    language: state.language,
  });

  steps = upsertStep(steps, {
    id: 'step-schemes',
    name: 'Checking government agricultural schemes',
    agent: 'Government Scheme Agent',
    tool: 'Verified Govt Scheme Registry',
    status: 'Completed',
    observation: `Found ${result.schemes.length} relevant schemes: ${result.schemes.map((s) => s.name).join(', ')}.`,
    error: null,
  });
  emitTrace(config, steps);

  return {
    schemeResult: result,
    agentQueue: state.agentQueue.slice(1),
    toolsUsed: ['Government Scheme Registry'],
    traceSteps: steps,
  };
}

// Node 7: Action Planner + Verify (Steps 6, 7, 8, 9)
async function actionPlannerNode(state, config) {
  let steps = upsertStep(
    state.traceSteps,
    createStep(
      'step-action-plan',
      'Generating personalized action plan',
      'Action Planner Agent',
      'Gemini Grounded Synthesis / Safe Fallback',
      'Running'
    )
  );
  emitTrace(config, steps);

  const actionPlan = await runActionPlannerAgent({
    question: state.question,
    cropName: state.cropName,
    location: state.location,
    language: state.language,
    symptoms: state.symptoms,
    dbContext: state.dbContext,
    cropHealthResult: state.cropHealthResult,
    weatherResult: state.weatherResult,
    knowledgeResult: state.knowledgeResult,
    schemeResult: state.schemeResult,
  });

  steps = upsertStep(steps, {
    id: 'step-action-plan',
    name: 'Generating action plan',
    agent: 'Action Planner Agent',
    tool: actionPlan.generatedBy,
    status: 'Completed',
    observation: `Generated structured 9-part plan with ${actionPlan.immediateSteps.length} immediate steps and ${actionPlan.sourcesUsed.length} cited sources.`,
    error: null,
  });

  // Step 8: Verify grounding & safety
  const verificationResult = verifyActionPlanSafety({
    actionPlan,
    cropHealthResult: state.cropHealthResult,
    weatherResult: state.weatherResult,
    knowledgeResult: state.knowledgeResult,
    language: state.language,
  });

  steps = upsertStep(
    steps,
    createStep(
      'step-verify',
      'Verifying grounding, safety & uncertainty',
      'Safety & Grounding Verifier',
      'Rule & Citation Audit',
      'Completed',
      verificationResult.checks.map((c) => `${c.name}: ${c.passed ? 'OK' : 'Flagged'}`).join(' | ')
    )
  );
  emitTrace(config, steps);

  return {
    actionPlan,
    verificationResult,
    agentQueue: [],
    overallStatus: 'completed',
    traceSteps: steps,
  };
}

// Conditional router functions
function routeAfterUnderstand(state) {
  if (state.requiresUserInput) {
    return END;
  }
  return 'supervisor_plan';
}

function routeNextAgent(state) {
  const next = state.agentQueue?.[0];
  if (!next) return END;
  return next;
}

export function buildKisanMitraGraph() {
  const workflow = new StateGraph(AgentState)
    .addNode('understand', understandNode)
    .addNode('supervisor_plan', supervisorPlanNode)
    .addNode('crop_health', cropHealthNode)
    .addNode('weather_intelligence', weatherNode)
    .addNode('knowledge_retrieval', knowledgeNode)
    .addNode('government_schemes', schemeNode)
    .addNode('action_planner', actionPlannerNode)
    .addEdge(START, 'understand')
    .addConditionalEdges('understand', routeAfterUnderstand, {
      supervisor_plan: 'supervisor_plan',
      [END]: END,
    })
    .addConditionalEdges('supervisor_plan', routeNextAgent, {
      crop_health: 'crop_health',
      weather_intelligence: 'weather_intelligence',
      knowledge_retrieval: 'knowledge_retrieval',
      government_schemes: 'government_schemes',
      action_planner: 'action_planner',
      [END]: END,
    })
    .addConditionalEdges('crop_health', routeNextAgent, {
      weather_intelligence: 'weather_intelligence',
      knowledge_retrieval: 'knowledge_retrieval',
      government_schemes: 'government_schemes',
      action_planner: 'action_planner',
      [END]: END,
    })
    .addConditionalEdges('weather_intelligence', routeNextAgent, {
      knowledge_retrieval: 'knowledge_retrieval',
      government_schemes: 'government_schemes',
      action_planner: 'action_planner',
      [END]: END,
    })
    .addConditionalEdges('knowledge_retrieval', routeNextAgent, {
      government_schemes: 'government_schemes',
      action_planner: 'action_planner',
      [END]: END,
    })
    .addConditionalEdges('government_schemes', routeNextAgent, {
      action_planner: 'action_planner',
      [END]: END,
    })
    .addEdge('action_planner', END);

  return workflow.compile();
}
