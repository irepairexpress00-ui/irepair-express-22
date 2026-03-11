import React, { useState } from 'react';
import { Search, ShoppingCart, Trash2, Plus, Minus, CreditCard, Banknote, History, Package, Printer, Wrench, Smartphone } from 'lucide-react';
import { useAppContext, InventoryItem, SaleItem, Sale, Repair } from '../context/AppContext';
import { cn, formatCurrency, getCurrencySymbol } from '../lib/utils';

export default function POS() {
  const { inventory, customers, settings, addSale, sales, repairs, updateInventoryItem, updateRepair, confirmAction, clearSalesHistory, deleteSale } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string>('c2'); // Default to walk-in
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<"%" | "$">("%");
  const [taxEnabled, setTaxEnabled] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<string>('Cash');
  const [activeTab, setActiveTab] = useState<'Products' | 'Repairs' | 'History' | 'SIM Cards'>('Products');

  const simCardAmounts = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65];

  const filteredProducts = inventory.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) && item.quantity > 0
  );

  const filteredRepairs = repairs.filter(repair => 
    (repair.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    repair.deviceModel.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customers.find(c => c.id === repair.customerId)?.name.toLowerCase().includes(searchTerm.toLowerCase())) &&
    repair.status === 'Ready'
  );

  const addToCart = (item: InventoryItem) => {
    const existing = cart.find(c => c.itemId === item.id);
    if (existing) {
      if (existing.quantity < item.quantity) {
        setCart(cart.map(c => c.itemId === item.id ? { ...c, quantity: c.quantity + 1 } : c));
      }
    } else {
      setCart([...cart, { itemId: item.id, name: item.name, quantity: 1, price: item.sellPrice }]);
    }
  };

  const addRepairToCart = (repair: Repair) => {
    const existing = cart.find(c => c.itemId === repair.id);
    if (existing) return; // Repair already in cart

    setCart([...cart, { 
      itemId: repair.id, 
      name: `Repair: ${repair.deviceModel} - ${repair.problem}`, 
      quantity: 1, 
      price: repair.finalCost || repair.estimatedCost 
    }]);
    
    // Auto-select the customer if they are not the walk-in default
    if (repair.customerId) {
      setSelectedCustomer(repair.customerId);
    }
  };

  const addSimCardToCart = (amount: number) => {
    const itemId = `sim-${amount}`;
    const existing = cart.find(c => c.itemId === itemId);
    if (existing) {
      setCart(cart.map(c => c.itemId === itemId ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { itemId, name: `SIM Card Top-up`, quantity: 1, price: amount }]);
    }
  };

  const updateQuantity = (id: string, delta: number) => {
    if (id.startsWith('sim-')) {
      setCart(cart.map(c => {
        if (c.itemId === id) {
          const newQty = Math.max(1, c.quantity + delta);
          return { ...c, quantity: newQty };
        }
        return c;
      }));
      return;
    }

    const item = inventory.find(i => i.id === id);
    if (!item) return; // Don't allow quantity updates for repairs

    setCart(cart.map(c => {
      if (c.itemId === id) {
        const newQty = Math.max(1, Math.min(item.quantity, c.quantity + delta));
        return { ...c, quantity: newQty };
      }
      return c;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(c => c.itemId !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  let discountAmount = 0;
  if (discount > 0) {
    if (discountType === '%') {
      discountAmount = subtotal * (discount / 100);
    } else {
      discountAmount = discount;
    }
  }

  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = taxEnabled ? taxableAmount * (settings.taxRate / 100) : 0;
  const total = taxableAmount + taxAmount;

  const handlePrintReceipt = (sale: Sale) => {
    const customer = customers.find(c => c.id === sale.customerId);
    const printContent = `
      <div style="font-family: 'Courier New', Courier, monospace; width: 80mm; margin: 0 auto; padding: 10px; font-size: 12px; color: #000; background: #fff;">
        <div style="text-align: center; margin-bottom: 10px;">
          <h2 style="margin: 0; font-size: 20px; font-weight: bold; text-transform: uppercase;">${settings.shopName}</h2>
          <p style="margin: 4px 0;">${settings.address}</p>
          <p style="margin: 4px 0;">Tel: ${settings.phone}</p>
          <p style="margin: 4px 0;">${settings.email}</p>
        </div>
        
        <div style="text-align: center; font-size: 16px; font-weight: bold; margin: 15px 0; border-top: 2px dashed #000; border-bottom: 2px dashed #000; padding: 10px 0;">
          SALES RECEIPT<br/>
          #${sale.id}
        </div>

        <div style="margin-bottom: 15px;">
          <p style="margin: 4px 0;"><strong>Date:</strong> ${new Date(sale.createdAt).toLocaleString()}</p>
          <p style="margin: 4px 0;"><strong>Customer:</strong> ${customer?.name || 'Walk-in'}</p>
          <p style="margin: 4px 0;"><strong>Cashier:</strong> Admin</p>
        </div>

        <div style="border-top: 1px dashed #000; padding-top: 10px; margin-bottom: 15px;">
          <table style="width: 100%; text-align: left; border-collapse: collapse;">
            <thead>
              <tr style="border-bottom: 1px dashed #000;">
                <th style="padding-bottom: 5px; width: 60%;">Item</th>
                <th style="padding-bottom: 5px; text-align: center; width: 15%;">Qty</th>
                <th style="padding-bottom: 5px; text-align: right; width: 25%;">Price</th>
              </tr>
            </thead>
            <tbody>
              ${sale.items.map(item => `
                <tr>
                  <td style="padding: 5px 0;">${item.name}</td>
                  <td style="padding: 5px 0; text-align: center;">${item.quantity}</td>
                  <td style="padding: 5px 0; text-align: right;">${formatCurrency(item.price * item.quantity, settings.currency)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div style="border-top: 1px dashed #000; padding-top: 10px; margin-bottom: 20px;">
          <table style="width: 100%; text-align: right;">
            <tr>
              <td style="padding: 2px 0;">Subtotal:</td>
              <td style="padding: 2px 0;">${formatCurrency(sale.subtotal, settings.currency)}</td>
            </tr>
            <tr>
              <td style="padding: 2px 0;">Discount:</td>
              <td style="padding: 2px 0;">-${formatCurrency(sale.discount, settings.currency)}</td>
            </tr>
            <tr>
              <td style="padding: 2px 0;">Tax (${settings.taxRate}%):</td>
              <td style="padding: 2px 0;">${formatCurrency(sale.tax, settings.currency)}</td>
            </tr>
            <tr style="font-size: 16px; font-weight: bold;">
              <td style="padding: 10px 0; border-top: 2px dashed #000;">TOTAL:</td>
              <td style="padding: 10px 0; border-top: 2px dashed #000;">${formatCurrency(sale.total, settings.currency)}</td>
            </tr>
            <tr>
              <td style="padding: 2px 0;">Paid via:</td>
              <td style="padding: 2px 0;">${sale.paymentMethod}</td>
            </tr>
          </table>
        </div>

        <div style="text-align: center; font-size: 10px; color: #333; margin-top: 30px; border-top: 1px solid #000; padding-top: 10px;">
          <p style="margin: 2px 0;">Thank you for your business!</p>
          <p style="margin: 2px 0;">Returns accepted within 14 days with receipt.</p>
        </div>
      </div>
    `;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    
    const newSale: Sale = {
      id: `INV-${Date.now()}`,
      receiptNumber: `INV-${Date.now()}`,
      customerId: selectedCustomer,
      items: cart,
      subtotal,
      tax: taxAmount,
      discount: discountAmount,
      total,
      paymentMethod,
      date: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    addSale(newSale);

    // Deduct inventory and update repair status
    cart.forEach(item => {
      const inventoryItem = inventory.find(i => i.id === item.itemId);
      if (inventoryItem) {
        updateInventoryItem(inventoryItem.id, { quantity: Math.max(0, inventoryItem.quantity - item.quantity) });
      }
      
      const repairItem = repairs.find(r => r.id === item.itemId);
      if (repairItem) {
        updateRepair(repairItem.id, { status: 'Completed', finalCost: item.price });
      }
    });
    
    confirmAction(`Sale completed successfully! Total: ${formatCurrency(total, settings.currency)}\n\nWould you like to print a receipt?`, () => {
      handlePrintReceipt(newSale);
    });
    
    setCart([]);
    setDiscount(0);
  };

  const handleClearHistory = () => {
    confirmAction('Are you sure you want to clear all sales history? This action cannot be undone.', () => {
      clearSalesHistory();
    });
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col lg:flex-row gap-6">
      {/* Left Side - Products/History */}
      <div className="flex-1 flex flex-col bg-[#111827] rounded-2xl border border-gray-800 overflow-hidden">
        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-[#0a0f1c]">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 p-2 rounded-lg">
              <ShoppingCart className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Point of Sale</h2>
              <p className="text-xs text-gray-400">{settings.shopName}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setActiveTab('Products')}
              className={cn("px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors", activeTab !== 'History' ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-300 hover:text-white")}
            >
              <ShoppingCart className="w-4 h-4" /> POS
            </button>
            <button 
              onClick={() => setActiveTab('History')}
              className={cn("px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors", activeTab === 'History' ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-300 hover:text-white")}
            >
              <History className="w-4 h-4" /> History
            </button>
          </div>
        </div>

        {activeTab !== 'History' && (
          <>
            <div className="flex border-b border-gray-800">
              <button 
                onClick={() => setActiveTab('Products')}
                className={cn("flex-1 py-3 text-sm font-medium border-b-2 transition-colors", activeTab === 'Products' ? "border-blue-500 text-blue-500" : "border-transparent text-gray-400 hover:text-gray-200")}
              >
                Products
              </button>
              <button 
                onClick={() => setActiveTab('Repairs')}
                className={cn("flex-1 py-3 text-sm font-medium border-b-2 transition-colors", activeTab === 'Repairs' ? "border-blue-500 text-blue-500" : "border-transparent text-gray-400 hover:text-gray-200")}
              >
                Repairs
              </button>
              <button 
                onClick={() => setActiveTab('SIM Cards')}
                className={cn("flex-1 py-3 text-sm font-medium border-b-2 transition-colors", activeTab === 'SIM Cards' ? "border-blue-500 text-blue-500" : "border-transparent text-gray-400 hover:text-gray-200")}
              >
                SIM Cards
              </button>
            </div>

            {activeTab !== 'SIM Cards' && (
              <div className="p-4 border-b border-gray-800">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input 
                    type="text" 
                    placeholder={activeTab === 'Products' ? "Search products..." : "Search repairs..."} 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-[#0a0f1c] border border-gray-800 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4">
              {activeTab === 'Products' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {filteredProducts.map(item => (
                    <button 
                      key={item.id}
                      onClick={() => addToCart(item)}
                      className="bg-[#0a0f1c] border border-gray-800 rounded-xl p-4 text-left hover:border-blue-500 hover:bg-blue-500/5 transition-all group relative"
                    >
                      <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center mb-3 group-hover:bg-blue-500/20 transition-colors">
                        <Package className="w-5 h-5 text-gray-400 group-hover:text-blue-400" />
                      </div>
                      <p className="text-sm font-medium text-gray-200 line-clamp-2 mb-1">{item.name}</p>
                      <p className="text-xs text-gray-500 mb-2">{item.category}</p>
                      <div className="flex justify-between items-end">
                        <p className="text-sm font-bold text-green-400">{formatCurrency(item.sellPrice, settings.currency)}</p>
                        <p className="text-xs text-gray-500">{item.quantity} left</p>
                      </div>
                    </button>
                  ))}
                  {filteredProducts.length === 0 && (
                    <div className="col-span-full py-12 text-center text-gray-500">
                      <Package className="w-12 h-12 mx-auto mb-4 text-gray-700" />
                      <p className="text-lg font-medium text-gray-400">No products found</p>
                    </div>
                  )}
                </div>
              ) : activeTab === 'Repairs' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredRepairs.map(repair => {
                    const customer = customers.find(c => c.id === repair.customerId);
                    return (
                      <button 
                        key={repair.id}
                        onClick={() => addRepairToCart(repair)}
                        className="bg-[#0a0f1c] border border-gray-800 rounded-xl p-4 text-left hover:border-blue-500 hover:bg-blue-500/5 transition-all group relative"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                            <Wrench className="w-5 h-5 text-gray-400 group-hover:text-blue-400" />
                          </div>
                          <span className="text-xs font-medium text-gray-400 bg-gray-800 px-2 py-1 rounded-md">{repair.id}</span>
                        </div>
                        <p className="text-sm font-medium text-gray-200 line-clamp-2 mb-1">{repair.deviceModel}</p>
                        <p className="text-xs text-gray-500 mb-2">{customer?.name || 'Unknown Customer'}</p>
                        <div className="flex justify-between items-end">
                          <p className="text-sm font-bold text-green-400">{formatCurrency(repair.finalCost || repair.estimatedCost, settings.currency)}</p>
                          <p className="text-xs text-blue-400">Ready</p>
                        </div>
                      </button>
                    );
                  })}
                  {filteredRepairs.length === 0 && (
                    <div className="col-span-full py-12 text-center text-gray-500">
                      <Wrench className="w-12 h-12 mx-auto mb-4 text-gray-700" />
                      <p className="text-lg font-medium text-gray-400">No ready repairs found</p>
                    </div>
                  )}
                </div>
              ) : activeTab === 'SIM Cards' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {simCardAmounts.map(amount => (
                    <button 
                      key={`sim-${amount}`}
                      onClick={() => addSimCardToCart(amount)}
                      className="bg-[#0a0f1c] border border-gray-800 rounded-xl p-4 text-center hover:border-blue-500 hover:bg-blue-500/5 transition-all group relative flex flex-col items-center justify-center h-32"
                    >
                      <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center mb-3 group-hover:bg-blue-500/20 transition-colors">
                        <Smartphone className="w-6 h-6 text-gray-400 group-hover:text-blue-400" />
                      </div>
                      <p className="text-lg font-bold text-green-400">{formatCurrency(amount, settings.currency)}</p>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </>
        )}

        {activeTab === 'History' && (
          <div className="flex-1 overflow-y-auto p-4 flex flex-col">
            <div className="flex justify-end mb-4">
              <button 
                onClick={handleClearHistory}
                disabled={sales.length === 0}
                className="px-4 py-2 bg-red-600/10 text-red-400 hover:bg-red-600 hover:text-white rounded-xl text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-4 h-4" /> Clear History
              </button>
            </div>
            <div className="space-y-4">
              {sales.length === 0 ? (
                <div className="py-12 text-center text-gray-500">
                  <History className="w-12 h-12 mx-auto mb-4 text-gray-700" />
                  <p className="text-lg font-medium text-gray-400">No sales history found</p>
                </div>
              ) : (
                [...sales].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(sale => (
                  <div key={sale.id} className="bg-[#0a0f1c] border border-gray-800 rounded-xl p-4 flex justify-between items-center">
                    <div>
                      <p className="text-white font-medium">{sale.id}</p>
                      <p className="text-sm text-gray-400">{new Date(sale.createdAt).toLocaleString()}</p>
                      <p className="text-xs text-gray-500 mt-1">{sale.items.length} items • {customers.find(c => c.id === sale.customerId)?.name || 'Walk-in'}</p>
                    </div>
                    <div className="text-right flex flex-col items-end gap-2">
                      <p className="text-green-400 font-bold">{formatCurrency(sale.total, settings.currency)}</p>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handlePrintReceipt(sale)}
                          className="text-gray-400 hover:text-blue-400 transition-colors p-2 bg-gray-800 rounded-lg"
                          title="Print Receipt"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => confirmAction('Are you sure you want to delete this sale?', () => deleteSale(sale.id))}
                          className="text-gray-400 hover:text-red-400 transition-colors p-2 bg-gray-800 rounded-lg"
                          title="Delete Sale"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right Side - Cart */}
      <div className="w-full lg:w-96 flex flex-col bg-[#111827] rounded-2xl border border-gray-800 overflow-hidden shrink-0">
        <div className="p-4 border-b border-gray-800 bg-[#0a0f1c]">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2 block">Customer</label>
          <select 
            value={selectedCustomer}
            onChange={(e) => setSelectedCustomer(e.target.value)}
            className="w-full bg-[#111827] border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
          >
            {customers.map(c => <option key={c.id} value={c.id}>{c.name} {c.phone ? `(${c.phone})` : ''}</option>)}
          </select>
        </div>

        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-[#0a0f1c]">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ShoppingCart className="w-4 h-4" /> Cart
            <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">{cart.length}</span>
          </h3>
          {cart.length > 0 && (
            <button onClick={() => setCart([])} className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1">
              <Trash2 className="w-3 h-3" /> Clear
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-500">
              <ShoppingCart className="w-12 h-12 text-gray-800 mb-4" />
              <p>Cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.itemId} className="flex justify-between items-start p-3 bg-[#0a0f1c] rounded-xl border border-gray-800">
                <div className="flex-1 mr-4">
                  <p className="text-sm font-medium text-gray-200 line-clamp-2">{item.name}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center bg-[#111827] rounded-lg border border-gray-800">
                      <button onClick={() => updateQuantity(item.itemId, -1)} className="p-1 text-gray-400 hover:text-white"><Minus className="w-3 h-3" /></button>
                      <span className="w-8 text-center text-sm font-medium text-white">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.itemId, 1)} className="p-1 text-gray-400 hover:text-white"><Plus className="w-3 h-3" /></button>
                    </div>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end justify-between h-full">
                  <div>
                    <p className="text-sm font-bold text-green-400">{formatCurrency(item.price * item.quantity, settings.currency)}</p>
                    <p className="text-xs text-gray-500 mt-1">{formatCurrency(item.price, settings.currency)} ea</p>
                  </div>
                  <button onClick={() => removeFromCart(item.itemId)} className="text-gray-500 hover:text-red-400 mt-2">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-gray-800 bg-[#0a0f1c] space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">Tax ({settings.taxRate}%)</span>
            <button 
              onClick={() => setTaxEnabled(!taxEnabled)}
              className={cn("w-10 h-5 rounded-full relative transition-colors", taxEnabled ? "bg-blue-600" : "bg-gray-700")}
            >
              <div className={cn("w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform", taxEnabled ? "translate-x-5" : "translate-x-0.5")} />
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-400">Discount</span>
              <div className="flex bg-[#111827] rounded-lg border border-gray-800 p-0.5">
                <button onClick={() => setDiscountType('%')} className={cn("px-2 py-1 text-xs rounded-md transition-colors", discountType === '%' ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white")}>%</button>
                <button onClick={() => setDiscountType('$')} className={cn("px-2 py-1 text-xs rounded-md transition-colors", discountType === '$' ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white")}>{getCurrencySymbol(settings.currency)}</button>
              </div>
            </div>
            <input 
              type="number" 
              value={discount || ''}
              onChange={(e) => setDiscount(Number(e.target.value))}
              placeholder="0"
              className="w-full bg-[#111827] border border-gray-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-blue-500 text-right"
            />
          </div>

          <div className="pt-4 border-t border-gray-800 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Subtotal</span>
              <span className="text-gray-200">{formatCurrency(subtotal, settings.currency)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-sm text-red-400">
                <span>Discount</span>
                <span>-{formatCurrency(discountAmount, settings.currency)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Tax ({settings.taxRate}%)</span>
              <span className="text-gray-200">{formatCurrency(taxAmount, settings.currency)}</span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="text-base font-bold text-white">Total</span>
              <span className="text-xl font-bold text-green-400">{formatCurrency(total, settings.currency)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            <button 
              onClick={() => setPaymentMethod('Cash')}
              className={cn("py-2 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors border", paymentMethod === 'Cash' ? "bg-blue-600/20 text-blue-400 border-blue-500/50" : "bg-[#111827] text-gray-400 border-gray-800 hover:bg-gray-800")}
            >
              <Banknote className="w-4 h-4" /> Cash
            </button>
            <button 
              onClick={() => setPaymentMethod('Card')}
              className={cn("py-2 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors border", paymentMethod === 'Card' ? "bg-blue-600/20 text-blue-400 border-blue-500/50" : "bg-[#111827] text-gray-400 border-gray-800 hover:bg-gray-800")}
            >
              <CreditCard className="w-4 h-4" /> Card
            </button>
          </div>

          <button 
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-800 disabled:text-gray-500 text-white py-3 rounded-xl font-bold text-lg transition-colors flex items-center justify-center gap-2"
          >
            Charge {formatCurrency(total, settings.currency)}
          </button>
        </div>
      </div>
    </div>
  );
}
