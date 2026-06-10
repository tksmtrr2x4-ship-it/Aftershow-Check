'use client';
import { useState, useEffect } from 'react';

export default function Home() {
  const [accessKey, setAccessKey] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(false);

  // Formular States
  const [defaultAmount, setDefaultAmount] = useState(15);
  const [formData, setFormData] = useState({
    name: '', dob: '', role: 'Abiturient', amount: 15, paymentMethod: 'Bar'
  });

  // Check LocalStorage for Key on load
  useEffect(() => {
    const savedKey = localStorage.getItem('abi_access_key');
    if (savedKey) {
      setAccessKey(savedKey);
      verifyKeyAndLoadData(savedKey);
    }
  }, []);

  const verifyKeyAndLoadData = async (key) => {
    const res = await fetch('/api/passes', {
      headers: { 'Authorization': key }
    });
    if (res.ok) {
      setIsAuthenticated(true);
      localStorage.setItem('abi_access_key', key);
      const data = await res.json();
      setPasses(data);
    } else {
      setIsAuthenticated(false);
      localStorage.removeItem('abi_access_key');
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    verifyKeyAndLoadData(accessKey);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const dataToSend = { ...formData, amount: defaultAmount };
    
    const res = await fetch('/api/passes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': accessKey
      },
      body: JSON.stringify(dataToSend)
    });

    if (res.ok) {
      const newPass = await res.json();
      setPasses([newPass, ...passes]);
      setFormData({ ...formData, name: '', dob: '' }); // Reset only necessary fields
    }
    setLoading(false);
  };

  // ---------------- LOGIN SCREEN ----------------
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600 p-4">
        <div className="bg-white p-8 rounded-[2rem] shadow-2xl max-w-md w-full text-center">
          <h1 className="font-bubble text-4xl text-purple-700 mb-2">Aftershow Party</h1>
          <p className="text-gray-500 mb-8 font-bubble">Nur für Tim & Jill 🤫</p>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              placeholder="Zugriffsschlüssel..."
              value={accessKey}
              onChange={(e) => setAccessKey(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border-2 border-purple-100 focus:border-purple-500 focus:outline-none transition-colors"
            />
            <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bubble text-xl py-3 rounded-2xl shadow-lg transition-transform hover:scale-105 active:scale-95">
              Let's Go! 🚀
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ---------------- DASHBOARD ----------------
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
          <div>
            <h1 className="font-bubble text-3xl md:text-4xl text-indigo-600">Getränkepässe Controller</h1>
            <p className="text-gray-400 font-bubble text-sm mt-1">Abiball 2026</p>
          </div>
          
          <div className="mt-4 md:mt-0 flex items-center space-x-4 bg-indigo-50 p-3 rounded-2xl border border-indigo-100">
            <label className="font-bubble text-indigo-700">Standardbetrag (€):</label>
            <input 
              type="number" 
              value={defaultAmount} 
              onChange={(e) => setDefaultAmount(Number(e.target.value))}
              className="w-20 px-3 py-1 rounded-xl text-center font-bold focus:outline-none border-2 border-indigo-200"
            />
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Eingabe Formular */}
          <div className="md:col-span-1 bg-white p-6 rounded-[2rem] shadow-lg border border-gray-100 h-fit">
            <h2 className="font-bubble text-2xl mb-6 text-gray-800">Neuer Pass 🎫</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-500 ml-2">Name</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full mt-1 px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:border-indigo-500 focus:bg-white focus:outline-none transition-all" placeholder="Max Mustermann" />
              </div>
              
              <div>
                <label className="text-sm font-semibold text-gray-500 ml-2">Geburtsdatum</label>
                <input required type="date" value={formData.dob} onChange={e => setFormData({...formData, dob: e.target.value})} className="w-full mt-1 px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:border-indigo-500 focus:bg-white focus:outline-none transition-all" />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-500 ml-2">Rolle</label>
                <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full mt-1 px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:border-indigo-500 focus:bg-white focus:outline-none transition-all cursor-pointer">
                  <option value="Abiturient">🎓 Abiturient</option>
                  <option value="Gast">🥳 Gast</option>
                  <option value="Lehrer">📚 Lehrer</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-500 ml-2">Zahlungsart</label>
                <div className="grid grid-cols-3 gap-2 mt-1">
                  {['Bar', 'PayPal', 'Überweisung'].map(method => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setFormData({...formData, paymentMethod: method})}
                      className={`py-2 px-1 rounded-xl text-xs font-bold transition-all ${formData.paymentMethod === method ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <button disabled={loading} type="submit" className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-bubble text-xl py-4 rounded-2xl shadow-xl shadow-indigo-200 transition-transform hover:-translate-y-1 active:translate-y-0">
                {loading ? 'Speichere...' : `+ Hinzufügen (${defaultAmount}€)`}
              </button>
            </form>
          </div>

          {/* Liste der Pässe */}
          <div className="md:col-span-2 bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden flex flex-col">
            <h2 className="font-bubble text-2xl mb-6 text-gray-800">Verkaufte Pässe 📝</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-gray-400 text-sm border-b-2 border-gray-100">
                    <th className="pb-3 pl-2">Name</th>
                    <th className="pb-3">Geburtsdatum</th>
                    <th className="pb-3">Rolle</th>
                    <th className="pb-3">Bezahlt</th>
                  </tr>
                </thead>
                <tbody>
                  {passes.map((pass) => (
                    <tr key={pass._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="py-4 pl-2 font-semibold text-gray-700">{pass.name}</td>
                      <td className="py-4 text-gray-500">
                        {new Date(pass.dob).toLocaleDateString('de-DE')}
                      </td>
                      <td className="py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          pass.role === 'Abiturient' ? 'bg-blue-100 text-blue-700' :
                          pass.role === 'Lehrer' ? 'bg-orange-100 text-orange-700' :
                          'bg-pink-100 text-pink-700'
                        }`}>
                          {pass.role}
                        </span>
                      </td>
                      <td className="py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-800">{pass.amount}€</span>
                          <span className="text-[10px] uppercase tracking-wider text-gray-400">{pass.paymentMethod}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {passes.length === 0 && (
                    <tr>
                      <td colSpan="4" className="text-center py-12 text-gray-400 font-bubble text-lg">
                        Noch keine Pässe verkauft.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}