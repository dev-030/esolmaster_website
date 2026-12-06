/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useMemo } from "react";
import * as Icons from "lucide-react";
import { useCreateBadgeMutation } from "@/api/badge";
import { BadgeConditionType } from "@/api/badge/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { SectionHeading } from "@/webcomponents/reusable";
import { adminBtnPrimary, adminBtnSecondary, adminCard, adminCardHeader, adminCardTitle } from "../ui";

const conditionTypes: BadgeConditionType[] = [
  "COMPLETE_TASKS_WITHIN_DAYS",
  "SCORE_PERCENTAGE",
  "CONSECUTIVE_SCORE_PERCENTAGE",
  "SCORE_PERCENTAGE_IN_TASKS_WITHIN_DAYS",
  "XP_WITHIN_TIME",
  "STREAK_DAYS",
  "ATTEMPT_COUNT",
];

const conditionLabels: Record<BadgeConditionType, string> = {
  COMPLETE_TASKS_WITHIN_DAYS: "Finishing activities in a set time",
  SCORE_PERCENTAGE: "Reaching a score",
  CONSECUTIVE_SCORE_PERCENTAGE: "Reaching a score several times in a row",
  SCORE_PERCENTAGE_IN_TASKS_WITHIN_DAYS: "Reaching a score on several activities in a set time",
  XP_WITHIN_TIME: "Earning XP in a set time",
  STREAK_DAYS: "Practising several days in a row",
  ATTEMPT_COUNT: "Number of attempts",
};

const fieldLabels: Record<string, string> = {
  minPercentage: "Lowest score (%)",
  consecutiveTasks: "Activities in a row",
  targetTasks: "Number of activities",
  withinDays: "Within (days)",
  targetXp: "XP to earn",
  targetDays: "Days in a row",
  targetAttempts: "Number of attempts",
};

// Get all icon names from lucide-react
const getAllIconNames = () => {
  return Object.keys(Icons).filter(
    (key) =>
      key !== "createLucideIcon" &&
      key !== "default" &&
      /^[A-Z]/.test(key) &&
      !key.endsWith("Icon") &&
      !key.startsWith("Lucide") &&
      ["function", "object"].includes(typeof (Icons as any)[key]),
  );
};

// Popular icons grouped by category
const iconCategories = {
  Gaming: [
    "Trophy",
    "Award",
    "Medal",
    "Crown",
    "Star",
    "Gem",
    "Gamepad2",
    "Swords",
  ],
  Achievement: [
    "BadgeCheck",
    "Verified",
    "CheckCircle",
    "Target",
    "Flag",
    "Ribbon",
  ],
  Progress: ["Flame", "Rocket", "TrendingUp", "Zap", "Brain", "Lightbulb"],
  Social: ["Users", "Heart", "ThumbsUp", "Share2", "Award"],
};

