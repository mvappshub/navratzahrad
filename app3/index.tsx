import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  Calendar, 
  CheckSquare, 
  Image as ImageIcon, 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Save, 
  MessageSquare, 
  X, 
  Send, 
  MoreVertical,
  MapPin,
  Phone,
  Mail,
  User,
  LayoutGrid,
  Bot,
  Maximize2,
  Calculator,
  ChevronRight,
  GripVertical
} from 'lucide-react';

// --- TYPES & MOCK DATA ---

type ViewState = 'dashboard' | 'detail';
type TabState = 'list' | 'calendar' | 'gallery';

interface OrderItem {
  id: string;
  description: string;
  unit: string;
  price: number;
  quantity: number;
  area: number;
}

interface OrderTask {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  recurrence: 'none' | 'monthly' | 'yearly';
}

interface OrderPhoto {
  id: string;
  url: string;
  timestamp: string;
  note: string;
}

interface Order {
  id: string;
  clientName: string;
  companyName?: string;
  address: string;
  email: string;
  phone: string;
  status: 'Aktivní' | 'Dokončeno' | 'Plán';
  thumbnail: string;
  items: OrderItem[];
  tasks: OrderTask[];
  photos: OrderPhoto[];
}

const CATALOG_ITEMS = [
  { name: 'Chemické odplevelení totálním herbicidem', price: 15, unit: 'm2' },
  { name: 'Hnojení trávníku - sezónní', price: 12, unit: 'm2' },
  { name: 'Doprava dodávka do 3,5 t po Praze', price: 500, unit: 'ks' },
  { name: 'Dosev trávníku po vertikutaci', price: 25, unit: 'm2' },
  { name: 'Domulčování výsadeb kůrou', price: 35, unit: 'm2' },
  { name: 'Řez trvalek a travin', price: 450, unit: 'hod' },
  { name: 'Výsadba rostlin', price: 350, unit: 'hod' },
  { name: 'Odvoz bioodpadu', price: 800, unit: 't' },
];

const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-001',
    clientName: 'Jan Novák',
    companyName: 'Novák s.r.o.',
    address: 'U Lesa 15, Praha 6',
    email: 'jan.novak@email.cz',
    phone: '+420 777 123 456',
    status: 'Aktivní',
    thumbnail: 'https://images.unsplash.com/photo-1558905549-3e3e913a6e9a?auto=format&fit=crop&w=400&q=80',
    items: [
      { id: 'i1', description: 'Domulčování výsadeb kůrou 5 cm', unit: 'm2', price: 35, quantity: 150, area: 0 },
      { id: 'i2', description: 'Doprava dodávka do 3,5 t po Praze', unit: 'ks', price: 700, quantity: 2, area: 0 },
      { id: 'i3', description: 'Dosev trávníku po vertikutaci', unit: 'm2', price: 25, quantity: 450, area: 0 },
    ],
    tasks: [
      { id: 't1', title: 'Jarní vertikutace', date: '2025-03-20', completed: true, recurrence: 'yearly' },
      { id: 't2', title: 'Hnojení trávníku - Jaro', date: '2025-04-15', completed: false, recurrence: 'yearly' },
    ],
    photos: [
      { id: 'p1', url: 'https://images.unsplash.com/photo-1584467364024-4f056d68246d?auto=format&fit=crop&w=800&q=80', timestamp: '2025-03-20 09:15', note: 'Před zásahem' },
      { id: 'p2', url: 'https://images.unsplash.com/photo-1599147565126-7e5033a59371?auto=format&fit=crop&w=800&q=80', timestamp: '2025-03-20 14:30', note: 'Po vertikutaci' },
    ]
  },
  {
    id: 'ORD-002',
    clientName: 'Petr Svoboda',
    companyName: '',
    address: 'Dlouhá 8, Říčany',
    email: 'p.svoboda@post.cz',
    phone: '+420 608 987 654',
    status: 'Plán',
    thumbnail: 'https://images.unsplash.com/photo-1623330666992-0b0b8c567e9f?auto=format&fit=crop&w=400&q=80',
    items: [
      { id: 'i1', description: 'Návrh zahrady - studie', unit: 'kpl', price: 15000, quantity: 1, area: 0 },
    ],
    tasks: [
      { id: 't1', title: 'Zaměření pozemku', date: '2025-11-10', completed: false, recurrence: 'none' }
    ],
    photos: []
  },
  {
    id: 'ORD-003',
    clientName: 'Kanceláře Park',
    companyName: 'Office Park a.s.',
    address: 'Průmyslová 5, Brno',
    email: 'info@officepark.cz',
    phone: '+420 543 210 987',
    status: 'Aktivní',
    thumbnail: 'https://images.unsplash.com/photo-1496362545802-95961e626aee?auto=format&fit=crop&w=400&q=80',
    items: [],
    tasks: [],
    photos: []
  }
];

