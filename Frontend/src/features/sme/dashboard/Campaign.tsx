"use client"
import { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, ClipboardList, RefreshCcw, WifiOff, FileDown, CheckCircle2, Clock3, BadgeDollarSign, X, Trash2, Plus, UserPlus, Users } from "lucide-react";


import { toast } from "sonner";
import { EmptyStatePanel, SectionIntro, ChartSkeleton } from "@/src/components/StateBlock";
import { Button } from "@/src/components/layout/Button";
import { Skeleton } from "@/src/components/layout/skeleton";
import DashboardLayout from "@/src/components/layout/Navbar";
import { smeNav } from "@/src/config/data";
import { smeApi } from "@/src/lib/apiEndpoints";
import type { SmeCampaign, SmeMetricResult, SmeCreatorItem } from "@/src/features/sme/sme.types";

interface CampaignDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaign: SmeCampaign | null;
  onUpdated: () => void;
}

const CampaignDetailModal = ({ isOpen, onClose, campaign, onUpdated }: CampaignDetailModalProps) => {
  const [name, setName] = useState("");
  const [budget, setBudget] = useState("");
  const [status, setStatus] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [allCreators, setAllCreators] = useState<SmeCreatorItem[]>([]);
  const [isAddingCreator, setIsAddingCreator] = useState(false);

  // ROI Logging state
  const [isLoggingMetrics, setIsLoggingMetrics] = useState(false);
  const [totalClicks, setTotalClicks] = useState("");
  const [totalConversions, setTotalConversions] = useState("");
  const [estimatedRevenue, setEstimatedRevenue] = useState("");

  useEffect(() => {
    if (campaign) {
      setName(campaign.name);
      setBudget(campaign.budget?.toString() || "");
      setStatus(campaign.status);
    }
  }, [campaign]);

  useEffect(() => {
    if (isOpen) {
      void smeApi.creators({ limit: 100 }).then(res => {
        if (res.success) setAllCreators(res.data.items);
      });
    }
  }, [isOpen]);

  if (!isOpen || !campaign) return null;

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await smeApi.updateCampaign(campaign.id, {
        name,
        budget: Number(budget),
        status,
      });
      if (res.success) {
        toast.success("Campaign updated");
        onUpdated();
        onClose();
      }
    } catch {
      toast.error("Failed to update campaign");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddCreator = async (creatorProfileId: string) => {
    try {
      const res = await smeApi.addCreator(campaign.id, creatorProfileId);
      if (res.success) {
        toast.success("Creator added to campaign");
        onUpdated();
      }
    } catch {
      toast.error("Failed to add creator");
    }
  };

  const handleRemoveCreator = async (creatorId: string) => {
    try {
      const res = await smeApi.removeCreator(campaign.id, creatorId);
      if (res.success) {
        toast.success("Creator removed from campaign");
        onUpdated();
      }
    } catch {
      toast.error("Failed to remove creator");
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this campaign? This action is permanent.")) return;
    setIsDeleting(true);
    try {
      const res = await smeApi.deleteCampaign(campaign.id);
      if (res.success) {
        toast.success("Campaign deleted");
        onUpdated();
        onClose();
      }
    } catch {
      toast.error("Failed to delete campaign");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleLogMetrics = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await smeApi.postMetrics(campaign.id, {
        totalClicks: Number(totalClicks),
        totalConversions: Number(totalConversions),
        estimatedRevenue: Number(estimatedRevenue),
      });
      if (res.success) {
        toast.success("Metrics logged successfully");
        setIsLoggingMetrics(false);
        onUpdated();
      }
    } catch {
      toast.error("Failed to log metrics");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
        <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-card border border-border/40 rounded-3xl p-6 max-w-4xl w-full max-h-[90vh] overflow-auto shadow-2xl">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-foreground font-display">Campaign Settings</h2>
            <button onClick={onClose} className="h-10 w-10 rounded-2xl bg-muted/50 flex items-center justify-center hover:bg-muted transition-colors"><X className="h-5 w-5 text-muted-foreground" /></button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <form onSubmit={handleUpdate} className="space-y-6">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Details</h3>
              <div className="space-y-4">
                <label className="grid gap-2 text-xs font-semibold text-muted-foreground">
                  Campaign Name
                  <input value={name} onChange={(e) => setName(e.target.value)} className="rounded-2xl border border-border/50 bg-background/50 px-4 py-3 text-sm text-foreground focus:border-primary/50 outline-none transition-colors" required />
                </label>
                <label className="grid gap-2 text-xs font-semibold text-muted-foreground">
                  Budget (₦)
                  <input value={budget} onChange={(e) => setBudget(e.target.value)} className="rounded-2xl border border-border/50 bg-background/50 px-4 py-3 text-sm text-foreground focus:border-primary/50 outline-none transition-colors" required />
                </label>
                <label className="grid gap-2 text-xs font-semibold text-muted-foreground">
                  Status
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-2xl border border-border/50 bg-background/50 px-4 py-3 text-sm text-foreground focus:border-primary/50 outline-none transition-colors">
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>
                </label>
              </div>
              <Button type="submit" disabled={isSaving} className="w-full h-12 rounded-2xl">
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </form>

            <div className="space-y-6 border-t lg:border-t-0 lg:border-l border-border/20 lg:pl-8 pt-8 lg:pt-0">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Creators ({campaign.creators?.length || 0})</h3>
                <Button variant="outline" size="sm" onClick={() => setIsAddingCreator(!isAddingCreator)} className="rounded-xl">
                  {isAddingCreator ? "Close" : <><Plus className="h-3.5 w-3.5 mr-2" />Add Creator</>}
                </Button>
              </div>

              {isAddingCreator && (
                <div className="bg-muted/20 border border-border/40 rounded-2xl p-4 space-y-3">
                  <p className="text-[10px] text-muted-foreground mb-2">Select a creator to add to this campaign</p>
                  <div className="max-h-40 overflow-auto space-y-2">
                    {allCreators.filter(c => !campaign.creators?.some(cc => cc.creator_user_id === c.user.id)).map(c => (
                      <div key={c.user.id} className="flex items-center justify-between bg-background/40 p-2 rounded-xl border border-border/20">
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-lg bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">{c.user.display_name?.[0] || "?"}</div>
                          <span className="text-xs font-medium">{c.user.display_name || c.user.email}</span>
                        </div>
                        <button onClick={() => handleAddCreator(c.user.id)} className="text-primary hover:text-primary/80"><UserPlus className="h-4 w-4" /></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3 max-h-80 overflow-auto pr-2">
                {campaign.creators?.length ? (
                  campaign.creators.map(c => {
                    const detail = allCreators.find(ac => ac.user.id === c.creator_user_id);
                    return (
                      <div key={c.id} className="flex items-center justify-between bg-muted/20 p-3 rounded-2xl border border-border/40">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                            {detail?.user.display_name?.[0] || "C"}
                          </div>
                          <div>
                            <div className="text-sm font-semibold">{detail?.user.display_name || "Assigned Creator"}</div>
                            <div className="text-[10px] text-muted-foreground uppercase">{c.status}</div>
                          </div>
                        </div>
                        <button onClick={() => handleRemoveCreator(c.id)} className="text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-8 text-center border-2 border-dashed border-border/40 rounded-3xl">
                    <Users className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">No creators assigned to this campaign yet.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6 lg:col-span-2 border-t border-border/20 pt-8">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Campaign ROI & Metrics</h3>
                <Button variant="outline" size="sm" onClick={() => setIsLoggingMetrics(!isLoggingMetrics)} className="rounded-xl">
                  {isLoggingMetrics ? "Cancel" : <><Activity className="h-3.5 w-3.5 mr-2" />Log Results</>}
                </Button>
              </div>

              {isLoggingMetrics ? (
                <form onSubmit={handleLogMetrics} className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-primary/5 border border-primary/20 p-6 rounded-3xl">
                  <label className="grid gap-2 text-[11px] font-semibold text-muted-foreground">
                    Total Clicks
                    <input type="number" value={totalClicks} onChange={(e) => setTotalClicks(e.target.value)} className="rounded-xl border border-border/50 bg-background/50 px-4 py-2 text-sm" placeholder="0" />
                  </label>
                  <label className="grid gap-2 text-[11px] font-semibold text-muted-foreground">
                    Conversions
                    <input type="number" value={totalConversions} onChange={(e) => setTotalConversions(e.target.value)} className="rounded-xl border border-border/50 bg-background/50 px-4 py-2 text-sm" placeholder="0" />
                  </label>
                  <label className="grid gap-2 text-[11px] font-semibold text-muted-foreground">
                    Revenue (₦)
                    <input type="number" value={estimatedRevenue} onChange={(e) => setEstimatedRevenue(e.target.value)} className="rounded-xl border border-border/50 bg-background/50 px-4 py-2 text-sm" placeholder="0" />
                  </label>
                  <div className="md:col-span-3">
                    <Button type="submit" disabled={isSaving} className="w-full rounded-2xl">Submit Metrics</Button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-muted/20 border border-border/40">
                    <p className="text-[10px] text-muted-foreground uppercase mb-1">Clicks</p>
                    <p className="text-xl font-bold">{campaign.metrics?.totalClicks || 0}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-muted/20 border border-border/40">
                    <p className="text-[10px] text-muted-foreground uppercase mb-1">Conversions</p>
                    <p className="text-xl font-bold">{campaign.metrics?.totalConversions || 0}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-muted/20 border border-border/40">
                    <p className="text-[10px] text-muted-foreground uppercase mb-1">Revenue</p>
                    <p className="text-xl font-bold text-primary">₦{campaign.metrics?.estimatedRevenue?.toLocaleString() || 0}</p>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-border/10">
                <Button
                  variant="destructive"
                  disabled={isDeleting || campaign.status !== 'draft'}
                  onClick={handleDelete}
                  className="w-full md:w-auto rounded-xl opacity-50 hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4 mr-2" /> Delete Campaign
                </Button>
                {campaign.status !== 'draft' && <p className="mt-2 text-[10px] text-muted-foreground text-center md:text-left">Only draft campaigns can be deleted.</p>}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

type CampaignRow =
  | SmeCampaign
  | {
    creator: string;
    brand: string;
    status: string;
    value: string;
  };


const CampaignsBoard = () => {
  const [campaigns, setCampaigns] = useState<SmeCampaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<SmeCampaign | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [metrics, setMetrics] = useState<SmeMetricResult | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newCampaignName, setNewCampaignName] = useState("");
  const [newCampaignGoal, setNewCampaignGoal] = useState<"brand_awareness" | "engagement" | "sales">("brand_awareness");
  const [newCampaignBudget, setNewCampaignBudget] = useState("1000000");
  const [newCampaignStart, setNewCampaignStart] = useState("");
  const [newCampaignEnd, setNewCampaignEnd] = useState("");
  const [creating, setCreating] = useState(false);

  const loadCampaigns = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await smeApi.listCampaigns();
      if (res.success && Array.isArray(res.data)) {
        setCampaigns(res.data);
        return;
      }
      setError('Failed to load campaign list.');
    } catch {
      setError('Unable to fetch campaigns.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      await loadCampaigns();
    };
    void init();
  }, []);

  const loadCampaignMetrics = async (campaign: SmeCampaign) => {
    setMetrics(null);
    try {
      const res = await smeApi.getMetrics(campaign.id);
      if (res.success) setMetrics(res.data);
      else setError('Failed to load campaign metrics.');
    } catch {
      setError('Unable to fetch campaign metrics.');
    }
  };

  const handleCreateCampaign = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreating(true);
    setError(null);

    try {
      const budgetValue = Number(newCampaignBudget.replace(/[^0-9]/g, "")) || 1000000;
      const res = await smeApi.createCampaign({
        name: newCampaignName || `Campaign ${Date.now()}`,
        goal: newCampaignGoal,
        budget: budgetValue,
        startDate: newCampaignStart || new Date().toISOString(),
        endDate: newCampaignEnd || new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString(),
      });

      if (res.success && res.data) {
        setCampaigns((prev) => [res.data, ...prev]);
        setNewCampaignName("");
        setNewCampaignBudget("1000000");
        setNewCampaignStart("");
        setNewCampaignEnd("");
        toast.success("Campaign created", { description: `${res.data.name} has been added to your campaign list.` });
      } else {
        setError('Unable to create campaign.');
      }
    } catch {
      setError('Unable to create campaign.');
    } finally {
      setCreating(false);
    }
  };

  const groupedCampaigns = {
    Draft: campaigns.filter((c) => /draft/i.test(c.status) || !c.status),
    Active: campaigns.filter((c) => /active|live/i.test(c.status)),
    Completed: campaigns.filter((c) => /completed|done/i.test(c.status)),
  };

  const handleEditCampaign = (campaign: SmeCampaign) => {
    setSelectedCampaign(campaign);
    setIsDetailOpen(true);
    void loadCampaignMetrics(campaign);
  };


  return (
    <DashboardLayout navConfig={smeNav}>
      <div className="flex min-h-screen bg-background bg-mesh">

        <main className="flex-1 overflow-auto p-4 pb-24 md:p-6 md:pb-6">
          <div className="mx-auto flex max-w-6xl flex-col gap-6">
            <div className="space-y-4">
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="text-3xl font-semibold text-foreground font-display">Campaigns</h1>
                  <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                    Campaign workspace: Set View and Manage Campaigns
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="outline" size="sm" onClick={loadCampaigns}>
                    <RefreshCcw className="h-4 w-4" /> Refresh
                  </Button>
                  {isLoading && <span className="text-xs text-muted-foreground">Syncing campaigns…</span>}
                  {error && <span className="text-xs text-destructive">{error}</span>}
                </div>
              </div>

              <form onSubmit={handleCreateCampaign} className="grid gap-3 rounded-3xl border border-border/60 bg-card/70 p-4 md:grid-cols-[1fr_auto]">
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="grid gap-1 text-[11px] text-muted-foreground">
                    Campaign name
                    <input value={newCampaignName} onChange={(e) => setNewCampaignName(e.target.value)} placeholder="New campaign title" className="rounded-2xl border border-border/50 bg-background/70 px-3 py-2 text-sm text-foreground" required />
                  </label>
                  <label className="grid gap-1 text-[11px] text-muted-foreground">
                    Budget
                    <input value={newCampaignBudget} onChange={(e) => setNewCampaignBudget(e.target.value)} placeholder="1000000" className="rounded-2xl border border-border/50 bg-background/70 px-3 py-2 text-sm text-foreground" required />
                  </label>
                  <label className="grid gap-1 text-[11px] text-muted-foreground">
                    Goal
                    <select value={newCampaignGoal} onChange={(e) => setNewCampaignGoal(e.target.value as typeof newCampaignGoal)} className="rounded-2xl border border-border/50 bg-background/70 px-3 py-2 text-sm text-foreground" required>
                      <option value="brand_awareness">Brand Awareness</option>
                      <option value="engagement">Engagement</option>
                      <option value="sales">Sales</option>
                    </select>
                  </label>
                  <div className="grid gap-3 md:grid-cols-2">
                    <label className="grid gap-1 text-[11px] text-muted-foreground">
                      Start date
                      <input type="date" value={newCampaignStart} onChange={(e) => setNewCampaignStart(e.target.value)} className="rounded-2xl border border-border/50 bg-background/70 px-3 py-2 text-sm text-foreground" />
                    </label>
                    <label className="grid gap-1 text-[11px] text-muted-foreground">
                      End date
                      <input type="date" value={newCampaignEnd} onChange={(e) => setNewCampaignEnd(e.target.value)} className="rounded-2xl border border-border/50 bg-background/70 px-3 py-2 text-sm text-foreground" />
                    </label>
                  </div>
                </div>
                <div className="flex items-end justify-end">
                  <Button type="submit" disabled={creating} className="w-full md:w-auto">
                    {creating ? "Creating…" : "Create campaign"}
                  </Button>
                </div>
              </form>
            </div>

            {/* <section className="space-y-4">
              <SectionIntro title="Loading structure" description="Use these placeholders while campaign metrics, status rows, and payout charts are syncing." />
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <ChartSkeleton title="Campaign pipeline loading" />
                <ChartSkeleton title="Payout performance loading" />
              </div>
            </section> */}

            <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              {Object.entries(groupedCampaigns).map(([column, items]) => (
                <div key={column} className="bento-card space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-foreground font-display">{column}</h2>
                    <span className="rounded-full border border-border/60 bg-muted/20 px-3 py-1 text-[10px] text-muted-foreground">{items.length} items</span>
                  </div>
                  <div className="space-y-3 max-h-[60vh] overflow-y-auto scrollbar-hide">
                    {isLoading ? (
                      Array(2).fill(null).map((_, i) => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)
                    ) : items.length === 0 ? (
                      <div className="rounded-2xl border border-border/60 bg-muted/20 p-6 text-center text-xs text-muted-foreground">
                        No {column.toLowerCase()} campaigns yet.
                      </div>
                    ) : items.map((item: SmeCampaign) => {
                      return (
                        <div key={item.id} className="rounded-2xl border border-border/60 bg-muted/20 p-4 hover:border-primary/40 cursor-pointer transition-colors" onClick={() => handleEditCampaign(item)}>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="text-sm font-semibold text-foreground">{item.name}</div>
                              <div className="mt-1 text-xs text-muted-foreground">{item.goal ?? 'Campaign objective'}</div>
                            </div>
                            <div className="text-sm font-semibold text-primary">₦{item.budget ?? 'N/A'}</div>
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <span className="text-[10px] text-muted-foreground capitalize">{item.status ?? 'Draft'}</span>
                            <div className="flex items-center gap-2">
                              <div className="text-[10px] font-bold text-muted-foreground">{item.creators?.length || 0} Creators</div>
                              {column === "Completed" ? <Button variant="outline" size="sm"><FileDown className="h-3.5 w-3.5" />Report</Button> : null}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </section>
          </div>

          <CampaignDetailModal
            isOpen={isDetailOpen}
            onClose={() => setIsDetailOpen(false)}
            campaign={selectedCampaign}
            onUpdated={loadCampaigns}
          />

        </main>
      </div>
    </DashboardLayout>
  );
};

export default CampaignsBoard;