import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface NewTicketDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export default function NewTicketDialog({
  open,
  onOpenChange,
  onSuccess,
}: NewTicketDialogProps) {
  const [createdBy, setCreatedBy] = useState("");
  const [problem, setProblem] = useState("");
  const [treatment, setTreatment] = useState("");
  const [priority, setPriority] = useState("Média");
  const [previsao, setPrevisao] = useState("");

  const createMutation = trpc.tickets.create.useMutation({
    onSuccess: (data) => {
      toast.success(`Ticket ${data.code} criado com sucesso!`);
      setCreatedBy("");
      setProblem("");
      setTreatment("");
      setPriority("Média");
      setPrevisao("");
      onSuccess();
    },
    onError: (error) => {
      toast.error("Erro ao criar ticket: " + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!createdBy.trim() || !problem.trim()) {
      toast.error("Preencha os campos obrigatórios");
      return;
    }

    const previsaoDate = previsao ? new Date(previsao) : undefined;

    createMutation.mutate({
      createdBy: createdBy.trim(),
      problem: problem.trim(),
      treatment: treatment.trim() || undefined,
      priority: priority as "Baixa" | "Média" | "Alta" | "Urgente",
      previsao: previsaoDate,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Novo Ticket</DialogTitle>
          <DialogDescription>
            Preencha os dados para criar um novo ticket de suporte. O código será gerado automaticamente.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="createdBy" className="text-sm font-medium">
              Quem *
            </Label>
            <Input
              id="createdBy"
              placeholder="Nome de quem criou o ticket"
              value={createdBy}
              onChange={(e) => setCreatedBy(e.target.value)}
              disabled={createMutation.isPending}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="problem" className="text-sm font-medium">
              Problema *
            </Label>
            <Textarea
              id="problem"
              placeholder="Descreva o problema"
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              disabled={createMutation.isPending}
              className="mt-1 min-h-24"
            />
          </div>

          <div>
            <Label htmlFor="priority" className="text-sm font-medium">
              Prioridade
            </Label>
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Baixa">Baixa</SelectItem>
                <SelectItem value="Média">Média</SelectItem>
                <SelectItem value="Alta">Alta</SelectItem>
                <SelectItem value="Urgente">Urgente</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="previsao" className="text-sm font-medium">
              Previsão de Conclusão (Opcional)
            </Label>
            <Input
              id="previsao"
              type="date"
              value={previsao}
              onChange={(e) => setPrevisao(e.target.value)}
              disabled={createMutation.isPending}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="treatment" className="text-sm font-medium">
              Tratativa (Opcional)
            </Label>
            <Textarea
              id="treatment"
              placeholder="Descreva a solução ou tratativa"
              value={treatment}
              onChange={(e) => setTreatment(e.target.value)}
              disabled={createMutation.isPending}
              className="mt-1 min-h-20"
            />
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? "Criando..." : "Criar Ticket"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
