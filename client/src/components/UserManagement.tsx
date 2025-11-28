import { useState } from 'react';
import { User } from '@/lib/types';
import { Drawer } from 'vaul';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Menu, UserPlus, Upload, Trash2, Pencil, X, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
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
  
  // Editing State
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  // Validation Helper
  const isValidCoordinate = (lat: number | undefined, lon: number | undefined) => {
    if (lat === undefined || lon === undefined) return false;
    const latStr = lat.toString();
    const lonStr = lon.toString();
    // Check if they start with -34 and -68 (allowing for string conversion variations)
    // We use startsWith after converting to string, ensuring we handle potential slight float diffs if entered manually
    return latStr.startsWith("-34") && lonStr.startsWith("-68");
  };

  const handleAddUser = () => {
    if (!newUser.id || !newUser.name) {
      toast({ title: "Error", description: "ID y Nombre son requeridos", variant: "destructive" });
      return;
    }

    if (!isValidCoordinate(newUser.lat, newUser.lon)) {
      toast({ 
        title: "Coordenadas Inválidas", 
        description: "La latitud debe comenzar con -34 y la longitud con -68", 
        variant: "destructive" 
      });
      return;
    }
    
    const user: User = {
      id: newUser.id,
      name: newUser.name,
      lat: newUser.lat!,
      lon: newUser.lon!
    };

    setUsers([...users, user]);
    setNewUser({});
    toast({ title: "Usuario Agregado", description: `${user.name} agregado exitosamente.` });
  };

  const handleUpdateUser = () => {
    if (!editingUser || !editingUser.id || !editingUser.name) return;

    if (!isValidCoordinate(editingUser.lat, editingUser.lon)) {
      toast({ 
        title: "Coordenadas Inválidas", 
        description: "La latitud debe comenzar con -34 y la longitud con -68", 
        variant: "destructive" 
      });
      return;
    }

    const updatedUsers = users.map(u => u.id === editingUser.id ? editingUser : u);
    setUsers(updatedUsers);
    setIsEditOpen(false);
    setEditingUser(null);
    toast({ title: "Usuario Actualizado", description: "Los datos han sido guardados." });
  };

  const handleDeleteUser = (id: string) => {
    setUsers(users.filter(u => u.id !== id));
  };

  const handleDeleteAll = () => {
    if (window.confirm("¿Estás seguro de que quieres eliminar TODOS los usuarios? Esta acción no se puede deshacer.")) {
      setUsers([]);
      toast({ title: "Usuarios Eliminados", description: "Se han eliminado todos los usuarios." });
    }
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
        
        const validUsers: User[] = [];
        let invalidCount = 0;

        data.forEach(row => {
          const lat = Number(row.Lat || row.lat || 0);
          const lon = Number(row.Lon || row.lon || 0);
          
          if (isValidCoordinate(lat, lon)) {
            validUsers.push({
              id: String(row.ID || row.id || Math.random().toString().substr(2, 5)),
              name: row.Name || row.name || "Desconocido",
              lat,
              lon
            });
          } else {
            invalidCount++;
          }
        });

        if (validUsers.length > 0) {
          setUsers([...users, ...validUsers]);
          toast({ 
            title: "Importación Completada", 
            description: `Se importaron ${validUsers.length} usuarios. ${invalidCount > 0 ? `${invalidCount} ignorados por coordenadas inválidas.` : ''}` 
          });
        } else {
          toast({ 
            title: "Ningún usuario válido", 
            description: "Ningún usuario cumplía con los requisitos de coordenadas (-34, -68).", 
            variant: "destructive" 
          });
        }
      } catch (err) {
        toast({ title: "Error de Importación", description: "No se pudo procesar el archivo Excel.", variant: "destructive" });
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <>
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
                      <Label htmlFor="ulat">Latitud (-34...)</Label>
                      <Input 
                        id="ulat" 
                        type="number" 
                        placeholder="-34.xxxx" 
                        value={newUser.lat || ''} 
                        onChange={e => setNewUser({...newUser, lat: parseFloat(e.target.value)})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="ulon">Longitud (-68...)</Label>
                      <Input 
                        id="ulon" 
                        type="number" 
                        placeholder="-68.xxxx" 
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
                  <p className="text-xs text-muted-foreground">Debe ser latitud -34.x y longitud -68.x</p>
                </div>

                {/* User List */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">Usuarios Actuales ({users.length})</h3>
                    {users.length > 0 && (
                      <Button 
                        variant="destructive" 
                        size="sm" 
                        className="h-7 text-xs px-2"
                        onClick={handleDeleteAll}
                      >
                        Borrar Todos
                      </Button>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    {users.map(user => (
                      <div key={user.id} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg border border-border/50">
                        <div>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-xs text-muted-foreground font-mono">ID: {user.id}</div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            onClick={() => {
                              setEditingUser(user);
                              setIsEditOpen(true);
                            }}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                            onClick={() => handleDeleteUser(user.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>

      {/* Edit User Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Editar Usuario</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-name" className="text-right">
                Nombre
              </Label>
              <Input
                id="edit-name"
                value={editingUser?.name || ''}
                onChange={(e) => setEditingUser(editingUser ? { ...editingUser, name: e.target.value } : null)}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-id" className="text-right">
                ID
              </Label>
              <Input
                id="edit-id"
                value={editingUser?.id || ''}
                disabled
                className="col-span-3 bg-muted"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-lat" className="text-right">
                Latitud
              </Label>
              <Input
                id="edit-lat"
                type="number"
                value={editingUser?.lat || ''}
                onChange={(e) => setEditingUser(editingUser ? { ...editingUser, lat: parseFloat(e.target.value) } : null)}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-lon" className="text-right">
                Longitud
              </Label>
              <Input
                id="edit-lon"
                type="number"
                value={editingUser?.lon || ''}
                onChange={(e) => setEditingUser(editingUser ? { ...editingUser, lon: parseFloat(e.target.value) } : null)}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancelar</Button>
            <Button onClick={handleUpdateUser}>Guardar Cambios</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
