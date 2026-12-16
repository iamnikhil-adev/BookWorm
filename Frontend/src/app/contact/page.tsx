import { ArrowUpRight, Github, Mail } from "lucide-react";
import { InfoPage } from "@/components/InfoPage";

export const metadata = { title: "Contact · BookWorm" };

const WAYS = [
  { icon: Mail, label: "Email", value: "chandwani.n.m@gmail.com", href: "mailto:chandwani.n.m@gmail.com" },
  { icon: Github, label: "GitHub", value: "iamnikhil-adev/BookWorm", href: "https://github.com/iamnikhil-adev/BookWorm" },
];

export default function ContactPage() {
  return (
    <InfoPage title="Say hello." intro="Questions, feedback, or found a bug? Reach out through either of these.">
      <ul className="border-t border-border">
        {WAYS.map(({ icon: Icon, label, value, href }) => (
          <li key={label} className="border-b border-border">
            <a
              href={href}
              {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group flex items-center gap-5 py-7 transition-[padding] duration-300 ease-out hover:pl-3"
            >
              <Icon size={22} className="shrink-0 text-primary" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm text-ink-3">{label}</span>
                <span className="d4 block truncate">{value}</span>
              </span>
              <ArrowUpRight size={22} className="shrink-0 text-ink-3 transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-ink" />
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-[15px] text-ink-2">
        BookWorm is designed and built by{" "}
        <a
          href="https://github.com/iamnikhil-adev"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-ink underline decoration-accent underline-offset-4"
        >
          Nikhil Chandwani
        </a>
        .
      </p>
    </InfoPage>
  );
}