// --- AI CONFIG ---

const SYSTEM_INSTRUCTION = `
Jsi "GreenKeep AI", asistent pro správu zahradnických zakázek.
Ovládáš aplikaci přes definované nástroje (tools).
Tvým úkolem je pomáhat uživateli s navigací, přidáváním položek do rozpočtu a plánováním úkolů.

PRAVIDLA:
1. Odpovídej stručně a česky.
2. Pokud uživatel chce něco udělat (např. "otevři zakázku Novák"), VŽDY použij příslušný nástroj (navigate).
3. Pokud přidáváš položku do rozpočtu a uživatel neuvede cenu, odhadni ji nebo nastav 0.
4. Jsi profesionální, efektivní a nápomocný.

DOSTUPNÉ AKCE:
- Navigace (dashboard, detail zakázky, záložky).
- Přidání položky do soupisu prací.
- Přidání úkolu do kalendáře.
- Vyhledávání zakázek (pro interní potřebu ID).
`;

// --- COMPONENTS ---

const App = () => {
  // Global State
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabState>('list');
  const [lightboxPhoto, setLightboxPhoto] = useState<OrderPhoto | null>(null);

  // AI State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user'|'model', text: string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isAiProcessing, setIsAiProcessing] = useState(false);

  // Derived State
  const currentOrder = useMemo(() => orders.find(o => o.id === currentOrderId), [orders, currentOrderId]);

  // --- ACTIONS ---

  const handleNavigate = (view: ViewState, orderId?: string | null, tab?: TabState) => {
    setCurrentView(view);
    if (orderId !== undefined) setCurrentOrderId(orderId);
    if (tab) setActiveTab(tab);
  };

  const updateOrder = (orderId: string, updater: (order: Order) => Order) => {
    setOrders(prev => prev.map(o => o.id === orderId ? updater(o) : o));
  };

  const createOrder = () => {
    const newId = `ORD-${Date.now()}`;
    const newOrder: Order = {
        id: newId,
        clientName: 'Nový Klient',
        companyName: '',
        address: 'Adresa realizace',
        email: '',
        phone: '',
        status: 'Plán',
        thumbnail: 'https://images.unsplash.com/photo-1558905549-3e3e913a6e9a?auto=format&fit=crop&w=400&q=80',
        items: [],
        tasks: [],
        photos: []
    };
    setOrders(prev => [newOrder, ...prev]);
    setCurrentOrderId(newId);
    setCurrentView('detail');
    setActiveTab('list');
  };

  const deleteOrder = (orderId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Opravdu chcete smazat tuto zakázku?')) {
        setOrders(prev => prev.filter(o => o.id !== orderId));
        if (currentOrderId === orderId) {
            setCurrentView('dashboard');
            setCurrentOrderId(null);
        }
    }
  };

  const addPhoto = (orderId: string) => {
    const mockPhotos = [
        'https://images.unsplash.com/photo-1557429287-b2e26467fc2b?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1628155930542-3c7a64e2c833?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80'
    ];
    const randomPhoto = mockPhotos[Math.floor(Math.random() * mockPhotos.length)];
    
    updateOrder(orderId, order => ({
        ...order,
        photos: [{
            id: `p-${Date.now()}`,
            url: randomPhoto,
            timestamp: new Date().toLocaleString('cs-CZ'),
            note: 'Nová fotografie'
        }, ...order.photos]
    }));
  };

  const addOrderItem = (orderId: string, description: string, quantity: number, price: number, unit: string = 'ks') => {
    updateOrder(orderId, (order) => ({
      ...order,
      items: [...order.items, {
        id: Math.random().toString(36).substr(2, 9),
        description,
        quantity,
        price,
        unit,
        area: 0
      }]
    }));
  };

  const addOrderTask = (orderId: string, title: string, date: string) => {
    updateOrder(orderId, (order) => ({
      ...order,
      tasks: [...order.tasks, {
        id: Math.random().toString(36).substr(2, 9),
        title,
        date,
        completed: false,
        recurrence: 'none'
      }]
    }));
  };

  // --- AI INTEGRATION ---

  const handleAiSend = async () => {
    if (!chatInput.trim()) return;
    
    const userMsg = chatInput;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setIsAiProcessing(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const tools = [{
        functionDeclarations: [
          {
            name: "navigate",
            description: "Navigates the application to a specific view or order.",
            parameters: {
              type: Type.OBJECT,
              properties: {
                view: { type: Type.STRING, enum: ["dashboard", "detail"] },
                orderId: { type: Type.STRING, description: "ID of the order to open (if view is detail)" },
                tab: { type: Type.STRING, enum: ["list", "calendar", "gallery"] },
                searchQuery: { type: Type.STRING, description: "If searching for an order by name to find ID" }
              },
              required: ["view"]
            }
          },
          {
            name: "add_order_item",
            description: "Adds a work item or service to the currently open order or a specific order.",
            parameters: {
              type: Type.OBJECT,
              properties: {
                orderId: { type: Type.STRING },
                description: { type: Type.STRING },
                quantity: { type: Type.NUMBER },
                price: { type: Type.NUMBER },
                unit: { type: Type.STRING }
              },
              required: ["description", "quantity", "price"]
            }
          },
          {
            name: "add_calendar_task",
            description: "Schedules a task in the calendar for an order.",
            parameters: {
              type: Type.OBJECT,
              properties: {
                orderId: { type: Type.STRING },
                title: { type: Type.STRING },
                date: { type: Type.STRING, description: "YYYY-MM-DD format" }
              },
              required: ["title", "date"]
            }
          },
          {
            name: "get_orders",
            description: "Returns a list of all available orders to find IDs.",
            parameters: { type: Type.OBJECT, properties: {} }
          }
        ]
      }];

      const history = messages.map(m => ({ 
          role: m.role, 
          parts: [{ text: m.text }] 
      }));

      const chat = ai.chats.create({ 
        model: "gemini-2.5-flash",
        config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            tools: tools,
        },
        history: history
      });

      const result = await chat.sendMessage({ message: userMsg });
      
      let finalResponseText = result.text || '';
      const calls = result.functionCalls;

      if (calls && calls.length > 0) {
        const functionResponses = [];
        for (const call of calls) {
          let toolResult = {};
          
          if (call.name === "get_orders") {
             toolResult = { orders: orders.map(o => ({ id: o.id, name: o.clientName, address: o.address })) };
          }
          else if (call.name === "navigate") {
            const args = call.args as any;
            let targetId = args.orderId;
            if (!targetId && args.searchQuery) {
              const found = orders.find(o => o.clientName.toLowerCase().includes(args.searchQuery.toLowerCase()));
              if (found) targetId = found.id;
            }
            if (!targetId && currentOrderId) targetId = currentOrderId;

            handleNavigate(args.view, targetId, args.tab);
            toolResult = { success: true, navigatedTo: args.view, orderId: targetId };
          } 
          else if (call.name === "add_order_item") {
             const args = call.args as any;
             const targetId = args.orderId || currentOrderId;
             if (targetId) {
               addOrderItem(targetId, args.description, args.quantity, args.price, args.unit || 'ks');
               toolResult = { success: true, message: "Item added" };
             } else {
               toolResult = { success: false, message: "No order selected" };
             }
          }
          else if (call.name === "add_calendar_task") {
            const args = call.args as any;
            const targetId = args.orderId || currentOrderId;
            if (targetId) {
              addOrderTask(targetId, args.title, args.date);
              toolResult = { success: true, message: "Task scheduled" };
            } else {
              toolResult = { success: false, message: "No order selected" };
            }
          }

          functionResponses.push({
            functionResponse: {
              name: call.name,
              response: toolResult
            }
          });
        }

        const finalResult = await chat.sendMessage({ message: functionResponses });
        finalResponseText = finalResult.text || '';
      }

      setMessages(prev => [...prev, { role: 'model', text: finalResponseText }]);

    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'model', text: "Omlouvám se, došlo k chybě při zpracování požadavku." }]);
    } finally {
      setIsAiProcessing(false);
    }
  };


  // --- SUB-VIEWS ---

  const renderDashboard = () => (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Přehled zakázek</h1>
          <p className="text-sm text-gray-500 mt-1">Spravujte své aktivní projekty a realizace</p>
        </div>
        <button 
          onClick={createOrder}
          className="bg-[#4a7c59] text-white px-5 py-2.5 rounded-lg shadow-sm text-sm font-medium hover:bg-[#3d664a] flex items-center gap-2 transition-all transform hover:translate-y-[-1px]"
        >
          <Plus size={18} /> Nová zakázka
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {orders.map(order => (
          <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col hover:shadow-lg transition-all group relative cursor-pointer" onClick={() => handleNavigate('detail', order.id, 'list')}>
             {/* Delete Button */}
             <button 
                onClick={(e) => deleteOrder(order.id, e)}
                className="absolute top-3 right-3 z-10 bg-white/90 text-gray-400 hover:text-red-600 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50 shadow-sm"
                title="Smazat zakázku"
             >
                <Trash2 size={16} />
             </button>

            <div className="relative h-48 bg-gray-100 overflow-hidden">
              <img src={order.thumbnail} alt={order.clientName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute top-3 left-3 pointer-events-none">
                <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider shadow-sm border ${
                  order.status === 'Aktivní' ? 'bg-green-100/90 text-green-800 border-green-200' :
                  order.status === 'Dokončeno' ? 'bg-gray-100/90 text-gray-800 border-gray-200' :
                  'bg-amber-100/90 text-amber-800 border-amber-200'
                }`}>
                  {order.status}
                </span>
              </div>
            </div>
            
            <div className="p-4 flex-1 flex flex-col">
              <h3 className="font-bold text-gray-900 text-lg leading-tight mb-1 group-hover:text-[#4a7c59] transition-colors">{order.clientName}</h3>
              <p className="text-sm text-gray-500 mb-3 truncate font-medium">{order.companyName || '—'}</p>
              
              <div className="flex items-start gap-2 text-xs text-gray-500 mb-6">
                <MapPin size={14} className="text-[#4a7c59] shrink-0 mt-0.5" />
                <span className="line-clamp-2 leading-relaxed">{order.address}</span>
              </div>
              
              <div className="mt-auto grid grid-cols-3 divide-x divide-gray-100 border-t border-gray-100 pt-3">
                <button 
                  onClick={(e) => { e.stopPropagation(); handleNavigate('detail', order.id, 'list'); }}
                  className="flex flex-col items-center gap-1.5 p-1 text-gray-400 hover:text-[#4a7c59] hover:bg-green-50/50 rounded transition-all"
                >
                  <CheckSquare size={18} />
                  <span className="text-[10px] font-semibold">Soupis</span>
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleNavigate('detail', order.id, 'calendar'); }}
                  className="flex flex-col items-center gap-1.5 p-1 text-gray-400 hover:text-[#4a7c59] hover:bg-green-50/50 rounded transition-all"
                >
                  <Calendar size={18} />
                  <span className="text-[10px] font-semibold">Plán</span>
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleNavigate('detail', order.id, 'gallery'); }}
                  className="flex flex-col items-center gap-1.5 p-1 text-gray-400 hover:text-[#4a7c59] hover:bg-green-50/50 rounded transition-all"
                >
                  <ImageIcon size={18} />
                  <span className="text-[10px] font-semibold">Galerie</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderOrderDetail = () => {
    if (!currentOrder) return <div>Nenalezeno</div>;

    const totalPrice = currentOrder.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const vat = totalPrice * 0.21;
    const totalPriceWithVat = totalPrice + vat;

    return (
      <div className="h-screen flex flex-col bg-[#f8f9fa] overflow-hidden">
        {/* CONSOLIDATED HEADER - "The Cockpit" */}
        <div className="bg-white border-b border-gray-200 shadow-sm z-20 flex-shrink-0">
          
          {/* Top Row: Navigation & Actions */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
             <div className="flex items-center gap-2 text-sm text-gray-500">
               <button onClick={() => handleNavigate('dashboard', null)} className="hover:text-[#4a7c59] hover:bg-gray-100 p-1.5 rounded-full transition-all">
                 <ArrowLeft size={18} />
               </button>
               <div className="h-4 w-px bg-gray-200 mx-1"></div>
               <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-600">{currentOrder.id}</span>
             </div>
             
             <div className="flex items-center gap-2">
               <button className="flex items-center gap-2 text-xs font-medium bg-gray-50 border border-gray-200 text-gray-700 px-3 py-1.5 rounded hover:bg-white hover:border-gray-300 transition-all">
                 <Calendar size={14} className="text-gray-400" /> Listopad 2025
               </button>
               <button className="flex items-center gap-2 text-xs font-medium bg-[#4a7c59] text-white px-3 py-1.5 rounded hover:bg-[#3d664a] shadow-sm transition-all">
                 <Save size={14} /> Uložit
               </button>
             </div>
          </div>

          {/* Middle Row: Client Info & Price Summary */}
          <div className="px-6 py-4 flex items-start justify-between bg-white">
             {/* Client Inputs - Looks like text until hover/focus */}
             <div className="flex-1 max-w-2xl">
                <input 
                  className="block w-full text-xl font-bold text-gray-900 placeholder-gray-300 border-b-2 border-transparent hover:border-gray-200 focus:border-[#4a7c59] focus:outline-none transition-all bg-transparent px-0 py-0.5"
                  value={currentOrder.clientName}
                  onChange={e => updateOrder(currentOrder.id, o => ({...o, clientName: e.target.value}))}
                  placeholder="Jméno Klienta"
                />
                <div className="flex items-center gap-4 mt-1">
                   <input 
                      className="text-sm font-medium text-gray-500 placeholder-gray-300 border-b border-transparent hover:border-gray-200 focus:border-[#4a7c59] focus:outline-none transition-all bg-transparent w-48"
                      value={currentOrder.companyName || ''}
                      onChange={e => updateOrder(currentOrder.id, o => ({...o, companyName: e.target.value}))}
                      placeholder="Název firmy"
                   />
                   <div className="flex items-center gap-1.5 text-gray-400 group">
                      <MapPin size={14} className="group-hover:text-[#4a7c59] transition-colors"/>
                      <input 
                        className="text-sm text-gray-500 placeholder-gray-300 border-b border-transparent hover:border-gray-200 focus:border-[#4a7c59] focus:outline-none transition-all bg-transparent w-64"
                        value={currentOrder.address}
                        onChange={e => updateOrder(currentOrder.id, o => ({...o, address: e.target.value}))}
                        placeholder="Adresa realizace"
                      />
                   </div>
                </div>
             </div>

             {/* Dynamic Price Summary - Always visible */}
             <div className="flex items-center gap-6 bg-green-50/50 px-5 py-2 rounded-lg border border-green-100">
                <div className="text-right">
                   <div className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">Cena bez DPH</div>
                   <div className="text-base font-bold text-gray-900 tabular-nums">{totalPrice.toLocaleString('cs-CZ')} Kč</div>
                </div>
                <div className="w-px h-8 bg-green-200/50"></div>
                <div className="text-right">
                   <div className="text-[10px] text-[#4a7c59] uppercase tracking-wider font-bold">Celkem s DPH</div>
                   <div className="text-xl font-bold text-[#4a7c59] tabular-nums">{totalPriceWithVat.toLocaleString('cs-CZ', {maximumFractionDigits: 0})} Kč</div>
                </div>
             </div>
          </div>

          {/* Bottom Row: Tabs - Integrated seamlessly */}
          <div className="flex gap-6 px-6 border-t border-gray-100">
             {[
                { id: 'list', icon: CheckSquare, label: 'Soupis prací' },
                { id: 'calendar', icon: Calendar, label: 'Plánovač' },
                { id: 'gallery', icon: ImageIcon, label: 'Fotodokumentace' },
             ].map(tab => (
               <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabState)}
                  className={`flex items-center gap-2 py-3 text-sm font-medium border-b-2 transition-all ${
                    activeTab === tab.id 
                      ? 'border-[#4a7c59] text-[#4a7c59]' 
                      : 'border-transparent text-gray-500 hover:text-gray-800'
                  }`}
               >
                  <tab.icon size={16} />
                  {tab.label}
               </button>
             ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden relative">
          
          {/* TAB: LIST (SOUPIS) */}
          {activeTab === 'list' && (
            <div className="flex h-full">
              <div className="flex-1 overflow-auto bg-white">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-gray-50 sticky top-0 z-10 text-xs text-gray-500 font-semibold border-b border-gray-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                    <tr>
                      <th className="py-3 px-4 w-10 text-center text-gray-300">#</th>
                      <th className="py-3 px-4 w-1/2">Položka rozpočtu</th>
                      <th className="py-3 px-2 w-20 text-center">Jedn.</th>
                      <th className="py-3 px-4 w-32 text-right">Cena/jedn.</th>
                      <th className="py-3 px-4 w-28 text-right">Množství</th>
                      <th className="py-3 px-4 w-36 text-right">Celkem</th>
                      <th className="py-3 px-2 w-12"></th>
                    </tr>
                  </thead>
                  <tbody className="text-sm text-gray-700 divide-y divide-gray-100">
                    {currentOrder.items.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-green-50/30 group transition-colors">
                        <td className="py-2 px-2 text-center text-gray-300 text-xs align-middle">
                          {idx + 1}
                        </td>
                        <td className="p-0 align-middle">
                          <input 
                            type="text" 
                            className="w-full px-4 py-3 bg-transparent border-none outline-none focus:ring-0 text-gray-900 font-medium placeholder-gray-400"
                            value={item.description}
                            onChange={(e) => {
                              const newItems = [...currentOrder.items];
                              newItems[idx].description = e.target.value;
                              updateOrder(currentOrder.id, o => ({ ...o, items: newItems }));
                            }}
                          />
                        </td>
                        <td className="p-0 align-middle">
                          <input 
                            type="text"
                            className="w-full text-center py-3 bg-transparent border-none outline-none text-gray-500 text-xs"
                            value={item.unit}
                            readOnly
                          />
                        </td>
                        <td className="p-0 align-middle">
                           <input 
                            type="number"
                            className="w-full text-right px-4 py-3 bg-transparent border-none outline-none focus:ring-0 tabular-nums text-gray-600"
                            value={item.price}
                            onChange={(e) => {
                              const newItems = [...currentOrder.items];
                              newItems[idx].price = Number(e.target.value);
                              updateOrder(currentOrder.id, o => ({ ...o, items: newItems }));
                            }}
                          />
                        </td>
                        <td className="p-0 align-middle">
                          <div className="px-4 py-1">
                             <input 
                              type="number"
                              className="w-full text-right px-2 py-1 bg-gray-100/50 rounded hover:bg-white focus:bg-white border border-transparent hover:border-gray-200 focus:border-[#4a7c59] outline-none transition-all tabular-nums font-medium"
                              value={item.quantity}
                              onChange={(e) => {
                                const newItems = [...currentOrder.items];
                                newItems[idx].quantity = Number(e.target.value);
                                updateOrder(currentOrder.id, o => ({ ...o, items: newItems }));
                              }}
                            />
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-gray-900 tabular-nums align-middle">
                          {(item.price * item.quantity).toLocaleString('cs-CZ')} Kč
                        </td>
                        <td className="py-2 px-2 text-center align-middle">
                          <button 
                            className="text-gray-300 hover:text-red-500 hover:bg-red-50 p-1.5 rounded transition-all opacity-0 group-hover:opacity-100"
                            onClick={() => {
                              const newItems = currentOrder.items.filter(i => i.id !== item.id);
                              updateOrder(currentOrder.id, o => ({ ...o, items: newItems }));
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-gray-50/30 border-b border-dashed border-gray-200">
                      <td></td>
                      <td colSpan={6} className="p-2">
                        <button 
                          onClick={() => addOrderItem(currentOrder.id, 'Nová položka', 1, 0)}
                          className="flex items-center gap-2 text-xs font-medium text-gray-500 hover:text-[#4a7c59] px-2 py-1.5 rounded transition-colors"
                        >
                          <Plus size={14} /> Přidat řádek
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              
              {/* Sidebar with services - Cleaner Look */}
              <div className="w-80 border-l border-gray-200 bg-gray-50/50 overflow-auto flex flex-col shadow-inner">
                <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 sticky top-0 z-10 backdrop-blur-sm">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <CheckSquare size={12} /> Katalog Služeb
                  </h4>
                </div>
                <div className="p-3 space-y-2">
                  {CATALOG_ITEMS.map((service, i) => (
                    <div 
                      key={i} 
                      className="bg-white border border-gray-200 p-3 rounded-lg shadow-sm cursor-pointer hover:border-[#4a7c59] hover:shadow-md transition-all group relative overflow-hidden"
                      onClick={() => addOrderItem(currentOrder.id, service.name, 1, service.price, service.unit)}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-medium text-gray-700 text-sm group-hover:text-[#4a7c59] transition-colors">{service.name}</span>
                        <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded ml-2 whitespace-nowrap">{service.unit}</span>
                      </div>
                      <div className="flex justify-between items-center mt-2">
                         <span className="text-xs font-bold text-gray-900">{service.price} Kč</span>
                         <Plus size={16} className="text-[#4a7c59] opacity-0 group-hover:opacity-100 -mr-1 transition-all transform translate-x-2 group-hover:translate-x-0" />
                      </div>
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#4a7c59] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: CALENDAR (PLAN) */}
          {activeTab === 'calendar' && (
            <div className="p-6 flex gap-8 h-full bg-[#f8f9fa] overflow-hidden">
              <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center bg-white">
                  <div>
                    <h3 className="font-bold text-gray-800">Plán údržby</h3>
                    <p className="text-xs text-gray-400">Harmonogram prací pro rok 2025</p>
                  </div>
                  <button onClick={() => addOrderTask(currentOrder.id, 'Nový úkol', '2025-11-01')} className="text-xs bg-[#4a7c59] text-white px-3 py-1.5 rounded hover:bg-[#3d664a] shadow-sm flex items-center gap-1 transition-colors">
                     <Plus size={14} /> Přidat úkol
                  </button>
                </div>
                
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-left text-sm">
                     <thead className="bg-gray-50/50 text-gray-500 border-b border-gray-100">
                        <tr>
                          <th className="py-3 px-5 font-medium w-40">Datum</th>
                          <th className="py-3 px-5 font-medium">Činnost</th>
                          <th className="py-3 px-5 font-medium w-40">Opakování</th>
                          <th className="py-3 px-5 font-medium text-right w-24">Hotovo</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-50">
                        {currentOrder.tasks.map(task => (
                          <tr key={task.id} className="hover:bg-gray-50 transition-colors group">
                             <td className="py-3 px-5">
                               <div className="flex items-center gap-2 text-gray-900 font-medium tabular-nums">
                                  <Calendar size={14} className="text-gray-400" />
                                  {task.date}
                               </div>
                             </td>
                             <td className="py-3 px-5 text-gray-700 font-medium">{task.title}</td>
                             <td className="py-3 px-5">
                               {task.recurrence !== 'none' && (
                                 <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border ${
                                   task.recurrence === 'yearly' ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-purple-50 text-purple-700 border-purple-100'
                                 }`}>
                                   {task.recurrence === 'yearly' ? 'Ročně' : 'Měsíčně'}
                                 </span>
                               )}
                             </td>
                             <td className="py-3 px-5 text-right">
                               <input 
                                type="checkbox" 
                                checked={task.completed} 
                                className="h-5 w-5 text-[#4a7c59] rounded border-gray-300 focus:ring-[#4a7c59] cursor-pointer transition-all"
                                onChange={() => {
                                  const newTasks = [...currentOrder.tasks];
                                  const t = newTasks.find(x => x.id === task.id);
                                  if(t) t.completed = !t.completed;
                                  updateOrder(currentOrder.id, o => ({...o, tasks: newTasks}));
                                }}
                               />
                             </td>
                          </tr>
                        ))}
                     </tbody>
                  </table>
                </div>
              </div>
              
              <div className="w-72 bg-white border border-gray-200 rounded-xl shadow-sm h-fit overflow-hidden">
                <div className="bg-amber-50/50 px-4 py-3 border-b border-amber-100">
                   <h4 className="text-amber-800 font-bold text-xs uppercase tracking-wide flex items-center gap-2">
                     <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div> Doporučené akce
                   </h4>
                </div>
                <div className="divide-y divide-gray-100">
                   {[
                    { title: 'Podzimní hnojení', date: '15.10.' }, 
                    { title: 'Zazimování závlahy', date: '01.11.' }, 
                    { title: 'Shrabání listí', date: '15.11.' },
                    { title: 'Řez stromů', date: '01.02.' }
                   ].map((rec, i) => (
                     <div key={i} className="p-4 hover:bg-gray-50 transition-colors flex justify-between items-center group">
                       <div>
                         <div className="font-medium text-sm text-gray-800">{rec.title}</div>
                         <div className="text-xs text-gray-400 mt-0.5">Termín: {rec.date}</div>
                       </div>
                       <button 
                        onClick={() => addOrderTask(currentOrder.id, rec.title, `2025-${rec.date.split('.')[1]}-${rec.date.split('.')[0]}`)}
                        className="text-gray-300 hover:text-[#4a7c59] hover:bg-green-50 p-1.5 rounded-full transition-all"
                        title="Naplánovat"
                       ><Plus size={16}/></button>
                     </div>
                   ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: GALLERY */}
          {activeTab === 'gallery' && (
            <div className="p-6 h-full overflow-auto bg-[#f8f9fa]">
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                <div 
                    className="aspect-[4/3] bg-white border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:text-[#4a7c59] hover:border-[#4a7c59] cursor-pointer transition-all shadow-sm hover:shadow-md hover:bg-green-50/10 group"
                    onClick={() => addPhoto(currentOrder.id)}
                >
                  <div className="bg-gray-100 p-3 rounded-full mb-2 group-hover:bg-[#4a7c59] group-hover:text-white transition-colors">
                    <Plus size={24} />
                  </div>
                  <span className="text-xs font-semibold">Nahrát fotku</span>
                </div>
                
                {currentOrder.photos.map(photo => (
                  <div 
                    key={photo.id} 
                    className="group relative aspect-[4/3] bg-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer ring-1 ring-gray-200 hover:ring-[#4a7c59]"
                    onClick={() => setLightboxPhoto(photo)}
                  >
                    <img src={photo.url} alt="Dokumentace" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <Maximize2 size={24} className="text-white drop-shadow-md transform scale-75 group-hover:scale-100 transition-transform" />
                    </div>

                    {/* Metadata strip */}
                    <div className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm p-2 border-t border-gray-100 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                       <p className="text-gray-900 text-xs font-bold truncate">{photo.note}</p>
                       <p className="text-gray-500 text-[10px]">{photo.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* LIGHTBOX */}
              {lightboxPhoto && (
                <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex flex-col" onClick={() => setLightboxPhoto(null)}>
                  <div className="flex justify-between items-center p-6 text-white bg-gradient-to-b from-black/50 to-transparent">
                    <div className="flex flex-col">
                      <span className="font-bold text-lg tracking-wide">{lightboxPhoto.note}</span>
                      <span className="text-sm text-gray-400 font-mono mt-1">{lightboxPhoto.timestamp}</span>
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setLightboxPhoto(null); }}
                      className="p-2 hover:bg-white/20 rounded-full transition-colors"
                    >
                      <X size={28} />
                    </button>
                  </div>
                  <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
                    <img 
                      src={lightboxPhoto.url} 
                      alt="Full size" 
                      className="max-w-full max-h-full object-contain shadow-2xl rounded-sm"
                      onClick={(e) => e.stopPropagation()} 
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  // --- AI CHAT COMPONENT ---

  const renderAiChat = () => (
    <>
      <button 
        onClick={() => setIsChatOpen(!isChatOpen)}
        className="fixed bottom-6 right-6 bg-[#4a7c59] text-white p-3.5 rounded-full shadow-xl hover:bg-[#3d664a] transition-all z-50 flex items-center gap-2 hover:scale-105 hover:shadow-2xl border-2 border-white/20"
      >
        <Bot size={24} />
        {isChatOpen && <span className="text-sm font-bold pr-1">AI Asistent</span>}
      </button>

      {isChatOpen && (
        <div className="fixed bottom-24 right-6 w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden z-50 animate-in slide-in-from-bottom-5 fade-in duration-300" style={{height: '550px'}}>
          <div className="bg-[#4a7c59] text-white p-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
               <div className="bg-white/20 p-1.5 rounded-lg">
                 <Bot size={18} />
               </div>
               <div>
                 <div className="font-bold text-sm">GreenKeep AI</div>
                 <div className="text-[10px] text-green-100 opacity-80 flex items-center gap-1"><div className="w-1.5 h-1.5 bg-green-300 rounded-full animate-pulse"></div> Online</div>
               </div>
            </div>
            <button onClick={() => setIsChatOpen(false)} className="hover:bg-white/20 p-1 rounded transition-colors"><X size={16}/></button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/80">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center p-4">
                <div className="bg-green-100 text-green-800 p-3 rounded-full mb-3"><Bot size={32}/></div>
                <h4 className="font-bold text-gray-800 mb-1">Jak mohu pomoci?</h4>
                <p className="text-xs text-gray-500 mb-6 max-w-[200px]">Jsem připraven pomoci s navigací, úpravou rozpočtů nebo plánováním.</p>
                
                <div className="grid gap-2 w-full">
                   <button onClick={() => setChatInput("Otevři zakázku Novák")} className="text-xs bg-white border border-gray-200 p-2.5 rounded-lg hover:border-[#4a7c59] hover:text-[#4a7c59] transition-all shadow-sm text-left">
                     "Otevři zakázku Novák"
                   </button>
                   <button onClick={() => setChatInput("Přidej hnojení do rozpočtu")} className="text-xs bg-white border border-gray-200 p-2.5 rounded-lg hover:border-[#4a7c59] hover:text-[#4a7c59] transition-all shadow-sm text-left">
                     "Přidej hnojení do rozpočtu"
                   </button>
                </div>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 text-sm shadow-sm ${
                  m.role === 'user' 
                    ? 'bg-[#4a7c59] text-white rounded-2xl rounded-br-sm' 
                    : 'bg-white border border-gray-200 text-gray-800 rounded-2xl rounded-bl-sm'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {isAiProcessing && (
               <div className="flex justify-start">
                  <div className="bg-white border border-gray-200 px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm flex gap-1.5 items-center">
                    <div className="w-1.5 h-1.5 bg-[#4a7c59] rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-[#4a7c59] rounded-full animate-bounce delay-100"></div>
                    <div className="w-1.5 h-1.5 bg-[#4a7c59] rounded-full animate-bounce delay-200"></div>
                  </div>
               </div>
            )}
          </div>

          <div className="p-3 bg-white border-t border-gray-200 flex gap-2">
            <input 
              className="flex-1 text-sm bg-gray-50 border-transparent focus:bg-white border focus:border-[#4a7c59] rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-green-50 transition-all"
              placeholder="Napište zprávu..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAiSend()}
              disabled={isAiProcessing}
            />
            <button 
              onClick={handleAiSend}
              disabled={isAiProcessing || !chatInput.trim()}
              className="bg-[#4a7c59] text-white p-2.5 rounded-xl hover:bg-[#3d664a] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-[#f3f4f6] text-gray-800 font-sans selection:bg-green-100 selection:text-green-900">
      {currentView === 'dashboard' ? renderDashboard() : renderOrderDetail()}
      {renderAiChat()}
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);