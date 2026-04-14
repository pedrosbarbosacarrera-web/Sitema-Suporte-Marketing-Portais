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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface EditTicketDialogProps {
  ticketId: number;
  initialTreatment?: string;
  initialPrevisao?: Date;
  initialPriority?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export default function EditTicketDialog({
  ticketId,
  initialTreatment = "",
  initialPrevisao,
  initialPriority = "Média",
  open,
  onOpenChange,
  onSuccess,
}: EditTicketDialogProps) {
  const [treatment, setTreatment] = useState(initialTreatment || "");
  const [previsao, setPrevisao] = useState(
    initialPrevisao ? initialPrevisao.toISOString().split("T")[0] : ""
  );
  const [priority, setPriority] = useState(initialPriority);

  const updateMutation = trpc.tickets.update.useMutation({
    onSuccess: () => {
      toast.success("Ticket atualizado com sucesso!");
      onSuccess();
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error("Erro ao atualizar ticket: " + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const previsaoDate = previsao ? new Date(previsao) : undefined;

    updateMutation.mutate({
      ticketId,
      treatment: treatment || undefined,
      previsao: previsaoDate,
      priority: priority as "Baixa" | "Média" | "Alta" | "Urgente",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar Ticket</DialogTitle>
          <DialogDescription>
            Atualize a tratativa, previsão e prioridade do ticket.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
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
              Previsão de Conclusão
            </Label>
            <Input
              id="previsao"
              type="date"
              value={previsao}
              onChange={(e) => setPrevisao(e.target.value)}
              disabled={updateMutation.isPending}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="treatment" className="text-sm font-medium">
              Tratativa
            </Label>
            <Textarea
              id="treatment"
              placeholder="Descreva como está sendo tratado o problema"
              value={treatment}
              onChange={(e) => setTreatment(e.target.value)}
              disabled={updateMutation.isPending}
              className="mt-1 min-h-24"
            />
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700"
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
