import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { LoadingState } from "@/components/ui/LoadingState";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Phone,
  MapPin,
  User,
  Wrench,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Calendar,
  Layers,
  CheckCircle2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  fetchProfessionalById,
  updateProfessionalStatus,
  ProfessionalResponse,
} from "@/api/professionals";

const ProfessionalDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [professional, setProfessional] = useState<ProfessionalResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    if (id) {
      loadProfessional(parseInt(id));
    }
  }, [id]);

  const loadProfessional = async (profId: number) => {
    setIsLoading(true);
    try {
      const data = await fetchProfessionalById(profId);
      setProfessional(data);
    } catch {
      toast({
        title: "Error",
        description: "Failed to load professional details",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!professional) return;
    const nextStatus: "ACTIVE" | "INACTIVE" = professional.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    setIsUpdatingStatus(true);
    try {
      await updateProfessionalStatus(professional.id, nextStatus);
      setProfessional((prev) => (prev ? { ...prev, status: nextStatus } : null));
      toast({
        title: nextStatus === "ACTIVE" ? "Account Activated" : "Account Disabled",
        description: `${professional.name} is now ${nextStatus === "ACTIVE" ? "Active" : "Disabled"}.`,
      });
    } catch (error: any) {
      toast({
        title: "Failed to update status",
        description: error?.message || "Could not change professional status",
        variant: "destructive",
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <LoadingState fullPage />
      </AdminLayout>
    );
  }

  if (!professional) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
          <p className="text-muted-foreground font-medium">Professional account not found</p>
          <Button variant="outline" onClick={() => navigate("/professionals")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Professionals
          </Button>
        </div>
      </AdminLayout>
    );
  }

  const isActive = professional.status === "ACTIVE";

  return (
    <AdminLayout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="w-full space-y-6"
      >
        {/* ── Top Header Bar ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-border/70">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/professionals")}
              className="p-2 rounded-lg bg-card text-muted-foreground hover:text-foreground border border-border transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold text-foreground tracking-tight">
                  {professional.name}
                </h1>
                <Badge variant="outline" className="font-mono text-xs">
                  ID: #{professional.id}
                </Badge>
                <Badge
                  className={
                    isActive
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-secondary text-muted-foreground"
                  }
                >
                  {isActive ? "Active Account" : "Disabled Account"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Self-registered partner profile and operational service status.
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/professionals")}
            className="h-8 px-3.5 text-xs font-medium self-start sm:self-auto"
          >
            Back to Professionals
          </Button>
        </div>

        {/* ── Full Space 2-Column Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-start">
          {/* ══════ LEFT (8 Cols): Profile & Identity ══════ */}
          <div className="lg:col-span-8 space-y-6">
            {/* Profile Overview Card */}
            <div className="admin-card overflow-hidden">
              <div className="section-header">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded bg-primary/10 text-primary">
                    <User className="w-4 h-4" />
                  </div>
                  <h2 className="font-semibold text-foreground text-sm">Partner Profile</h2>
                </div>
              </div>

              <div className="p-6">
                <div className="flex flex-col sm:flex-row items-start gap-6">
                  <div className="w-28 h-28 rounded-xl bg-secondary/50 overflow-hidden border border-border shrink-0 shadow-xs">
                    {professional.photo ? (
                      <img
                        src={professional.photo}
                        alt={professional.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary text-2xl font-bold">
                        {professional.name ? professional.name.charAt(0).toUpperCase() : "P"}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-3">
                    <div>
                      <h3 className="text-lg font-bold text-foreground leading-tight">
                        {professional.name}
                      </h3>
                      <p className="text-xs text-muted-foreground font-mono mt-0.5">
                        Partner System ID: #{professional.id}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                      <div className="p-3 rounded-lg bg-secondary/30 border border-border/60">
                        <span className="text-muted-foreground block text-[11px]">Primary Contact</span>
                        <p className="font-semibold text-foreground flex items-center gap-1.5 mt-0.5">
                          <Phone className="w-3.5 h-3.5 text-primary" />
                          {professional.mobile}
                        </p>
                      </div>

                      <div className="p-3 rounded-lg bg-secondary/30 border border-border/60">
                        <span className="text-muted-foreground block text-[11px]">Service Location</span>
                        <p className="font-semibold text-foreground flex items-center gap-1.5 mt-0.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                          {professional.address || "No address provided"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Expertise & Skills Card */}
            <div className="admin-card overflow-hidden">
              <div className="section-header">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded bg-primary/10 text-primary">
                    <Wrench className="w-4 h-4" />
                  </div>
                  <h2 className="font-semibold text-foreground text-sm">
                    Registered Skills & Expertise ({professional.expertise?.length || 0})
                  </h2>
                </div>
              </div>

              <div className="p-6">
                {professional.expertise && professional.expertise.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {professional.expertise.map((skill, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/5 border border-primary/20 text-xs font-semibold text-primary"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {skill}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground italic">No specialized skills listed.</p>
                )}
              </div>
            </div>

            {/* Identity & Verification Documents Card */}
            <div className="admin-card overflow-hidden">
              <div className="section-header flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded bg-primary/10 text-primary">
                    <FileText className="w-4 h-4" />
                  </div>
                  <h2 className="font-semibold text-foreground text-sm">Identity & Aadhar Document</h2>
                </div>
                {professional.aadhar ? (
                  <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs">
                    <ShieldCheck className="w-3 h-3 mr-1" /> Document Uploaded
                  </Badge>
                ) : (
                  <Badge className="bg-amber-50 text-amber-700 border-amber-200 text-xs">
                    <AlertTriangle className="w-3 h-3 mr-1" /> Document Pending
                  </Badge>
                )}
              </div>

              <div className="p-6">
                {professional.aadhar ? (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-border bg-secondary/20 p-2 overflow-hidden max-w-lg">
                      <img
                        src={professional.aadhar}
                        alt="Aadhar Document"
                        className="w-full h-auto object-contain rounded-lg max-h-[380px]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center border-2 border-dashed border-border/80 rounded-xl">
                    <AlertTriangle className="w-6 h-6 text-amber-500 mx-auto mb-2 opacity-80" />
                    <p className="text-xs font-medium text-foreground">No verification document uploaded</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Technician has not submitted an Aadhar or identity card via the mobile app.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ══════ RIGHT (4 Cols): Status Control & Operational Summary ══════ */}
          <div className="lg:col-span-4 space-y-6">
            {/* Account Status Control Card */}
            <div className="admin-card overflow-hidden">
              <div className="section-header">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded bg-primary/10 text-primary">
                    <Layers className="w-4 h-4" />
                  </div>
                  <h2 className="font-semibold text-foreground text-sm">Account Status</h2>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-secondary/30 border border-border/70">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-foreground">
                      {isActive ? "Active Account" : "Disabled Account"}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {isActive
                        ? "Technician is eligible for job dispatch"
                        : "Technician is restricted from orders"}
                    </p>
                  </div>
                  <Switch
                    checked={isActive}
                    disabled={isUpdatingStatus}
                    onCheckedChange={handleToggleStatus}
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-secondary/20 border border-border/60 text-xs space-y-1.5 text-muted-foreground">
                  <p className="font-semibold text-foreground text-[11px]">Status Rules:</p>
                  <p className="text-[11px] leading-relaxed">
                    • <strong>Active</strong>: Technician appears in the job assignment selector on order details.
                  </p>
                  <p className="text-[11px] leading-relaxed">
                    • <strong>Disabled</strong>: Technician cannot receive new orders and is marked unavailable.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AdminLayout>
  );
};

export default ProfessionalDetail;
