# Architecture Documentation

## 🏛️ Overview

This Playwright automation framework follows a **layered architecture** with **SOLID principles**, promoting maintainability, scalability, and testability.

## 📐 Architecture Layers

```
┌─────────────────────────────────────────┐
│           Tests Layer                    │
│  (Test specifications and scenarios)     │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         Fixtures Layer                   │
│  (Test setup, data, and dependencies)   │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         Services Layer                   │
│    (Business logic and workflows)       │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│       Page Objects Layer                 │
│   (UI element abstraction and actions)  │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         Core Layer                       │
│  (Base classes and reusable actions)    │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│    Configuration & Types Layer           │
│   (Settings, constants, and types)      │
└─────────────────────────────────────────┘
```

