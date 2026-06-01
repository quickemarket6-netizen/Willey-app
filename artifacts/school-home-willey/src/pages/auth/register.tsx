import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRegisterParent } from '@workspace/api-client-react';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2 } from 'lucide-react';

const formSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  language: z.enum(['fr', 'en', 'de-CH']),
});

export default function Register() {
  const [, setLocation] = useLocation();
  const { t, language } = useI18n();
  const { setAuth } = useAuth();
  const { toast } = useToast();
  const registerMutation = useRegisterParent();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: '', email: '', password: '', language: language as 'fr' | 'en' | 'de-CH' },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    registerMutation.mutate({ data: values as any }, {
      onSuccess: (res) => {
        setAuth(res.token, res.parent.id);
        toast({ title: '🎉 Compte créé avec succès !' });
        setLocation('/profiles');
      },
      onError: (err: any) => {
        const status = err?.status ?? err?.response?.status;
        const description = status === 400
          ? 'Un compte existe déjà avec cet e-mail.'
          : 'Impossible de créer le compte. Vérifiez votre connexion.';
        toast({ variant: 'destructive', title: 'Erreur d\'inscription', description });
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
          <h1 className="text-3xl font-extrabold text-primary mb-2">{t('auth.register')}</h1>
          <p className="text-muted-foreground">{t('common.parent_mode')}</p>
        </div>

        <div className="bg-card p-6 md:p-8 rounded-3xl shadow-sm border">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-bold">Nom</FormLabel>
                  <FormControl><Input placeholder="Votre nom" className="h-12 text-lg rounded-xl bg-muted/50 border-transparent focus-visible:ring-primary focus-visible:bg-white" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-bold">{t('auth.email')}</FormLabel>
                  <FormControl><Input placeholder="parent@email.com" className="h-12 text-lg rounded-xl bg-muted/50 border-transparent focus-visible:ring-primary focus-visible:bg-white" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="password" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-bold">{t('auth.password')}</FormLabel>
                  <FormControl><Input type="password" placeholder="••••••••" className="h-12 text-lg rounded-xl bg-muted/50 border-transparent focus-visible:ring-primary focus-visible:bg-white" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <Button type="submit" className="w-full h-14 text-lg font-bold rounded-xl" disabled={registerMutation.isPending}>
                {registerMutation.isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                {t('auth.create_account')}
              </Button>
            </form>
          </Form>
        </div>

        <div className="mt-8 text-center">
          <Button variant="link" className="text-primary font-bold" onClick={() => setLocation('/auth/login')}>
            {t('auth.login')}
          </Button>
        </div>
      </div>
    </div>
  );
}
