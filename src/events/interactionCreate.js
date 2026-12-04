const {
  ChannelType, PermissionsBitField, ActionRowBuilder, ButtonBuilder, ButtonStyle,
  EmbedBuilder
} = require("discord.js");
const db = require("../database/store");
const config = require("../config");

async function logTicket(guild, message) {
  const channel = config.channels.ticketLogs ? guild.channels.cache.get(config.channels.ticketLogs) : null;
  if (channel) await channel.send({ content: message }).catch(() => {});
}

module.exports = {
 name: "interactionCreate",
 async execute(i, client) {
  if (i.isChatInputCommand()) {
   const command = client.commands.get(i.commandName);
   if (!command) return;
   try { await command.execute(i, client); }
   catch (error) {
    console.error(`Error en /${i.commandName}:`, error);
    const payload = { content: "Ocurrió un error al ejecutar este comando. Revisa la consola y los permisos del bot.", ephemeral: true };
    if (i.replied || i.deferred) await i.followUp(payload).catch(() => {});
    else await i.reply(payload).catch(() => {});
   }
   return;
  }

  if (i.isButton() && (i.customId === "rules:discord" || i.customId === "rules:minecraft")) {
   const discordRules = i.customId === "rules:discord";
   const rulesEmbed = new EmbedBuilder()
    .setColor(0x1677FF)
    .setTitle(discordRules ? "💬 REGLAS DE DISCORD" : "⛏️ REGLAS DE MINECRAFT")
    .setDescription(discordRules
      ? [
          "**1. Respeto:** trata bien a todos los miembros. No se permiten insultos, acoso ni discriminación.",
          "**2. Spam:** evita mensajes repetidos, flood y menciones innecesarias.",
          "**3. Publicidad:** no publiques invitaciones o promociones sin autorización del equipo.",
          "**4. Contenido:** no compartas contenido ilegal, explícito o que pueda perjudicar a otros.",
          "**5. Staff:** respeta las indicaciones del equipo y utiliza los canales correspondientes para pedir ayuda.",
          "**6. Convivencia:** no provoques discusiones ni intentes evadir sanciones."
        ].join("\n\n")
      : [
          "**1. Juego limpio:** no uses hacks, clientes modificados para obtener ventajas ni trampas.",
          "**2. Bugs y exploits:** no abuses de errores del servidor; informa al equipo si encuentras uno.",
          "**3. Respeto:** no acoses, amenaces ni molestes intencionalmente a otros jugadores.",
          "**4. Construcciones y terrenos:** respeta las construcciones y pertenencias de los demás.",
          "**5. Chat:** no hagas spam, publicidad no autorizada ni compartas contenido inapropiado.",
          "**6. Staff:** sigue las indicaciones del equipo y presenta pruebas si necesitas reportar un problema."
        ].join("\n\n"))
    .setFooter({ text: "CircuMC Network • El incumplimiento puede conllevar sanciones" });
   return i.reply({ embeds: [rulesEmbed], ephemeral: true });
  }

  if (i.isButton() && (i.customId === "suggest_up" || i.customId === "suggest_down")) {
   const entry = db.all().suggestions[i.message.id];
   if (!entry) return i.reply({ content: "Esta sugerencia ya no está disponible.", ephemeral: true });
   const up = i.customId === "suggest_up";
   if ((up ? entry.up : entry.down).includes(i.user.id)) return i.reply({ content: "Ya registraste ese voto.", ephemeral: true });
   entry.up = entry.up.filter(id => id !== i.user.id);
   entry.down = entry.down.filter(id => id !== i.user.id);
   (up ? entry.up : entry.down).push(i.user.id);
   db.save();
   const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId("suggest_up").setLabel(`👍 ${entry.up.length}`).setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId("suggest_down").setLabel(`👎 ${entry.down.length}`).setStyle(ButtonStyle.Danger)
   );
   return i.update({ components: [row] });
  }

  if (i.isButton() && i.customId.startsWith("ticketcfg:")) {
   if (!i.memberPermissions?.has(PermissionsBitField.Flags.ManageGuild)) {
    return i.reply({ content: "No tienes permiso para configurar los tickets.", ephemeral: true });
   }
   const { ModalBuilder, TextInputBuilder, TextInputStyle } = require("discord.js");
   const action = i.customId.split(":")[1];
   const settings = db.all().settings?.[i.guildId] || { ticketTypes: [], ticketPanel: { title: "🎫 Centro de soporte • CircuMC", description: "Selecciona el motivo por el que necesitas ayuda." } };
   settings.ticketTypes ||= [];
   settings.ticketPanel ||= { title: "🎫 Centro de soporte • CircuMC", description: "Selecciona el motivo por el que necesitas ayuda." };

   if (action === "list") {
    const lines = settings.ticketTypes.map((t, n) => `${n + 1}. ${t.emoji || "🎫"} **${t.name}** — ${t.description} (<#${t.categoryId}>)`);
    return i.reply({ content: lines.length ? `**Tipos configurados:**\\n${lines.join("\\n")}` : "Todavía no hay tipos de ticket configurados.", ephemeral: true });
   }
   if (action === "publish") {
    if (!settings.ticketTypes.length) return i.reply({ content: "Primero añade al menos un tipo de ticket desde este panel.", ephemeral: true });
    const embed = new EmbedBuilder().setColor(0x1677FF).setTitle(settings.ticketPanel.title).setDescription(settings.ticketPanel.description).setFooter({ text: "CircuMC Network • Centro de soporte" }).setTimestamp();
    const menu = new StringSelectMenuBuilder().setCustomId("ticket:select").setPlaceholder("Selecciona qué tipo de ayuda necesitas...").addOptions(settings.ticketTypes.map(t => ({
     label: t.name.slice(0, 100), description: t.description.slice(0, 100), value: t.name, emoji: t.emoji || "🎫"
    })));
    await i.channel.send({ embeds: [embed], components: [new ActionRowBuilder().addComponents(menu)] });
    return i.reply({ content: "✅ Menú de tickets publicado.", ephemeral: true });
   }

   const modal = new ModalBuilder();
   if (action === "add") {
    modal.setCustomId("ticketcfgmodal:add").setTitle("Añadir tipo de ticket");
    modal.addComponents(
     new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("name").setLabel("Nombre del tipo").setStyle(TextInputStyle.Short).setMaxLength(80).setRequired(true)),
     new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("description").setLabel("Descripción breve (máx. 100)").setStyle(TextInputStyle.Short).setMaxLength(100).setRequired(true)),
     new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("category").setLabel("ID de la categoría de Discord").setStyle(TextInputStyle.Short).setRequired(true)),
     new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("emoji").setLabel("Emoji (opcional)").setStyle(TextInputStyle.Short).setMaxLength(20).setRequired(false)),
     new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("message").setLabel("Mensaje dentro del ticket (opcional)").setStyle(TextInputStyle.Paragraph).setMaxLength(1000).setRequired(false))
    );
   } else if (action === "remove") {
    modal.setCustomId("ticketcfgmodal:remove").setTitle("Quitar tipo de ticket");
    modal.addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("name").setLabel("Nombre exacto del tipo").setStyle(TextInputStyle.Short).setMaxLength(80).setRequired(true)));
   } else if (action === "panel") {
    modal.setCustomId("ticketcfgmodal:panel").setTitle("Editar panel de tickets");
    modal.addComponents(
     new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("title").setLabel("Título del panel").setStyle(TextInputStyle.Short).setMaxLength(256).setValue(settings.ticketPanel.title).setRequired(true)),
     new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("description").setLabel("Texto del panel").setStyle(TextInputStyle.Paragraph).setMaxLength(4000).setValue(settings.ticketPanel.description).setRequired(true))
    );
   } else return;
   return i.showModal(modal);
  }

  if (i.isModalSubmit() && i.customId.startsWith("ticketcfgmodal:")) {
   if (!i.memberPermissions?.has(PermissionsBitField.Flags.ManageGuild)) return i.reply({ content: "No tienes permiso para configurar los tickets.", ephemeral: true });
   const all = db.all();
   all.settings ||= {};
   all.settings[i.guildId] ||= {};
   const settings = all.settings[i.guildId];
   settings.ticketTypes ||= [];
   settings.ticketPanel ||= { title: "🎫 Centro de soporte • CircuMC", description: "Selecciona el motivo por el que necesitas ayuda." };
   const action = i.customId.split(":")[1];

   if (action === "add") {
    const name = i.fields.getTextInputValue("name").trim();
    const description = i.fields.getTextInputValue("description").trim();
    const categoryId = i.fields.getTextInputValue("category").trim();
    const category = await i.guild.channels.fetch(categoryId).catch(() => null);
    if (!category || category.type !== ChannelType.GuildCategory) return i.reply({ content: "No encontré una categoría válida con ese ID. Copia el ID de una categoría de este servidor.", ephemeral: true });
    if (settings.ticketTypes.some(t => t.name.toLowerCase() === name.toLowerCase())) return i.reply({ content: "Ya existe un tipo con ese nombre.", ephemeral: true });
    if (settings.ticketTypes.length >= 25) return i.reply({ content: "Discord permite hasta 25 tipos de ticket.", ephemeral: true });
    settings.ticketTypes.push({ name, description, categoryId, emoji: i.fields.getTextInputValue("emoji").trim() || "🎫", message: i.fields.getTextInputValue("message").trim() });
    db.save();
    return i.reply({ content: `✅ Tipo **${name}** añadido correctamente.`, ephemeral: true });
   }
   if (action === "remove") {
    const name = i.fields.getTextInputValue("name").trim();
    const before = settings.ticketTypes.length;
    settings.ticketTypes = settings.ticketTypes.filter(t => t.name.toLowerCase() !== name.toLowerCase());
    if (settings.ticketTypes.length === before) return i.reply({ content: "No encontré un tipo con ese nombre.", ephemeral: true });
    db.save();
    return i.reply({ content: `✅ Tipo **${name}** eliminado del menú. Los tickets abiertos no cambian.`, ephemeral: true });
   }
   if (action === "panel") {
    settings.ticketPanel.title = i.fields.getTextInputValue("title");
    settings.ticketPanel.description = i.fields.getTextInputValue("description");
    db.save();
    return i.reply({ content: "✅ Título y texto del panel actualizados. Pulsa «Publicar menú» para enviar la versión nueva.", ephemeral: true });
   }
  }

  if (i.isStringSelectMenu() && i.customId === "ticket:select") {
   const settings = db.all().settings?.[i.guildId];
   const type = settings?.ticketTypes?.find(t => t.name === i.values[0]) || null;
   if (!type) return i.reply({ content: "Esta opción de ticket ya no está disponible. Pide al equipo que publique el menú actualizado.", ephemeral: true });

   const existing = Object.values(db.all().tickets).find(t =>
    t.guildId === i.guildId && t.userId === i.user.id && t.status === "open" && t.typeName === type.name
   );
   if (existing) {
    const existingChannel = i.guild.channels.cache.get(existing.channelId);
    return i.reply({ content: existingChannel ? `Ya tienes un ticket de este tipo abierto: ${existingChannel}` : "Ya tienes un ticket de este tipo abierto.", ephemeral: true });
   }

   const category = await i.guild.channels.fetch(type.categoryId).catch(() => null);
   if (!category || category.type !== ChannelType.GuildCategory) {
    return i.reply({ content: `La categoría configurada para **${type.name}** no existe o no está disponible. Avisa al equipo.`, ephemeral: true });
   }

   await i.deferReply({ ephemeral: true });
   const safeName = i.user.username.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 14) || "usuario";
   const safeType = type.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").slice(0, 12) || "ayuda";
   const channel = await i.guild.channels.create({
    name: `ticket-${safeType}-${safeName}`.slice(0, 90),
    type: ChannelType.GuildText,
    parent: category.id,
    permissionOverwrites: [
     { id: i.guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
     { id: i.user.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory, PermissionsBitField.Flags.AttachFiles] },
     ...(config.roles.staff ? [{ id: config.roles.staff, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory] }] : []),
     { id: client.user.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageChannels] }
    ]
   });

   db.all().tickets[channel.id] = {
    guildId: i.guildId, channelId: channel.id, userId: i.user.id,
    typeName: type.name, status: "open", createdAt: Date.now()
   };
   db.save();

   const closeRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId("ticket:close").setLabel("Cerrar ticket").setEmoji("🔒").setStyle(ButtonStyle.Danger)
   );
   const ticketEmbed = new EmbedBuilder()
    .setColor(0x1677FF)
    .setTitle(`${type.emoji || "🎫"} ${type.name}`)
    .setDescription(type.message || (type.description + `\n\nHola ${i.user}, cuéntanos con detalle cómo podemos ayudarte. El equipo te atenderá cuando esté disponible.`))
    .setFooter({ text: "CircuMC Network • Centro de soporte" })
    .setTimestamp();
   await channel.send({
    content: `${i.user}${config.roles.staff ? ` • <@&${config.roles.staff}>` : ""}`,
    embeds: [ticketEmbed],
    components: [closeRow],
    allowedMentions: { users: [i.user.id], roles: config.roles.staff ? [config.roles.staff] : [] }
   });
   await logTicket(i.guild, `🎫 Ticket **${type.name}** creado: ${channel} por ${i.user.tag} (${i.user.id})`);
   return i.editReply({ content: `✅ Tu ticket de **${type.name}** fue creado: ${channel}` });
  }

  if (i.isButton() && i.customId === "ticket:close") {
   const ticket = db.all().tickets[i.channelId];
   if (!ticket || ticket.status !== "open") return i.reply({ content: "Este canal no figura como un ticket abierto.", ephemeral: true });
   const isOwner = ticket.userId === i.user.id;
   const isStaff = i.memberPermissions?.has(PermissionsBitField.Flags.ManageChannels) || (config.roles.staff && i.member.roles?.cache?.has(config.roles.staff));
   if (!isOwner && !isStaff) return i.reply({ content: "Solo quien abrió el ticket o el equipo autorizado puede cerrarlo.", ephemeral: true });
   ticket.status = "closed"; ticket.closedAt = Date.now(); ticket.closedBy = i.user.id; db.save();
   await logTicket(i.guild, `🔒 Ticket **${ticket.typeName || "Soporte"}** cerrado: #${i.channel.name} por ${i.user.tag}`);
   await i.reply({ content: "🔒 Ticket cerrado. Este canal se eliminará en unos segundos." });
   setTimeout(() => i.channel.delete("Ticket cerrado").catch(() => {}), 5000);
   return;
  }

  if (i.isButton() && i.customId === "giveaway:join") {
   const giveaway = db.all().giveaways[i.message.id];
   if (!giveaway || giveaway.ended || Date.now() >= giveaway.endAt) return i.reply({ content: "Este sorteo ya terminó.", ephemeral: true });
   if (giveaway.entrants.includes(i.user.id)) return i.reply({ content: "Ya estás participando en este sorteo.", ephemeral: true });
   giveaway.entrants.push(i.user.id); db.save();
   return i.reply({ content: "🎉 ¡Ya estás participando!", ephemeral: true });
  }
 }
};
