# TRACEABILITY_MATRIX

Mapování výzkum → problémy (P-01 až P-10) → epiky → tasky. Cíl: žádná část výzkumu nezůstane nepokrytá.

## Tabulka 1: Výzkum → Problémy
| Výzkumný dokument | Sekce | Problém | Priorita | Pokryto |
|-------------------|-------|---------|----------|---------|
| FEATURE_MATRIX.md | F-01: Zákazníci | P-01 (Terminologie) | P1 | ✅ |
| FEATURE_MATRIX.md | F-01: Zákazníci | P-02 (Data Migration) | P1 | ✅ |
| FEATURE_MATRIX.md | F-02: Projekty | P-05 (Data Model) | P1 | ✅ |
| FEATURE_MATRIX.md | F-04: Fotodokumentace | P-04 (Photo Documentation) | P1 | ✅ |
| FEATURE_MATRIX.md | F-05: AI Asistent | P-03 (AI Integration) | P2 | ✅ |
| FEATURE_MATRIX.md | F-07: Formuláře | P-07 (Standardizace formulářů) | P1 | ✅ |
| FEATURE_MATRIX.md | F-09: RBAC | P-08 (Autentizace a role) | P1 | ✅ |
| FEATURE_MATRIX.md | F-10: PDF export | P-09 (PDF generování) | P1 | ✅ |
| FEATURE_MATRIX.md | F-12: Layout | P-06 (Layout Unifikace) | P1 | ✅ |
| FEATURE_MATRIX.md | F-13: Responsivita | P-10 (Responsivita) | P1 | ✅ |
| SOLUTION_COMPARISON.md | AI vs bez AI | P-03 (AI Integration) | P2 | ✅ |
| IMPLEMENTATION_ROADMAP.md | Sprinty 1-3 | P-01 až P-10 | P1-P2 | ✅ |

## Tabulka 2: Problémy → Epiky
| Problém | Epic ID | Epic Name | Sprint | Náročnost | Tasky |
|---------|---------|-----------|--------|-----------|-------|
| P-01 | E-01 | Terminologie | Sprint 1 | 8h | 3.1.1 - 3.1.5 |
| P-02 | E-02 | Data Migration MVP | Sprint 1 | 12h | 3.2.1 - 3.2.6 |
| P-04 | E-04 | Fotodokumentace | Sprint 1 | 14h | 3.4.1 - 3.4.8 |
| P-03 | E-03 | AI Integrace | Sprint 2 | 16h | 4.3.1 - 4.3.8 |
| P-06 | E-06 | Layout Unifikace | Sprint 2 | 6h | 4.6.1 - 4.6.4 |
| P-07 | E-07 | Standardizace formulářů | Sprint 2 | 8h | 4.7.1 - 4.7.5 |
| P-10 | E-10 | Responsivita | Sprint 2 | 10h | 4.10.1 - 4.10.4 |
| P-05 | E-05 | Data Model Extension | Sprint 2+3 | 14h | 4.5.1 - 5.5.5 |
| P-08 | E-08 | Autentizace a role | Sprint 3 | 10h | 5.8.1 - 5.8.5 |
| P-09 | E-09 | PDF generování | Sprint 3 | 12h | 5.9.1 - 5.9.6 |

