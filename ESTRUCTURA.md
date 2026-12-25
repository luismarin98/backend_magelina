# Índice de Magelina Backend

Actualiza este índice desde la raíz con `node scripts/index-files.mjs`. Incluye los archivos del proyecto presentes en Git y los nuevos visibles para Git. Omite la caché local, los archivos de entorno privados, el propio índice y archivos ignorados.

## Dónde trabajar

- **domain** — Reglas y conceptos del negocio.
- **application** — Casos de uso, coordinación y estado de la aplicación.
- **infrastructure** — Persistencia, integraciones y servicios externos.
- **presentation** — Entradas HTTP, comandos o interfaz de usuario.
- **shared** — Contratos y utilidades comunes.

Busca primero la capa y después el tema. Por ejemplo, las reglas de salas están en [domain/voiceRooms](src/domain/voiceRooms/) y su interfaz en [presentation/voiceRooms](src/presentation/voiceRooms/).

## Archivos por carpeta (276)

### Raíz

- [.env.example](.env.example)
- [.gitignore](.gitignore)
- [ADVENTURE.md](ADVENTURE.md)
- [DISCORD-LOGS.md](DISCORD-LOGS.md)
- [HOSTING-PC.md](HOSTING-PC.md)
- [LAVALINK-LOCAL.md](LAVALINK-LOCAL.md)
- [MODERATION-FOLLOWUPS.md](MODERATION-FOLLOWUPS.md)
- [README.md](README.md)
- [REQUEST-LOGS.md](REQUEST-LOGS.md)
- [SUPPORT-FLOW.md](SUPPORT-FLOW.md)
- [TEAM-SPACE.md](TEAM-SPACE.md)
- [package.json](package.json)
- [tsconfig.build.json](tsconfig.build.json)
- [tsconfig.json](tsconfig.json)

### scripts

- [build-youtube-po.mjs](scripts/build-youtube-po.mjs)
- [host-pc.mjs](scripts/host-pc.mjs)
- [index-files.mjs](scripts/index-files.mjs)
- [lavalink-local.mjs](scripts/lavalink-local.mjs)
- [lavalink-stack.mjs](scripts/lavalink-stack.mjs)
- [probe-youtube.ts](scripts/probe-youtube.ts)
- [register-commands.ts](scripts/register-commands.ts)
- [setup-ytdlp.ps1](scripts/setup-ytdlp.ps1)
- [start-host-pc.ps1](scripts/start-host-pc.ps1)

### scripts/probes

- [AudioProbe.java](scripts/probes/AudioProbe.java)

### src/application/adventure

- [economy.ts](src/application/adventure/economy.ts)
- [expeditions.ts](src/application/adventure/expeditions.ts)
- [integration.ts](src/application/adventure/integration.ts)
- [items.ts](src/application/adventure/items.ts)

### src/application/auth

- [return-path.ts](src/application/auth/return-path.ts)

### src/application/automations

- [service.ts](src/application/automations/service.ts)

### src/application/channels

- [service.ts](src/application/channels/service.ts)

### src/application/knowledge

- [service.ts](src/application/knowledge/service.ts)

### src/application/moderation

- [followups.ts](src/application/moderation/followups.ts)
- [team-space.ts](src/application/moderation/team-space.ts)

### src/application/music

- [service.ts](src/application/music/service.ts)

### src/application/operations

- [commands.ts](src/application/operations/commands.ts)
- [roles.ts](src/application/operations/roles.ts)
- [service.ts](src/application/operations/service.ts)

### src/application/permissions

- [service.ts](src/application/permissions/service.ts)

### src/application/settings

- [service.ts](src/application/settings/service.ts)

### src/application/support

- [overview.ts](src/application/support/overview.ts)
- [panel.ts](src/application/support/panel.ts)
- [report-types.ts](src/application/support/report-types.ts)
- [service.ts](src/application/support/service.ts)
- [team.ts](src/application/support/team.ts)
- [transcript.ts](src/application/support/transcript.ts)

### src/application/voiceRooms

- [enterLobby.ts](src/application/voiceRooms/enterLobby.ts)
- [manageRoom.ts](src/application/voiceRooms/manageRoom.ts)

### src/application/welcome

- [welcomeMember.ts](src/application/welcome/welcomeMember.ts)

### src/application/workflow

