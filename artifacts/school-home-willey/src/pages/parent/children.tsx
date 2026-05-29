import { useLocation } from 'wouter';
import { useGetChildren, useDeleteChild } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Trash2, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getGetChildrenQueryKey } from '@workspace/api-client-react/src/generated/api';
import { useQueryClient } from '@tanstack/react-query';

export default function ParentChildren() {
  const [, setLocation] = useLocation();
  const { data: children, isLoading } = useGetChildren();
  const deleteMutation = useDeleteChild();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleDelete = (id: number) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce profil ?")) {
      deleteMutation.mutate({ childId: id }, {
        onSuccess: () => {
          toast({ title: "Profil supprimé" });
          queryClient.invalidateQueries({ queryKey: getGetChildrenQueryKey() });
        }
      });
    }
  };

  return (
    <div className="min-h-[100dvh] bg-slate-50 p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => window.history.back()}><ArrowLeft className="w-5 h-5" /></Button>
            <h1 className="text-2xl font-bold">Gérer les enfants</h1>
          </div>
          <Button onClick={() => setLocation('/child/create')}><Plus className="w-4 h-4 mr-2" /> Ajouter</Button>
        </div>

        {isLoading ? (
          <div className="space-y-4"><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /></div>
        ) : (
          <div className="space-y-4">
            {children?.map((child) => (
              <div key={child.id} className="bg-white p-4 rounded-2xl border shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl" style={{ backgroundColor: `${child.avatarColor}30` }}>
                    {child.avatarType === 'boy' ? '👦' : child.avatarType === 'girl' ? '👧' : child.avatarType === 'animal' ? '🐻' : '🤖'}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{child.name}</h3>
                    <p className="text-sm text-muted-foreground">{child.age} ans • Niveau: {child.learningLevel}</p>
                  </div>
                </div>
                <Button variant="outline" size="icon" onClick={() => handleDelete(child.id)} className="hover:bg-red-50 hover:text-red-500 hover:border-red-200">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
