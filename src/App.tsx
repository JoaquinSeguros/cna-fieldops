import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';

export default function App() {
  const [vista, setVista] = useState('dashboard');
  const [guardando, setGuardando] = useState(false);
  const [presupuestos, setPresupuestos] = useState<any[]>([]);
  
  // Estado para formularios
  const [data, setData] = useState({
    numero: '57',
    fecha: new Date().toLocaleDateString('es-AR'),
    cliente: '',
    sucursal: '',
    descripcion: '',
    total: 0,
    estado: 'oportunidad', // oportunidad, presupuestado, adjudicado, perdido
    prioridad: 'MEDIA'
  });

  // Cargar datos de Supabase
  const cargarDatos = async () => {
    const { data: lista } = await supabase.from('presupuestos').select('*').order('id', { ascending: false });
    if (lista) setPresupuestos(lista);
  };

  useEffect(() => { cargarDatos(); }, []);

  // Función para guardar o actualizar
  const guardarRegistro = async (nuevoEstado?: string) => {
    setGuardando(true);
    const payload = {
      numero_presupuesto: data.numero,
      cliente: data.cliente,
      sucursal: data.sucursal,
      detalle: data.descripcion,
      monto_total: data.total,
      estado: nuevoEstado || data.estado
    };

    try {
      const { error } = await supabase.from('presupuestos').insert([payload]);
      if (error) throw error;
      alert('✅ Registro actualizado en la nube');
      cargarDatos();
      setVista('dashboard');
    } catch (e: any) { alert(e.message); }
    finally { setGuardando(false); }
  };

  // Cálculos para Reportes
  const totalAdjudicado = presupuestos.filter(p => p.estado === 'adjudicado').reduce((acc, curr) => acc + (Number(curr.monto_total) || 0), 0);
  const totalPendiente = presupuestos.filter(p => p.estado === 'presupuestado').reduce((acc, curr) => acc + (Number(curr.monto_total) || 0), 0);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] font-sans text-slate-900 overflow-hidden">
      
      {/* SIDEBAR CORPORATIVO */}
      <aside className="w-64 bg-[#0B1221] text-white flex flex-col shrink-0 print:hidden">
        <div className="p-6 border-b border-white/5">
          <h1 className="text-sm font-black tracking-widest leading-none">CNA FIELDOPS</h1>
          <p className="text-[9px] text-slate-500 font-bold mt-1">PRO · V2.4</p>
        </div>

        <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
          <div>
            <p className="text-[10px] font-black text-slate-500 uppercase mb-4 ml-2 opacity-50">Operaciones</p>
            <div className="space-y-1">
              <button onClick={() => setVista('dashboard')} className={`w-full flex items-center gap-3 p-3 rounded-xl text-xs font-bold ${vista === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/5'}`}>PANEL CENTRAL</button>
              <button onClick={() => setVista('nueva')} className={`w-full flex items-center gap-3 p-3 rounded-xl text-xs font-bold ${vista === 'nueva' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/5'}`}>NUEVA OPORTUNIDAD</button>
              <button onClick={() => setVista('visita')} className={`w-full flex items-center gap-3 p-3 rounded-xl text-xs font-bold ${vista === 'visita' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/5'}`}>VISITA TÉCNICA</button>
            </div>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-500 uppercase mb-4 ml-2 opacity-50">Comercial</p>
            <div className="space-y-1">
              <button onClick={() => setVista('editor')} className={`w-full flex items-center gap-3 p-3 rounded-xl text-xs font-bold ${vista === 'editor' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/5'}`}>GENERADOR PPTOS.</button>
              <button onClick={() => setVista('pipeline')} className={`w-full flex items-center gap-3 p-3 rounded-xl text-xs font-bold ${vista === 'pipeline' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/5'}`}>PIPELINE COMERCIAL</button>
              <button onClick={() => setVista('reportes')} className={`w-full flex items-center gap-3 p-3 rounded-xl text-xs font-bold ${vista === 'reportes' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/5'}`}>REPORTES</button>
            </div>
          </div>
        </nav>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden bg-white">
        
        {/* HEADER */}
        <header className="h-16 border-b border-slate-100 flex items-center justify-between px-8 print:hidden">
          <div className="flex items-center gap-4">
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{vista.replace('-',' ')}</span>
             <div className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-[9px] font-bold tracking-tighter uppercase">Sistema Seguro</div>
          </div>
          <button onClick={() => setVista('dashboard')} className="text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors">← VOLVER</button>
        </header>

        <div className="flex-1 overflow-y-auto p-10 bg-[#FBFCFE]">
          
          {/* VISTA: DASHBOARD (Resumen Ejecutivo) */}
          {vista === 'dashboard' && (
            <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
              <h2 className="text-2xl font-black text-slate-900">Estado Operativo</h2>
              <div className="grid grid-cols-3 gap-6">
                <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Presupuestado (En espera)</p>
                  <p className="text-3xl font-black text-slate-900">${totalPendiente.toLocaleString('es-AR')}</p>
                </div>
                <div className="bg-white p-8 rounded-3xl border border-blue-100 shadow-sm ring-1 ring-blue-50">
                  <p className="text-[10px] font-black text-blue-500 uppercase mb-2">Adjudicado (Ventas Reales)</p>
                  <p className="text-3xl font-black text-blue-600">${totalAdjudicado.toLocaleString('es-AR')}</p>
                </div>
                <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Eficiencia</p>
                  <p className="text-3xl font-black text-slate-900">
                    {presupuestos.length > 0 ? ((presupuestos.filter(p => p.estado === 'adjudicado').length / presupuestos.length) * 100).toFixed(0) : 0}%
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* VISTA: NUEVA OPORTUNIDAD (Foto 1) */}
          {vista === 'nueva' && (
            <div className="max-w-2xl mx-auto bg-white p-10 rounded-3xl border border-slate-200 shadow-xl space-y-8 animate-in slide-in-from-bottom-4">
              <div>
                <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Formulario · Cliente Nuevo</span>
                <h2 className="text-2xl font-black text-slate-900">Registrar solicitud entrante</h2>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Empresa Cliente</label>
                  <input className="w-full p-4 bg-slate-50 border-none rounded-2xl text-sm font-bold" placeholder="Ej: Banco Nación" value={data.cliente} onChange={e => setData({...data, cliente: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Sucursal</label>
                  <input className="w-full p-4 bg-slate-50 border-none rounded-2xl text-sm font-bold" placeholder="Ej: Av. Mayo" value={data.sucursal} onChange={e => setData({...data, sucursal: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Descripción de la Solicitud</label>
                <textarea className="w-full p-4 bg-slate-50 border-none rounded-2xl text-sm h-32" placeholder="Describir el problema reportado..." value={data.descripcion} onChange={e => setData({...data, descripcion: e.target.value})} />
              </div>
              <button onClick={() => guardarRegistro('oportunidad')} className="w-full bg-black text-white py-4 rounded-2xl font-bold uppercase text-xs tracking-widest hover:bg-slate-800 transition-all">Crear Oportunidad</button>
            </div>
          )}

          {/* VISTA: VISITA TÉCNICA (Foto 2) */}
          {vista === 'visita' && (
             <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in">
                <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                  <h3 className="text-sm font-black uppercase text-blue-600 tracking-widest">Bloque 1: Estado del Equipamiento</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-2xl">
                      <p className="text-[9px] font-bold text-slate-400 uppercase mb-2">Estado del equipo</p>
                      <select className="bg-transparent font-bold text-sm outline-none w-full">
                        <option>Óptimo</option>
                        <option>Aceptable</option>
                        <option>Degradado</option>
                        <option>Crítico / Inoperativo</option>
                      </select>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl">
                      <p className="text-[9px] font-bold text-slate-400 uppercase mb-2">Prioridad de Acción</p>
                      <div className="flex gap-2">
                        {['BAJA', 'MEDIA', 'ALTA'].map(p => (
                          <button key={p} className="text-[9px] font-black px-2 py-1 bg-white rounded border border-slate-200">{p}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <textarea className="w-full p-4 bg-slate-50 border-none rounded-2xl text-xs h-32" placeholder="Notas técnicas de la inspección..." />
                  <button onClick={() => setVista('editor')} className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold uppercase text-xs tracking-widest">Finalizar Inspección y Presupuestar</button>
                </div>
             </div>
          )}

          {/* VISTA: PIPELINE COMERCIAL (Foto 3) */}
          {vista === 'pipeline' && (
            <div className="grid grid-cols-4 gap-6 animate-in slide-in-from-right-4">
              {['oportunidad', 'presupuestado', 'adjudicado', 'perdido'].map(est => (
                <div key={est} className="space-y-4">
                  <div className="flex justify-between items-center px-2">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">{est}</h4>
                    <span className="bg-slate-200 text-[10px] font-bold px-2 py-0.5 rounded-full">{presupuestos.filter(p => p.estado === est).length}</span>
                  </div>
                  <div className="space-y-3">
                    {presupuestos.filter(p => p.estado === est).map((p:any) => (
                      <div key={p.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:ring-2 ring-blue-500/20 transition-all group">
                        <p className="text-[9px] font-black text-blue-500 mb-1">№ {p.numero_presupuesto}</p>
                        <h5 className="text-xs font-black text-slate-900 truncate">{p.cliente}</h5>
                        <p className="text-[10px] text-slate-500 font-medium mb-3">{p.sucursal}</p>
                        <p className="font-black text-xs text-slate-700">${Number(p.monto_total).toLocaleString('es-AR')}</p>
                        
                        {/* Selector de cambio de estado rápido */}
                        <div className="mt-4 pt-4 border-t border-slate-50 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {['presupuestado', 'adjudicado', 'perdido'].map(e => (
                             p.estado !== e && (
                               <button 
                                key={e}
                                onClick={async () => {
                                  await supabase.from('presupuestos').update({ estado: e }).eq('id', p.id);
                                  cargarDatos();
                                }}
                                className="text-[8px] font-black uppercase px-2 py-1 bg-slate-100 rounded hover:bg-blue-600 hover:text-white transition-colors"
                               >
                                {e === 'adjudicado' ? 'GANADO' : e === 'perdido' ? 'PERDIDO' : 'ENVIAR'}
                               </button>
                             )
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* VISTA: REPORTES (Foto 4) */}
          {vista === 'reportes' && (
            <div className="max-w-4xl mx-auto bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-10 animate-in zoom-in-95">
              <div>
                <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Inteligencia de Negocio</p>
                <h2 className="text-2xl font-black text-slate-900">Reportes y Analítica</h2>
              </div>
              
              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest text-center">Volumen de Facturación por Estado</h3>
                <div className="h-64 flex items-end gap-10 justify-center border-b border-slate-100 pb-2">
                   <div className="flex flex-col items-center gap-4 w-20">
                      <div className="w-full bg-slate-200 rounded-t-xl transition-all duration-1000" style={{ height: `${(totalPendiente / (totalPendiente + totalAdjudicado + 1)) * 100}%`, minHeight: '10px' }}></div>
                      <span className="text-[9px] font-black text-slate-400">PENDIENTE</span>
                   </div>
                   <div className="flex flex-col items-center gap-4 w-20">
                      <div className="w-full bg-blue-600 rounded-t-xl shadow-lg shadow-blue-200 transition-all duration-1000" style={{ height: `${(totalAdjudicado / (totalPendiente + totalAdjudicado + 1)) * 100}%`, minHeight: '10px' }}></div>
                      <span className="text-[9px] font-black text-blue-600">GANADO</span>
                   </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 text-center">
                 <div className="p-6 bg-slate-50 rounded-3xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Tasa de Conversión</p>
                    <p className="text-3xl font-black text-slate-900">
                      {presupuestos.length > 0 ? ((presupuestos.filter(p => p.estado === 'adjudicado').length / (presupuestos.filter(p => p.estado !== 'oportunidad').length || 1)) * 100).toFixed(1) : 0}%
                    </p>
                 </div>
                 <div className="p-6 bg-slate-50 rounded-3xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Promedio por Ticket</p>
                    <p className="text-3xl font-black text-slate-900">
                      ${presupuestos.length > 0 ? (totalAdjudicado / (presupuestos.filter(p => p.estado === 'adjudicado').length || 1)).toLocaleString('es-AR') : 0}
                    </p>
                 </div>
              </div>
            </div>
          )}

          {/* VISTA: GENERADOR DE PPTOS (El de siempre, pero limpia datos) */}
          {vista === 'editor' && (
            <div className="flex gap-10 items-start animate-in zoom-in-95">
              <div className="w-[380px] bg-white border border-slate-200 p-8 rounded-3xl shadow-xl space-y-6 print:hidden">
                <h3 className="text-xs font-black text-slate-400 uppercase">Editor de Presupuesto</h3>
                <div className="space-y-4">
                  <input type="text" className="w-full p-3 bg-slate-50 border-none rounded-xl text-sm font-bold" placeholder="Cliente" value={data.cliente} onChange={e => setData({...data, cliente: e.target.value})} />
                  <input type="text" className="w-full p-3 bg-slate-50 border-none rounded-xl text-sm font-bold" placeholder="Sucursal" value={data.sucursal} onChange={e => setData({...data, sucursal: e.target.value})} />
                  <textarea className="w-full p-3 bg-slate-50 border-none rounded-xl text-xs h-32 leading-relaxed" value={data.descripcion} onChange={e => setData({...data, descripcion: e.target.value})} />
                  <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                    <p className="text-[9px] font-black text-blue-400 uppercase mb-1">Monto Total ARS</p>
                    <input type="number" className="w-full bg-transparent text-2xl font-black text-blue-900 outline-none" value={data.total} onChange={e => setData({...data, total: Number(e.target.value)})} />
                  </div>
                </div>
                <div className="space-y-3 pt-4">
                  <button onClick={() => guardarRegistro('presupuestado')} disabled={guardando} className="w-full bg-black text-white py-4 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xl">
                    {guardando ? '⚡ PROCESANDO...' : '💾 GUARDAR Y ENVIAR'}
                  </button>
                  <button onClick={() => window.print()} className="w-full border-2 border-slate-200 text-slate-600 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2">
                    🖨️ DESCARGAR PDF
                  </button>
                </div>
              </div>

              {/* PDF PREVIEW */}
              <div id="hoja-presupuesto" className="flex-1 bg-white p-[20mm] shadow-2xl min-h-[297mm] rounded-sm print:shadow-none print:p-0">
                <div className="flex justify-between items-start border-b-2 border-black pb-8 mb-10">
                  <div className="border-2 border-black rounded-full w-24 h-24 flex flex-col items-center justify-center text-[9px] font-bold">
                    <span>CALARCO</span><span className="text-2xl">CNA</span><span>JOAQUÍN</span>
                  </div>
                  <div className="text-right italic font-serif">
                    <h3 className="text-xl font-bold not-italic">PRESUPUESTO № {data.numero}</h3>
                    <p className="text-xs">Buenos Aires, {data.fecha}</p>
                  </div>
                </div>
                <div className="font-serif space-y-8">
                  <p className="text-sm font-bold uppercase underline italic">{data.cliente} / {data.sucursal}</p>
                  <p className="text-sm leading-relaxed text-justify whitespace-pre-wrap">{data.descripcion}</p>
                  <div className="border-y border-slate-100 py-6 text-right">
                    <p className="text-2xl font-black font-sans">TOTAL $ {data.total.toLocaleString('es-AR')},00</p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      <style>{`
        @media print {
          body { background: white !important; }
          aside, header, .print\\:hidden { display: none !important; }
          #hoja-presupuesto { box-shadow: none !important; border: none !important; width: 100% !important; margin: 0 !important; }
        }
      `}</style>
    </div>
  );
}
