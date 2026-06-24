# Project Visualization

This file contains simple Mermaid diagrams to visualise the app architecture and data flow. Open this file in VS Code (Mermaid preview) or paste the Mermaid blocks into https://mermaid.live to render.

## Component / Architecture Diagram

```mermaid
graph TD
  Browser[User Browser]
  subgraph App[frontend]
    Main[src/main.jsx]
    AppComp[App.jsx]
    Router[React Router]
    Provider[CreditProvider]
    Pages[Pages: Dashboard/Offers/Simulator/EMI]
    API[creditApi.js]
    PublicData[data.json (public/)]
  end

  Browser -->|loads| Main
  Main --> AppComp
  AppComp --> Router
  Router --> Provider
  Provider --> Pages
  Pages --> API
  API --> PublicData

  style AppComp fill:#f9f,stroke:#333,stroke-width:1px
```

## Data-flow / Sequence (high-level)

```mermaid
sequenceDiagram
  participant U as User
  participant App as App (Browser)
  participant H as useCreditData
  participant API as creditApi
  participant Prov as CreditProvider
  participant UI as CreditDashboard

  U->>App: Open app
  App->>H: mount -> fetchCreditData()
  H->>API: GET data.json (with simulated delay)
  API-->>H: return data (or error)
  H-->>App: dispatch success/error
  App->>Prov: wrap children with `customer` and `scoreFactors`
  Prov->>UI: provides context values (score, toggles)
  UI->>U: render dashboard, charts, lists

  note over API,H: query param `?error=true` simulates failures
```

## How to use

- Open [VISUALIZATION.md](VISUALIZATION.md#L1) and toggle the Mermaid preview in VS Code, or copy blocks to https://mermaid.live.
- Tell me if you want PNG/SVG exports, a component dependency graph, or a detailed sequence per page.
