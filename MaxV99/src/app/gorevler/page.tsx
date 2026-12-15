import { getTasks, getUnits } from "@/lib/store";
import { PageHead, Panel, PanelHead } from "@/components/ui";
import { TaskTable } from "@/components/task-table";
import { NewTaskForm } from "@/components/new-task";
import { Reveal } from "@/components/reveal";
import { TASK_STAGES } from "@/lib/enums";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const [tasks, units] = await Promise.all([getTasks(), getUnits()]);

  const byStage = TASK_STAGES.map((s) => ({
    stage: s,
    count: tasks.filter((t) => t.stage === s).length,
  }));

  return (
    <div>
      <PageHead
        channel="KANAL 01 · ORKESTRASYON"
        title="Görev yönetimi"
        description="HERMES görevi oluşturur, uygun birime atar; birim 12 maddelik teslim bilgisini sunar. A2 kapsamındaki dış işlem onay gelmeden tamamlanmış kabul edilmez."
        right={<NewTaskForm units={units} />}
      />

      <Reveal>
        <div className="mb-5 grid grid-cols-3 gap-3 md:grid-cols-6">
          {byStage.map((b) => (
            <div key={b.stage} className="panel px-3 py-3">
              <div className="label truncate">{b.stage}</div>
              <div className="tnum mt-1 font-display text-2xl font-semibold text-text">
                {b.count}
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal delay={0.06}>
        <Panel>
          <PanelHead
            channel="V99 / orchestrator/tasks"
            title={`${tasks.length} görev kayıtlı`}
            right={
              <span className="label hidden sm:inline">
                SATIRA TIKLA · 12 MADDE AÇILIR
              </span>
            }
          />
          <TaskTable rows={tasks} />
        </Panel>
      </Reveal>

      <Reveal delay={0.1}>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {[
            {
              h: "Görev yaşam döngüsü",
              b: "KUYRUK → PLANLAMA → ÜRETİM → İNCELEME → ONAY KAPISI → KAPANDI. Sahne HERMES tarafından, teslim durumu (PASS/FAIL/…) birim çıktısı ve HERMES incelemesiyle belirlenir.",
            },
            {
              h: "Bağımlılık ve yeniden deneme",
              b: "Görevler `dependencies` alanı ile bağlanır. Rutin teknik arızada en fazla 3 onarım denemesi yapılır; güvenlik riskinde 3 deneme beklenmez, işlem derhal durdurulur.",
            },
            {
              h: "Yetki sınırları",
              b: "A0 birim içi rutin yetki, A1 HERMES operasyonel yetki, A2 OZKAN nihai insan onayı. Birim kendi kapsamını tek taraflı genişletemez.",
            },
          ].map((c) => (
            <div key={c.h} className="panel p-4">
              <h3 className="mb-1.5 font-display text-sm text-text">{c.h}</h3>
              <p className="text-[12.5px] leading-relaxed text-muted">{c.b}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </div>
  );
}
