import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Page, PageContainer } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  Globe,
  Mail,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router";
import { toast } from "sonner";

type Category = "phone" | "email" | "website" | "message";

const TABS: { value: Category; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: "phone", label: "Phone", icon: Phone },
  { value: "email", label: "Email", icon: Mail },
  { value: "website", label: "Website", icon: Globe },
  { value: "message", label: "Message", icon: MessageSquare },
];

export default function Report() {
  const [category, setCategory] = useState<Category>("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [message, setMessage] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const createReport = useMutation(api.scamReports.create);

  const reset = () => {
    setPhoneNumber("");
    setEmail("");
    setWebsite("");
    setMessage("");
    setDescription("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const hasIdentifier =
      (category === "phone" && phoneNumber.trim()) ||
      (category === "email" && email.trim()) ||
      (category === "website" && website.trim()) ||
      (category === "message" && message.trim());
    if (!hasIdentifier) {
      toast.error(
        category === "message"
          ? "Paste the scam message."
          : `Enter the scam ${category === "phone" ? "number" : category === "email" ? "email address" : "website"}.`,
      );
      return;
    }
    if (description.trim().length < 10) {
      toast.error("Please describe what happened (at least 10 characters).");
      return;
    }
    setLoading(true);
    try {
      await createReport({
        category,
        phoneNumber: category === "phone" ? phoneNumber : undefined,
        email: category === "email" ? email : undefined,
        website: category === "website" ? website : undefined,
        message: category === "message" ? message : undefined,
        description,
      });
      toast.success("Report submitted. Thank you for protecting others.");
      reset();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit report.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page>
      <PageContainer wide>
        <div className="mx-auto max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-micro text-muted-foreground">
            Community Database
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Report a scam
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            Warn others about a number, address, website or message that tried
            it on. Reports are public — never include passwords, PINs, OTPs or
            your own payment details.
          </p>

          <Card className="mt-8 shadow-none">
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label className="text-[13px]">What are you reporting?</Label>
                  <Tabs
                    value={category}
                    onValueChange={(v) => setCategory(v as Category)}
                    className="mt-2.5"
                  >
                    <TabsList className="grid w-full grid-cols-4">
                      {TABS.map(({ value, label, icon: Icon }) => (
                        <TabsTrigger key={value} value={value} className="gap-1.5">
                          <Icon className="size-3.5" />
                          <span className="hidden sm:inline">{label}</span>
                        </TabsTrigger>
                      ))}
                    </TabsList>
                  </Tabs>
                </div>

                {category === "phone" && (
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-[13px]">
                      Scam phone number
                    </Label>
                    <Input
                      id="phone"
                      placeholder="+254 7XX XXX XXX"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </div>
                )}
                {category === "email" && (
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-[13px]">
                      Scam email address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="winner@claim-prize.xyz"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                )}
                {category === "website" && (
                  <div className="space-y-2">
                    <Label htmlFor="website" className="text-[13px]">
                      Scam website / URL
                    </Label>
                    <Input
                      id="website"
                      placeholder="secure-verify-account.top"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                )}
                {category === "message" && (
                  <div className="space-y-2">
                    <Label htmlFor="message" className="text-[13px]">
                      Scam message
                    </Label>
                    <Textarea
                      id="message"
                      placeholder="Paste the exact message…"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="min-h-[100px]"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-[13px]">
                    What happened?
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Describe the scam attempt: what they claimed, what they asked for, how they pressured you…"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="min-h-[110px]"
                  />
                </div>

                <div className="flex items-center justify-between gap-4 border-t hairline pt-5">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ShieldCheck className="size-3.5" />
                    No account required · reports are public
                  </p>
                  <Button type="submit" disabled={loading}>
                    {loading ? "Submitting…" : (
                      <>
                        <Send className="size-4" />
                        Submit report
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <p className="mt-6 text-center text-[13px] text-muted-foreground">
            Already spotted something?{" "}
            <Link to="/search" className="underline underline-offset-4 hover:text-foreground">
              Search the database first
            </Link>{" "}
            — it may already be reported.
          </p>
        </div>
      </PageContainer>
    </Page>
  );
}