- [service.ts](src/application/workflow/service.ts)

### src/domain/adventure

- [economy-rules.ts](src/domain/adventure/economy-rules.ts)
- [expedition-generator.ts](src/domain/adventure/expedition-generator.ts)
- [expedition-rules.ts](src/domain/adventure/expedition-rules.ts)

### src/domain/knowledge

- [rules.ts](src/domain/knowledge/rules.ts)

### src/domain/moderation

- [followup-rules.ts](src/domain/moderation/followup-rules.ts)
- [rules.ts](src/domain/moderation/rules.ts)
- [team-space-rules.ts](src/domain/moderation/team-space-rules.ts)

### src/domain/music

- [ownership.ts](src/domain/music/ownership.ts)

### src/domain/permissions

- [rules.ts](src/domain/permissions/rules.ts)

### src/domain/roles

- [rules.ts](src/domain/roles/rules.ts)

### src/domain/settings

- [rules.ts](src/domain/settings/rules.ts)

### src/domain/voiceRooms

- [ownership.ts](src/domain/voiceRooms/ownership.ts)
- [policy.ts](src/domain/voiceRooms/policy.ts)

### src/domain/welcome

- [greeting.ts](src/domain/welcome/greeting.ts)

### src/domain/workflow

- [rules.ts](src/domain/workflow/rules.ts)

### src

- [index.ts](src/index.ts)

### src/infrastructure/adventure

- [item-images.ts](src/infrastructure/adventure/item-images.ts)
- [worker.ts](src/infrastructure/adventure/worker.ts)

### src/infrastructure/auth

- [discord.ts](src/infrastructure/auth/discord.ts)
- [session-store.ts](src/infrastructure/auth/session-store.ts)

### src/infrastructure/automations

- [worker.ts](src/infrastructure/automations/worker.ts)

### src/infrastructure/config

- [README.md](src/infrastructure/config/README.md)
- [env.ts](src/infrastructure/config/env.ts)
- [startup-error.ts](src/infrastructure/config/startup-error.ts)

### src/infrastructure/database

- [README.md](src/infrastructure/database/README.md)
- [connection.ts](src/infrastructure/database/connection.ts)
- [storage.ts](src/infrastructure/database/storage.ts)

### src/infrastructure/database/models

- [Adventure.ts](src/infrastructure/database/models/Adventure.ts)
- [AdventureEconomy.ts](src/infrastructure/database/models/AdventureEconomy.ts)
- [AdventureExpedition.ts](src/infrastructure/database/models/AdventureExpedition.ts)
- [AdventureItem.ts](src/infrastructure/database/models/AdventureItem.ts)
- [Automation.ts](src/infrastructure/database/models/Automation.ts)
- [BotControl.ts](src/infrastructure/database/models/BotControl.ts)
- [Collaboration.ts](src/infrastructure/database/models/Collaboration.ts)
- [GuildPolicy.ts](src/infrastructure/database/models/GuildPolicy.ts)
- [GuildRoleBinding.ts](src/infrastructure/database/models/GuildRoleBinding.ts)
- [GuildSettings.ts](src/infrastructure/database/models/GuildSettings.ts)
- [KnowledgeArticle.ts](src/infrastructure/database/models/KnowledgeArticle.ts)
- [ModerationCase.ts](src/infrastructure/database/models/ModerationCase.ts)
- [ModerationFollowup.ts](src/infrastructure/database/models/ModerationFollowup.ts)
- [Project.ts](src/infrastructure/database/models/Project.ts)
- [SupportAgent.ts](src/infrastructure/database/models/SupportAgent.ts)
- [SupportConfig.ts](src/infrastructure/database/models/SupportConfig.ts)
- [SupportMessage.ts](src/infrastructure/database/models/SupportMessage.ts)
- [SupportTicket.ts](src/infrastructure/database/models/SupportTicket.ts)
- [TeamSpace.ts](src/infrastructure/database/models/TeamSpace.ts)
- [WorkItem.ts](src/infrastructure/database/models/WorkItem.ts)

### src/infrastructure/discord

- [bot-guilds.ts](src/infrastructure/discord/bot-guilds.ts)
- [images.ts](src/infrastructure/discord/images.ts)
- [invitation.ts](src/infrastructure/discord/invitation.ts)
- [log-messages.ts](src/infrastructure/discord/log-messages.ts)
- [user-identities.ts](src/infrastructure/discord/user-identities.ts)

