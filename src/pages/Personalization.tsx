import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingState } from "@/components/ui/LoadingState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  personalizationApi,
  Banner,
  SaveBannerRequest,
  HomeResponse,
} from "@/api/personalization";
import {
  Sparkles,
  Smartphone,
  Upload,
  RefreshCw,
  Trash2,
  CheckCircle2,
  Layers,
  Link as LinkIcon,
  Copy,
  Check,
  Eye,
  Sliders,
  AlertCircle,
  Image as ImageIcon,
  Search,
  MapPin,
  Bell,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default function Personalization() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  // Form state
  const [imageUrl, setImageUrl] = useState<string>("");
  const [title, setTitle] = useState<string>("");
  const [linkUrl, setLinkUrl] = useState<string>("");
  const [isActive, setIsActive] = useState<boolean>(true);
  const [displayOrder, setDisplayOrder] = useState<number>(0);

  // Queries
  const {
    data: activeBanner,
    isLoading: isLoadingActive,
    refetch: refetchActive,
  } = useQuery({
    queryKey: ["personalization", "activeBanner"],
    queryFn: personalizationApi.getActiveBanner,
  });

  const {
    data: allBanners = [],
    isLoading: isLoadingAll,
    refetch: refetchAll,
  } = useQuery({
    queryKey: ["personalization", "allBanners"],
    queryFn: personalizationApi.getAllBanners,
  });

  const {
    data: homeData,
    isLoading: isLoadingHome,
    refetch: refetchHome,
  } = useQuery<HomeResponse>({
    queryKey: ["personalization", "homePreview"],
    queryFn: personalizationApi.getHomePreview,
    retry: 1,
  });

  // When active banner loads, populate form if empty
  useEffect(() => {
    if (activeBanner && !imageUrl) {
      setImageUrl(activeBanner.imageUrl);
      setTitle(activeBanner.title || "");
      setLinkUrl(activeBanner.linkUrl || "");
      setIsActive(activeBanner.isActive);
      setDisplayOrder(activeBanner.displayOrder || 0);
    }
  }, [activeBanner]);

  // Mutations
  const saveMutation = useMutation({
    mutationFn: (data: SaveBannerRequest) => personalizationApi.saveBanner(data),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["personalization"] });
      toast({
        title: "Banner Published",
        description: "The home banner has been updated and is live on mobile.",
      });
      setImageUrl(saved.imageUrl);
      setTitle(saved.title || "");
      setLinkUrl(saved.linkUrl || "");
    },
    onError: (err: any) => {
      toast({
        title: "Failed to Save Banner",
        description: err.message || "Something went wrong",
        variant: "destructive",
      });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      personalizationApi.toggleBannerStatus(id, active),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["personalization"] });
      toast({
        title: "Status Updated",
        description: "Banner visibility status changed successfully.",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Failed to Update",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => personalizationApi.deleteBanner(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["personalization"] });
      toast({
        title: "Banner Deleted",
        description: "Banner removed from library.",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Failed to Delete",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    if (!imageUrl) {
      toast({
        title: "Image Required",
        description: "Please upload or provide a banner image URL.",
        variant: "destructive",
      });
      return;
    }

    saveMutation.mutate({
      imageUrl,
      title: title.trim() || undefined,
      linkUrl: linkUrl.trim() || undefined,
      isActive,
      displayOrder: Number(displayOrder) || 0,
    });
  };

  const handleSelectBanner = (b: Banner) => {
    setImageUrl(b.imageUrl);
    setTitle(b.title || "");
    setLinkUrl(b.linkUrl || "");
    setIsActive(b.isActive);
    setDisplayOrder(b.displayOrder || 0);
    toast({
      title: "Banner Selected",
      description: `Loaded banner #${b.id} into editor.`,
    });
  };

  const copyJson = () => {
    if (!homeData) return;
    navigator.clipboard.writeText(JSON.stringify(homeData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({
      title: "JSON Copied",
      description: "HomeResponse payload copied to clipboard.",
    });
  };

  // Live banner to display in mockup (form state or active banner or fallback)
  const previewBannerUrl =
    imageUrl ||
    activeBanner?.imageUrl ||
    homeData?.banner ||
    "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&q=80";

  const categories = homeData?.categories || [];

  return (
    <AdminLayout>
      <PageHeader
        title="Personalization"
        description="Configure customer mobile app home banner and promotional visuals"
        action={{
          label: saveMutation.isPending ? "Saving..." : "Save & Publish Banner",
          onClick: handleSave,
          icon: saveMutation.isPending ? RefreshCw : Sparkles,
        }}
      />

      {/* Top Stat Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="bg-card/60 backdrop-blur-md border-border/80 hover:border-primary/40 transition-all">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Active Banner
              </p>
              <h3 className="text-xl font-bold mt-1 text-foreground">
                {activeBanner?.isActive ? "Live" : "Inactive / Not Set"}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {activeBanner?.title || "Home Promo Banner"}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <ImageIcon className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/60 backdrop-blur-md border-border/80 hover:border-primary/40 transition-all">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Home API Status
              </p>
              <h3 className="text-xl font-bold mt-1 text-emerald-500 flex items-center gap-1.5">
                <CheckCircle2 className="w-5 h-5" /> 200 OK
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                GET /api/v1/home
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
              <ShieldCheck className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/60 backdrop-blur-md border-border/80 hover:border-primary/40 transition-all">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Home Categories
              </p>
              <h3 className="text-xl font-bold mt-1 text-foreground">
                {categories.length} Categories
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Bundled in HomeResponse
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500">
              <Layers className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/60 backdrop-blur-md border-border/80 hover:border-primary/40 transition-all">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Aspect Ratio
              </p>
              <h3 className="text-xl font-bold mt-1 text-foreground">
                2.4 : 1 Ratio
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Recommended 1200 x 500 px
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-500">
              <Sliders className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content: Split into Editor + Live Mockup */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Left Column: Editor & Management (7 cols on xl) */}
        <div className="xl:col-span-7 space-y-6">
          <Tabs defaultValue="editor" className="w-full">
            <TabsList className="grid grid-cols-3 bg-secondary/40 p-1 rounded-xl mb-4">
              <TabsTrigger value="editor" className="gap-2">
                <Upload className="w-4 h-4" /> Banner Upload
              </TabsTrigger>
              <TabsTrigger value="history" className="gap-2">
                <ImageIcon className="w-4 h-4" /> Banner Library ({allBanners.length})
              </TabsTrigger>
              <TabsTrigger value="api" className="gap-2">
                <Copy className="w-4 h-4" /> API Payload
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: BANNER UPLOAD & EDIT */}
            <TabsContent value="editor" className="space-y-6 m-0">
              <Card className="border-border bg-card/60 backdrop-blur-md shadow-lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-primary" />
                        Upload Home Banner
                      </CardTitle>
                      <CardDescription>
                        Upload a banner image to appear at the top of the mobile home screen.
                      </CardDescription>
                    </div>
                    {isActive ? (
                      <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/30">
                        Active on App
                      </Badge>
                    ) : (
                      <Badge variant="secondary">Draft / Inactive</Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Image Upload Component */}
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">Banner Image</Label>
                    <ImageUpload
                      value={imageUrl}
                      onChange={(url) => setImageUrl(url)}
                      label="Select or Drag & Drop Banner"
                      folder="banners"
                    />
                    <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                      <AlertCircle className="w-3.5 h-3.5 text-primary" />
                      <span>Supported: JPG, PNG, WEBP. Optimal size 1200x500px or 16:9.</span>
                    </div>
                  </div>

                  {/* Banner Title & Deep Link */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="banner-title" className="text-sm">
                        Banner Headline (Optional)
                      </Label>
                      <Input
                        id="banner-title"
                        placeholder="e.g. Summer AC Servicing - 30% OFF"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="bg-secondary/40 border-border"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="banner-link" className="text-sm">
                        Action / Deep Link URL (Optional)
                      </Label>
                      <div className="relative">
                        <LinkIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="banner-link"
                          placeholder="e.g. /category/1 or https://fixito.in/offers"
                          value={linkUrl}
                          onChange={(e) => setLinkUrl(e.target.value)}
                          className="pl-9 bg-secondary/40 border-border"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Display Order & Active Toggle */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border/50">
                    <div className="space-y-2">
                      <Label htmlFor="display-order" className="text-sm">
                        Display Priority / Order
                      </Label>
                      <Input
                        id="display-order"
                        type="number"
                        min={0}
                        placeholder="0"
                        value={displayOrder}
                        onChange={(e) => setDisplayOrder(parseInt(e.target.value) || 0)}
                        className="bg-secondary/40 border-border"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl bg-secondary/20 border border-border/60">
                      <div>
                        <p className="text-sm font-medium">Activate on Mobile</p>
                        <p className="text-xs text-muted-foreground">
                          Directly serves in HomeResponse
                        </p>
                      </div>
                      <Switch
                        checked={isActive}
                        onCheckedChange={setIsActive}
                        className="data-[state=checked]:bg-primary"
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/50">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setImageUrl("");
                        setTitle("");
                        setLinkUrl("");
                      }}
                      disabled={saveMutation.isPending}
                    >
                      Clear
                    </Button>
                    <Button
                      onClick={handleSave}
                      disabled={saveMutation.isPending || !imageUrl}
                      className="btn-gradient min-w-[160px] gap-2"
                    >
                      {saveMutation.isPending ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" /> Publishing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" /> Publish Banner
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Active Banner Card */}
              {activeBanner && (
                <Card className="border-border/80 bg-card/40 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-semibold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        Currently Active on App
                      </CardTitle>
                      <span className="text-xs text-muted-foreground">
                        ID #{activeBanner.id}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="relative rounded-xl overflow-hidden border border-border aspect-[2.4/1] bg-secondary/30 group">
                      <img
                        src={activeBanner.imageUrl}
                        alt="Current active banner"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleSelectBanner(activeBanner)}
                          className="gap-1.5"
                        >
                          <Eye className="w-4 h-4" /> Load in Editor
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* TAB 2: BANNER LIBRARY */}
            <TabsContent value="history" className="space-y-4 m-0">
              <Card className="border-border bg-card/60 backdrop-blur-md">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">Banner History & Library</CardTitle>
                      <CardDescription>
                        Manage and switch between previously uploaded promotional banners.
                      </CardDescription>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => refetchAll()}
                      className="gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Refresh
                    </Button>
                  </div>
                </CardHeader>

                <CardContent>
                  {isLoadingAll ? (
                    <LoadingState
                      size="sm"
                      message="Loading Banners"
                      description="Fetching banner library..."
                    />
                  ) : allBanners.length === 0 ? (
                    <div className="py-12 text-center text-muted-foreground">
                      <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p className="text-sm">No banners uploaded yet.</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Upload your first banner using the Banner Upload tab.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {allBanners.map((banner) => (
                        <div
                          key={banner.id}
                          className="group p-3 rounded-xl border border-border/70 bg-secondary/20 hover:border-primary/50 transition-all flex flex-col justify-between gap-3"
                        >
                          <div className="relative rounded-lg overflow-hidden aspect-[2.4/1] bg-secondary/40 border border-border/50">
                            <img
                              src={banner.imageUrl}
                              alt={banner.title || "Banner"}
                              className="w-full h-full object-cover"
                            />
                            {banner.isActive && (
                              <Badge className="absolute top-2 left-2 bg-emerald-500 text-white text-[10px] px-2 py-0.5 shadow-md">
                                ACTIVE
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center justify-between text-xs">
                            <div className="truncate mr-2">
                              <p className="font-semibold text-foreground truncate">
                                {banner.title || "Untitled Banner"}
                              </p>
                              <p className="text-muted-foreground text-[11px]">
                                Order: {banner.displayOrder}
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleSelectBanner(banner)}
                                className="h-8 px-2 text-xs"
                              >
                                Edit
                              </Button>

                              <Switch
                                checked={banner.isActive}
                                onCheckedChange={(checked) =>
                                  toggleMutation.mutate({ id: banner.id, active: checked })
                                }
                                title="Toggle active status"
                              />

                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => {
                                  if (confirm("Delete this banner?")) {
                                    deleteMutation.mutate(banner.id);
                                  }
                                }}
                                className="h-8 w-8 text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* TAB 3: API PAYLOAD INSPECTOR */}
            <TabsContent value="api" className="space-y-4 m-0">
              <Card className="border-border bg-card/60 backdrop-blur-md">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Smartphone className="w-5 h-5 text-primary" />
                        Backend Endpoint: GET /api/v1/home
                      </CardTitle>
                      <CardDescription>
                        Direct JSON deserialization for mobile client @Serializable data class HomeResponse.
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => refetchHome()}
                        className="gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Refresh
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={copyJson}
                        className="gap-1.5"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? "Copied" : "Copy JSON"}
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="p-4 rounded-xl bg-black/80 font-mono text-xs text-emerald-400 overflow-x-auto max-h-[460px] border border-border/60 custom-scrollbar">
                    <pre>
                      {homeData
                        ? JSON.stringify(homeData, null, 2)
                        : JSON.stringify(
                            {
                              banner: previewBannerUrl,
                              categories: categories,
                            },
                            null,
                            2
                          )}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column: Interactive Mobile Mockup (5 cols on xl) */}
        <div className="xl:col-span-5 sticky top-6">
          <div className="flex items-center justify-between mb-3 px-2">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-primary" />
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Live Mobile App Preview
              </span>
            </div>
            <Badge variant="outline" className="text-[11px] gap-1 text-primary border-primary/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Real-time Sync
            </Badge>
          </div>

          {/* Smartphone Frame */}
          <div className="mx-auto w-[340px] h-[680px] bg-neutral-900 border-[8px] border-neutral-800 rounded-[48px] shadow-2xl overflow-hidden relative flex flex-col ring-1 ring-white/10">
            {/* Notch / Dynamic Island */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-5 w-28 bg-neutral-800 rounded-b-xl z-30 flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-neutral-950 mr-2" />
              <div className="w-2 h-2 rounded-full bg-neutral-900" />
            </div>

            {/* Status Bar */}
            <div className="pt-3 px-6 pb-2 flex items-center justify-between text-[11px] text-neutral-300 font-medium z-20">
              <span>9:41</span>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px]">5G</span>
                <div className="w-5 h-2.5 border border-neutral-400 rounded-sm p-0.5 flex items-center">
                  <div className="h-full w-full bg-emerald-500 rounded-2xs" />
                </div>
              </div>
            </div>

            {/* Fixkro App Header in Phone */}
            <div className="px-4 py-2 border-b border-neutral-800/80 bg-neutral-900/90 backdrop-blur-md z-10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-neutral-400 font-medium">Home Location</p>
                  <p className="text-xs font-bold text-white leading-tight">Dwarka, Sector 12</p>
                </div>
              </div>
              <div className="w-7 h-7 rounded-full bg-neutral-800 flex items-center justify-center text-neutral-300 relative">
                <Bell className="w-3.5 h-3.5" />
                <span className="w-1.5 h-1.5 rounded-full bg-primary absolute top-1 right-1" />
              </div>
            </div>

            {/* Mobile Scroll Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar px-4 py-3 space-y-4 bg-neutral-950 text-white">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <div className="w-full bg-neutral-900 border border-neutral-800 rounded-xl py-2 pl-9 pr-3 text-xs text-neutral-400">
                  Search &ldquo;AC service, electric...&rdquo;
                </div>
              </div>

              {/* LIVE HERO BANNER */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-semibold text-neutral-300">Offers & Specials</span>
                  <span className="text-[10px] text-primary flex items-center gap-0.5">
                    View all <ArrowRight className="w-2.5 h-2.5" />
                  </span>
                </div>

                <motion.div
                  key={previewBannerUrl}
                  initial={{ opacity: 0.8, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="relative rounded-2xl overflow-hidden aspect-[2.3/1] shadow-lg border border-neutral-800/80 group bg-neutral-900"
                >
                  <img
                    src={previewBannerUrl}
                    alt="Promotional Banner"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {title && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-3 flex flex-col justify-end">
                      <p className="text-xs font-bold text-white drop-shadow-md leading-tight line-clamp-1">
                        {title}
                      </p>
                      <p className="text-[10px] text-neutral-300 mt-0.5 flex items-center gap-1">
                        Book today <ArrowRight className="w-2.5 h-2.5" />
                      </p>
                    </div>
                  )}
                </motion.div>
              </div>

              {/* CATEGORIES GRID */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold text-neutral-300">
                    Services ({categories.length || 0})
                  </span>
                  <span className="text-[10px] text-neutral-400">HomeResponse</span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {(categories.length > 0
                    ? categories.slice(0, 8)
                    : [
                        { categoryId: 1, title: "AC Repair", image: "" },
                        { categoryId: 2, title: "Plumbing", image: "" },
                        { categoryId: 3, title: "Electrician", image: "" },
                        { categoryId: 4, title: "Cleaning", image: "" },
                      ]
                  ).map((cat, idx) => (
                    <div
                      key={cat.categoryId || idx}
                      className="flex flex-col items-center gap-1 p-2 rounded-xl bg-neutral-900/90 border border-neutral-800/60 hover:border-primary/40 transition-colors text-center"
                    >
                      <div className="w-9 h-9 rounded-xl bg-neutral-800/80 flex items-center justify-center overflow-hidden border border-neutral-700/50">
                        {cat.image ? (
                          <img
                            src={cat.image}
                            alt={cat.title}
                            className="w-6 h-6 object-contain"
                          />
                        ) : (
                          <Sparkles className="w-4 h-4 text-primary" />
                        )}
                      </div>
                      <span className="text-[10px] font-medium text-neutral-200 line-clamp-1">
                        {cat.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mini Promotional Card */}
              <div className="p-3 rounded-2xl bg-gradient-to-r from-primary/20 via-primary/10 to-transparent border border-primary/20 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white">Need emergency repair?</p>
                  <p className="text-[10px] text-neutral-300 mt-0.5">Technician arrives in 30 mins</p>
                </div>
                <div className="px-2.5 py-1 rounded-lg bg-primary text-primary-foreground text-[10px] font-semibold">
                  Call Now
                </div>
              </div>
            </div>

            {/* Bottom App Navigation Bar */}
            <div className="h-14 bg-neutral-900/95 border-t border-neutral-800/80 px-6 flex items-center justify-around text-neutral-400 z-10">
              <div className="flex flex-col items-center gap-0.5 text-primary">
                <Sparkles className="w-4 h-4" />
                <span className="text-[9px] font-bold">Home</span>
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <Layers className="w-4 h-4" />
                <span className="text-[9px]">Bookings</span>
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <ImageIcon className="w-4 h-4" />
                <span className="text-[9px]">Account</span>
              </div>
            </div>

            {/* Home Indicator Bar */}
            <div className="h-4 bg-neutral-900 flex items-center justify-center pb-1">
              <div className="w-24 h-1 bg-neutral-600 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
