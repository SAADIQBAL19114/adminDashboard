import { useMemo, useEffect, useState } from "react";
import Cookies from "js-cookie";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DemographicData } from "@/types/survey";
import { toast } from "@/hooks/use-toast";
import { ArrowRight } from "lucide-react";

countries.registerLocale(en);

// Optional cookie helpers
const setCookie = (key: string, value: any, options?: Cookies.CookieAttributes) => {
  try { Cookies.set(key, JSON.stringify(value), options); } catch { }
};
const getCookie = (key: string) => {
  try {
    const raw = Cookies.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
const removeCookie = (key: string) => Cookies.remove(key);

interface DemographicFormProps {
  data: DemographicData;
  onChange: (field: keyof DemographicData, value: string) => void;
  onNext: () => void;
}

const CONSENT_COOKIE = "cookie_consent"; // values: "all" | "essential" | legacy "yes" | "no"
const EXTERNAL_MEDIA_COOKIE = "external_media"; // "yes" | "no"
const DATA_COOKIE = "demographicData";

type ErrorMap = Partial<Record<keyof DemographicData, string>>;

// Static fallback field config (used until API responds)
const STATIC_FIELDS: Record<string, { label: string; options: { value: string; label: string }[] }> = {
  email:     { label: 'Email Address',      options: [] },
  residence: { label: 'Country of Residence', options: [] },
  origin:    { label: 'Country of Origin',  options: [] },
  gender:    { label: 'Gender',             options: [{ value:'male',label:'Male'},{value:'female',label:'Female'},{value:'non-binary',label:'Non-binary'},{value:'prefer-not-to-say',label:'Prefer not to say'}] },
  age:       { label: 'Age',                options: [{ value:'18-24',label:'18-24'},{value:'25-34',label:'25-34'},{value:'35-44',label:'35-44'},{value:'45-54',label:'45-54'},{value:'55-64',label:'55-64'},{value:'65+',label:'65+'}] },
  education: { label: 'Education Level',    options: [{ value:'elementary-school',label:'Elementary School'},{value:'high-school',label:'High School'},{value:'diploma-degree',label:'Diploma Degree'},{value:'bachelors',label:"Bachelor's Degree"},{value:'masters',label:"Master's Degree"},{value:'doctorate',label:'Doctorate'},{value:'higher-than-phd',label:'Higher than PhD'},{value:'other',label:'Other'}] },
  marital:   { label: 'Marital Status',     options: [{ value:'single',label:'Single'},{value:'married',label:'Married'},{value:'committed',label:'Committed'},{value:'divorced',label:'Divorced'},{value:'widowed',label:'Widowed'}] },
  children:  { label: 'Children',           options: [{ value:'none',label:'None'},{value:'1',label:'1'},{value:'2',label:'2'},{value:'3+',label:'3+'}] },
  employed:  { label: 'Employment Status',  options: [{ value:'employed',label:'Employed'},{value:'unemployed',label:'Unemployed'},{value:'student',label:'Student'},{value:'retired',label:'Retired'}] },
  license:   { label: "Driver's License",   options: [{ value:'yes',label:'Yes'},{value:'no',label:'No'}] },
};

export function DemographicForm({ data, onChange, onNext }: DemographicFormProps) {
  const [fieldConfig, setFieldConfig] = useState(STATIC_FIELDS);
  const [showConsent, setShowConsent] = useState(false);
  const [hasConsent, setHasConsent] = useState(false);
  const [errors, setErrors] = useState<ErrorMap>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [externalMedia, setExternalMedia] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [privacyChoice, setPrivacyChoice] = useState<string | null>(null);

  const countryOptions = useMemo(() => {
    const names = countries.getNames("en", { select: "official" }) as Record<string, string>;
    return Object.entries(names)
      .map(([code, name]) => ({ code, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  useEffect(() => {
    const consent = Cookies.get(CONSENT_COOKIE);
    if (!consent) {
      setShowConsent(true);
    } else {
      const granted = consent === "all" || consent === "essential" || consent === "yes"; // legacy yes
      setHasConsent(granted);
      setShowConsent(false);
      const ext = Cookies.get(EXTERNAL_MEDIA_COOKIE);
      setExternalMedia(ext === "yes" || consent === "all");
      if (granted) {
        const saved = getCookie(DATA_COOKIE);
        if (saved && typeof saved === "object") {
          (Object.keys(saved) as (keyof DemographicData)[]).forEach(k => {
            if (typeof saved[k] === "string") onChange(k, saved[k]);
          });
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (hasConsent) setCookie(DATA_COOKIE, data, { expires: 30 });
  }, [data, hasConsent]);

  useEffect(() => {
    fetch('/api/demographic-fields')
      .then(r => r.ok ? r.json() : null)
      .then((fields: any[]) => {
        if (!Array.isArray(fields)) return;
        const config = { ...STATIC_FIELDS };
        fields.forEach(f => {
          if (config[f.fieldId]) {
            config[f.fieldId] = {
              label: f.label,
              options: f.options?.length ? f.options : config[f.fieldId].options,
            };
          }
        });
        setFieldConfig(config);
      })
      .catch(() => {});
  }, []);

  // disable submit until every required field has a non-empty value
  const isComplete = useMemo(() => {
    return (Object.keys(data) as (keyof DemographicData)[]).every(
      (field) => typeof data[field] === "string" && data[field].trim() !== ""
    );
  }, [data]);

  const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

  const validate = (): ErrorMap => {
    const map: ErrorMap = {};
    (Object.keys(data) as (keyof DemographicData)[]).forEach(field => {
      const value = data[field]?.trim();
      if (!value) {
        map[field] = "This field is required.";
      } else if (field === "email" && !validEmail(value)) {
        map[field] = "Please enter a valid email address.";
      }
    });
    return map;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedOnce(true);
    const nextErrors = validate();
    // If local validation failed, show errors immediately
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    // Check email duplication against server before continuing
    try {
      const resp = await fetch("/api/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email }),
        credentials: "include",
      });
      // If server returns invalid format or other error, merge message
      if (!resp.ok) {
        const payload = await resp.json().catch(() => null);
        const serverMsg = payload?.message;
        if (serverMsg) {
          setErrors({ email: serverMsg });
          return;
        }
      } else {
        const payload = await resp.json();
        if (payload.exists) {
          toast({
            title: "Duplicate email",
            description: "Email already submitted. Try another address.",
            variant: "destructive",
            className: "bg-red-700 border-red-800 text-white text-base dark:bg-red-900 dark:border-red-950",
          });
          return;
        }
      }
    } catch (err) {
      // Network or unexpected error: keep user on form, show generic message
      setErrors({ email: "Could not verify email. Please try again." });
      return;
    }
    // No duplication detected, proceed
    setErrors({});
    onNext();
  };

  const handleFieldChange = (field: keyof DemographicData, value: string) => {
    onChange(field, value);
    if (submittedOnce && errors[field]) {
      setErrors(prev => {
        const copy = { ...prev };
        delete copy[field];
        if (field === "email" && value.trim() && !validEmail(value)) {
          copy[field] = "Please enter a valid email address.";
        }
        return copy;
      });
    }
  };

  const acceptAll = () => {
    Cookies.set(CONSENT_COOKIE, "all", { expires: 30 });
    Cookies.set(EXTERNAL_MEDIA_COOKIE, "yes", { expires: 30 });
    setExternalMedia(true);
    setHasConsent(true);
    setShowConsent(false);
    setCookie(DATA_COOKIE, data, { expires: 30 });
  };

  const acceptEssentialOnly = () => {
    Cookies.set(CONSENT_COOKIE, "essential", { expires: 30 });
    Cookies.set(EXTERNAL_MEDIA_COOKIE, "no", { expires: 30 });
    setExternalMedia(false);
    setHasConsent(true); // essential allows saving form progress
    setShowConsent(false);
    setCookie(DATA_COOKIE, data, { expires: 30 });
  };

  const savePreferences = () => {
    Cookies.set(CONSENT_COOKIE, externalMedia ? "all" : "essential", { expires: 30 });
    Cookies.set(EXTERNAL_MEDIA_COOKIE, externalMedia ? "yes" : "no", { expires: 30 });
    setHasConsent(true);
    setShowConsent(false);
    setCookie(DATA_COOKIE, data, { expires: 30 });
  };

  const rejectAll = () => {
    // Explicitly record rejection so we do not prompt again.
    Cookies.set(CONSENT_COOKIE, "no", { expires: 30 });
    Cookies.set(EXTERNAL_MEDIA_COOKIE, "no", { expires: 30 });
    removeCookie(DATA_COOKIE);
    setExternalMedia(false);
    setHasConsent(false);
    setShowConsent(false);
  };

  const errorMsg = (f: keyof DemographicData) => errors[f];

  return (
    <div className="relative">
      {/* IMPORTANT: noValidate disables browser native tooltips */}
      <form noValidate onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto">
        <div className="space-y-5">
          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">{fieldConfig.email.label} *</Label>
            <Input
              id="email"
              type="email"
              value={data.email}
              onChange={(e) => handleFieldChange("email", e.target.value)}
              placeholder="your.email@example.com"
              aria-invalid={!!errorMsg("email")}
              aria-describedby={errorMsg("email") ? "email-error" : undefined}
            />
            {errorMsg("email") && (
              <p id="email-error" className="text-sm text-red-600 mt-1">
                {errorMsg("email")}
              </p>
            )}
          </div>

          {/* Residence + Origin */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="residence">{fieldConfig.residence.label} *</Label>
              <Select
                value={data.residence}
                onValueChange={(value) => handleFieldChange("residence", value)}
              >
                <SelectTrigger
                  id="residence"
                  aria-invalid={!!errorMsg("residence")}
                  aria-describedby={errorMsg("residence") ? "residence-error" : undefined}
                >
                  <SelectValue placeholder="Country of Residence *" />
                </SelectTrigger>
                <SelectContent>
                  {countryOptions.map(({ code, name }) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errorMsg("residence") && (
                <p id="residence-error" className="text-sm text-red-600 mt-1">
                  {errorMsg("residence")}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="origin">{fieldConfig.origin.label} *</Label>
              <Select
                value={data.origin}
                onValueChange={(value) => handleFieldChange("origin", value)}
              >
                <SelectTrigger
                  id="origin"
                  aria-invalid={!!errorMsg("origin")}
                  aria-describedby={errorMsg("origin") ? "origin-error" : undefined}
                >
                  <SelectValue placeholder="Country of Origin *" />
                </SelectTrigger>
                <SelectContent>
                  {countryOptions.map(({ code, name }) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errorMsg("origin") && (
                <p id="origin-error" className="text-sm text-red-600 mt-1">
                  {errorMsg("origin")}
                </p>
              )}
            </div>
          </div>

          {/* Gender + Age */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="gender">{fieldConfig.gender.label} *</Label>
              <Select
                value={data.gender}
                onValueChange={(value) => handleFieldChange("gender", value)}
              >
                <SelectTrigger
                  id="gender"
                  aria-invalid={!!errorMsg("gender")}
                  aria-describedby={errorMsg("gender") ? "gender-error" : undefined}
                >
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  {fieldConfig.gender.options.map(o => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errorMsg("gender") && (
                <p id="gender-error" className="text-sm text-red-600 mt-1">
                  {errorMsg("gender")}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="age">{fieldConfig.age.label} *</Label>
              <Select
                value={data.age}
                onValueChange={(value) => handleFieldChange("age", value)}
              >
                <SelectTrigger
                  id="age"
                  aria-invalid={!!errorMsg("age")}
                  aria-describedby={errorMsg("age") ? "age-error" : undefined}
                >
                  <SelectValue placeholder="Select age range" />
                </SelectTrigger>
                <SelectContent>
                  {fieldConfig.age.options.map(o => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errorMsg("age") && (
                <p id="age-error" className="text-sm text-red-600 mt-1">
                  {errorMsg("age")}
                </p>
              )}
            </div>
          </div>

          {/* Education */}
          <div className="space-y-2">
            <Label htmlFor="education">{fieldConfig.education.label} *</Label>
            <Select
              value={data.education}
              onValueChange={(value) => handleFieldChange("education", value)}
            >
              <SelectTrigger
                id="education"
                aria-invalid={!!errorMsg("education")}
                aria-describedby={errorMsg("education") ? "education-error" : undefined}
              >
                <SelectValue placeholder="Select education level" />
              </SelectTrigger>
              <SelectContent>
                {fieldConfig.education.options.map(o => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errorMsg("education") && (
              <p id="education-error" className="text-sm text-red-600 mt-1">
                {errorMsg("education")}
              </p>
            )}
          </div>

          {/* Marital + Children */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="marital">{fieldConfig.marital.label} *</Label>
              <Select
                value={data.marital}
                onValueChange={(value) => handleFieldChange("marital", value)}
              >
                <SelectTrigger
                  id="marital"
                  aria-invalid={!!errorMsg("marital")}
                  aria-describedby={errorMsg("marital") ? "marital-error" : undefined}
                >
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {fieldConfig.marital.options.map(o => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errorMsg("marital") && (
                <p id="marital-error" className="text-sm text-red-600 mt-1">
                  {errorMsg("marital")}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="children">{fieldConfig.children.label} *</Label>
              <Select
                value={data.children}
                onValueChange={(value) => handleFieldChange("children", value)}
              >
                <SelectTrigger
                  id="children"
                  aria-invalid={!!errorMsg("children")}
                  aria-describedby={errorMsg("children") ? "children-error" : undefined}
                >
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {fieldConfig.children.options.map(o => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errorMsg("children") && (
                <p id="children-error" className="text-sm text-red-600 mt-1">
                  {errorMsg("children")}
                </p>
              )}
            </div>
          </div>

          {/* Employed + License */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="employed">{fieldConfig.employed.label} *</Label>
              <Select
                value={data.employed}
                onValueChange={(value) => handleFieldChange("employed", value)}
              >
                <SelectTrigger
                  id="employed"
                  aria-invalid={!!errorMsg("employed")}
                  aria-describedby={errorMsg("employed") ? "employed-error" : undefined}
                >
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {fieldConfig.employed.options.map(o => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errorMsg("employed") && (
                <p id="employed-error" className="text-sm text-red-600 mt-1">
                  {errorMsg("employed")}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="license">{fieldConfig.license.label} *</Label>
              <Select
                value={data.license}
                onValueChange={(value) => handleFieldChange("license", value)}
              >
                <SelectTrigger
                  id="license"
                  aria-invalid={!!errorMsg("license")}
                  aria-describedby={errorMsg("license") ? "license-error" : undefined}
                >
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {fieldConfig.license.options.map(o => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errorMsg("license") && (
                <p id="license-error" className="text-sm text-red-600 mt-1">
                  {errorMsg("license")}
                </p>
              )}
            </div>
          </div>
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={!isComplete}>
          Continue to Survey
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </form>

      <Dialog open={showConsent} onOpenChange={setShowConsent}>
        <DialogContent className="max-w-3xl p-0 overflow-hidden">
          <div className="grid md:grid-cols-2">
            <div className="p-6 md:p-8">
              <DialogHeader>
                <DialogTitle className="text-2xl">🍪 Your Privacy Matters</DialogTitle>
                <DialogDescription>
                  We need your consent before you can continue on our website.
                </DialogDescription>
              </DialogHeader>
              <div className="mt-4 space-y-4 text-sm text-muted-foreground text-justify">
                <p>
                  We use essential cookies for website functionality and optional cookies to better understand how you use our site. Some data (e.g., IP address) may be processed for analytics. Adjust or withdraw consent anytime via Settings. Full details in our Privacy Policy.
                </p>
              </div>
            </div>

            <div className="bg-muted/40 p-6 md:p-8">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Checkbox checked disabled className="mt-1" />
                  <div>
                    <p className="font-medium">Essential</p>
                    <p className="text-sm text-muted-foreground text-justify">
                      Essential cookies are required for the website to function correctly (e.g., saving form progress).
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={externalMedia}
                    onCheckedChange={(v) => setExternalMedia(Boolean(v))}
                    className="mt-1"
                  />
                  <div>
                    <p className="font-medium">External Media</p>
                    <p className="text-sm text-muted-foreground text-justify">
                      Media content will only load when you allow External Media cookies.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="px-6 md:px-8 pb-6 md:pb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl mx-auto">
              <Button size="lg" className="w-full" onClick={acceptAll}>Accept all</Button>
              <Button size="lg" variant="secondary" className="w-full" onClick={savePreferences}>Save</Button>
              <Button size="lg" variant="default" className="bg-primary/90 sm:col-span-2 w-full" onClick={acceptEssentialOnly}>
                Accept only essential cookies
              </Button>
              <Button size="lg" variant="destructive" className="sm:col-span-2 w-full" onClick={rejectAll}>
                Reject all cookies
              </Button>
            </div>
            <div className="pt-3 text-center text-xs text-muted-foreground">
              <button
                type="button"
                onClick={() => setPrivacyOpen(true)}
                className="underline hover:text-primary transition-colors"
                aria-haspopup="dialog"
              >
                Privacy Policy
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      {/* Privacy Policy Dialog */}
      <Dialog open={privacyOpen} onOpenChange={setPrivacyOpen}>
        <DialogContent
          className="max-w-3xl space-y-2"
          overlayClassName="bg-background/20 black-blur-sm dark:bg-neutral-900/20"
        >
          <DialogHeader className="text-center sm:text-center">
            <DialogTitle className="text-4xl font-bold text-primary tracking-tight mt-4 mb-3">Privacy Policy</DialogTitle>
          </DialogHeader>
          <div className="space-y-5">
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p className="text-justify">
                We collect the demographic information you provide (e.g., age range, education level, country) solely
                for aggregated research analysis. No directly identifying information beyond the email you supply is
                required. Your email, if given, is stored separately from responses and used only for follow‑up communication
                related to this study.
              </p>
              <p className="text-justify">
                Technical data (such as approximate IP-derived region, browser type, and timestamps) may be processed to
                maintain platform security and quality. We do not sell or share your data with third parties except
                anonymized, aggregated results in academic publications.
              </p>
              <p className="text-justify">
                You can request deletion of your raw responses at any time before anonymization. After aggregation, removal
                of individual records is no longer technically feasible. We implement reasonable safeguards to protect the
                confidentiality and integrity of stored data.
              </p>
              <ul className="list-disc pl-5 space-y-1 marker:text-blue-600">
                <li>Purpose: Academic research and statistical analysis only.</li>
                <li>Retention: Raw responses kept up to 12 months, then anonymized.</li>
                <li>Security: Access restricted to authorized research team members.</li>
                <li>Rights: Access, correction, deletion (before anonymization), withdrawal of consent.</li>
              </ul>
            </div>
            <RadioGroup
              value={privacyChoice ?? ""}
              onValueChange={(v) => setPrivacyChoice(v)}
              aria-label="Privacy policy agreement"
              className="space-y-2"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="agree" id="privacy-agree" />
                <Label htmlFor="privacy-agree" className="text-sm">I Agree</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="disagree" id="privacy-disagree" />
                <Label htmlFor="privacy-disagree" className="text-sm">I Disagree</Label>
              </div>
            </RadioGroup>
          </div>
          <DialogFooter className="flex flex-col">
            <div className="w-full flex justify-center">
              <Button
                type="button"
                size="lg"
                className="px-12 text-base"
                onClick={() => setPrivacyOpen(false)}
                aria-label="Close privacy policy dialog"
              >
                Close
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
