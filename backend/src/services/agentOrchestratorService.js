import { v4 as uuidv4 } from 'uuid';
import { buildKisanMitraGraph } from '../agents/graph.js';
import { queryRepo } from '../database/repositories/queryRepo.js';
import { executionRepo } from '../database/repositories/executionRepo.js';
import { actionPlanRepo } from '../database/repositories/actionPlanRepo.js';
import { cropAnalysisRepo } from '../database/repositories/cropAnalysisRepo.js';
import { SAFETY_DISCLAIMER } from './geminiService.js';

const compiledGraph = buildKisanMitraGraph();

export async function executeAssistantRun({
  userId,
  question,
  cropName = '',
  location = '',
  language = 'en',
  imagePath = null,
  imageMimeType = 'image/jpeg',
  imageOriginalName = null,
  isDemo = false,
  onEvent = null,
}) {
  const startTime = Date.now();
  const runId = `run-${uuidv4().slice(0, 12)}`;

  const emit = (type, payload) => {
    if (typeof onEvent === 'function') {
      onEvent(type, payload);
    }
  };

  // Create initial query & execution records in DB
  const queryRecord = await queryRepo.create({
    userId,
    question,
    cropName: cropName || null,
    location: location || null,
    language,
    imagePath,
    imageOriginalName,
    status: 'running',
  });

  const executionRecord = await executionRepo.create({
    userId,
    queryId: queryRecord.id,
    runId,
    executionPlan: [],
    traceSteps: [],
    toolsUsed: [],
    overallStatus: 'running',
  });

  emit('init', {
    runId,
    queryId: queryRecord.id,
    executionId: executionRecord.id,
  });

  try {
    const finalState = await compiledGraph.invoke(
      {
        runId,
        userId,
        queryId: queryRecord.id,
        language,
        question,
        inputCropName: cropName,
        inputLocation: location,
        imagePath,
        imageMimeType,
        imageOriginalName,
        isDemo,
      },
      {
        configurable: {
          onTrace: (steps) => {
            emit('trace', { runId, steps });
          },
        },
      }
    );

    const durationMs = Date.now() - startTime;

    if (finalState.requiresUserInput) {
      await queryRepo.updateStatus(queryRecord.id, {
        status: 'requires_user_input',
        cropName: finalState.cropName || null,
        location: finalState.location || null,
        missingFields: finalState.missingFields,
        followUpQuestion: finalState.followUpQuestion,
      });

      await executionRepo.updateByRunId(runId, {
        executionPlan: [],
        traceSteps: finalState.traceSteps,
        toolsUsed: finalState.toolsUsed,
        overallStatus: 'requires_user_input',
        durationMs,
      });

      const payload = {
        runId,
        queryId: queryRecord.id,
        status: 'requires_user_input',
        missingFields: finalState.missingFields,
        followUpQuestion: finalState.followUpQuestion,
        extracted: {
          cropName: finalState.cropName,
          location: finalState.location,
          intent: finalState.intent,
        },
        traceSteps: finalState.traceSteps,
        durationMs,
      };

      emit('requires_input', payload);
      return payload;
    }

    // Persist crop analysis if image was analyzed
    let savedCropAnalysis = null;
    if (imagePath && finalState.cropHealthResult) {
      const ch = finalState.cropHealthResult;
      savedCropAnalysis = await cropAnalysisRepo.create({
        userId,
        queryId: queryRecord.id,
        cropName: finalState.cropName || 'Unknown crop',
        symptomDescription: question,
        imagePath,
        imageOriginalName,
        visibleSymptoms: ch.visibleSymptoms || [],
        possibleIssues: ch.possibleIssues || [],
        confidenceLevel: ch.confidenceLevel || (ch.ok ? 'Low' : 'Unavailable'),
        uncertaintyExplanation: ch.uncertaintyExplanation || ch.error || '',
        safeNextSteps: ch.safeNextSteps || [],
        whenToContactExpert: ch.whenToContactExpert || '',
        aiProviderStatus: ch.ok ? 'ok' : 'unavailable',
        rawDisclaimer: SAFETY_DISCLAIMER,
      });
    }

    // Update execution record
    await executionRepo.updateByRunId(runId, {
      executionPlan: finalState.executionPlan,
      traceSteps: finalState.traceSteps,
      toolsUsed: finalState.toolsUsed,
      overallStatus: 'completed',
      durationMs,
    });

    // Save draft action plan (user_approved = false until farmer explicitly approves saving!)
    const plan = finalState.actionPlan;
    const savedActionPlan = await actionPlanRepo.create({
      userId,
      queryId: queryRecord.id,
      executionId: executionRecord.id,
      cropName: finalState.cropName || null,
      location: finalState.location || null,
      language,
      problemIdentified: plan.problemIdentified,
      informationCollected: plan.informationCollected,
      possibleExplanation: plan.possibleExplanation,
      weatherObservations: plan.weatherObservations,
      verifiedAgriculturalInfo: plan.verifiedAgriculturalInfo,
      immediateSteps: plan.immediateSteps,
      laterPrecautions: plan.laterPrecautions,
      whenToContactKvk: plan.whenToContactKvk,
      sourcesUsed: plan.sourcesUsed,
      uncertaintyNote: plan.uncertaintyNote,
      userApproved: false,
    });

    await queryRepo.updateStatus(queryRecord.id, {
      status: 'completed',
      cropName: finalState.cropName || null,
      location: finalState.location || null,
      missingFields: [],
      followUpQuestion: null,
    });

    const payload = {
      runId,
      queryId: queryRecord.id,
      executionId: executionRecord.id,
      actionPlanId: savedActionPlan.id,
      status: 'completed',
      cropName: finalState.cropName,
      location: finalState.location,
      language,
      executionPlan: finalState.executionPlan,
      traceSteps: finalState.traceSteps,
      toolsUsed: finalState.toolsUsed,
      observations: {
        cropHealth: finalState.cropHealthResult,
        weather: finalState.weatherResult,
        knowledge: finalState.knowledgeResult,
        schemes: finalState.schemeResult,
      },
      actionPlan: {
        ...plan,
        id: savedActionPlan.id,
        userApproved: false,
      },
      cropAnalysis: savedCropAnalysis,
      verification: finalState.verificationResult,
      durationMs,
    };

    emit('complete', payload);
    return payload;
  } catch (err) {
    const durationMs = Date.now() - startTime;
    await queryRepo.updateStatus(queryRecord.id, { status: 'failed' });
    await executionRepo.updateByRunId(runId, {
      overallStatus: 'failed',
      errorSummary: err?.message || 'Agent execution failed',
      durationMs,
    });
    emit('error', { runId, error: err?.message || 'Agent execution failed' });
    throw err;
  }
}
