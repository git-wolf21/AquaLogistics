import { useState } from 'react';
import { User } from '@/lib/types';
import { Drawer } from 'vaul';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Menu, UserPlus, Upload, Trash2, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import * as XLSX from 'xlsx';

interface UserManagementProps {
  users: User[];
  setUsers: (users: User[]) => void;
}

export function UserManagement({ users, setUsers }: UserManagementProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();
  
  // New User Form State
  const [newUser, setNewUser] = useState<Partial<User>>({});

  const handleAddUser = () => {
    if (!newUser.id || !newUser.name) {
      toast({ title: "Error", description: "ID y Nombre son requeridos", variant: "destructive" });
      return;
    }
    
    const user: User = {
      id: newUser.id,
      name: newUser.name,
      lat: newUser.lat || 40.7128, // Default to center if not provided
      lon: newUser.lon || -74.0060
    };

    setUsers([...users, user]);
    setNewUser({});
    toast({ title: "Usuario Agregado", description: `${user.name} agregado exitosamente.` });
  };

  const handleDeleteUser = (id: string) => {
    setUsers(users.filter(u => u.id !== id));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as any[];
        
        // Basic mapping - expects ID, Name, Lat, Lon columns (case insensitive)
        const mappedUsers: User[] = data.map(row => ({
          id: String(row.ID || row.id || Math.random().toString().substr(2, 5)),
          name: row.Name || row.name || "Desconocido",
          lat: Number(row.Lat || row.lat || 0),
          lon: Number(row.Lon || row.lon || 0)
        }));

        setUsers([...users, ...mappedUsers]);
        toast({ title: "Importación Exitosa", description: `Se importaron ${mappedUsers.length} usuarios.` });
      } catch (err) {
        toast({ title: "Error de Importación", description: "No se pudo procesar el archivo Excel.", variant: "destructive" });
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <Drawer.Root open={isOpen} onOpenChange={setIsOpen}>
      <Drawer.Trigger asChild>
        <Button variant="ghost" size="icon" className="text-foreground">
          <Menu className="h-6 w-6" />
        </Button>
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40" />
        <Drawer.Content className="bg-background flex flex-col rounded-t-[10px] mt-24 fixed bottom-0 left-0 right-0 max-h-[90vh]">
          <div className="p-4 bg-white rounded-t-[10px] flex-1 overflow-auto">
            <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-zinc-300 mb-8" />
            
            <div className="max-w-md mx-auto">
              <Drawer.Title className="font-semibold text-xl mb-4">Gestión de Usuarios</Drawer.Title>
              
              {/* Add User Section */}
              <div className="space-y-4 mb-8 border-b pb-6">
                <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">Agregar Nuevo Usuario</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="uid">Número de Medidor</Label>
                    <Input 
                      id="uid" 
                      placeholder="10001" 
                      value={newUser.id || ''} 
                      onChange={e => setNewUser({...newUser, id: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="uname">Nombre</Label>
                    <Input 
                      id="uname" 
                      placeholder="Juan Pérez" 
                      value={newUser.name || ''} 
                      onChange={e => setNewUser({...newUser, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="ulat">Latitud</Label>
                    <Input 
                      id="ulat" 
                      type="number" 
                      placeholder="40.7128" 
                      value={newUser.lat || ''} 
                      onChange={e => setNewUser({...newUser, lat: parseFloat(e.target.value)})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="ulon">Longitud</Label>
                    <Input 
                      id="ulon" 
                      type="number" 
                      placeholder="-74.0060" 
                      value={newUser.lon || ''} 
                      onChange={e => setNewUser({...newUser, lon: parseFloat(e.target.value)})}
                    />
                  </div>
                </div>
                <Button onClick={handleAddUser} className="w-full gap-2">
                  <UserPlus className="w-4 h-4" /> Agregar Usuario
                </Button>
              </div>

              {/* Bulk Upload */}
              <div className="space-y-4 mb-8 border-b pb-6">
                <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">Carga Masiva</h3>
                <div className="flex items-center gap-3">
                  <Input 
                    type="file" 
                    accept=".xlsx,.csv" 
                    onChange={handleFileUpload}
                    className="flex-1"
                  />
                  <Upload className="w-4 h-4 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">Subir Excel (.xlsx) con columnas: ID, Name, Lat, Lon</p>
              </div>

              {/* User List */}
              <div className="space-y-4">
                <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">Usuarios Actuales ({users.length})</h3>
                <div className="space-y-2">
                  {users.map(user => (
                    <div key={user.id} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg border border-border/50">
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-xs text-muted-foreground font-mono">ID: {user.id}</div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                        onClick={() => handleDeleteUser(user.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
