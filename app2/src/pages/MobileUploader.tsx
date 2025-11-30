import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Camera, 
  Leaf, 
  MapPin, 
  Check, 
  Upload,
  ArrowLeft,
  Image as ImageIcon,
  RefreshCw,
} from 'lucide-react';
import { mockProjects } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

type ViewState = 'select' | 'camera' | 'preview' | 'success';

export default function MobileUploader() {
  const [view, setView] = useState<ViewState>('select');
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const activeProjects = mockProjects.filter(p => p.status === 'active' || p.status === 'plan');
  const currentProject = mockProjects.find(p => p.id === selectedProject);

  const handleCapture = () => {
    // Simulate capture
    setCapturedImage('captured');
    setView('preview');
  };

  const handleUpload = () => {
    // Simulate upload
    setTimeout(() => {
      setView('success');
    }, 1000);
  };

  const handleReset = () => {
    setCapturedImage(null);
    setView('camera');
  };

  const handleNewPhoto = () => {
    setCapturedImage(null);
    setView('camera');
  };

  return (
    <div className="min-h-screen bg-sidebar flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-sidebar-border bg-sidebar px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary">
            <Leaf className="h-4 w-4 text-sidebar-primary-foreground" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-sidebar-foreground">GreenKeep</h1>
            <p className="text-xs text-sidebar-foreground/60">Foto uploader</p>
          </div>
        </div>
        <Link to="/">
          <Button variant="ghost" size="sm" className="text-sidebar-foreground/80 hover:text-sidebar-foreground hover:bg-sidebar-accent">
            Backoffice
          </Button>
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4">
        {/* Project Selection View */}
        {view === 'select' && (
          <div className="space-y-4 animate-fade-in">
            <div>
              <h2 className="text-lg font-semibold text-sidebar-foreground mb-1">Vyberte zakázku</h2>
              <p className="text-sm text-sidebar-foreground/60">Pro kterou zakázku chcete nahrát fotku?</p>
            </div>

            <div className="space-y-3">
              {activeProjects.map((project) => (
                <Card 
                  key={project.id}
                  className={cn(
                    'cursor-pointer transition-all bg-sidebar-accent border-sidebar-border hover:border-sidebar-primary',
                    selectedProject === project.id && 'border-sidebar-primary ring-1 ring-sidebar-primary'
                  )}
                  onClick={() => setSelectedProject(project.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant="outline" 
                            className={cn(
                              'text-xs',
                              project.status === 'active' 
                                ? 'border-green-500 text-green-400' 
                                : 'border-yellow-500 text-yellow-400'
                            )}
                          >
                            {project.status === 'active' ? 'Aktivní' : 'Plán'}
                          </Badge>
                        </div>
                        <h3 className="font-medium text-sidebar-foreground">{project.name}</h3>
                        {project.site_address && (
                          <div className="flex items-center gap-1.5 text-sm text-sidebar-foreground/60">
                            <MapPin className="h-3.5 w-3.5" />
                            <span>{project.site_address.street}, {project.site_address.city}</span>
                          </div>
                        )}
                      </div>
                      {selectedProject === project.id && (
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-sidebar-primary">
                          <Check className="h-4 w-4 text-sidebar-primary-foreground" />
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Button 
              className="w-full h-12 text-base"
              disabled={!selectedProject}
              onClick={() => setView('camera')}
            >
              <Camera className="h-5 w-5 mr-2" />
              Pokračovat k focení
            </Button>
          </div>
        )}

        {/* Camera View */}
        {view === 'camera' && (
          <div className="space-y-4 animate-fade-in">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-sidebar-foreground/80"
              onClick={() => setView('select')}
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Zpět
            </Button>

            {currentProject && (
              <div className="text-center">
                <p className="text-sm text-sidebar-foreground/60">Fotka pro zakázku:</p>
                <p className="font-medium text-sidebar-foreground">{currentProject.name}</p>
              </div>
            )}

            {/* Camera Preview (simulated) */}
            <div className="aspect-[3/4] bg-black rounded-2xl overflow-hidden relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-white/60">
                  <Camera className="h-16 w-16 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Náhled kamery</p>
                </div>
              </div>
              {/* Camera guides */}
              <div className="absolute inset-4 border-2 border-white/30 rounded-lg pointer-events-none" />
            </div>

            <Button 
              className="w-full h-14 text-lg rounded-full"
              onClick={handleCapture}
            >
              <Camera className="h-6 w-6 mr-2" />
              Vyfotit
            </Button>
          </div>
        )}

        {/* Preview View */}
        {view === 'preview' && (
          <div className="space-y-4 animate-fade-in">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-sidebar-foreground/80"
              onClick={handleReset}
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Zpět
            </Button>

            {currentProject && (
              <div className="text-center">
                <p className="text-sm text-sidebar-foreground/60">Fotka pro zakázku:</p>
                <p className="font-medium text-sidebar-foreground">{currentProject.name}</p>
              </div>
            )}

            {/* Photo Preview (simulated) */}
            <div className="aspect-[3/4] bg-sidebar-accent rounded-2xl overflow-hidden relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <ImageIcon className="h-16 w-16 mx-auto mb-2 text-sidebar-foreground/30" />
                  <p className="text-sm text-sidebar-foreground/60">Náhled fotky</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button 
                variant="outline" 
                className="h-12 border-sidebar-border text-sidebar-foreground"
                onClick={handleReset}
              >
                <RefreshCw className="h-5 w-5 mr-2" />
                Znovu
              </Button>
              <Button 
                className="h-12"
                onClick={handleUpload}
              >
                <Upload className="h-5 w-5 mr-2" />
                Odeslat
              </Button>
            </div>
          </div>
        )}

        {/* Success View */}
        {view === 'success' && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-scale-in">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-500/20 mb-6">
              <Check className="h-10 w-10 text-green-500" />
            </div>
            <h2 className="text-xl font-semibold text-sidebar-foreground mb-2">
              Fotka nahrána!
            </h2>
            <p className="text-sidebar-foreground/60 mb-8">
              Fotka byla úspěšně přidána k zakázce.
            </p>
            <div className="space-y-3 w-full max-w-xs">
              <Button 
                className="w-full h-12"
                onClick={handleNewPhoto}
              >
                <Camera className="h-5 w-5 mr-2" />
                Vyfotit další
              </Button>
              <Button 
                variant="outline" 
                className="w-full h-12 border-sidebar-border text-sidebar-foreground"
                onClick={() => {
                  setSelectedProject('');
                  setCapturedImage(null);
                  setView('select');
                }}
              >
                Změnit zakázku
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="p-4 text-center">
        <p className="text-xs text-sidebar-foreground/40">
          Přihlášen jako: Karel Zahradník
        </p>
      </footer>
    </div>
  );
}
