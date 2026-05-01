import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { ImageIcon, FileVideo, Save, X } from "lucide-react";
import { Question, DemographicField, DemographicFieldOption } from "@/types/admin";

export function QuestionsTab() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [questionEdits, setQuestionEdits] = useState<Record<string, { label: string; choices: string[] }>>({});
  const [questionSaving, setQuestionSaving] = useState<Record<string, boolean>>({});
  const [mediaUploading, setMediaUploading] = useState<Record<string, boolean>>({});

  const [demoFields, setDemoFields] = useState<DemographicField[]>([]);
  const [demoEdits, setDemoEdits] = useState<Record<string, { label: string; options: DemographicFieldOption[] }>>({});
  const [demoSaving, setDemoSaving] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchQuestions();
    fetchDemoFields();
  }, []);

  const fetchQuestions = async () => {
    try {
      const res = await fetch("/api/admin/questions", { credentials: "include" });
      if (!res.ok) throw new Error();
      const data: Question[] = await res.json();
      setQuestions(data);
      const edits: Record<string, { label: string; choices: string[] }> = {};
      data.forEach(q => { edits[q.qId] = { label: q.label, choices: [...q.choices] }; });
      setQuestionEdits(edits);
    } catch {
      toast({ title: "Error", description: "Failed to load questions", variant: "destructive" });
    }
  };

  const fetchDemoFields = async () => {
    try {
      const res = await fetch("/api/admin/questions/demographic", { credentials: "include" });
      if (!res.ok) throw new Error();
      const data: DemographicField[] = await res.json();
      setDemoFields(data);
      const edits: Record<string, { label: string; options: DemographicFieldOption[] }> = {};
      data.forEach(f => { edits[f.fieldId] = { label: f.label, options: f.options.map(o => ({ ...o })) }; });
      setDemoEdits(edits);
    } catch {
      toast({ title: "Error", description: "Failed to load demographic fields", variant: "destructive" });
    }
  };

  const handleQuestionSave = async (qId: string) => {
    setQuestionSaving(prev => ({ ...prev, [qId]: true }));
    try {
      const res = await fetch(`/api/admin/questions/${qId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(questionEdits[qId]),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setQuestions(prev => prev.map(q => q.qId === qId ? data.question : q));
      toast({ title: "Saved", description: `Question ${qId} updated` });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Save failed", variant: "destructive" });
    } finally {
      setQuestionSaving(prev => ({ ...prev, [qId]: false }));
    }
  };

  const MAX_FILE_SIZE = 20 * 1024 * 1024;

  const handleMediaUpload = async (qId: string, file: File, type: "image" | "video") => {
    if (file.size > MAX_FILE_SIZE) {
      toast({ title: "File too large", description: "Maximum file size is 20 MB", variant: "destructive" });
      return;
    }
    setMediaUploading(prev => ({ ...prev, [`${qId}-${type}`]: true }));
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", type);
      const res = await fetch(`/api/admin/questions/${qId}/media`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setQuestions(prev => prev.map(q => q.qId === qId ? data.question : q));
      toast({ title: "Uploaded", description: `${type} updated for ${qId}` });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Upload failed", variant: "destructive" });
    } finally {
      setMediaUploading(prev => ({ ...prev, [`${qId}-${type}`]: false }));
    }
  };

  const handleRemoveMedia = async (qId: string, type: "image" | "video") => {
    try {
      const res = await fetch(`/api/admin/questions/${qId}/media`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ type }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setQuestions(prev => prev.map(q => q.qId === qId ? data.question : q));
      toast({ title: "Removed", description: `${type} removed from ${qId}` });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Remove failed", variant: "destructive" });
    }
  };

  const handleDemoSave = async (fieldId: string) => {
    setDemoSaving(prev => ({ ...prev, [fieldId]: true }));
    try {
      const res = await fetch(`/api/admin/questions/demographic/${fieldId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(demoEdits[fieldId]),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setDemoFields(prev => prev.map(f => f.fieldId === fieldId ? data.field : f));
      toast({ title: "Saved", description: `Field "${fieldId}" updated` });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Save failed", variant: "destructive" });
    } finally {
      setDemoSaving(prev => ({ ...prev, [fieldId]: false }));
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">

      {/* ── Scenario Questions ──────────────────────────────────────────────── */}
      <h2 className="text-lg font-semibold">Scenario Questions</h2>
      <div className="space-y-6">
        {questions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">Loading questions...</div>
        ) : questions.map((q) => (
          <Card key={q.qId}>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span>Question {q.order} <span className="text-muted-foreground font-normal">({q.qId})</span></span>
                <Button size="sm" onClick={() => handleQuestionSave(q.qId)} disabled={questionSaving[q.qId]}>
                  <Save className="mr-2 h-4 w-4" />
                  {questionSaving[q.qId] ? "Saving..." : "Save"}
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Question Text</Label>
                <textarea
                  className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm resize-y focus:outline-none focus:ring-2 focus:ring-ring"
                  value={questionEdits[q.qId]?.label ?? q.label}
                  onChange={e => setQuestionEdits(prev => ({ ...prev, [q.qId]: { ...prev[q.qId], label: e.target.value } }))}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Answer Choices</Label>
                <div className="flex flex-wrap gap-2">
                  {(questionEdits[q.qId]?.choices ?? q.choices).map((choice, ci) => (
                    <input
                      key={ci}
                      className="rounded-md border border-input bg-background px-3 py-1.5 text-sm w-32 focus:outline-none focus:ring-2 focus:ring-ring"
                      value={choice}
                      onChange={e => setQuestionEdits(prev => {
                        const choices = [...(prev[q.qId]?.choices ?? q.choices)];
                        choices[ci] = e.target.value;
                        return { ...prev, [q.qId]: { ...prev[q.qId], choices } };
                      })}
                    />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1"><ImageIcon className="h-3 w-3" /> Image</Label>
                  {q.image && (
                    <div className="relative w-fit">
                      <img src={q.image} alt={q.qId} className="h-28 rounded-md object-cover border" />
                      <button
                        onClick={() => handleRemoveMedia(q.qId, "image")}
                        className="absolute -top-2 -right-2 rounded-full bg-destructive text-destructive-foreground p-0.5 hover:opacity-80"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="inline-flex items-center gap-1 rounded-md border border-input bg-background px-3 py-1.5 text-xs hover:bg-accent transition-colors">
                      <ImageIcon className="h-3 w-3" />
                      {mediaUploading[`${q.qId}-image`] ? "Uploading..." : q.image ? "Replace Image" : "Upload Image"}
                    </span>
                    <input
                      type="file" accept=".png,.jpg,.jpeg" className="hidden"
                      disabled={mediaUploading[`${q.qId}-image`]}
                      onChange={e => { if (e.target.files?.[0]) handleMediaUpload(q.qId, e.target.files[0], "image"); e.target.value = ""; }}
                    />
                  </label>
                  <p className="text-xs text-muted-foreground">PNG or JPEG only · max 20 MB</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1"><FileVideo className="h-3 w-3" /> Video</Label>
                  {q.video && (
                    <div className="relative w-fit">
                      <video src={q.video} className="h-28 rounded-md border object-cover" muted />
                      <button
                        onClick={() => handleRemoveMedia(q.qId, "video")}
                        className="absolute -top-2 -right-2 rounded-full bg-destructive text-destructive-foreground p-0.5 hover:opacity-80"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="inline-flex items-center gap-1 rounded-md border border-input bg-background px-3 py-1.5 text-xs hover:bg-accent transition-colors">
                      <FileVideo className="h-3 w-3" />
                      {mediaUploading[`${q.qId}-video`] ? "Uploading..." : q.video ? "Replace Video" : "Upload Video"}
                    </span>
                    <input
                      type="file" accept=".mp4" className="hidden"
                      disabled={mediaUploading[`${q.qId}-video`]}
                      onChange={e => { if (e.target.files?.[0]) handleMediaUpload(q.qId, e.target.files[0], "video"); e.target.value = ""; }}
                    />
                  </label>
                  <p className="text-xs text-muted-foreground">MP4 only · max 20 MB</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Demographic Fields ──────────────────────────────────────────────── */}
      <h2 className="text-lg font-semibold pt-4 border-t">Demographic Form Fields</h2>
      <div className="space-y-4">
        {demoFields.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">Loading demographic fields...</div>
        ) : demoFields.map((f) => (
          <Card key={f.fieldId}>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="capitalize">{f.fieldId} <span className="text-muted-foreground font-normal text-xs">({f.type})</span></span>
                <Button size="sm" onClick={() => handleDemoSave(f.fieldId)} disabled={demoSaving[f.fieldId]}>
                  <Save className="mr-2 h-4 w-4" />
                  {demoSaving[f.fieldId] ? "Saving..." : "Save"}
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Field Label</Label>
                <input
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  value={demoEdits[f.fieldId]?.label ?? f.label}
                  onChange={e => setDemoEdits(prev => ({ ...prev, [f.fieldId]: { ...prev[f.fieldId], label: e.target.value } }))}
                />
              </div>
              {f.type === "select" && (demoEdits[f.fieldId]?.options ?? f.options).length > 0 && (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">
                    Option Display Names <span className="text-muted-foreground/60">(value is fixed)</span>
                  </Label>
                  <div className="space-y-2">
                    {(demoEdits[f.fieldId]?.options ?? f.options).map((opt, oi) => (
                      <div key={opt.value} className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground w-28 shrink-0 font-mono bg-muted px-2 py-1 rounded">{opt.value}</span>
                        <input
                          className="flex-1 rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                          value={opt.label}
                          onChange={e => setDemoEdits(prev => {
                            const options = [...(prev[f.fieldId]?.options ?? f.options)];
                            options[oi] = { ...options[oi], label: e.target.value };
                            return { ...prev, [f.fieldId]: { ...prev[f.fieldId], options } };
                          })}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

    </div>
  );
}
