import React, { useRef, useState } from "react";
import { useContent } from "../lib/ContentContext";
import { MapPin, Phone, Mail, Clock, Send, Loader2 } from "lucide-react";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { useToast } from "../hooks/use-toast";
import { submitEnquiry } from "../lib/api";

const GRADE_OPTIONS = [
  "Playgroup",
  "Nursery",
  "LKG",
  "UKG",
  "Class I",
  "Class II",
  "Class III",
  "Class IV",
  "Class V",
  "Class VI",
  "Class VII",
  "Class VIII",
  "Class IX",
  "Class X",
  "General Enquiry",
];

const Contact = () => {
  const { content } = useContent();
  const schoolInfo = content.school_info || {};
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", grade: "Nursery", message: "", website: "" });
  const [loading, setLoading] = useState(false);
  const formLoadedAtRef = useRef(Date.now());

  const submit = async (e) => {
    e.preventDefault();
    const cleanName = form.name.trim();
    const cleanEmail = form.email.trim();
    const cleanPhone = form.phone.trim();

    if (!cleanName || !cleanEmail || !cleanPhone) {
      toast({ title: "Please complete required fields", description: "Parent name, email and mobile number are required." });
      return;
    }
    const digits = cleanPhone.replace(/\D/g, "");
    const indianMobile = digits.startsWith("91") && digits.length === 12
      ? digits.slice(2)
      : digits.startsWith("0") && digits.length === 11
        ? digits.slice(1)
        : digits;
    if (!/^[6-9]\d{9}$/.test(indianMobile) && !(cleanPhone.startsWith("+") && digits.length >= 10 && digits.length <= 15)) {
      toast({ title: "Invalid Phone Number", description: "Please enter a valid 10-digit Indian mobile number (e.g. 9470410815)." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      toast({ title: "Invalid Email Address", description: "Please enter a valid email address." });
      return;
    }

    setLoading(true);
    try {
      await submitEnquiry({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        grade: form.grade || "Nursery",
        message: form.message.trim(),
        website: form.website,
        _formTs: formLoadedAtRef.current,
      });
      toast({
        title: "Enquiry Submitted Successfully!",
        description: "Thank you! Your enquiry has been received and routed to info@juniordpsdarbhanga.com. Our admissions desk will reach out within 24 hours.",
      });
      setForm({ name: "", email: "", phone: "", grade: "Nursery", message: "", website: "" });
      formLoadedAtRef.current = Date.now();
    } catch (err) {
      const msg = err?.response?.data?.detail || err.message || "Something went wrong";
      toast({ title: "Could not submit enquiry", description: String(msg) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="relative py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto">
          <div className="text-[12px] tracking-[0.3em] uppercase text-[#0a5f3d] font-semibold">Get in touch</div>
          <h2 className="font-display mt-3 text-[38px] md:text-[52px] leading-[1.05] font-bold text-[#0a3d29]">
            We&rsquo;d love to
            <span className="italic text-[#c99f3b] font-medium"> hear from you.</span>
          </h2>
          <p className="mt-6 text-[16px] text-[#1c2a24]/70">
            Have a question about admissions, curriculum or campus tours? Fill in the form and our
            team will get back to you within one working day.
          </p>
        </div>

        <div className="mt-14 grid lg:grid-cols-12 gap-8">
          {/* Contact info */}
          <div className="lg:col-span-5 space-y-4">
            {[
              { icon: MapPin, title: "Visit Campus", value: schoolInfo.address },
              { icon: Phone, title: "Call Us", value: `${schoolInfo.phone}  •  ${schoolInfo.altPhone}` },
              { icon: Mail, title: "Email", value: schoolInfo.email },
              { icon: Clock, title: "School Hours", value: schoolInfo.timings },
            ].map((c, i) => (
              <div key={i} className="lift bg-white rounded-2xl p-6 border border-[#0a5f3d]/10 flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#0a5f3d] flex items-center justify-center shrink-0">
                  <c.icon className="w-5 h-5 text-[#fff9e6]" />
                </div>
                <div>
                  <div className="font-display text-lg font-semibold text-[#0a3d29]">{c.title}</div>
                  <div className="text-[14.5px] text-[#1c2a24]/70 mt-1">{c.value}</div>
                </div>
              </div>
            ))}

            <div className="rounded-2xl overflow-hidden border border-[#0a5f3d]/10 h-56">
              <iframe
                title="Junior DPS Darbhanga Map"
                src="https://www.openstreetmap.org/export/embed.html?bbox=85.87%2C26.14%2C85.92%2C26.17&layer=mapnik&marker=26.155%2C85.895"
                className="w-full h-full"
                loading="lazy"
              />
            </div>
          </div>

          {/* Form */}
          <form onSubmit={submit} id="enquiry-form" className="lg:col-span-7 bg-[#0a3d29] rounded-3xl p-8 md:p-10 relative overflow-hidden transition-all">
            <div className="blob w-[300px] h-[300px] bg-[#c99f3b] -top-20 -right-20 opacity-20" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c99f3b]/20 text-[#c99f3b] text-xs font-bold uppercase tracking-wider mb-2">
                <span>Apply for Admission & Enquiries</span>
              </div>
              <h3 className="font-display text-2xl md:text-3xl font-bold text-[#fff9e6]">Submit an Admission Enquiry</h3>
              <p className="text-[14px] text-[#fff9e6]/80 mt-2">
                Fill in this form to apply for admission or schedule a campus visit. Enquiries are routed directly to our admissions desk (<strong className="text-[#c99f3b]">info@juniordpsdarbhanga.com</strong>).
              </p>

              {/* Anti-bot honeypot field (kept invisible to real users) */}
              <div style={{ position: "absolute", left: "-9999px", opacity: 0, pointerEvents: "none" }} aria-hidden="true">
                <label htmlFor="jdps-website-hp">Website</label>
                <input
                  id="jdps-website-hp"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                />
              </div>

              <div className="mt-8 grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] tracking-[0.25em] uppercase text-[#c99f3b] font-semibold">Parent Name *</label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-2 bg-[#fff9e6]/5 border-[#fff9e6]/15 text-[#fff9e6] placeholder:text-[#fff9e6]/40 rounded-xl h-12 focus-visible:ring-[#c99f3b]"
                    placeholder="Your full name"
                  />
                </div>
                <div>
                  <label className="text-[11px] tracking-[0.25em] uppercase text-[#c99f3b] font-semibold">Phone *</label>
                  <Input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="mt-2 bg-[#fff9e6]/5 border-[#fff9e6]/15 text-[#fff9e6] placeholder:text-[#fff9e6]/40 rounded-xl h-12 focus-visible:ring-[#c99f3b]"
                    placeholder="+91"
                  />
                </div>
                <div>
                  <label className="text-[11px] tracking-[0.25em] uppercase text-[#c99f3b] font-semibold">Email *</label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-2 bg-[#fff9e6]/5 border-[#fff9e6]/15 text-[#fff9e6] placeholder:text-[#fff9e6]/40 rounded-xl h-12 focus-visible:ring-[#c99f3b]"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="text-[11px] tracking-[0.25em] uppercase text-[#c99f3b] font-semibold">Grade Applying For</label>
                  <select
                    value={form.grade}
                    onChange={(e) => setForm({ ...form, grade: e.target.value })}
                    className="mt-2 w-full bg-[#072e1f] border border-[#fff9e6]/15 text-[#fff9e6] rounded-xl h-12 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c99f3b]"
                  >
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g} value={g} className="bg-[#0a3d29] text-[#fff9e6]">
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label className="text-[11px] tracking-[0.25em] uppercase text-[#c99f3b] font-semibold">Message</label>
                <Textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  rows={4}
                  className="mt-2 bg-[#fff9e6]/5 border-[#fff9e6]/15 text-[#fff9e6] placeholder:text-[#fff9e6]/40 rounded-xl focus-visible:ring-[#c99f3b]"
                  placeholder="Tell us about your child, questions or requested visit date..."
                />
              </div>

              <p className="mt-4 text-[12px] text-[#fff9e6]/65 leading-relaxed">
                By submitting this enquiry, you consent to Junior DPS Darbhanga contacting you regarding admissions in accordance with our{" "}
                <a href="/privacy" className="text-[#c99f3b] underline hover:text-[#fff9e6]">
                  Privacy Policy
                </a>.
              </p>

              <Button
                type="submit"
                disabled={loading}
                className="mt-5 group bg-[#c99f3b] hover:bg-[#b48c2b] text-[#0a3d29] rounded-full h-12 px-8 font-semibold text-[15px] shadow-lg disabled:opacity-70"
              >
                {loading ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting…</>
                ) : (
                  <>Submit Enquiry <Send className="w-4 h-4 ml-2 group-hover:translate-x-1 group-hover:-translate-y-0.5 transition-transform" /></>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
