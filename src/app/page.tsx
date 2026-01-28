import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Header */}
      <header className="bg-surface-header text-white py-4 shadow-md z-10">
        <div className="container mx-auto flex justify-between items-center px-6">
          <div className="flex items-center gap-2">
            {/* Logo placeholder - replace with actual SVG if available */}
            <div className="font-bold text-2xl tracking-tighter">infoblox</div>
          </div>
          <nav className="hidden md:flex gap-8 text-sm font-semibold tracking-wide uppercase">
            <Link href="#" className="hover:text-infoblox-teal transition-colors">Home</Link>
            <Link href="#" className="hover:text-infoblox-teal transition-colors">Partner Program</Link>
            <Link href="#" className="hover:text-infoblox-teal transition-colors">Training</Link>
            <Link href="#" className="hover:text-infoblox-teal transition-colors">Sales</Link>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button
                variant="ghost"
                className="border border-white/20 text-white hover:bg-white hover:text-black rounded-full h-9"
              >
                Log In
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative bg-infoblox-navy text-white py-32 overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-infoblox-teal/20 to-transparent pointer-events-none"></div>

          <div className="container mx-auto px-6 relative z-0">
            <div className="max-w-4xl">
              <h2 className="text-6xl font-extrabold mb-8 leading-tight">
                CISCO UMBRELLA TO <span className="text-infoblox-teal">INFOBLOX</span><br />
                <span className="text-infoblox-lime">MIGRATION CAMPAIGN</span>
              </h2>
              <p className="text-xl mb-10 text-gray-200 max-w-2xl leading-relaxed">
                Experience the enterprise-grade partner portal designed for efficiency, transparency, and success.
                Accelerate your business with our comprehensive migration tools.
              </p>
              <Button size="lg" className="shadow-lg text-lg px-8 py-6">
                FIND OUT MORE
              </Button>
            </div>
          </div>
        </section>

        {/* Resources Section */}
        <section className="py-20 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
          <div className="container mx-auto px-6">
            <div className="flex justify-between items-end mb-12">
              <div>
                <h3 className="text-3xl font-bold mb-2">Partner Resources</h3>
                <p className="text-gray-500">Everything you need to succeed with Infoblox.</p>
              </div>
              <Link href="#">
                <Button variant="link" rightIcon={<span className="text-lg">&rarr;</span>} className="text-infoblox-teal font-semibold p-0 h-auto">
                  View All
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { title: "Sales Playbook", desc: "Comprehensive guide to selling Infoblox solutions." },
                { title: "Migration Toolkit", desc: "Scripts and guides for migrating from competitor platforms." },
                { title: "Marketing Assets", desc: "Logos, banners, and email templates for your campaigns." },
                { title: "Technical Training", desc: "Deep dive into configuration and deployment." }
              ].map((item, i) => (
                <div key={i} className="group bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-700 cursor-pointer">
                  <div className="h-12 w-12 bg-infoblox-teal/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-infoblox-teal group-hover:text-white transition-colors text-infoblox-teal">
                    {/* Icon placeholder */}
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  </div>
                  <h4 className="font-bold text-xl mb-3 group-hover:text-infoblox-navy transition-colors">{item.title}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="py-10 bg-infoblox-black text-center text-sm text-gray-400 border-t border-white/10">
        <div className="container mx-auto">
          <p>&copy; 2026 Infoblox. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
