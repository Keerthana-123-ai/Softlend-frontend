# Softlend — Frontend Assessment

A modern React 19 application for **Softlend**, a fintech platform combining a loan marketplace with an intelligent credit improvement engine. This project demonstrates production-grade frontend development practices including responsive design, state management, accessibility, and performance optimization.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### Installation & Running

```bash
npm install
npm run dev
```

Access the application at `http://localhost:5173` (or next available port shown in terminal).

## ✨ Features

### Core Requirements

| Feature | Description |
|---------|------------|
| **Credit Dashboard** | Dynamic credit score gauge with health summary, detailed score factors, and AI-prioritized improvement recommendations |
| **Loan Offers** | Grid-based loan catalog with lender information; contextually locked when user score is below eligibility threshold |
| **Search & Filter** | Real-time debounced search (300ms) with multi-criteria filtering by lender name, ID, status, and amount range |
| **State Management** | Dedicated loading, error, and empty-state UI components for all data scenarios |
| **Offer Modal** | Accessible, keyboard-navigable modal with comprehensive offer summary and user confirmations |

### Bonus Features

| Feature | Description |
|---------|------------|
| **Score Simulator** | Interactive tool to explore projected credit score changes and instantly preview loan eligibility scenarios |
| **EMI Calculator** | Dynamic loan affordability calculator with interactive sliders for principal, rate, and tenure |

## 📊 Business Logic

- **Sample User:** Ravi Kumar with a CIBIL score of **620** (below the 650 unlock threshold)
- **Conditional Access:** Loan Offers section displays a locked state with clear guidance to the improvement plan
- **Dynamic Eligibility:** Score Simulator updates projected score globally; loan offers unlock when projected score ≥ 650
- **Smart Filtering:** Individual offers dynamically filter based on user's effective score vs. required minimum score

## 🛠 Tech Stack

| Category | Technologies |
|----------|--------------|
| **Framework** | React 19, Vite 8 |
| **Styling** | CSS Modules, Tailwind CSS |
| **Navigation** | React Router v6 |
| **Data Fetching** | Axios with simulated latency |
| **Animation** | Framer Motion |
| **Testing** | Vitest + Testing Library |
| **Code Quality** | ESLint |

## 📁 Project Structure

```
src/
├── api/                          # Axios data fetching layer
├── components/                   # Reusable UI components
│   ├── Layout/                   # Header, nav, footer wrapper
│   ├── CreditDashboard/          # Score gauge & insights
│   ├── LoanOffers/               # Marketplace grid
│   ├── ScoreSimulator/           # Credit improvement explorer
│   ├── EmiCalculator/            # Loan affordability tool
│   ├── AcceptOfferModal/         # Offer confirmation dialog
│   ├── Login/                    # Authentication & protection
│   └── common/                   # LoadingState, ErrorState, EmptyState
├── context/                      # CreditContext for simulation state
├── hooks/                        # useCreditData, useDebounce, custom logic
├── utils/                        # Helpers: EMI calc, formatters, score logic
├── test/                         # Test setup & configuration
└── main.jsx                      # Application entry point
public/
└── data.json                     # Mock API dataset
```

## 📖 Getting Started

### Install & Run

```bash
npm install
npm run dev
```

### Build for Production

```bash
npm run build
npm run preview
```

### Run Unit Tests

```bash
npm test
```

## 🧪 Testing Edge Cases

| Scenario | Test Procedure |
|----------|---|
| **Loading State** | Visible on initial page load (~800ms simulated delay) |
| **Error Handling** | Append `?error=true` to URL to simulate API failure |
| **No Results** | On Loan Offers, search for "XYZ" after unlocking via simulator |
| **Locked Offers** | Default view (score 620 < 650 threshold) |
| **Unlocking Offers** | Score Simulator → select "Credit utilisation" (+35 pts) → navigate to Loan Offers |

## 🎨 Design Decisions

1. **Global State for Simulation** — Score Simulator updates `effectiveScore` via CreditContext, enabling Loan Offers and nav to reflect projected eligibility without prop drilling or state duplication

2. **Debounced Search** — Custom `useDebounce` hook with 300ms delay reduces API calls; "Searching…" indicator provides clear UX feedback

3. **Accessible Modal** — Full keyboard support (focus trap, Escape to close), ARIA attributes (`aria-modal`, `aria-labelledby`), click-outside dismiss, and semantic HTML

4. **Prioritized Recommendations** — Score factors sorted by impact (high → medium → low) to guide user decisions effectively

5. **CSS Modules + Tailwind** — Scoped styling prevents conflicts; utility classes for rapid prototyping; premium glassmorphism design system

## 📋 Accessibility

- ✅ WCAG 2.1 Level AA compliant modals and forms
- ✅ Keyboard navigation throughout
- ✅ Semantic HTML structure
- ✅ ARIA labels and roles where needed
- ✅ Color contrast ratios verified for readability

## 📝 License

This project is part of the Softlend Frontend Developer assessment and is provided for evaluation purposes.