### src/infrastructure/i18n

- [index.ts](src/infrastructure/i18n/index.ts)
- [resources.ts](src/infrastructure/i18n/resources.ts)

### src/infrastructure/music

- [audius.ts](src/infrastructure/music/audius.ts)
- [lavalink-transport.ts](src/infrastructure/music/lavalink-transport.ts)
- [lavalink.ts](src/infrastructure/music/lavalink.ts)
- [network.ts](src/infrastructure/music/network.ts)
- [notifications.ts](src/infrastructure/music/notifications.ts)
- [sources.ts](src/infrastructure/music/sources.ts)
- [transport.ts](src/infrastructure/music/transport.ts)
- [youtube.ts](src/infrastructure/music/youtube.ts)

### src/infrastructure/observability

- [logging.ts](src/infrastructure/observability/logging.ts)

### src/infrastructure/operations

- [resources.ts](src/infrastructure/operations/resources.ts)

### src/infrastructure/voiceRooms

- [discord.ts](src/infrastructure/voiceRooms/discord.ts)
- [overwrites.ts](src/infrastructure/voiceRooms/overwrites.ts)
- [permissions.ts](src/infrastructure/voiceRooms/permissions.ts)
- [repository.ts](src/infrastructure/voiceRooms/repository.ts)
- [roomManager.ts](src/infrastructure/voiceRooms/roomManager.ts)
- [suggestions.ts](src/infrastructure/voiceRooms/suggestions.ts)

### src/infrastructure/welcome

- [discord.ts](src/infrastructure/welcome/discord.ts)
- [repository.ts](src/infrastructure/welcome/repository.ts)

### src/presentation/adventure

- [global.ts](src/presentation/adventure/global.ts)
- [routes.ts](src/presentation/adventure/routes.ts)
- [world.ts](src/presentation/adventure/world.ts)

### src/presentation/api

- [README.md](src/presentation/api/README.md)
- [admin-guilds.ts](src/presentation/api/admin-guilds.ts)
- [app.ts](src/presentation/api/app.ts)
- [management.ts](src/presentation/api/management.ts)
- [news.ts](src/presentation/api/news.ts)
- [serialize.ts](src/presentation/api/serialize.ts)

### src/presentation/audit

- [routes.ts](src/presentation/audit/routes.ts)

### src/presentation/auth

- [routes.ts](src/presentation/auth/routes.ts)

### src/presentation/automations

- [routes.ts](src/presentation/automations/routes.ts)

### src/presentation/bot

- [README.md](src/presentation/bot/README.md)
- [access.ts](src/presentation/bot/access.ts)
- [adventure.ts](src/presentation/bot/adventure.ts)
- [catalog.ts](src/presentation/bot/catalog.ts)
- [client.ts](src/presentation/bot/client.ts)
- [commands.ts](src/presentation/bot/commands.ts)
- [game-rules.ts](src/presentation/bot/game-rules.ts)
- [games.ts](src/presentation/bot/games.ts)
- [guild.ts](src/presentation/bot/guild.ts)
- [handler.ts](src/presentation/bot/handler.ts)
- [interactive.ts](src/presentation/bot/interactive.ts)
- [panel-sessions.ts](src/presentation/bot/panel-sessions.ts)
- [registration.ts](src/presentation/bot/registration.ts)
- [slash.ts](src/presentation/bot/slash.ts)
- [support.ts](src/presentation/bot/support.ts)
- [workflow.ts](src/presentation/bot/workflow.ts)

### src/presentation/bot/commands

- [README.md](src/presentation/bot/commands/README.md)
- [context.ts](src/presentation/bot/commands/context.ts)
- [registry.ts](src/presentation/bot/commands/registry.ts)

### src/presentation/bot/commands/adventure

- [index.ts](src/presentation/bot/commands/adventure/index.ts)
- [services.ts](src/presentation/bot/commands/adventure/services.ts)

### src/presentation/bot/commands/community

