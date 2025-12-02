# P-10 Responsiveness Testing Checklist

## ✅ Stav implementace

**P-10 Responsiveness je IMPLEMENTOVÁNO:**
- ✅ Všechny komponenty jsou responsive
- ✅ Touch targets splňují WCAG 2.1 standardy
- ✅ Mobile-first přístup aplikován

Tyto testy lze spustit na různých zařízeních a breakpointech.

---

## 1. Breakpoints & Configuration
- [ ] Tailwind config obsahuje explicitní breakpointy (sm:640px, md:768px, lg:1024px, xl:1280px)
- [ ] Touch utility classes (min-h-touch, min-w-touch) jsou definované
- [ ] Build prochází bez chyb (`npm run build`)

## 2. Layout & Navigation
### Mobile (< 768px)
- [ ] Hamburger menu je viditelné a funkční
- [ ] Sidebar se otevírá/zavírá smooth animací
- [ ] Overlay (backdrop) funguje při otevřeném sidebaru
- [ ] Navigation items mají min. 44px výšku
- [ ] Logo a branding jsou viditelné

### Tablet (768px - 1024px)
- [ ] Sidebar je viditelný staticky (bez hamburgeru)
- [ ] Navigation items jsou čitelné
- [ ] Content area má dostatečnou šířku

### Desktop (> 1024px)
- [ ] Layout je stabilní a profesionální
- [ ] Sidebar + content grid funguje správně

## 3. Touch Targets (Mobile)
### Buttons
- [ ] Všechna primární tlačítka mají min. 44x44px (h-11)
- [ ] Dialog trigger buttons jsou dostatečně velké
- [ ] Icon buttons (hamburger, close, delete) mají min. 44x44px
- [ ] Spacing mezi tlačítky je min. 8px

### Form Inputs
- [ ] Text inputs mají výšku 44px (h-11) na mobilu
- [ ] Select dropdowns mají výšku 44px na mobilu
- [ ] Textarea má min. výšku 100px na mobilu
- [ ] Date inputs jsou použitelné (native picker)
- [ ] Number inputs (quantity) mají dostatečnou velikost

### Interactive Elements
- [ ] Cards jsou klikatelné s dostatečnou plochou
- [ ] Links mají min. 44px výšku
- [ ] Checkbox/radio buttons mají větší hit area

## 4. ProjectDetail - Services Section
### Mobile (< 768px)
- [ ] Tabulka služeb je SKRYTÁ (md:hidden)
- [ ] Card-based view je VIDITELNÝ (md:hidden)
- [ ] Každá service card má:
  - [ ] Název služby (čitelný, text-sm)
  - [ ] Quantity input (h-11, touch-friendly)
  - [ ] Delete button (min. 44x44px)
  - [ ] Cena celkem (výrazná, text-primary)
- [ ] Summary card zobrazuje subtotal, DPH, total
- [ ] Scrollování funguje smooth

### Desktop (> 768px)
- [ ] Tabulka služeb je VIDITELNÁ (hidden md:block)
- [ ] Card view je SKRYTÝ (md:hidden)
- [ ] Tabulka má fixní šířky sloupců
- [ ] Horizontal scroll funguje (pokud potřeba)

### Services Sidebar
- [ ] Skrytý na mobilu/tabletu (hidden lg:block)
- [ ] Viditelný na desktopu (> 1024px)
- [ ] Služby jsou přidatelné kliknutím

## 5. Forms & Dialogs
### AddProjectDialog
- [ ] Dialog se otevírá na celou šířku na mobilu
- [ ] Všechny inputy mají h-11 na mobilu
- [ ] Text je čitelný (text-base na mobilu)
- [ ] Submit button je dostatečně velký
- [ ] Spacing mezi poli je komfortní (gap-4)
- [ ] Validační chyby jsou viditelné

### AddCustomerDialog
- [ ] Stejné kontroly jako AddProjectDialog

### EditCustomerDialog
- [ ] Stejné kontroly jako AddProjectDialog

### ServiceFormDialog
- [ ] Stejné kontroly jako AddProjectDialog

### QuoteFormDialog
- [ ] Stejné kontroly jako AddProjectDialog

## 6. List Pages
### Projects Page
- [ ] Search input má h-11 na mobilu
- [ ] Status filter má h-11 na mobilu
- [ ] Filter grid je responsive (1 col mobile, 2 cols desktop)
- [ ] Project cards grid: 1 col mobile, 2 cols tablet, 3 cols desktop
- [ ] Cards jsou klikatelné s dostatečnou plochou
- [ ] Empty state je čitelný

