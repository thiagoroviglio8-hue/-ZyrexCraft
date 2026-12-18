const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("reglas-discord")
    .setDescription("Publica las reglas oficiales de Discord.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(i) {
    const embed = new EmbedBuilder()
      .setColor(0x1677FF)
      .setTitle("💬 REGLAMENTO DE DISCORD • MINENOVATE NETWORK")
      .setDescription([
        "**1. Respeto y convivencia** — Trata a todos con respeto. No se permite acoso, amenazas, discriminación ni insultos dirigidos a otros miembros.",
        "**2. Spam y mensajes** — Evita el flood, mensajes repetidos, cadenas y menciones masivas o innecesarias.",
        "**3. Publicidad** — No publiques invitaciones, promociones o enlaces comerciales sin autorización del equipo.",
        "**4. Contenido permitido** — No compartas contenido ilegal, explícito, peligroso o que infrinja los derechos de otras personas.",
        "**5. Privacidad y seguridad** — No publiques datos personales propios o ajenos, ni intentes engañar a otros para obtener sus cuentas o información.",
        "**6. Canales y temas** — Utiliza cada canal para su propósito y respeta las indicaciones fijadas por el equipo.",
        "**7. Staff y reportes** — Sigue las instrucciones del equipo. Si tienes un problema, repórtalo con calma y aporta contexto o pruebas.",
        "**8. Evasión de sanciones** — No utilices cuentas alternativas ni otros métodos para evitar una medida de moderación."
      ].join("\n\n"))
      .setFooter({ text: "MineNovate Network • El equipo puede moderar según la gravedad del caso" })
      .setTimestamp();

    await i.channel.send({ embeds: [embed] });
    return i.reply({ content: "✅ Reglamento de Discord publicado.", ephemeral: true });
  }
};
