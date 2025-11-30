# EXECUTION_PLAN

Detailní plán exekuce pro multi-agent tým. Definuje role, workflow, checkpointy, závislosti a komunikační protokol.

## 1. Role agentů
- **PM / Orchestrator agent:** Koordinace týmu, prioritizace tasků, kontrola pokroku, řešení blokérů.
- **Research / Summarizer agent:** Analýza výzkumu, extrakce požadavků, dokumentace.
- **Solution Architect agent:** Validace architektury, tech stack rozhodnutí, design review.
- **Engineer / Implementer agent:** Implementace (SQL, TypeScript, React, Edge Functions).
- **Evaluator / QA agent:** Testování, validace, bug reporting.
- **DevOps / Deployment agent:** CI/CD, deployment, monitoring.

## 2. Workflow
```
PM agent → Přiřadí task → Engineer agent → Implementuje → QA agent → Testuje → PM agent → Schválí
                                                                    ↓ (pokud fail)
                                                              Engineer agent → Opraví
```

## 3. Checkpointy
- **Checkpoint 1 (po Fázi 2):** Validace architektury a plánu
  - Kritéria: Všechny epiky definované, závislosti zmapované, tech stack potvrzen, traceability matrix kompletní.
- **Checkpoint 2 (po Sprint 1):** MVP Foundation dokončeno
  - Kritéria: P-01, P-02, P-04 implementovány, CRUD a fotodokumentace fungují, testy prošly.
- **Checkpoint 3 (po Sprint 2):** Enhanced Features dokončeno
  - Kritéria: P-03, P-06, P-07, P-10, P-05 Fáze 2 implementovány, AI tools fungují, layout/responzivita v pořádku.
- **Checkpoint 4 (po Sprint 3):** Production Ready
  - Kritéria: P-05 Fáze 3, P-08, P-09 implementovány, RBAC a PDF export fungují, testy prošly.
- **Checkpoint 5 (po Fázi 7):** Deployment dokončen
  - Kritéria: Production URL dostupná, monitoring aktivní, smoke testy prošly.

## 4. Komunikační protokol
- **Daily standup:** PM agent shromáždí status (dokončeno, blokéry, plán na další den).
- **Task assignment:** PM agent přiřadí tasky podle závislostí a priorit.
- **Blocker resolution:** PM agent eskaluje blokéry Architect agentovi.
- **Code review:** Architect agent reviewuje kritické změny (DB schema, AI tools).
- **Test reporting:** QA agent reportuje výsledky testů PM agentovi.

## 5. Závislostní graf
```mermaid
graph TD
    F1[Fáze 1: Analýza] --> F2[Fáze 2: Architektura]
    F2 --> S1[Sprint 1: MVP]
    S1 --> S2[Sprint 2: Enhanced]
    S2 --> S3[Sprint 3: Production]
    S3 --> F6[Fáze 6: Testování]
    F6 --> F7[Fáze 7: Nasazení]
    F7 --> F8[Fáze 8: Dokumentace]
    
    S1 --> E01[E-01: Terminologie]
    S1 --> E02[E-02: Data Migration]
    S1 --> E04[E-04: Fotodokumentace]
    
    E01 --> E02
    E02 --> E04
    E02 --> E03[E-03: AI Integrace]
    
    S2 --> E06[E-06: Layout]
    S2 --> E07[E-07: Formuláře]
    S2 --> E10[E-10: Responsivita]
    S2 --> E05_2[E-05: Data Model Fáze 2]
    S2 --> E03
    
    E06 --> E10
    E02 --> E05_2
    E02 --> E03
    
    S3 --> E05_3[E-05: Data Model Fáze 3]
    S3 --> E08[E-08: Autentizace]
    S3 --> E09[E-09: PDF]
    
    E05_2 --> E05_3
```

## 6. Rizika a mitigace
| Riziko | Pravděpodobnost | Dopad | Mitigace |
|--------|-----------------|-------|----------|
| Ztráta dat při P-01 migraci | Střední | Vysoký | Backup před migrací, rollback plán, testování na kopii |
| AI latence (P-03) | Střední | Střední | Streaming responses, caching, optimalizace |
| RLS policy chyby (P-08) | Nízká | Vysoký | Penetration testing, code review |
| EXIF extraction selhání (P-04) | Nízká | Nízký | Fallback na server timestamp |
| Deployment selhání | Nízká | Vysoký | Staging environment, smoke testy |

## 7. Success Metrics
- **MVP (Sprint 1):** CRUD funguje, fotky se nahrávají s EXIF, evidence práce funguje.
- **Enhanced (Sprint 2):** AI asistent funguje (8 tools), aplikace je responzivní (mobil + tablet), layout je profesionální.
- **Production (Sprint 3):** RBAC funguje, PDF export funguje, email odesílání funguje.
- **Deployment:** Production URL dostupná, monitoring aktivní, žádné kritické chyby.

## 8. Časový plán
| Fáze/Sprint | Týden | Dny | Hodiny | Deliverables |
|-------------|-------|-----|--------|-------------|
| Fáze 1-2 | 1 | 1 | 10h | Analýza + Architektura |
| Sprint 1 | 1 | 2-5 | 34h | MVP Foundation |
| Sprint 2 | 2-3 | 6-12 | 48h | Enhanced Features |
| Sprint 3 | 3-4 | 13-16 | 28h | Production Ready |
| Fáze 6-8 | 4 | 17-18 | 18h | Testování + Nasazení + Dokumentace |
| **Total** | **4** | **18** | **138h** | **Full App** |

**Poznámka:** Celková náročnost 138h zahrnuje Fáze 6-8 (Testování 8h, Nasazení 6h, Dokumentace 4h) navíc k původním 110h z výzkumu.
