import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { I18nProvider } from "@/lib/i18n";
import { AuthProvider } from "@/lib/auth-context";
import { ChildProvider } from "@/lib/child-context";
import { ChildLayout } from "@/components/layout/child-layout";

import Splash from "@/pages/splash";
import Welcome from "@/pages/welcome";
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import Profiles from "@/pages/profiles";
import ChildCreate from "@/pages/child/create";
import Home from "@/pages/home";
import LearnHub from "@/pages/learn/index";
import SubjectDetail from "@/pages/learn/subject";
import LessonIntro from "@/pages/lesson/intro";
import LessonPlay from "@/pages/lesson/play";
import GamesHub from "@/pages/games";
import Rewards from "@/pages/rewards";
import Stories from "@/pages/stories";
import StoryReader from "@/pages/stories/reader";
import Progress from "@/pages/progress";
import Offline from "@/pages/offline";
import NotFound from "@/pages/not-found";

import ParentDashboard from "@/pages/parent/dashboard";
import ParentChildren from "@/pages/parent/children";
import ChildReport from "@/pages/parent/child-report";
import ParentSettings from "@/pages/parent/settings";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30000 },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Splash} />
      <Route path="/welcome" component={Welcome} />
      <Route path="/auth/login" component={Login} />
      <Route path="/auth/register" component={Register} />
      <Route path="/profiles" component={Profiles} />
      <Route path="/child/create" component={ChildCreate} />
      <Route path="/offline" component={Offline} />

      <Route path="/lesson/:id" component={LessonIntro} />
      <Route path="/lesson/:id/play" component={LessonPlay} />

      <Route path="/parent" component={ParentDashboard} />
      <Route path="/parent/children" component={ParentChildren} />
      <Route path="/parent/child/:id" component={ChildReport} />
      <Route path="/parent/settings" component={ParentSettings} />

      <Route path="/home"><ChildLayout><Home /></ChildLayout></Route>
      <Route path="/learn"><ChildLayout><LearnHub /></ChildLayout></Route>
      <Route path="/learn/:id"><ChildLayout><SubjectDetail /></ChildLayout></Route>
      <Route path="/games"><ChildLayout><GamesHub /></ChildLayout></Route>
      <Route path="/rewards"><ChildLayout><Rewards /></ChildLayout></Route>
      <Route path="/stories"><ChildLayout><Stories /></ChildLayout></Route>
      <Route path="/stories/:id" component={StoryReader} />
      <Route path="/progress"><ChildLayout><Progress /></ChildLayout></Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <I18nProvider>
          <AuthProvider>
            <ChildProvider>
              <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                <Router />
              </WouterRouter>
              <Toaster />
            </ChildProvider>
          </AuthProvider>
        </I18nProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