- [automatizaciones.ts](src/presentation/bot/commands/community/automatizaciones.ts)
- [ayuda.ts](src/presentation/bot/commands/community/ayuda.ts)
- [colaboracion.ts](src/presentation/bot/commands/community/colaboracion.ts)
- [conocimiento.ts](src/presentation/bot/commands/community/conocimiento.ts)
- [context.ts](src/presentation/bot/commands/community/context.ts)
- [index.ts](src/presentation/bot/commands/community/index.ts)
- [panel.ts](src/presentation/bot/commands/community/panel.ts)
- [proyectos.ts](src/presentation/bot/commands/community/proyectos.ts)
- [sections.ts](src/presentation/bot/commands/community/sections.ts)
- [solicitud.ts](src/presentation/bot/commands/community/solicitud.ts)
- [solicitudes.ts](src/presentation/bot/commands/community/solicitudes.ts)

### src/presentation/bot/commands/entertainment

- [adivina.ts](src/presentation/bot/commands/entertainment/adivina.ts)
- [index.ts](src/presentation/bot/commands/entertainment/index.ts)
- [ppt.ts](src/presentation/bot/commands/entertainment/ppt.ts)
- [trivia.ts](src/presentation/bot/commands/entertainment/trivia.ts)

### src/presentation/bot/commands/music

- [agregar.ts](src/presentation/bot/commands/music/agregar.ts)
- [buscar.ts](src/presentation/bot/commands/music/buscar.ts)
- [cola.ts](src/presentation/bot/commands/music/cola.ts)
- [conectar.ts](src/presentation/bot/commands/music/conectar.ts)
- [context.ts](src/presentation/bot/commands/music/context.ts)
- [continuar.ts](src/presentation/bot/commands/music/continuar.ts)
- [desconectar.ts](src/presentation/bot/commands/music/desconectar.ts)
- [detener.ts](src/presentation/bot/commands/music/detener.ts)
- [index.ts](src/presentation/bot/commands/music/index.ts)
- [pausar.ts](src/presentation/bot/commands/music/pausar.ts)
- [retirar.ts](src/presentation/bot/commands/music/retirar.ts)
- [saltar.ts](src/presentation/bot/commands/music/saltar.ts)
- [volumen.ts](src/presentation/bot/commands/music/volumen.ts)
- [youtube.ts](src/presentation/bot/commands/music/youtube.ts)

### src/presentation/bot/commands/requests

- [crear-solicitud.ts](src/presentation/bot/commands/requests/crear-solicitud.ts)
- [index.ts](src/presentation/bot/commands/requests/index.ts)

### src/presentation/channels

- [routes.ts](src/presentation/channels/routes.ts)

### src/presentation/collaboration

- [routes.ts](src/presentation/collaboration/routes.ts)

### src/presentation/common

- [input.ts](src/presentation/common/input.ts)

### src/presentation/http

- [types.ts](src/presentation/http/types.ts)

### src/presentation/knowledge

- [routes.ts](src/presentation/knowledge/routes.ts)

### src/presentation/moderation

- [routes.ts](src/presentation/moderation/routes.ts)

### src/presentation/music

- [routes.ts](src/presentation/music/routes.ts)

### src/presentation/operations

- [limiter.ts](src/presentation/operations/limiter.ts)
- [routes.ts](src/presentation/operations/routes.ts)

### src/presentation/permissions

- [access.ts](src/presentation/permissions/access.ts)
- [routes.ts](src/presentation/permissions/routes.ts)

### src/presentation/projects

- [routes.ts](src/presentation/projects/routes.ts)

### src/presentation/roles

- [routes.ts](src/presentation/roles/routes.ts)

### src/presentation/settings

- [routes.ts](src/presentation/settings/routes.ts)

### src/presentation/support

- [routes.ts](src/presentation/support/routes.ts)

### src/presentation/voiceRooms

- [personal.ts](src/presentation/voiceRooms/personal.ts)
- [settings.ts](src/presentation/voiceRooms/settings.ts)

### src/presentation/workflow

- [routes.ts](src/presentation/workflow/routes.ts)

### src/shared/types

- [contracts.ts](src/shared/types/contracts.ts)
- [errors.ts](src/shared/types/errors.ts)

### test

