import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { LoadingState } from "@/components/ui/LoadingState";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Phone,
  MapPin,
  Search,
  User,
  ShieldCheck,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  fetchProfessionals,
  searchProfessionals,
  ProfessionalResponse,
} from "@/api/professionals";

const Professionals = () => {
  const [professionals, setProfessionals] = useState<ProfessionalResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    loadProfessionals();
  }, []);

  const loadProfessionals = async () => {
    setIsLoading(true);
    try {
      const data = await fetchProfessionals();
      setProfessionals(data);
    } catch {
      toast({ title: "Error", description: "Failed to load professionals", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      loadProfessionals();
      return;
    }
    try {
      const data = await searchProfessionals(query);
      setProfessionals(data);
    } catch {
      toast({ title: "Error", description: "Search failed", variant: "destructive" });
    }
  };

  const activeCount = professionals.filter((p) => p.status === "ACTIVE").length;
  const disabledCount = professionals.filter((p) => p.status !== "ACTIVE").length;

  const filteredProfessionals = professionals.filter((p) => {
    if (statusFilter === "ACTIVE") return p.status === "ACTIVE";
    if (statusFilter === "INACTIVE") return p.status !== "ACTIVE";
    return true;
  });

  return (
    <AdminLayout>
      <div className="w-full space-y-6">
        {/* ── Page Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border/70">
          <div>
            <h1 className="text-xl font-bold text-foreground tracking-tight">Professionals</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Service partners onboarded via mobile app. Select a professional to view details or manage status.
            </p>
          </div>

          {/* Partner Count Badges */}
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-1 rounded-md bg-secondary text-foreground font-medium">
              Total: <strong>{professionals.length}</strong>
            </span>
            <span className="text-xs px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
              Active: <strong>{activeCount}</strong>
            </span>
            <span className="text-xs px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 border border-amber-200 font-medium">
              Disabled: <strong>{disabledCount}</strong>
            </span>
          </div>
        </div>

        {/* ── Search & Filter Controls ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, phone or skill..."
              className="pl-9 bg-card border-border h-9 text-xs"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          {/* Filter Segmented Control */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-secondary/50 border border-border/60 self-start sm:self-auto">
            <button
              onClick={() => setStatusFilter("ALL")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                statusFilter === "ALL"
                  ? "bg-card text-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              All ({professionals.length})
            </button>
            <button
              onClick={() => setStatusFilter("ACTIVE")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                statusFilter === "ACTIVE"
                  ? "bg-card text-emerald-700 shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Active ({activeCount})
            </button>
            <button
              onClick={() => setStatusFilter("INACTIVE")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                statusFilter === "INACTIVE"
                  ? "bg-card text-amber-700 shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Disabled ({disabledCount})
            </button>
          </div>
        </div>

        {/* ── Professionals Data Table (Full Space) ── */}
        <div className="admin-card overflow-hidden">
          {isLoading ? (
            <LoadingState />
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-xs font-semibold text-muted-foreground">Professional</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">Contact</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">Skills / Expertise</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">Verification</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">Status</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProfessionals.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-muted-foreground text-xs">
                      No professionals found matching the criteria.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProfessionals.map((prof, index) => {
                    const isActive = prof.status === "ACTIVE";

                    return (
                      <motion.tr
                        key={prof.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03 }}
                        onClick={() => navigate(`/professionals/${prof.id}`)}
                        className="table-row-hover border-border/50 text-xs cursor-pointer"
                      >
                        {/* Professional Info */}
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-secondary/50 overflow-hidden shrink-0 border border-border/60">
                              {prof.photo ? (
                                <img
                                  src={prof.photo}
                                  alt={prof.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-bold">
                                  {prof.name ? prof.name.charAt(0).toUpperCase() : "P"}
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="font-semibold text-foreground truncate">{prof.name}</span>
                              <span className="text-[10px] text-muted-foreground font-mono">ID: #{prof.id}</span>
                            </div>
                          </div>
                        </TableCell>

                        {/* Contact */}
                        <TableCell>
                          <div className="space-y-0.5">
                            <p className="flex items-center gap-1.5 font-medium text-foreground">
                              <Phone className="w-3 h-3 text-muted-foreground" /> {prof.mobile}
                            </p>
                            <p className="flex items-center gap-1.5 text-muted-foreground truncate max-w-[190px]">
                              <MapPin className="w-3 h-3 shrink-0" /> {prof.address || "No address specified"}
                            </p>
                          </div>
                        </TableCell>

                        {/* Expertise */}
                        <TableCell>
                          <div className="flex flex-wrap gap-1 max-w-[220px]">
                            {prof.expertise && prof.expertise.length > 0 ? (
                              prof.expertise.slice(0, 3).map((exp, i) => (
                                <span
                                  key={i}
                                  className="px-2 py-0.5 rounded bg-primary/5 text-primary text-[11px] font-medium border border-primary/15"
                                >
                                  {exp}
                                </span>
                              ))
                            ) : (
                              <span className="text-muted-foreground italic">None specified</span>
                            )}
                            {prof.expertise && prof.expertise.length > 3 && (
                              <span className="px-1.5 py-0.5 rounded bg-secondary text-muted-foreground text-[10px]">
                                +{prof.expertise.length - 3}
                              </span>
                            )}
                          </div>
                        </TableCell>

                        {/* Aadhar / Verification */}
                        <TableCell>
                          {prof.aadhar ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-medium">
                              <ShieldCheck className="w-3 h-3" />
                              Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-medium">
                              <AlertTriangle className="w-3 h-3" />
                              Pending
                            </span>
                          )}
                        </TableCell>

                        {/* Clean Status Badge (Read-Only) */}
                        <TableCell>
                          <Badge
                            className={
                              isActive
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 text-xs font-semibold"
                                : "bg-secondary text-muted-foreground text-xs font-medium"
                            }
                          >
                            {isActive ? "Active" : "Disabled"}
                          </Badge>
                        </TableCell>

                        {/* Open Details Action Button (NO DELETE, NO TOGGLE) */}
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/professionals/${prof.id}`);
                            }}
                            className="h-8 px-3 text-xs gap-1 font-medium bg-card border-border hover:bg-secondary"
                          >
                            <span>View Details</span>
                            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                          </Button>
                        </TableCell>
                      </motion.tr>
                    );
                  })
                )}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default Professionals;