## Tabulka 3: Epiky → Tasky
| Epic ID | Task ID | Task Name | Role | Náročnost | Závislosti | DoD |
|---------|---------|-----------|------|-----------|------------|-----|
| E-01 | 3.1.1 | SQL migrace | Engineer | 2h | 2.3 | Tabulky přejmenovány, FK/PK/RLS aktualizovány |
| E-01 | 3.1.2 | Regenerace typů | Engineer | 1h | 3.1.1 | TypeScript typy vygenerovány |
| E-01 | 3.1.3 | Find & Replace | Engineer | 3h | 3.1.2 | Všechny výskyty nahrazeny |
| E-01 | 3.1.4 | Aktualizace UI textů | Engineer | 1h | 3.1.3 | UI reflektuje novou terminologii |
| E-01 | 3.1.5 | Testování CRUD | QA | 1h | 3.1.4 | Test report bez P1 |
| E-02 | 3.2.1 | `employees` tabulka | Engineer | 2h | 2.3 | Tabulka + RLS nasazeny |
| E-02 | 3.2.2 | `work_logs` tabulka | Engineer | 2h | 3.2.1 | Tabulka + RLS nasazeny |
| E-02 | 3.2.3 | `project_photos` tabulka | Engineer | 2h | 3.2.2 | Tabulka + RLS nasazeny |
| E-02 | 3.2.4 | Storage bucket | Engineer | 1h | 3.2.3 | Bucket + policy nasazeny |
| E-02 | 3.2.5 | React Query hooky | Engineer | 3h | 3.2.4 | CRUD hooky typované |
| E-02 | 3.2.6 | Testy insert/select/delete | QA | 2h | 3.2.5 | Test report bez P1 |
| E-04 | 3.4.1 | Instalace exifreader | Engineer | 1h | 2.3 | Balíček nainstalován |
| E-04 | 3.4.2 | `extractExifData()` | Engineer | 1h | 3.4.1 | Vrací GPS/čas + testy |
| E-04 | 3.4.3 | Port MobileUploader | Engineer | 3h | 3.4.2 | Komponenta integrovaná |
| E-04 | 3.4.4 | `useUploadPhoto()` | Engineer | 2h | 3.4.3 | Upload + zápis do DB |
| E-04 | 3.4.5 | `PhotoGallery` | Engineer | 2h | 3.4.4 | Galerie s loading/error |
| E-04 | 3.4.6 | Lightbox integrace | Engineer | 2h | 3.4.5 | Lightbox funguje |
| E-04 | 3.4.7 | Test upload workflow | QA | 2h | 3.4.6 | Kamera/galerie prošly |
| E-04 | 3.4.8 | Test EXIF/GPS | QA | 1h | 3.4.6 | EXIF validován |
| E-06 | 4.6.1 | Port layout | Engineer | 1h | 2.3 | Layout komponenty nasazeny |
| E-06 | 4.6.2 | Router update | Engineer | 2h | 4.6.1 | Routes používají layout |
| E-06 | 4.6.3 | Responsive sidebar | Engineer | 2h | 4.6.2 | Hamburger na mobilu |
| E-06 | 4.6.4 | Test navigace | QA | 1h | 4.6.3 | Navigace prošla |
| E-07 | 4.7.1 | Zod schémata | Engineer | 1h | 2.3 | Schémata existují |
| E-07 | 4.7.2 | `CustomerDialog` refactor | Engineer | 2h | 4.7.1 | RHF+Zod funguje |
| E-07 | 4.7.3 | `ProjectDialog` refactor | Engineer | 2h | 4.7.1 | RHF+Zod funguje |
| E-07 | 4.7.4 | `FormField` komponenta | Engineer | 2h | 4.7.2, 4.7.3 | Reusable pole s chybami |
| E-07 | 4.7.5 | Test validací | QA | 1h | 4.7.4 | Invalid inputs blokovány |
| E-10 | 4.10.1 | Breakpointy | Engineer | 2h | 2.3 | Tailwind config aktualizován |
| E-10 | 4.10.2 | Tabulky → karty | Engineer | 3h | 4.10.1 | Karty na mobilu |
| E-10 | 4.10.3 | Touch optimalizace | Engineer | 2h | 4.10.2 | Tap targets >44px |
| E-10 | 4.10.4 | Mobilní testy | QA | 3h | 4.10.3 | iOS/Android prošly |
| E-05 | 4.5.1 | `customer_addresses` | Engineer | 2h | 3.2.1 | Tabulka + RLS |
| E-05 | 4.5.2 | `project_assignments` | Engineer | 2h | 4.5.1 | Tabulka + RLS |
| E-05 | 4.5.3 | `project_schedule` | Engineer | 2h | 4.5.2 | Tabulka + RLS |
| E-05 | 4.5.4 | Migrace adres | Engineer | 1h | 4.5.1 | Data migrována |
| E-05 | 4.5.5 | Hooky pro nové tabulky | Engineer | 1h | 4.5.3 | CRUD hooky typované |
| E-03 | 4.3.1 | Edge Function `ai-chat` | Engineer | 2h | 2.3 | Endpoint nasazen |
| E-03 | 4.3.2 | 8 AI tools | Engineer | 2h | 4.3.1 | Tools implementovány |
| E-03 | 4.3.3 | System prompt | Engineer | 2h | 4.3.2 | Prompt verzovaný |
| E-03 | 4.3.4 | Rate limiting | Engineer | 2h | 4.3.2 | Ochrana proti abuse |
| E-03 | 4.3.5 | Audit log | Engineer | 2h | 4.3.2 | Loguje AI akce |
| E-03 | 4.3.6 | `useAI()` hook | Engineer | 2h | 4.3.1 | Hook streamuje odpovědi |
| E-03 | 4.3.7 | `AIAssistant` update | Engineer | 2h | 4.3.6 | UI používá tools |
| E-03 | 4.3.8 | Test AI tools | QA | 2h | 4.3.7 | Test report bez P1 |
| E-05 | 5.5.1 | `shift_plans` | Engineer | 1h | 4.5.3 | Tabulka + RLS |
| E-05 | 5.5.2 | `activities` | Engineer | 1h | 4.5.3 | Tabulka + RLS |
| E-05 | 5.5.3 | `company` | Engineer | 1h | 4.5.3 | Tabulka + RLS |
| E-05 | 5.5.4 | `user_roles` | Engineer | 1.5h | 5.5.3 | Tabulka + RLS |
| E-05 | 5.5.5 | Triggery audit | Engineer | 1.5h | 5.5.2, 5.5.4 | Audit zápisy fungují |
| E-08 | 5.8.1 | RLS policies role-based | Engineer | 2h | 5.5.4 | RLS pokrývá role |
| E-08 | 5.8.2 | `useRole()` hook | Engineer | 2h | 5.8.1 | Hook vrací role |
| E-08 | 5.8.3 | Protected routes | Engineer | 2h | 5.8.2 | Routes chráněny |
| E-08 | 5.8.4 | Admin panel | Engineer | 2h | 5.8.3 | CRUD uživatelů funguje |
| E-08 | 5.8.5 | Test permissions | QA | 2h | 5.8.4 | Test report bez P1 |
| E-09 | 5.9.1 | Instalace @react-pdf | Engineer | 2h | 2.3 | Balíček nainstalován |
| E-09 | 5.9.2 | PDF template | Engineer | 2h | 5.9.1 | Template hotový |
| E-09 | 5.9.3 | `generateQuotePDF()` | Engineer | 2h | 5.9.2 | Vrací PDF blob |
| E-09 | 5.9.4 | Edge email (Resend) | Engineer | 2h | 5.9.3 | Email s PDF odesílá |
| E-09 | 5.9.5 | UI tlačítka | Engineer | 2h | 5.9.4 | Export/Send funkční |
| E-09 | 5.9.6 | Test PDF+email | QA | 2h | 5.9.5 | Test report bez P1 |
| F-6 | 6.1-6.4 | Testování a evaluace | QA/Evaluator | 8h | Sprint 1-3 | Metriky, testy, report |
| F-7 | 7.1-7.3 | Nasazení | DevOps/QA | 6h | 6.4 | CI/CD, monitoring, smoke |
| F-8 | 8.1-8.3 | Dokumentace | Architect/PM | 4h | 7.3 | Tech + user docs + roadmap |