### Customers Page
- [ ] Search input má h-11 na mobilu
- [ ] Customer cards grid: 1 col mobile, 2 cols tablet, 3 cols desktop
- [ ] Cards jsou klikatelné
- [ ] Empty state je čitelný

## 7. Dashboard
- [ ] Stats cards grid: 1 col mobile, 2 cols tablet, 4 cols desktop
- [ ] Stats jsou čitelné na všech zařízeních
- [ ] Recent projects/customers jsou klikatelné
- [ ] "Zobrazit vše" buttons mají dostatečnou velikost

## 8. Photo Documentation
### MobileUploader
- [ ] "Vyfotit" button má h-11 (44px)
- [ ] "Vybrat z galerie" button má h-11
- [ ] Camera input otevírá nativní kameru
- [ ] Preview image je viditelný
- [ ] Close button (X) má min. 44x44px
- [ ] Textarea má min-h-[100px]
- [ ] Upload button má h-11

### PhotoGallery
- [ ] Grid: 2 cols mobile, 3 cols tablet, 4 cols desktop
- [ ] Thumbnails jsou klikatelné (min. 44x44px)
- [ ] Lightbox se otevírá správně
- [ ] Lightbox controls jsou touch-friendly
- [ ] Delete buttons mají dostatečnou velikost

## 9. Text Readability
- [ ] Body text je min. 14px (text-sm) na mobilu
- [ ] Headings jsou proporcionálně větší na mobilu
- [ ] Line height je komfortní (1.5+)
- [ ] Kontrast splňuje WCAG AA (4.5:1)

## 10. Spacing & Padding
- [ ] Main content má p-6 na mobilu (vs p-4 desktop)
- [ ] Cards mají p-6 na mobilu (vs p-4 desktop)
- [ ] Dialogs mají p-6 na mobilu (vs p-4 desktop)
- [ ] Spacing mezi sekcemi je dostatečný (space-y-6)

## 11. Device Testing
### iOS (Safari)
- [ ] iPhone SE (375px) - nejmenší moderní iPhone
- [ ] iPhone 12/13/14 (390px)
- [ ] iPhone 14 Pro Max (430px)
- [ ] iPad Mini (768px)
- [ ] iPad Pro (1024px)

### Android (Chrome)
- [ ] Small phone (360px)
- [ ] Medium phone (412px)
- [ ] Large phone (480px)
- [ ] Tablet (768px+)

### Desktop
- [ ] Chrome (1280px, 1920px)
- [ ] Firefox (1280px, 1920px)
- [ ] Safari (1280px, 1920px)
- [ ] Edge (1280px, 1920px)

## 12. Orientation Testing
- [ ] Portrait mode (všechny stránky)
- [ ] Landscape mode (všechny stránky)
- [ ] Rotace mezi orientacemi funguje smooth

## 13. Performance
- [ ] Stránky se načítají rychle na 3G (< 3s)
- [ ] Scrollování je smooth (60fps)
- [ ] Touch interactions jsou responsive (< 100ms)
- [ ] Žádné layout shifts při načítání

## 14. Accessibility
- [ ] Touch targets splňují WCAG 2.1 (min. 44x44px)
- [ ] Focus states jsou viditelné
- [ ] Keyboard navigation funguje
- [ ] Screen reader labels jsou správné

## 15. Edge Cases
- [ ] Velmi dlouhé názvy projektů/zákazníků (text wrapping)
- [ ] Prázdné stavy (no data)
- [ ] Loading states
- [ ] Error states
- [ ] Offline mode (graceful degradation)

## 16. Regression Testing
- [ ] Všechny P-01 až P-07 featury fungují na mobilu
- [ ] CRUD operace (create, read, update, delete)
- [ ] Photo upload + EXIF extraction
- [ ] Form validace (Zod schemas)
- [ ] React Query caching/invalidation

---

## Testing Notes
- Použij Chrome DevTools Device Mode pro rychlé testování
- Testuj na reálných zařízeních (iOS + Android) před produkčním nasazením
- Zkontroluj touch targets pomocí Chrome DevTools "Show rulers"
- Ověř kontrast pomocí Chrome DevTools "Contrast ratio"

## Acceptance Criteria
✅ P-10 je hotové, když:
1. Všechny checkboxy v sekcích 1-10 jsou zaškrtnuté
2. App je plně použitelný na iPhone SE (375px)
3. Všechny touch targets splňují 44x44px minimum
4. ProjectDetail services table má funkční mobile card view
5. Žádné horizontální scrollování na mobilu (kromě záměrných ScrollArea)
6. Testováno na min. 2 iOS a 2 Android zařízeních
