# P-10: Responsivita

## 1. Popis problému

**Co je problém?**
App1 není plně responzivní, App2 má lepší mobile support, ale není dokonalý.

**Proč je to problém?**

- Zaměstnanci používají mobily v terénu
- Špatná UX na malých obrazovkách
- Některé funkce jsou nepoužitelné na mobilu

**Jaký je dopad?**

- **Vysoký**: Mobilní použití je kritické
- **Priorita**: P2 (Vysoká) - důležité pro terénní práci

---

## 2. Doporučené řešení

**Volba**: **Mobile-first přístup + responsive breakpoints**

**Náročnost**: 10 hodin

- 4h: Responsive layout (sidebar → hamburger menu)
- 3h: Responsive tabulky (→ cards na mobilu)
- 2h: Touch optimalizace
- 1h: Testování na různých zařízeních

**Breakpoints**:

```typescript
// tailwind.config.js
theme: {
  screens: {
    'sm': '640px',  // Mobile landscape
    'md': '768px',  // Tablet
    'lg': '1024px', // Desktop
    'xl': '1280px', // Large desktop
  }
}
```

---

## Shrnutí

| Aspekt | Hodnota |
|--------|---------|
| **Doporučené řešení** | Mobile-first responsive design |
| **Náročnost** | 10 hodin |
| **Priorita** | P2 (Vysoká) |
| **Riziko** | Nízké |
| **Dopad** | Vysoký (mobilní UX) |
