import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, HeartPulse, Bell } from "lucide-react";
import { AppLayout } from "../components/AppLayout";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "../components/ui/dialog";
import { useDemoData } from "../context/DemoDataProvider";

export const Route = createFileRoute("/saude")({
  head: () => ({
    meta: [
      { title: "Minha Saúde — Gêmeos Saúde" },
      { name: "description", content: "Registre indicadores de saúde e lembretes importantes." },
    ],
  }),
  component: Saude,
});

const hojeBR = () => new Date().toLocaleDateString("pt-BR");

function Saude() {
  const { saude, adicionarSaude, lembretes, adicionarLembrete } = useDemoData();

  return (
    <AppLayout titulo="Minha Saúde">
      <div className="space-y-6">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold">Indicadores</h2>
            <NovoIndicador onAdd={adicionarSaude} />
          </div>
          <ul className="space-y-3">
            {saude.map((s, i) => (
              <motion.li
                key={s.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.03 }}
                className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <HeartPulse className="h-5 w-5" />
                </div>
                <div className="flex flex-1 items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">{s.dataReferencia}</p>
                    <p className="font-semibold">{s.pressao} mmHg</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Batimentos</p>
                    <p className="font-semibold">{s.batimento} bpm</p>
                  </div>
                </div>
              </motion.li>
            ))}
          </ul>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold">Lembretes</h2>
            <NovoLembrete onAdd={adicionarLembrete} />
          </div>
          <ul className="space-y-3">
            {lembretes.map((l, i) => (
              <motion.li
                key={l.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.03 }}
                className="flex gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <Bell className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
                <div className="min-w-0">
                  <p className="text-sm">{l.texto}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{l.data}</p>
                </div>
              </motion.li>
            ))}
          </ul>
        </section>
      </div>
    </AppLayout>
  );
}

function NovoIndicador({ onAdd }: { onAdd: (s: { dataReferencia: string; pressao: string; batimento: string }) => void }) {
  const [open, setOpen] = useState(false);
  const [pressao, setPressao] = useState("");
  const [batimento, setBatimento] = useState("");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button size="sm" variant="outline" className="gap-1" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> Novo
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo registro de saúde</DialogTitle>
        </DialogHeader>
        <form
          id="form-saude"
          onSubmit={(e) => {
            e.preventDefault();
            onAdd({ dataReferencia: hojeBR(), pressao: pressao || "—", batimento: batimento || "—" });
            setPressao("");
            setBatimento("");
            setOpen(false);
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="pressao">Pressão (mmHg)</Label>
            <Input id="pressao" value={pressao} onChange={(e) => setPressao(e.target.value)} placeholder="120/80" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="batimento">Batimentos (bpm)</Label>
            <Input id="batimento" value={batimento} onChange={(e) => setBatimento(e.target.value)} placeholder="72" inputMode="numeric" />
          </div>
        </form>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancelar</Button>
          </DialogClose>
          <Button type="submit" form="form-saude">Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NovoLembrete({ onAdd }: { onAdd: (l: { texto: string; data: string }) => void }) {
  const [open, setOpen] = useState(false);
  const [texto, setTexto] = useState("");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button size="sm" variant="outline" className="gap-1" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> Novo
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo lembrete</DialogTitle>
        </DialogHeader>
        <form
          id="form-lembrete"
          onSubmit={(e) => {
            e.preventDefault();
            if (!texto.trim()) return;
            onAdd({ texto: texto.trim(), data: hojeBR() });
            setTexto("");
            setOpen(false);
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="texto">Lembrete</Label>
            <Input id="texto" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Descreva o lembrete" />
          </div>
        </form>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancelar</Button>
          </DialogClose>
          <Button type="submit" form="form-lembrete">Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
