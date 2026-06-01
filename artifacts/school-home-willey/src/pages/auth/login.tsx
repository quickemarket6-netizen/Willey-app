import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useLoginParent } from '@workspace/api-client-react';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2 } from 'lucide-react';

const formSchema = z.object({
  email: z.string().email('Adresse e-mail invalide'),
  password: z.string().min(8, 'Mot de passe trop court (8 caractères minimum)'),
});

export default function Login() {
  const [, setLocation] = useLocation();
  const { setAuth } = useAuth();
  const { toast } = useToast();
  const loginMutation = useLoginParent();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    loginMutation.mutate({ data: values }, {
      onSuccess: (res) => {
        setAuth(res.token, res.parent.id);
        toast({ title: 'Bienvenue ! Bon retour parmi nous.' });
        setLocation('/profiles');
      },
      onError: (err: any) => {
        const status = err?.status ?? err?.response?.status;
        const description = status === 401
          ? 'E-mail ou mot de passe incorrect.'
          : status === 404
            ? 'Aucun compte trouvé avec cet e-mail.'
            : 'Impossible de se connecter. Vérifiez votre connexion internet.';
        toast({ variant: 'destructive', title: 'Connexion impossible', description });
      },
    });
  };

  return (
    <div className="min-h-[100dvh] bg-muted/30 p-6 flex flex-col">
      <Button variant="ghost" size="icon" className="self-start rounded-full mb-8" onClick={() => setLocation('/welcome')}>
        <ArrowLeft className="w-6 h-6 text-primary" />
      </Button>

      <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-primary rounded-2xl mx-auto mb-6 flex items-center justify-center overflow-hidden shadow-lg border-2 border-white">
            <img src="/logo.jpg" alt="Logo" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          </div>
          <h1 className="text-3xl font-extrabold text-primary mb-2">Connexion</h1>
          <p className="text-muted-foreground">Espace parent</p>
        </div>

        <div className="bg-card p-6 md:p-8 rounded-3xl shadow-sm border">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-bold">Adresse e-mail</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="parent@email.com" autoComplete="email"
                      className="h-12 text-lg rounded-xl bg-muted/50 border-transparent focus-visible:ring-primary focus-visible:bg-white" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="password" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-bold">Mot de passe</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" autoComplete="current-password"
                      className="h-12 text-lg rounded-xl bg-muted/50 border-transparent focus-visible:ring-primary focus-visible:bg-white" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <Button type="submit" className="w-full h-14 text-lg font-bold rounded-xl mt-2" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
                {loginMutation.isPending ? 'Connexion...' : 'Se connecter'}
              </Button>
            </form>
          </Form>
        </div>

        <div className="mt-8 text-center">
          <p className="text-muted-foreground text-sm mb-2">Pas encore de compte ?</p>
          <Button variant="link" className="text-primary font-bold text-base" onClick={() => setLocation('/auth/register')}>
            Créer un compte gratuitement
          </Button>
        </div>
      </div>
    </div>
  );
}
