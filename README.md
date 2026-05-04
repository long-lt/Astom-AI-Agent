# 🚀 Toot AI Agent: The Multi-Agent Software Factory

**Toot AI Agent** is a cutting-edge **Multi-Agent Orchestration Platform** designed to automate the full lifecycle of Flutter application development. By coordinating four specialized AI "Strategists" (based on Three Kingdoms archetypes), the system transforms natural language descriptions into production-ready source code.

---

## 🏗️ System Architecture

### Multi-Agent Orchestration Flow
```mermaid
graph TD
    User((User)) -->|Prompt| ZGL[Gia Cát Lượng - Planning]
    ZGL -->|Blueprint| XU[Tuân Úc - Task Breakdown]
    XU -->|JSON Tasks| GY[Quan Vũ - Coding]
    GY -->|Source Code| SMY[Tư Mã Ý - Review/Bug Fix]
    SMY -->|Final Artifacts| Workspace[(/workspace)]
    
    subgraph "Real-time Monitoring"
        GY -.->|Live Logs| UI[Web Dashboard]
        XU -.->|Progress| UI
    end
```

### Technology Stack
- **Frontend**: React 18 + Vite + Tailwind CSS v4 (Premium UI).
- **Backend**: Python 3.11 + FastAPI (Async Orchestrator).
- **Database**: SQLAlchemy + SQLite (Project History & Session Persistence).
- **LLM Gateway**: Beeknoee Platform (Unified API for GPT-4, Claude 3.5, etc.).
- **Real-time**: WebSockets for event-driven UI updates.

---

## 🤖 The Council of Strategists (Agent Skills)

Every agent in Toot AI is powered by specific model preferences and specialized internal skills.

| Strategist | Core Role | Specialized Internal Skills |
| :--- | :--- | :--- |
| **Gia Cát Lượng** | Chief Architect | Clean Architecture, Roadmap Planning, Multi-module Strategy |
| **Tuân Úc** | Logistics & Tasks | Granular Task Decomposition, Dependency Mapping, Resource Optimization |
| **Quan Vũ** | Lead Developer | Advanced Flutter/Dart, Rapid Prototyping, Performance Optimization |
| **Tư Mã Ý** | Lead Reviewer | Security Deep-scan, Edge Case Testing, Adversarial Debugging |

---

## ✨ Advanced Features

- **Unified Action Control**: A single, dynamic button in the TopBar that seamlessly transitions between `Start`, `Pause`, `Resume`, and `Stop`.
- **Self-Healing Launcher**: A robust `./start.sh` script that automatically manages dependencies, port conflicts, and environment readiness.
- **Optimistic Team Chat**: Real-time communication with the council using a "Freelancer Mode" personality engine.
- **Visual Workspace**: Integrated Diff Viewer, System Logs, and Live Progress Tracking.

---

## �️ Getting Started

### 1. Environment Setup
Create a `backend/.env` file:
```env
MIMO_API_KEY=your_mimo_key_here
```

### 2. Launch
Execute the self-healing launcher from the root directory:
```bash
chmod +x start.sh
./start.sh
```
- **UI**: http://localhost:5173
- **API**: http://localhost:8000

---

## 🗺️ Future Roadmap (v2.0)

- [ ] **Agent-to-Agent Debate**: Allowing agents to debate architecture decisions before implementation.
- [ ] **Dockerized Workspaces**: Isolated build environments for safer execution.
- [ ] **Multi-Framework Support**: Expanding beyond Flutter to React Native and Swift.
- [ ] **Autonomous Refactoring**: Background agents that continuously optimize code as it's written.

---

*Built with ❤️ by the Toot AI Team.*