- [access.test.ts](test/access.test.ts)
- [admin-guilds.test.ts](test/admin-guilds.test.ts)
- [adventure-arrivals.test.ts](test/adventure-arrivals.test.ts)
- [adventure-commands.test.ts](test/adventure-commands.test.ts)
- [adventure-economy.http.test.ts](test/adventure-economy.http.test.ts)
- [adventure-economy.mongo.test.ts](test/adventure-economy.mongo.test.ts)
- [adventure-economy.test.ts](test/adventure-economy.test.ts)
- [adventure-expeditions.mongo.test.ts](test/adventure-expeditions.mongo.test.ts)
- [adventure-expeditions.test.ts](test/adventure-expeditions.test.ts)
- [adventure-integration.test.ts](test/adventure-integration.test.ts)
- [adventure-items.test.ts](test/adventure-items.test.ts)
- [adventure-world.test.ts](test/adventure-world.test.ts)
- [adventure.test.ts](test/adventure.test.ts)
- [audit-pagination.test.ts](test/audit-pagination.test.ts)
- [automations.integration.test.ts](test/automations.integration.test.ts)
- [bot-guilds.test.ts](test/bot-guilds.test.ts)
- [bot-invitation.test.ts](test/bot-invitation.test.ts)
- [channels-support.test.ts](test/channels-support.test.ts)
- [command-catalog.test.ts](test/command-catalog.test.ts)
- [command-handler.test.ts](test/command-handler.test.ts)
- [command-modules.test.ts](test/command-modules.test.ts)
- [command-registration.test.ts](test/command-registration.test.ts)
- [commands.test.ts](test/commands.test.ts)
- [contracts.types.ts](test/contracts.types.ts)
- [discord-images.test.ts](test/discord-images.test.ts)
- [features.integration.test.ts](test/features.integration.test.ts)
- [games.test.ts](test/games.test.ts)
- [guild-authorization.test.ts](test/guild-authorization.test.ts)
- [i18n.test.ts](test/i18n.test.ts)
- [interaction-guild.test.ts](test/interaction-guild.test.ts)
- [interactive.test.ts](test/interactive.test.ts)
- [knowledge.integration.test.ts](test/knowledge.integration.test.ts)
- [knowledge.test.ts](test/knowledge.test.ts)
- [lavalink.test.ts](test/lavalink.test.ts)
- [log-messages.test.ts](test/log-messages.test.ts)
- [logging.test.ts](test/logging.test.ts)
- [moderation-followup.test.ts](test/moderation-followup.test.ts)
- [moderation-http.test.ts](test/moderation-http.test.ts)
- [moderation.test.ts](test/moderation.test.ts)
- [music-audio.test.ts](test/music-audio.test.ts)
- [music-http.test.ts](test/music-http.test.ts)
- [music-notifications.test.ts](test/music-notifications.test.ts)
- [music.test.ts](test/music.test.ts)
- [myRoom.test.ts](test/myRoom.test.ts)
- [operations.integration.test.ts](test/operations.integration.test.ts)
- [permissions.integration.test.ts](test/permissions.integration.test.ts)
- [permissions.test.ts](test/permissions.test.ts)
- [profile-images.test.ts](test/profile-images.test.ts)
- [public-command-catalog.test.ts](test/public-command-catalog.test.ts)
- [remaining-modules.test.ts](test/remaining-modules.test.ts)
- [resources.test.ts](test/resources.test.ts)
- [return-path.test.ts](test/return-path.test.ts)
- [role-members.test.ts](test/role-members.test.ts)
- [role-templates.test.ts](test/role-templates.test.ts)
- [session-store.test.ts](test/session-store.test.ts)
- [settings.integration.test.ts](test/settings.integration.test.ts)
- [settings.test.ts](test/settings.test.ts)
- [startup-error.test.ts](test/startup-error.test.ts)
- [support-overview.test.ts](test/support-overview.test.ts)
- [support-panel.test.ts](test/support-panel.test.ts)
- [support-transcript.test.ts](test/support-transcript.test.ts)
- [team-space-edit.test.ts](test/team-space-edit.test.ts)
- [team-space-http.test.ts](test/team-space-http.test.ts)
- [team-space.test.ts](test/team-space.test.ts)
- [user-identities.test.ts](test/user-identities.test.ts)
- [voiceRooms.test.ts](test/voiceRooms.test.ts)
- [welcome.test.ts](test/welcome.test.ts)
- [workflow.integration.test.ts](test/workflow.integration.test.ts)
- [workflow.test.ts](test/workflow.test.ts)
- [youtube.test.ts](test/youtube.test.ts)
