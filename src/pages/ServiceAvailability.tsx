import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Plus,
  Search,
  Edit2,
  Trash2,
  Loader2,
  CheckCircle2,
  XCircle,
  Building2,
  Layers,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Copy,
  Check,
  HelpCircle,
  ShieldAlert,
  LocateFixed,
  Filter,
} from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingState } from "@/components/ui/LoadingState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  serviceAreaApi,
  ServiceArea,
  ServiceAreaRequest,
  BulkServiceAreaRequest,
  ServiceAreaStats,
} from "@/api/serviceArea";
import { citiesApi, City } from "@/api/cities";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export default function ServiceAvailability() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  // Dialog States
  const [isSingleDialogOpen, setIsSingleDialogOpen] = useState(false);
  const [isBulkDialogOpen, setIsBulkDialogOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<ServiceArea | null>(null);

  // Single Form State
  const [singleForm, setSingleForm] = useState<ServiceAreaRequest>({
    pincode: "",
    locality: "",
    cityName: "",
    state: "",
    isActive: true,
    deliveryNote: "",
  });

  // Bulk Form State
  const [bulkCity, setBulkCity] = useState("");
  const [bulkState, setBulkState] = useState("");
  const [bulkPincode, setBulkPincode] = useState("");
  const [bulkLocalitiesText, setBulkLocalitiesText] = useState("");
  const [bulkDeliveryNote, setBulkDeliveryNote] = useState("Express service available");

  const [copiedPin, setCopiedPin] = useState<string | null>(null);

  // Fetch Cities (for dropdowns)
  const { data: cities = [] } = useQuery<City[]>({
    queryKey: ["cities"],
    queryFn: citiesApi.getAll,
  });

  // Fetch Service Areas
  const {
    data: serviceAreas = [],
    isLoading,
    refetch,
  } = useQuery<ServiceArea[]>({
    queryKey: ["serviceAreas", selectedCity],
    queryFn: () => serviceAreaApi.getAll(selectedCity === "all" ? undefined : selectedCity),
  });

  // Fetch Stats
  const { data: stats } = useQuery<ServiceAreaStats>({
    queryKey: ["serviceAreaStats"],
    queryFn: serviceAreaApi.getStats,
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: ServiceAreaRequest) => serviceAreaApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["serviceAreas"] });
      queryClient.invalidateQueries({ queryKey: ["serviceAreaStats"] });
      toast({ title: "Success", description: "Service locality added successfully." });
      setIsSingleDialogOpen(false);
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: ServiceAreaRequest }) =>
      serviceAreaApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["serviceAreas"] });
      queryClient.invalidateQueries({ queryKey: ["serviceAreaStats"] });
      toast({ title: "Updated", description: "Service locality details updated." });
      setIsSingleDialogOpen(false);
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      serviceAreaApi.toggleStatus(id, active),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["serviceAreas"] });
      queryClient.invalidateQueries({ queryKey: ["serviceAreaStats"] });
      toast({ title: "Status Updated", description: "Availability toggled." });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => serviceAreaApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["serviceAreas"] });
      queryClient.invalidateQueries({ queryKey: ["serviceAreaStats"] });
      toast({ title: "Deleted", description: "Service area removed." });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const bulkCreateMutation = useMutation({
    mutationFn: (data: BulkServiceAreaRequest) => serviceAreaApi.bulkCreate(data),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["serviceAreas"] });
      queryClient.invalidateQueries({ queryKey: ["serviceAreaStats"] });
      toast({
        title: "Bulk Import Completed",
        description: `Successfully added ${saved.length} new localities!`,
      });
      setIsBulkDialogOpen(false);
      setBulkLocalitiesText("");
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  // Filtered List
  const filteredAreas = useMemo(() => {
    return serviceAreas.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.pincode.includes(q) ||
        item.locality.toLowerCase().includes(q) ||
        item.cityName.toLowerCase().includes(q) ||
        item.state.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && item.isActive) ||
        (statusFilter === "inactive" && !item.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [serviceAreas, searchQuery, statusFilter]);

  // Unique cities from data
  const availableCities = useMemo(() => {
    const list = Array.from(new Set(serviceAreas.map((a) => a.cityName))).filter(Boolean);
    return list.sort();
  }, [serviceAreas]);

  // Handle Open Single Modal
  const handleOpenSingle = (area?: ServiceArea) => {
    if (area) {
      setEditingArea(area);
      setSingleForm({
        pincode: area.pincode,
        locality: area.locality,
        cityName: area.cityName,
        state: area.state,
        isActive: area.isActive,
        deliveryNote: area.deliveryNote || "",
      });
    } else {
      setEditingArea(null);
      const defaultCity = cities[0]?.name || "";
      const defaultState = cities[0]?.state || "";
      setSingleForm({
        pincode: "",
        locality: "",
        cityName: defaultCity,
        state: defaultState,
        isActive: true,
        deliveryNote: "Express service available in 30 mins",
      });
    }
    setIsSingleDialogOpen(true);
  };

  const handleCitySelectInForm = (cityName: string) => {
    const matched = cities.find((c) => c.name.toLowerCase() === cityName.toLowerCase());
    setSingleForm((prev) => ({
      ...prev,
      cityName,
      state: matched?.state || prev.state,
    }));
  };

  const handleBulkCitySelect = (cityName: string) => {
    const matched = cities.find((c) => c.name.toLowerCase() === cityName.toLowerCase());
    setBulkCity(cityName);
    if (matched) setBulkState(matched.state);
  };

  const handleSaveSingle = () => {
    if (!singleForm.pincode || !singleForm.locality || !singleForm.cityName) {
      toast({
        title: "Validation Error",
        description: "Pincode, Locality, and City are required.",
        variant: "destructive",
      });
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(singleForm.pincode.trim())) {
      toast({
        title: "Invalid Pincode",
        description: "Please enter a valid 6-digit Indian PIN code.",
        variant: "destructive",
      });
      return;
    }

    if (editingArea) {
      updateMutation.mutate({ id: editingArea.id, data: singleForm });
    } else {
      createMutation.mutate(singleForm);
    }
  };

  const handleSaveBulk = () => {
    if (!bulkPincode || !bulkCity || !bulkLocalitiesText.trim()) {
      toast({
        title: "Validation Error",
        description: "Please provide Pincode, City, and at least one Locality.",
        variant: "destructive",
      });
      return;
    }

    const parsedLocalities = bulkLocalitiesText
      .split(/[\n,]+/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (parsedLocalities.length === 0) {
      toast({
        title: "No Localities Found",
        description: "Please enter locality names separated by commas or lines.",
        variant: "destructive",
      });
      return;
    }

    bulkCreateMutation.mutate({
      pincode: bulkPincode.trim(),
      cityName: bulkCity.trim(),
      state: bulkState.trim(),
      localities: parsedLocalities,
      deliveryNote: bulkDeliveryNote.trim(),
      isActive: true,
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPin(text);
    setTimeout(() => setCopiedPin(null), 1500);
    toast({ title: "Copied", description: `${text} copied to clipboard` });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <PageHeader
          title="Service Availability"
          description="Manage serviceable locations by PIN Code, Locality / Area, and City"
          action={{
            label: "Add Locality Area",
            onClick: () => handleOpenSingle(),
            icon: Plus,
          }}
        />

        {/* Top Stat Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="bg-card/60 backdrop-blur-md border-border/80 hover:border-primary/40 transition-all">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Serviceable PIN Codes
                </p>
                <h3 className="text-2xl font-bold mt-1 text-foreground">
                  {stats?.totalPincodes || 0}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">Distinct postal zones</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                <LocateFixed className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/60 backdrop-blur-md border-border/80 hover:border-primary/40 transition-all">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Active Localities
                </p>
                <h3 className="text-2xl font-bold mt-1 text-emerald-500">
                  {stats?.activeLocalities || 0}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  of {stats?.totalLocalities || 0} total registered
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/60 backdrop-blur-md border-border/80 hover:border-primary/40 transition-all">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Covered Cities
                </p>
                <h3 className="text-2xl font-bold mt-1 text-foreground">
                  {stats?.totalCities || availableCities.length || 0}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">Active operational hubs</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500">
                <Building2 className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 rounded-xl bg-card border border-border">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by PIN code, locality, or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-secondary/30"
            />
          </div>

          {/* Filters & Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* City Filter */}
            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger className="w-[160px] bg-secondary/30">
                <Building2 className="w-4 h-4 mr-1 text-muted-foreground" />
                <SelectValue placeholder="All Cities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Cities ({availableCities.length})</SelectItem>
                {availableCities.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select
              value={statusFilter}
              onValueChange={(val: "all" | "active" | "inactive") => setStatusFilter(val)}
            >
              <SelectTrigger className="w-[140px] bg-secondary/30">
                <Filter className="w-4 h-4 mr-1 text-muted-foreground" />
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active Only</SelectItem>
                <SelectItem value="inactive">Inactive Only</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsBulkDialogOpen(true)}
              className="gap-1.5 border-primary/30 text-primary hover:bg-primary/10 shrink-0"
            >
              <Layers className="w-4 h-4" /> Bulk Import
            </Button>

            <Button
              variant="outline"
              size="icon"
              onClick={() => refetch()}
              title="Refresh table"
              className="shrink-0"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Localities Table */}
        <Card className="border-border bg-card/60 backdrop-blur-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border/80 bg-secondary/20 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  <th className="py-3 px-4">PIN Code</th>
                  <th className="py-3 px-4">Locality / Area</th>
                  <th className="py-3 px-4">City & State</th>
                  <th className="py-3 px-4">Delivery Note</th>
                  <th className="py-3 px-4">Service Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-6">
                      <LoadingState
                        size="sm"
                        message="Loading Service Areas"
                        description="Fetching localities and PIN code coverage..."
                      />
                    </td>
                  </tr>
                ) : filteredAreas.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-muted-foreground">
                      <MapPin className="w-12 h-12 mx-auto mb-3 opacity-30 text-primary" />
                      <p className="text-base font-semibold text-foreground">No service areas found</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Try adjusting your filters or click &ldquo;Add Locality Area&rdquo; to create one.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredAreas.map((area) => (
                    <tr
                      key={area.id}
                      className="hover:bg-secondary/20 transition-colors group"
                    >
                      {/* Pincode */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-foreground px-2 py-0.5 rounded-md bg-secondary/50 border border-border/60">
                            {area.pincode}
                          </span>
                          <button
                            onClick={() => copyToClipboard(area.pincode)}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:text-primary transition-opacity text-muted-foreground"
                            title="Copy PIN"
                          >
                            {copiedPin === area.pincode ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Locality */}
                      <td className="py-3 px-4">
                        <p className="font-semibold text-foreground">{area.locality}</p>
                      </td>

                      {/* City & State */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Building2 className="w-3.5 h-3.5 text-primary shrink-0" />
                          <span className="text-foreground font-medium">{area.cityName}</span>
                          <span className="text-xs text-muted-foreground">({area.state})</span>
                        </div>
                      </td>

                      {/* Delivery Note */}
                      <td className="py-3 px-4 text-xs text-muted-foreground">
                        {area.deliveryNote ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-primary/10 text-primary text-[11px] font-medium border border-primary/20">
                            <Sparkles className="w-3 h-3" />
                            {area.deliveryNote}
                          </span>
                        ) : (
                          <span className="text-muted-foreground/60 italic">Standard service</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={area.isActive}
                            onCheckedChange={(checked) =>
                              toggleStatusMutation.mutate({ id: area.id, active: checked })
                            }
                            title="Toggle service availability"
                          />
                          <StatusBadge status={area.isActive ? "active" : "inactive"} />
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            onClick={() => handleOpenSingle(area)}
                            title="Edit area"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:bg-destructive/10"
                            onClick={() => {
                              if (confirm(`Remove locality ${area.locality} (${area.pincode})?`)) {
                                deleteMutation.mutate(area.id);
                              }
                            }}
                            title="Delete area"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* DIALOG 1: SINGLE ADD / EDIT MODAL */}
        <Dialog open={isSingleDialogOpen} onOpenChange={setIsSingleDialogOpen}>
          <DialogContent className="bg-card border-border sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                {editingArea ? "Edit Service Locality" : "Add Service Locality"}
              </DialogTitle>
              <DialogDescription>
                Define a serviceable area with PIN code and city mapping.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              {/* City Selection */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="city-name" className="text-xs font-semibold">
                    City Name *
                  </Label>
                  <Input
                    id="city-name"
                    placeholder="e.g. Delhi, Agra"
                    value={singleForm.cityName}
                    onChange={(e) => setSingleForm({ ...singleForm, cityName: e.target.value })}
                    className="bg-secondary/30"
                  />
                  {cities.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {cities.slice(0, 4).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleCitySelectInForm(c.name)}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-secondary/80 hover:bg-primary/20 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="state-name" className="text-xs font-semibold">
                    State *
                  </Label>
                  <Input
                    id="state-name"
                    placeholder="e.g. Delhi, UP"
                    value={singleForm.state}
                    onChange={(e) => setSingleForm({ ...singleForm, state: e.target.value })}
                    className="bg-secondary/30"
                  />
                </div>
              </div>

              {/* Pincode & Locality Area */}
              <div className="space-y-1.5">
                <Label htmlFor="pincode" className="text-xs font-semibold">
                  PIN Code (6 Digits) *
                </Label>
                <Input
                  id="pincode"
                  placeholder="e.g. 110075"
                  maxLength={6}
                  value={singleForm.pincode}
                  onChange={(e) =>
                    setSingleForm({ ...singleForm, pincode: e.target.value.replace(/\D/g, "") })
                  }
                  className="bg-secondary/30 font-mono tracking-wider"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="locality" className="text-xs font-semibold">
                  Locality / Sector / Area Name *
                </Label>
                <Input
                  id="locality"
                  placeholder="e.g. Dwarka Sector 12, Koramangala 4th Block"
                  value={singleForm.locality}
                  onChange={(e) => setSingleForm({ ...singleForm, locality: e.target.value })}
                  className="bg-secondary/30"
                />
              </div>

              {/* Delivery Note */}
              <div className="space-y-1.5">
                <Label htmlFor="delivery-note" className="text-xs font-semibold">
                  Service / Delivery Note (Optional)
                </Label>
                <Input
                  id="delivery-note"
                  placeholder="e.g. Express 30-min technician arrival"
                  value={singleForm.deliveryNote || ""}
                  onChange={(e) =>
                    setSingleForm({ ...singleForm, deliveryNote: e.target.value })
                  }
                  className="bg-secondary/30"
                />
              </div>

              {/* Active Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-secondary/20 border border-border">
                <div>
                  <p className="text-xs font-semibold text-foreground">Service Active</p>
                  <p className="text-[11px] text-muted-foreground">
                    Available for mobile bookings
                  </p>
                </div>
                <Switch
                  checked={singleForm.isActive}
                  onCheckedChange={(checked) =>
                    setSingleForm({ ...singleForm, isActive: checked })
                  }
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsSingleDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSaveSingle}
                disabled={createMutation.isPending || updateMutation.isPending}
                className="btn-gradient"
              >
                {createMutation.isPending || updateMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : editingArea ? (
                  "Update Locality"
                ) : (
                  "Add Locality"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* DIALOG 2: BULK ADD LOCALITIES */}
        <Dialog open={isBulkDialogOpen} onOpenChange={setIsBulkDialogOpen}>
          <DialogContent className="bg-card border-border sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-primary" />
                Bulk Add Localities for PIN Code
              </DialogTitle>
              <DialogDescription>
                Quickly add multiple sectors or sub-areas under one city and PIN code.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">City Name *</Label>
                  <Input
                    placeholder="e.g. Agra, Delhi"
                    value={bulkCity}
                    onChange={(e) => setBulkCity(e.target.value)}
                    className="bg-secondary/30"
                  />
                  {cities.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {cities.slice(0, 4).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleBulkCitySelect(c.name)}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-secondary/80 hover:bg-primary/20 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">State *</Label>
                  <Input
                    placeholder="e.g. Uttar Pradesh"
                    value={bulkState}
                    onChange={(e) => setBulkState(e.target.value)}
                    className="bg-secondary/30"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">PIN Code (6 Digits) *</Label>
                <Input
                  placeholder="e.g. 282001"
                  maxLength={6}
                  value={bulkPincode}
                  onChange={(e) => setBulkPincode(e.target.value.replace(/\D/g, ""))}
                  className="bg-secondary/30 font-mono tracking-wider"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">
                    Localities / Areas (Comma or Line Separated) *
                  </Label>
                  <span className="text-[11px] text-primary font-medium">
                    {bulkLocalitiesText
                      .split(/[\n,]+/)
                      .filter((l) => l.trim().length > 0).length}{" "}
                    Localities detected
                  </span>
                </div>
                <Textarea
                  rows={4}
                  placeholder="e.g.&#10;Sector 1, Sector 2, Sector 3&#10;Civil Lines&#10;Sadar Bazaar"
                  value={bulkLocalitiesText}
                  onChange={(e) => setBulkLocalitiesText(e.target.value)}
                  className="bg-secondary/30 font-sans"
                />
                <p className="text-[11px] text-muted-foreground">
                  Separate each neighborhood or sector name with commas or newlines.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Delivery / Service Note</Label>
                <Input
                  placeholder="e.g. Express service available in 30 mins"
                  value={bulkDeliveryNote}
                  onChange={(e) => setBulkDeliveryNote(e.target.value)}
                  className="bg-secondary/30"
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsBulkDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSaveBulk}
                disabled={bulkCreateMutation.isPending || !bulkPincode || !bulkCity}
                className="btn-gradient"
              >
                {bulkCreateMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Import Localities"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
