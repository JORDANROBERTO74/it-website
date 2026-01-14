"use client";

const footerLinks = {
  Product: [
    "Features",
    "Pricing",
    "Integrations",
    "AI for Helpdesk",
    "RICE Scoring Tool",
  ],
  Company: ["About", "Blog", "Careers", "Contact"],
  Resources: ["Documentation", "API Reference", "Guides", "Support"],
  Legal: ["Privacy", "Terms", "Security", "Compliance"],
};

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-900/50 py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="mb-4 text-sm font-semibold text-white">
                {category}
              </h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-muted-foreground transition-colors hover:text-white"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-8 border-t border-white/10 pt-8 text-center text-sm text-muted-foreground">
          <p>© 2024 FractalGrid. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
