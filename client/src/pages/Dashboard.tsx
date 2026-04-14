import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Search, X, Edit, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import NewTicketDialog from "@/components/NewTicketDialog";
import EditTicketDialog from "@/components/EditTicketDialog";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";

const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  "Não visualizado": { bg: "bg-gray-100", text: "text-gray-800", dot: "bg-gray-400" },
  "Em andamento": { bg: "bg-yellow-100", text: "text-yellow-800", dot: "bg-yellow-500" },
  "Concluído": { bg: "bg-green-100", text: "text-green-800", dot: "bg-green-500" },
};

const PRIORITY_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  "Baixa": { bg: "bg-blue-100", text: "text-blue-800", dot: "bg-blue-500" },
  "Média": { bg: "bg-yellow-100", text: "text-yellow-800", dot: "bg-yellow-500" },
  "Alta": { bg: "bg-orange-100", text: "text-orange-800", dot: "bg-orange-500" },
  "Urgente": { bg: "bg-red-100", text: "text-red-800", dot: "bg-red-500" },
};

export default function Dashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTicketId, setEditingTicketId] = useState<number | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState<any>(null);
  const [deletingTicketId, setDeletingTicketId] = useState<number | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const { data: tickets = [], isLoading, refetch } = trpc.tickets.list.useQuery();
  const updateStatusMutation = trpc.tickets.updateStatus.useMutation({
    onSuccess: () => refetch(),
  });
  const deleteTicketMutation = trpc.tickets.delete.useMutation({
    onSuccess: () => {
      toast.success("Ticket removido com sucesso!");
      setIsDeleteDialogOpen(false);
      setDeletingTicketId(null);
      refetch();
    },
    onError: (error) => {
      toast.error("Erro ao remover ticket: " + error.message);
    },
  });

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const matchesSearch =
        ticket.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.problem.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.treatment?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = !statusFilter || ticket.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [tickets, searchTerm, statusFilter]);

  const handleStatusChange = (ticketId: number, newStatus: string) => {
    updateStatusMutation.mutate({
      ticketId,
      status: newStatus as "Não visualizado" | "Em andamento" | "Concluído",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img
                src="https://d2xsxph8kpxj0f.cloudfront.net/310419663032340589/gfv5Qh5b3L5qweQFG4UPZz/carrera-logo_f72920f9.png"
                alt="Carrera Logo"
                className="h-12 w-auto"
              />
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Suporte Portais</h1>
                <p className="text-sm text-slate-500 mt-1">Sistema de Gerenciamento de Tickets</p>
              </div>
            </div>
            <Button
              onClick={() => setIsDialogOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
            >
              <Plus className="w-4 h-4" />
              Novo Ticket
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6 border border-slate-200">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Buscar por código, problema ou tratativa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-slate-300"
              />
            </div>
            <Select value={statusFilter || "all"} onValueChange={(val) => setStatusFilter(val === "all" ? null : val)}>
              <SelectTrigger className="w-full sm:w-48 border-slate-300">
                <SelectValue placeholder="Filtrar por status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="Não visualizado">Não visualizado</SelectItem>
                <SelectItem value="Em andamento">Em andamento</SelectItem>
                <SelectItem value="Concluído">Concluído</SelectItem>
              </SelectContent>
            </Select>
            {(searchTerm || statusFilter) && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter(null);
                }}
                className="gap-2"
              >
                <X className="w-4 h-4" />
                Limpar
              </Button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-slate-500">Carregando tickets...</div>
          ) : filteredTickets.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              {tickets.length === 0
                ? "Nenhum ticket criado ainda. Clique em 'Novo Ticket' para começar!"
                : "Nenhum ticket encontrado com os filtros aplicados."}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead className="text-slate-700 font-semibold">Código</TableHead>
                  <TableHead className="text-slate-700 font-semibold">Data</TableHead>
                  <TableHead className="text-slate-700 font-semibold">Quem</TableHead>
                  <TableHead className="text-slate-700 font-semibold">Problema</TableHead>
                  <TableHead className="text-slate-700 font-semibold">Tratativa</TableHead>
                  <TableHead className="text-slate-700 font-semibold">Previsão</TableHead>
                  <TableHead className="text-slate-700 font-semibold">Prioridade</TableHead>
                  <TableHead className="text-slate-700 font-semibold">Status</TableHead>
                  <TableHead className="text-slate-700 font-semibold">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTickets.map((ticket) => {
                  const statusColor = STATUS_COLORS[ticket.status];
                  return (
                    <TableRow key={ticket.id} className="hover:bg-slate-50 border-slate-200">
                      <TableCell className="font-mono font-semibold text-blue-600">
                        {ticket.code}
                      </TableCell>
                      <TableCell className="text-slate-600 text-sm">
                        {formatDate(ticket.createdAt)}
                      </TableCell>
                      <TableCell className="text-slate-600">{ticket.createdBy}</TableCell>
                      <TableCell className="text-slate-600 max-w-xs truncate">
                        {ticket.problem}
                      </TableCell>
                      <TableCell className="text-slate-600 max-w-xs truncate">
                        {ticket.treatment || "-"}
                      </TableCell>
                      <TableCell className="text-slate-600 text-sm">
                        {ticket.previsao ? formatDate(ticket.previsao) : "-"}
                      </TableCell>
                      <TableCell>
                        {(() => {
                          const priorityColor = PRIORITY_COLORS[ticket.priority];
                          return (
                            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${priorityColor.bg} ${priorityColor.text} text-sm font-medium`}>
                              <div className={`w-2 h-2 rounded-full ${priorityColor.dot}`} />
                              {ticket.priority}
                            </div>
                          );
                        })()}
                      </TableCell>
                      <TableCell>
                        <Select
                          value={ticket.status}
                          onValueChange={(newStatus) => handleStatusChange(ticket.id, newStatus)}
                        >
                          <SelectTrigger
                            className={`w-40 border-0 font-medium ${statusColor.bg} ${statusColor.text}`}
                          >
                            <div className="flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${statusColor.dot}`} />
                              <SelectValue />
                            </div>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Não visualizado">Não visualizado</SelectItem>
                            <SelectItem value="Em andamento">Em andamento</SelectItem>
                            <SelectItem value="Concluído">Concluído</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingTicket(ticket);
                              setEditingTicketId(ticket.id);
                              setIsEditDialogOpen(true);
                            }}
                            className="gap-2"
                          >
                            <Edit className="w-4 h-4" />
                            Editar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setDeletingTicketId(ticket.id);
                              setIsDeleteDialogOpen(true);
                            }}
                            className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                            Remover
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="bg-white rounded-lg shadow-sm p-4 border border-slate-200">
            <p className="text-slate-600 text-sm font-medium">Total de Tickets</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{tickets.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 border border-slate-200">
            <p className="text-slate-600 text-sm font-medium">Em Andamento</p>
            <p className="text-3xl font-bold text-yellow-600 mt-2">
              {tickets.filter((t) => t.status === "Em andamento").length}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 border border-slate-200">
            <p className="text-slate-600 text-sm font-medium">Concluídos</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {tickets.filter((t) => t.status === "Concluído").length}
            </p>
          </div>
        </div>
      </div>

      <NewTicketDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSuccess={() => {
          refetch();
          setIsDialogOpen(false);
        }}
      />

      {editingTicket && (
        <EditTicketDialog
          ticketId={editingTicketId!}
          initialTreatment={editingTicket.treatment}
          initialPrevisao={editingTicket.previsao}
          initialPriority={editingTicket.priority}
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          onSuccess={() => {
            refetch();
            setIsEditDialogOpen(false);
            setEditingTicket(null);
          }}
        />
      )}

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Ticket</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover este ticket? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deletingTicketId) {
                  deleteTicketMutation.mutate({ ticketId: deletingTicketId });
                }
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              Remover
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
