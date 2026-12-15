import fs from "node:fs/promises";
import path from "node:path";
import type { ReactNode } from "react";
import { PageHeader, Panel } from "@/components/ui";
import { ROUTES } from "@/lib/routes";

export const dynamic = "force-dynamic";

function inline(s: string): ReactNode[] {
  return s.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((p, i) =>
    p.startsWith("`") ? <code key={i} className="i font-mono-ui">{p.slice(1, -1)}</code> : p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : p,
  );
}

function Markdown({ src }: { src: string }) {
  const out: ReactNode[] = [];
  const lines = src.split("\n");
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (l.startsWith("```")) {
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
      i++;
      out.push(<pre key={k++}>{buf.join("\n")}</pre>);
    } else if (l.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        if (!/^\|[\s:|-]+\|?$/.test(lines[i])) rows.push(lines[i].split("|").slice(1, -1).map((c) => c.trim()));
        i++;
      }
      out.push(<div key={k++} className="scroll-x"><table><thead><tr>{rows[0].map((c, j) => <th key={j}>{inline(c)}</th>)}</tr></thead><tbody>{rows.slice(1).map((r, a) => <tr key={a}>{r.map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>)}</tbody></table></div>);
    } else if (/^#{1,3} /.test(l)) {
      const n = l.match(/^#+/)![0].length;
      const text = l.replace(/^#+ /, "");
      out.push(n === 1 ? <h1 key={k++}>{text}</h1> : n === 2 ? <h2 key={k++}>{text}</h2> : <h3 key={k++}>{text}</h3>);
      i++;
    } else if (/^\s*[-*] /.test(l)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*] /.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*] /, ""));
      out.push(<ul key={k++}>{items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ul>);
    } else if (l.trim()) {
      out.push(<p key={k++}>{inline(l)}</p>);
      i++;
    } else i++;
  }
  return <div className="md">{out}</div>;
}

export default async function DocsPage() {
  let src = "";
  try {
    src = await fs.readFile(path.join(process.cwd(), "docs", "HYPEORBIT_V99_TEKNIK_DOKUMAN.md"), "utf8");
  } catch {
    src = "Doküman dosyası bulunamadı: docs/HYPEORBIT_V99_TEKNIK_DOKUMAN.md";
  }
  const groups = [...new Set(ROUTES.map((r) => r.group))];
  return (
    <>
      <PageHeader kicker="Mimari · kurulum · API" title="Doküman ve API">Aşağıdaki uç listesi çalışan rota tablosundan üretilir; doküman <code className="font-mono-ui">docs/HYPEORBIT_V99_TEKNIK_DOKUMAN.md</code> dosyasından okunur.</PageHeader>
      <Panel i={1} title="Canlı API uçları" kicker={`/v99/* · ${ROUTES.length} uç`}>
        {groups.map((g) => (
          <div key={g} className="mb-4">
            <h3 className="font-display mb-1 text-[14px] font-semibold text-[var(--accent)]">{g}</h3>
            <div className="scroll-x"><table className="tbl"><tbody>{ROUTES.filter((r) => r.group === g).map((r) => (<tr key={r.method + r.path}><td className="font-mono-ui whitespace-nowrap text-[12px]"><span className={`chip ${r.method === "GET" ? "c-info" : "c-wait"}`}>{r.method}</span> /v99{r.path}</td><td className="text-[13px]">{r.summary}</td><td className="text-[12px] text-[var(--muted)]">{r.roles}</td></tr>))}</tbody></table></div>
          </div>
        ))}
      </Panel>
      <Panel i={2} className="mt-4"><Markdown src={src} /></Panel>
    </>
  );
}
