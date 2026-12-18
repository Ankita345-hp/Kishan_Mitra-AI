# KisanMitra AI — Agent Architecture

## LangGraph Multi-Agent Workflow (Steps 1–9)

```mermaid
flowchart TD
    START([Farmer Goal + Optional Image]) --> U[1. Farmer Understanding Agent\nEN/HI/OR + DB Profile Lookup]
    U --> M{2. Missing Crop\nor Location?}
    M -- Yes --> RUI([Stop: Requires User Input\nReturn Follow-up Question])
    M -- No --> S[3. Supervisor / Orchestrator Agent\nDynamic Execution Plan]

    S --> Q{Next Selected Agent}
    Q --> CH[4a. Crop Health Agent\nGemini Multimodal Vision]
    Q --> WI[4b. Weather Intelligence Agent\nOpen-Meteo Live API]
    Q --> AK[4c. Agricultural Knowledge Retrieval\nICAR / OUAT + Live Web Search]
    Q --> GS[4d. Government Scheme Agent\nVerified GOI & Odisha Registry]

    CH --> Q
    WI --> Q
    AK --> Q
    GS --> Q

    Q -- All Selected Done --> AP[5-7. Action Planner Agent\n9-Part Personalized Plan]
    AP --> V[8. Safety & Grounding Verifier\nDosage Guard + Citations + Uncertainty]
    V --> END([9. Stream Final Result + Trace\nWait for Farmer Approval to Save])
```

## Execution Trace Contract

Every LangGraph node emits real-time events via `configurable.onTrace`:
- `id`: Unique step identifier
- `name`: Human-readable step name
- `agent`: Responsible specialized agent
- `tool`: Underlying external API or module invoked
- `status`: `Pending` | `Running` | `Completed` | `Failed` | `Requires user input`
- `observation`: Actual grounded result observed from the tool
- `error`: Real error message if an external service failed or was unconfigured
