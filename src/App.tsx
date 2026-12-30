import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Docs from "./pages/Docs";
import CommandDetail from "./pages/CommandDetail";
import Features from "./pages/Features";
import Partnership from "./pages/Partnership";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import AuthCallback from "./pages/AuthCallback";
import Policy from "./pages/Policy";
import Support from "./pages/Support";
import Donate from "./pages/Donate";
import ReportBug from "./pages/ReportBug";
import Premium from "./pages/Premium";
import AntinukeRelease from "./pages/AntinukeRelease";
import News from "./pages/News";
import NewsIndex from "./pages/NewsIndex";
import ArchiveNewsArticle from "./pages/ArchiveNewsArticle";
import { AuthProvider } from "./contexts/AuthContext";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/docs" element={<Docs />} />
            <Route path="/docs/command/:commandName" element={<CommandDetail />} />
            <Route path="/features" element={<Features />} />
            <Route path="/partnership" element={<Partnership />} />
            <Route path="/policy" element={<Policy />} />
            <Route path="/login" element={<Login />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/support" element={<Support />} />
            <Route path="/donate" element={<Donate />} />
            <Route path="/report" element={<ReportBug />} />
            <Route path="/premium" element={<Premium />} />
            <Route path="/news" element={<NewsIndex />} />
            <Route path="/news/bravers-v4-update" element={<News />} />
            <Route path="/news/antinuke-v3-9-9" element={<AntinukeRelease />} />
            <Route path="/news/:slug" element={<ArchiveNewsArticle />} />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
