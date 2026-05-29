import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCreateChild } from '@workspace/api-client-react';
import { useI18n } from '@/lib/i18n';
import { useChild } from '@/lib/child-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2 } from 'lucide-react';

const formSchema = z.object({
  name: z.string().min(2),
  age: z.number().min(2).max(12),
  language: z.enum(['fr', 'en', 'de-CH']),
  avatarType: z.enum(['boy', 'girl', 'animal', 'robot']),
  avatarColor: z.string(),
  learningLevel: z.enum(['pre-reader', 'beginner', 'intermediate', 'advanced']),
});

const AVATARS = [
  { id: 'boy', emoji: '👦' },
  { id: 'girl', emoji: '👧' },
  { id: 'animal', emoji: '🐻' },
  { id: 'robot', emoji: '🤖' },
];

const COLORS = ['#FFC107', '#4CAF50', '#2196F3', '#E91E63', '#9C27B0', '#FF9800'];

export default function ChildCreate() {
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const { setActiveChild } = useChild();
  const { toast } = useToast();
  const createMutation = useCreateChild();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: '', age: 6, language: 'fr', avatarType: 'boy', avatarColor: COLORS[0], learningLevel: 'beginner' },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createMutation.mutate({ data: values as any }, {
      onSuccess: (res) => {
        setActiveChild(res as any);
        toast({ title: 'Profil créé !' });
        setLocation('/home');
      },
      onError: () => toast({ variant: 'destructive', title: 'Erreur' }),
    });
  };

  return (
    <div className="min-h-[100dvh] bg-muted/30 p-6 flex flex-col max-w-md mx-auto">
      <Button variant="ghost" size="icon" className="self-start rounded-full mb-4" onClick={() => setLocation('/profiles')}>
        <ArrowLeft className="w-6 h-6" />
      </Button>

      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-primary mb-2">Nouveau profil</h1>
        <p className="text-muted-foreground">Crée un avatar unique !</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 flex-1">
          <FormField control={form.control} name="avatarType" render={({ field }) => (
            <FormItem className="text-center">
              <FormLabel className="text-base font-bold mb-4 block">Choisis ton avatar</FormLabel>
              <div className="flex justify-center gap-4">
                {AVATARS.map((a) => (
                  <button key={a.id} type="button" onClick={() => field.onChange(a.id)} className={`text-5xl p-2 rounded-2xl transition-all ${field.value === a.id ? 'scale-125 bg-white shadow-md border-2 border-primary' : 'grayscale opacity-50 hover:grayscale-0 hover:opacity-100'}`}>
                    {a.emoji}
                  </button>
                ))}
              </div>
            </FormItem>
          )} />

          <FormField control={form.control} name="avatarColor" render={({ field }) => (
            <FormItem className="text-center">
              <div className="flex justify-center gap-3">
                {COLORS.map((c) => (
                  <button key={c} type="button" onClick={() => field.onChange(c)} className={`w-10 h-10 rounded-full transition-all ${field.value === c ? 'scale-125 border-4 border-white shadow-md ring-2 ring-primary' : 'hover:scale-110 border-2 border-transparent'}`} style={{ backgroundColor: c }} />
                ))}
              </div>
            </FormItem>
          )} />

          <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-base font-bold">Ton prénom</FormLabel>
              <FormControl><Input placeholder="Prénom" className="h-14 text-2xl font-bold text-center rounded-2xl bg-white border-2 border-muted" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="age" render={({ field }) => (
            <FormItem>
              <div className="flex justify-between items-center mb-4">
                <FormLabel className="text-base font-bold">Ton âge</FormLabel>
                <span className="text-2xl font-extrabold text-primary">{field.value} ans</span>
              </div>
              <FormControl>
                <Slider min={3} max={12} step={1} value={[field.value]} onValueChange={(vals) => field.onChange(vals[0])} className="py-4" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <Button type="submit" className="w-full h-16 text-xl font-bold rounded-2xl mt-auto" disabled={createMutation.isPending}>
            {createMutation.isPending && <Loader2 className="mr-2 h-6 w-6 animate-spin" />}
            C'est parti !
          </Button>
        </form>
      </Form>
    </div>
  );
}
