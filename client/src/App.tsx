import { useState, useEffect } from 'react';
import { User, WaterRecord } from '@/lib/types';
import { initialUsers, useSortedUsers, getDistance, DEFAULT_LOCATION, useLocalStorage } from '@/lib/mockData';
import { UserManagement } from '@/components/UserManagement';
import { exportToExcel } from '@/lib/excel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Droplet, Save, Download, MapPin, History, Navigation, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Toaster } from "@/components/ui/toaster";

function App() {
  const [users, setUsers] = useLocalStorage<User[]>('waterlog-users', initialUsers);
  const [records, setRecords] = useLocalStorage<WaterRecord[]>('waterlog-records', []);
  
  // GPS State
  const [currentLocation, setCurrentLocation] = useState(DEFAULT_LOCATION);
  const [gpsStatus, setGpsStatus] = useState<'loading' | 'active' | 'error'>('loading');
  
  const sortedUsers = useSortedUsers(users, currentLocation);
  const { toast } = useToast();

  // Form State
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [amount, setAmount] = useState<string>("");

  // Initialize GPS
  useEffect(() => {
    if ("geolocation" in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude
          });
          setGpsStatus('active');
        },
        (error) => {
          console.error("GPS Error:", error);
          setGpsStatus('error');
          toast({ 
            title: "GPS Inactivo", 
            description: "Usando ubicación por defecto. Activa el GPS para mejor precisión.",
            variant: "destructive"
          });
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );

      return () => navigator.geolocation.clearWatch(watchId);
    } else {
      setGpsStatus('error');
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedUserId || !amount) {
      toast({ title: "Error", description: "Por favor selecciona un usuario e ingresa un monto", variant: "destructive" });
      return;
    }

    const user = users.find(u => u.id === selectedUserId);
    if (!user) return;

    const newRecord: WaterRecord = {
      userId: user.id,
      userName: user.name,
      amount: Number(amount),
      timestamp: new Date().toLocaleString('es-ES')
    };

    setRecords([newRecord, ...records]);
    setAmount(""); // Reset amount
    
    toast({ 
      title: "Registro Guardado", 
      description: `Registrado ${newRecord.amount}m³ para ${user.name}`,
      className: "bg-green-50 border-green-200"
    });
  };

  const handleExport = () => {
    if (records.length === 0) {
      toast({ title: "Sin Datos", description: "No hay registros para exportar.", variant: "default" });
      return;
    }
    exportToExcel(records);
    toast({ title: "Exportado", description: "Archivo Excel descargado exitosamente." });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="app-header bg-white shadow-sm">
        <div className="flex-1 flex items-center gap-2">
          <div className="bg-primary/10 p-2 rounded-full text-primary">
            <Droplet className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight text-foreground leading-tight">Registro Hídrico</h1>
            <div className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {gpsStatus === 'active' ? (
                <span className="text-green-600 flex items-center gap-1"><Navigation className="w-3 h-3" /> GPS Activo</span>
              ) : gpsStatus === 'loading' ? (
                <span className="text-amber-600 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" /> Buscando GPS...</span>
              ) : (
                <span className="text-red-500 flex items-center gap-1"><Navigation className="w-3 h-3" /> Sin GPS</span>
              )}
            </div>
          </div>
        </div>
        <UserManagement users={users} setUsers={setUsers} />
      </header>

      {/* Main Content */}
      <main className="app-content px-4 py-6 max-w-md mx-auto space-y-6">
        
        {/* Input Card */}
        <Card className="border-none shadow-md overflow-hidden">
          <div className="h-2 bg-primary w-full" />
          <CardHeader className="pb-4">
            <CardTitle>Nueva Entrada</CardTitle>
            <CardDescription>Registrar consumo de agua para medidores cercanos.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div className="space-y-2">
                <Label htmlFor="user-select" className="text-sm font-medium text-muted-foreground">
                  Seleccionar Medidor (Por proximidad)
                </Label>
                <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                  <SelectTrigger id="user-select" className="h-12 text-base bg-white border-input focus:ring-2 ring-primary/20">
                    <SelectValue placeholder="Selecciona un medidor..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {sortedUsers.map(user => {
                      // Mock distance calc for display
                      const dist = getDistance(currentLocation.lat, currentLocation.lon, user.lat, user.lon);
                      return (
                        <SelectItem key={user.id} value={user.id} className="py-3">
                          <div className="flex flex-col items-start">
                            <span className="font-medium">{user.id} - {user.name}</span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {dist < 1000 ? `${dist}m` : `${(dist/1000).toFixed(1)}km`} lejos
                            </span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount" className="text-sm font-medium text-muted-foreground">
                  Consumo (m³)
                </Label>
                <div className="relative">
                  <Input 
                    id="amount"
                    type="number" 
                    placeholder="0000" 
                    value={amount}
                    onChange={(e) => {
                      if (e.target.value.length <= 4) setAmount(e.target.value);
                    }}
                    className="h-16 text-3xl font-mono tracking-widest text-center bg-white border-input focus:ring-2 ring-primary/20"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">m³</span>
                </div>
              </div>

              <Button type="submit" className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/20 active:shadow-none transition-all hover:translate-y-[-1px] active:translate-y-[1px]">
                <Save className="w-4 h-4 mr-2" /> Guardar Registro
              </Button>

            </form>
          </CardContent>
        </Card>

        {/* Recent Records / Export */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-semibold text-muted-foreground flex items-center gap-2">
              <History className="w-4 h-4" /> Registros Recientes
            </h3>
            {records.length > 0 && (
              <Button variant="outline" size="sm" onClick={handleExport} className="h-8 text-xs gap-1">
                <Download className="w-3 h-3" /> Exportar Excel
              </Button>
            )}
          </div>

          {records.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground bg-white/50 rounded-xl border border-dashed border-border">
              Sin registros hoy.
            </div>
          ) : (
            <div className="space-y-2">
              {records.map((record, idx) => (
                <div key={idx} className="bg-white p-3 rounded-lg shadow-sm border border-border flex items-center justify-between animate-in slide-in-from-bottom-2 duration-300">
                  <div>
                    <div className="font-medium text-sm">{record.userName}</div>
                    <div className="text-xs text-muted-foreground">{record.timestamp}</div>
                  </div>
                  <div className="font-mono font-bold text-primary text-lg">
                    {record.amount}m³
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Toaster />
    </div>
  );
}

export default App;