export const AdminBadge = () => {
  const createBadgeMutation = useCreateBadgeMutation();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [iconName, setIconName] = useState("Trophy");
  const [searchTerm, setSearchTerm] = useState("");
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [conditionType, setConditionType] =
    useState<BadgeConditionType>("SCORE_PERCENTAGE");
  const [activeTab, setActiveTab] = useState("popular");

  const [config, setConfig] = useState<Record<string, number>>({
    minPercentage: 80,
  });

  const allIcons = useMemo(() => getAllIconNames(), []);

  const filteredIcons = useMemo(() => {
    if (!searchTerm) return [];
    return allIcons.filter((icon) =>
      icon.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [searchTerm, allIcons]);

  const SelectedIcon = (Icons as any)[iconName] || Icons.Trophy;

  const updateConditionType = (type: BadgeConditionType) => {
    setConditionType(type);

    const configMap = {
      COMPLETE_TASKS_WITHIN_DAYS: { targetTasks: 10, withinDays: 7 },
      SCORE_PERCENTAGE: { minPercentage: 80 },
      CONSECUTIVE_SCORE_PERCENTAGE: { minPercentage: 80, consecutiveTasks: 5 },
      SCORE_PERCENTAGE_IN_TASKS_WITHIN_DAYS: {
        minPercentage: 80,
        targetTasks: 10,
        withinDays: 30,
      },
      XP_WITHIN_TIME: { targetXp: 500, withinDays: 7 },
      STREAK_DAYS: { targetDays: 7 },
      ATTEMPT_COUNT: { targetAttempts: 20 },
    };

    setConfig(configMap[type] || { minPercentage: 80 });
  };

  const handleConfigChange = (key: string, value: string) => {
    setConfig((prev) => ({
      ...prev,
      [key]: Number(value),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await createBadgeMutation.mutateAsync({
        name,
        description,
        iconName,
        conditionType,
        conditionConfig: config,
        isActive: true,
      });

      toast.success("Badge created");

      // Reset form
      setName("");
      setDescription("");
      setIconName("Trophy");
      setConditionType("SCORE_PERCENTAGE");
      setConfig({ minPercentage: 80 });
    } catch (error) {
      toast.error("Couldn't create the badge. Try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <SectionHeading heading="Badges" subheading="Create a badge learners earn when they reach a goal" />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className={adminCard}>
          <section className="space-y-4 border-b border-shell-border p-5">
            <h2 className={adminCardTitle}>Details</h2>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="For example: Reading star"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">What learners do to earn it</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="For example: Score 80% or more on a reading activity"
                rows={3}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Icon</Label>
              <Dialog open={iconPickerOpen} onOpenChange={setIconPickerOpen}>
                <DialogTrigger
                  className="inline-flex items-center justify-start whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground w-full gap-2 h-auto py-3 px-4"
                >
                  <SelectedIcon className="h-5 w-5" />
                  <span>{iconName}</span>
                  <span className="ml-auto text-muted-foreground">
                    Change
                  </span>
                </DialogTrigger>
                <DialogContent className=" max-h-[80vh] min-w-md">
                  <DialogHeader>
                    <DialogTitle>Choose an icon</DialogTitle>
                  </DialogHeader>

                  <div className="space-y-4">
                    <Input
                      placeholder="Search icons"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full"
                    />

                    {searchTerm ? (
                      <ScrollArea className="h-[60vh]">
                        <div className="grid grid-cols-6 gap-2">
                          {filteredIcons.slice(0, 100).map((icon) => {
                            const IconComponent = (Icons as any)[icon];
                            return (
                              <Button
                                key={icon}
                                variant={
                                  iconName === icon ? "default" : "outline"
                                }
                                className="h-auto flex-col gap-1 p-3"
                                onClick={() => {
                                  setIconName(icon);
                                  setIconPickerOpen(false);
                                  setSearchTerm("");
                                }}
                              >
                                <IconComponent className="h-6 w-6" />
                                <span className="text-xs truncate w-full">
                                  {icon}
                                </span>
                              </Button>
                            );
                          })}
                        </div>
                        {filteredIcons.length === 0 && (
                          <div className="text-center py-8 text-muted-foreground">
                            No icons match
                          </div>
                        )}
                      </ScrollArea>
                    ) : (
                      <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsList className="grid w-full grid-cols-4">
                          <TabsTrigger value="popular">Popular</TabsTrigger>
                          <TabsTrigger value="gaming">Gaming</TabsTrigger>
                          <TabsTrigger value="achievement">
                            Achievement
                          </TabsTrigger>
                          <TabsTrigger value="progress">Progress</TabsTrigger>
                        </TabsList>

                        {Object.entries(iconCategories).map(
                          ([category, icons]) => (
                            <TabsContent
                              key={category}
                              value={category.toLowerCase()}
                              className="mt-4"
                            >
                              <ScrollArea className="h-[50vh]">
                                <div className="grid grid-cols-6 gap-2">
                                  {icons.map((icon) => {
                                    const IconComponent = (Icons as any)[icon];
                                    return (
                                      <Button
                                        key={icon}
                                        variant={
                                          iconName === icon
                                            ? "default"
                                            : "outline"
                                        }
                                        className="h-auto flex-col gap-1 p-3"
                                        onClick={() => {
                                          setIconName(icon);
                                          setIconPickerOpen(false);
                                        }}
                                      >
                                        <IconComponent className="h-6 w-6" />
                                        <span className="text-xs truncate w-full">
                                          {icon}
                                        </span>
                                      </Button>
                                    );
                                  })}
                                </div>
                              </ScrollArea>
                            </TabsContent>
                          ),
                        )}
                      </Tabs>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
              <p className="text-xs text-muted-foreground">
                {allIcons.length}+ icons to choose from.
              </p>
            </div>
          </section>

          <section className="space-y-4 p-5">
            <h2 className={adminCardTitle}>How it&apos;s earned</h2>
            <div className="space-y-2">
              <Label>Earned for</Label>
              <Select
                items={conditionTypes.map((type) => ({ value: type, label: conditionLabels[type] }))}
                value={conditionType}
                onValueChange={(value) =>
                  updateConditionType(value as BadgeConditionType)
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {conditionTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {conditionLabels[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              {Object.entries(config).map(([key, value]) => (
                <div key={key} className="space-y-1">
                  <Label htmlFor={`cfg-${key}`} className="text-sm">
                    {fieldLabels[key] ?? key}
                  </Label>
                  <Input
                    id={`cfg-${key}`}
                    type="number"
                    min={1}
                    value={value}
                    onChange={(e) => handleConfigChange(key, e.target.value)}
                    required
                  />
                </div>
              ))}
            </div>
          </section>

          <div className="flex justify-end gap-2 border-t border-shell-border px-5 py-3">
            <button
              type="button"
              className={adminBtnSecondary}
              onClick={() => {
                setName("");
                setDescription("");
                setIconName("Trophy");
                setConditionType("SCORE_PERCENTAGE");
                setConfig({ minPercentage: 80 });
              }}
            >
              Clear form
            </button>
            <button type="submit" disabled={createBadgeMutation.isPending} className={adminBtnPrimary}>
              {createBadgeMutation.isPending ? "Creating…" : "Create badge"}
            </button>
          </div>
        </div>

        <aside className={`${adminCard} lg:sticky lg:top-20`} aria-label="Badge preview">
          <div className={adminCardHeader}>
            <h2 className={adminCardTitle}>Preview</h2>
          </div>
          <div className="flex flex-col items-center px-5 py-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-shell-accent text-primary">
              <SelectedIcon size={32} strokeWidth={1.5} />
            </span>
            <p className="mt-4 text-[0.9375rem] font-medium text-shell-ink">{name || "Badge name"}</p>
            <p className="mt-1 text-sm text-shell-muted">{description || "What learners do to earn it"}</p>
            <span className="mt-3 inline-flex h-6 items-center rounded-md border border-shell-border px-2 text-xs font-medium text-shell-secondary">
              {conditionLabels[conditionType]}
            </span>
          </div>
        </aside>
      </div>
    </form>
  );
};