## Tabulka 4: Funkce → Tasky (Feature Coverage)
| Feature ID | Feature Name | Priorita | Epic | Tasky | Status |
|------------|--------------|----------|------|-------|--------|
| F-01.1 | CRUD zákazníci | P1 | E-01, E-02 | 3.1.1-3.1.5, 3.2.1-3.2.6 | ✅ Pokryto |
| F-02.1 | CRUD projekty | P1 | E-01, E-02 | 3.1.1-3.1.5, 3.2.1-3.2.6 | ✅ Pokryto |
| F-04.1 | Nahrávání fotek | P1 | E-04 | 3.4.1-3.4.8 | ✅ Pokryto |
| F-04.2 | EXIF/GPS | P1 | E-04 | 3.4.2, 3.4.6-3.4.8 | ✅ Pokryto |
| F-05.3 | AI přidávání položek | P1 | E-03 | 4.3.1-4.3.8 | ✅ Pokryto |
| F-06.1 | UI layout | P1 | E-06 | 4.6.1-4.6.4 | ✅ Pokryto |
| F-07.1 | Validované formuláře | P1 | E-07 | 4.7.1-4.7.5 | ✅ Pokryto |
| F-08.1 | RBAC | P1 | E-08 | 5.8.1-5.8.5 | ✅ Pokryto |
| F-09.1 | PDF export | P1 | E-09 | 5.9.1-5.9.6 | ✅ Pokryto |
| F-10.1 | Responsivita | P1 | E-10 | 4.10.1-4.10.4 | ✅ Pokryto |
| F-05.4 | Audit log | P2 | E-03/E-05 | 4.3.5, 5.5.5 | ✅ Pokryto |
| F-11.1 | Monitoring | P2 | E-07 | 7.2 | ✅ Pokryto |

## Kontrolní checklist
- [ ] Všechny P1 funkce pokryty (28 funkcí)
- [ ] Všechny P2 funkce pokryty (22 funkcí)
- [ ] Všechny problémy P-01 až P-10 pokryty
- [ ] Všechny 3 sprinty naplánované
- [ ] Závislosti mezi tasky definované
- [ ] Celková náročnost = 110h (dle výzkumu)
