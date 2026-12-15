import { brokerWrite } from "./guard";
import { nowIso, sha256 } from "./util";

/** Writes KANIT file + .sha256 sidecar into 08_ARSIV_KANIT through the Broker. */
export async function writeEvidence(name: string, body: string, device = "MONSTER") {
  const header = `HYPEORBIT KANIT DOSYASI\ndosya   : ${name}\nzaman   : ${nowIso()}\ncihaz   : ${device}\nortam   : SANAL (izole sandbox) - canli kok dizin DEGIL\n${"-".repeat(70)}\n`;
  const content = header + body.trimEnd() + "\n";
  const sha = sha256(content);
  const f = await brokerWrite({ root: "DOC", rel: `08_ARSIV_KANIT/${name}`, content, purpose: "evidence" });
  await brokerWrite({ root: "DOC", rel: `08_ARSIV_KANIT/${name}.sha256`, content: `${sha}  ${name}\n`, purpose: "evidence_hash" });
  return { rel: `08_ARSIV_KANIT/${name}`, sha256: f.sha256, abs: f.abs };
}
