# P-06: Layout unifikace

## 1. Popis problému

**Co je problém?**
App1 používá jednoduchý layout s tab navigací, zatímco App2 má profesionální MainLayout se Sidebar a Header.

**Proč je to problém?**

- App1 layout není škálovatelný (tabs nejsou vhodné pro mnoho stránek)
- App2 layout je best practice pro business aplikace
- Nekonzistentní navigace mezi aplikacemi

**Jaký je dopad?**

- **Střední**: Ovlivňuje UX, ale není blokující
- **Priorita**: P2 (Vysoká) - důležité pro profesionální vzhled

---

## 2. Současný stav

### App1 Layout

- **Struktura**: Jednoduchá, bez pevného layoutu
- **Navigace**: Tabs na hlavní stránce
- **Header**: Žádný (pouze nadpisy stránek)
- **Sidebar**: Žádný
- **Kvalita**: 2/5 (základní)

### App2 Layout

- **Struktura**: `MainLayout` → `Sidebar` + `Header` + `children`
- **Navigace**: Pevný sidebar s ikonami
- **Header**: Search bar + notifications + user menu
- **Sidebar**: Logo + navigační odkazy + aktivní stav
- **Kvalita**: 5/5 (profesionální)

---

## 3. Doporučené řešení

**Volba**: **Převzít App2 MainLayout kompletně**

**Náročnost**: 6 hodin

- 2h: Port MainLayout, Sidebar, Header komponent
- 2h: Aktualizace routing (React Router layout routes)
- 1h: Aktualizace navigačních odkazů
- 1h: Testování

**Implementace**:

```typescript
// src/layouts/MainLayout.tsx
export function MainLayout() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto p-6">
          <Outlet /> {/* React Router */}
        </main>
      </div>
    </div>
  );
}

// src/App.tsx
<Routes>
  <Route element={<MainLayout />}>
    <Route path="/" element={<Dashboard />} />
    <Route path="/projects" element={<Projects />} />
    <Route path="/projects/:id" element={<ProjectDetail />} />
    <Route path="/customers" element={<Customers />} />
    {/* ... */}
  </Route>
</Routes>
```

---

## Shrnutí

| Aspekt | Hodnota |
|--------|---------|
| **Doporučené řešení** | Převzít App2 MainLayout |
| **Náročnost** | 6 hodin |
| **Priorita** | P2 (Vysoká) |
| **Riziko** | Nízké |
| **Dopad** | Střední (UX) |
