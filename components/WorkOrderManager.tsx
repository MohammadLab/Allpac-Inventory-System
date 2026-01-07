
import React, { useMemo, useRef, useState } from 'react';
import { WorkOrder, Product, WorkOrderStatus, Machine } from '../types';

interface WorkOrderManagerProps {
  workOrders: WorkOrder[];
  products: Product[];
  machines: Machine[];
  onUpdateStatus: (id: string, status: WorkOrderStatus) => void;
  onDeleteOrder: (id: string) => void;
  onCreateNew: () => void;
}

const WorkOrderManager: React.FC<WorkOrderManagerProps> = ({ workOrders, products, machines, onUpdateStatus, onDeleteOrder, onCreateNew }) => {
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);
  const orderRefs = useRef(new Map<string, HTMLDivElement>());
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const formatDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const formatDisplayDate = (dateKey: string) => {
    const date = new Date(`${dateKey}T00:00:00`);
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  };

  const sortedOrders = useMemo(() => {
    return [...workOrders].sort((a, b) => b.id.localeCompare(a.id));
  }, [workOrders]);

  const productById = useMemo(() => {
    return new Map(products.map((product) => [product.id, product]));
  }, [products]);

  const calendarData = useMemo(() => {
    const monthStart = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
    const gridStart = new Date(monthStart);
    gridStart.setDate(gridStart.getDate() - gridStart.getDay());

    const startsByDate = new Map<string, { id: string; productName: string }[]>();
    const duesByDate = new Map<string, { id: string; productName: string }[]>();

    workOrders.forEach((order) => {
      const product = productById.get(order.productId);
      const productName = product ? product.sku : 'Unknown';

      if (order.startDate) {
        const startKey = order.startDate;
        const existingStarts = startsByDate.get(startKey) || [];
        startsByDate.set(startKey, [...existingStarts, { id: order.id, productName }]);
      }
      if (order.dueDate) {
        const dueKey = order.dueDate;
        const existingDues = duesByDate.get(dueKey) || [];
        duesByDate.set(dueKey, [...existingDues, { id: order.id, productName }]);
      }
    });

    const days = Array.from({ length: 42 }, (_, index) => {
      const date = new Date(gridStart);
      date.setDate(gridStart.getDate() + index);
      const key = formatDateKey(date);

      return {
        date,
        key,
        isCurrentMonth: date.getMonth() === calendarMonth.getMonth(),
        starts: startsByDate.get(key) || [],
        dues: duesByDate.get(key) || []
      };
    });

    const monthLabel = calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const todayKey = formatDateKey(new Date());

    return {
      days,
      monthLabel,
      todayKey
    };
  }, [calendarMonth, workOrders, productById]);

  const selectedDayDetails = useMemo(() => {
    if (!selectedDayKey) return null;
    const startOrders = workOrders.filter((order) => order.startDate === selectedDayKey);
    const dueOrders = workOrders.filter((order) => order.dueDate === selectedDayKey);
    const dateLabel = formatDisplayDate(selectedDayKey);

    return {
      dateLabel,
      startOrders,
      dueOrders
    };
  }, [selectedDayKey, workOrders]);

  const getStatusColor = (status: WorkOrderStatus) => {
    switch (status) {
      case WorkOrderStatus.PLANNED: return 'bg-slate-100 text-slate-600 border-slate-200';
      case WorkOrderStatus.RUNNING: return 'bg-blue-100 text-blue-700 border-blue-200';
      case WorkOrderStatus.COMPLETE: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default: return 'bg-gray-100 text-gray-600';
    }
  };
  const handleJumpToOrder = (id: string) => {
    setSelectedDayKey(null);
    setTimeout(() => {
      const target = orderRefs.current.get(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 0);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-bold text-slate-900">Production Queue</h3>
          <p className="text-sm text-slate-500">Manage active manufacturing runs</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowCalendar((prev) => !prev)}
            className={`px-4 py-2.5 rounded-xl font-semibold transition-all flex items-center gap-2 border ${
              showCalendar
                ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-900/20'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            Calendar
          </button>
          <button 
            onClick={onCreateNew}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            New Work Order
          </button>
        </div>
      </div>

      {showCalendar && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))}
                className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
                aria-label="Previous month"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <div>
                <p className="text-sm font-bold text-slate-900">{calendarData.monthLabel}</p>
                <p className="text-xs text-slate-500">Start and due dates overview</p>
              </div>
              <button
                type="button"
                onClick={() => setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))}
                className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
                aria-label="Next month"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                Start dates
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                Due dates
              </div>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="text-center">{day}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {calendarData.days.map((day) => {
              const isToday = day.key === calendarData.todayKey;

              return (
                <button
                  type="button"
                  key={day.key}
                  onClick={() => setSelectedDayKey(day.key)}
                  className={`min-h-[96px] w-full text-left rounded-lg border p-2 text-xs transition-colors hover:border-slate-300 ${
                    day.isCurrentMonth ? 'bg-white text-slate-700' : 'bg-slate-50 text-slate-400'
                  } ${isToday ? 'border-blue-500 shadow-sm' : 'border-slate-200'}`}
                  aria-label={`View jobs for ${formatDisplayDate(day.key)}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{day.date.getDate()}</span>
                    {(day.starts.length > 0 || day.dues.length > 0) && day.isCurrentMonth && (
                      <span className="text-[10px] text-slate-400">S{day.starts.length} D{day.dues.length}</span>
                    )}
                  </div>
                  <div className="mt-2 space-y-1 text-[10px]">
                    {day.starts.slice(0, 2).map((entry) => (
                      <div key={`start-${entry.id}`} className="flex items-center gap-1 text-blue-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500" title="Start" />
                        <span>#{entry.id.slice(-5).toUpperCase()}</span>
                        <span className="text-slate-500">{entry.productName}</span>
                      </div>
                    ))}
                    {day.starts.length > 2 && (
                      <div className="text-[10px] text-blue-400">+{day.starts.length - 2} more</div>
                    )}
                    {day.dues.slice(0, 2).map((entry) => (
                      <div key={`due-${entry.id}`} className="flex items-center gap-1 text-amber-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" title="Due" />
                        <span>#{entry.id.slice(-5).toUpperCase()}</span>
                        <span className="text-slate-500">{entry.productName}</span>
                      </div>
                    ))}
                    {day.dues.length > 2 && (
                      <div className="text-[10px] text-amber-400">+{day.dues.length - 2} more</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selectedDayDetails && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-xl p-6"
            role="dialog"
            aria-modal="true"
            aria-label={`Jobs on ${selectedDayDetails.dateLabel}`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Day Details</p>
                <h4 className="text-lg font-bold text-slate-900">{selectedDayDetails.dateLabel}</h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDayKey(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                aria-label="Close day details"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-500">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  Starts
                </div>
                {selectedDayDetails.startOrders.length === 0 ? (
                  <p className="text-sm text-slate-400 mt-2">No jobs start on this day.</p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {selectedDayDetails.startOrders.map((order) => {
                      const product = productById.get(order.productId);
                      return (
                        <button
                          type="button"
                          onClick={() => handleJumpToOrder(order.id)}
                          className="w-full text-left flex items-center justify-between border border-slate-200 rounded-xl px-3 py-2 hover:border-blue-300 hover:bg-blue-50/30 transition-colors"
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-900">#{order.id.slice(-5).toUpperCase()} {product?.sku || 'Unknown'}</p>
                            <p className="text-xs text-slate-500">{order.title || 'Untitled Batch'}</p>
                          </div>
                          <span className={`text-[10px] font-bold uppercase border rounded-full px-2 py-0.5 ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-500">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  Due
                </div>
                {selectedDayDetails.dueOrders.length === 0 ? (
                  <p className="text-sm text-slate-400 mt-2">No jobs are due on this day.</p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {selectedDayDetails.dueOrders.map((order) => {
                      const product = productById.get(order.productId);
                      return (
                        <button
                          type="button"
                          onClick={() => handleJumpToOrder(order.id)}
                          className="w-full text-left flex items-center justify-between border border-slate-200 rounded-xl px-3 py-2 hover:border-amber-300 hover:bg-amber-50/40 transition-colors"
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-900">#{order.id.slice(-5).toUpperCase()} {product?.sku || 'Unknown'}</p>
                            <p className="text-xs text-slate-500">{order.title || 'Untitled Batch'}</p>
                          </div>
                          <span className={`text-[10px] font-bold uppercase border rounded-full px-2 py-0.5 ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="absolute inset-0 w-full h-full cursor-default"
            onClick={() => setSelectedDayKey(null)}
            aria-label="Close day details"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {sortedOrders.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center">
            <p className="text-slate-400 font-medium">Queue is currently empty</p>
          </div>
        ) : (
          sortedOrders.map((order) => {
            const product = products.find(p => p.id === order.productId);
            const machine = machines.find(m => m.id === order.machineId);
            
            return (
              <div
                key={order.id}
                ref={(node) => {
                  if (node) {
                    orderRefs.current.set(order.id, node);
                  } else {
                    orderRefs.current.delete(order.id);
                  }
                }}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center gap-6 group transition-colors hover:border-blue-300"
              >
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-xs font-mono font-bold text-slate-400">#{order.id.slice(-5).toUpperCase()}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                  <h4 className="font-black text-blue-600 text-xs uppercase tracking-widest mb-1">{order.title || 'Untitled Batch'}</h4>
                  <h4 className="font-bold text-slate-900 text-lg">{product?.sku} — {product?.size} {product?.spec}</h4>
                  <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-slate-500">
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                      {machine?.name || 'Unassigned'}
                    </div>
                    {order.startDate && (
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        Starts: {new Date(order.startDate).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end md:w-80">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="text-right">
                      <span className="text-2xl font-black text-slate-900">{order.quantityCases}</span>
                      <span className="text-xs font-bold text-slate-400 ml-1">CS</span>
                    </div>
                    {order.status !== WorkOrderStatus.COMPLETE && (
                      <button 
                        type="button"
                        onClick={(e) => { 
                          e.preventDefault();
                          e.stopPropagation(); 
                          onDeleteOrder(order.id); 
                        }}
                        className="p-2 text-rose-500 bg-rose-50 hover:bg-rose-100 rounded-lg transition-all border border-rose-100 shadow-sm group-hover:shadow-md"
                        title="Delete Permanently"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    )}
                  </div>
                  
                  <div className="flex gap-2 w-full">
                    {order.status === WorkOrderStatus.PLANNED && (
                      <button 
                        onClick={() => onUpdateStatus(order.id, WorkOrderStatus.RUNNING)}
                        className="flex-1 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-xs font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all"
                      >
                        Start Run
                      </button>
                    )}
                    {order.status === WorkOrderStatus.RUNNING && (
                      <>
                        <button 
                          onClick={() => onUpdateStatus(order.id, WorkOrderStatus.PLANNED)}
                          className="px-4 py-2.5 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-lg text-xs font-bold transition-all"
                        >
                          Cancel Run
                        </button>
                        <button 
                          onClick={() => onUpdateStatus(order.id, WorkOrderStatus.COMPLETE)}
                          className="flex-1 bg-emerald-600 text-white px-4 py-2.5 rounded-lg text-xs font-bold shadow-lg shadow-emerald-500/20 hover:bg-emerald-700 transition-all"
                        >
                          Complete & Stock
                        </button>
                      </>
                    )}
                    {order.status === WorkOrderStatus.COMPLETE && (
                      <div className="flex-1 text-center py-2.5 text-xs font-bold text-emerald-500 border border-emerald-100 rounded-lg bg-emerald-50 flex items-center justify-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        Stocked
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default WorkOrderManager;
