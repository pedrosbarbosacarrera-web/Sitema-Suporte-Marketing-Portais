ALTER TABLE `tickets` ADD `previsao` timestamp;--> statement-breakpoint
ALTER TABLE `tickets` ADD `priority` enum('Baixa','Média','Alta','Urgente') DEFAULT 'Média' NOT NULL;