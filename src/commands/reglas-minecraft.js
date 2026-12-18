const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("reglas-minecraft")
    .setDescription("Publica las reglas oficiales del servidor Minecraft.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(i) {
    const embed = new EmbedBuilder()
      .setColor(0x1677FF)
      .setTitle("⛏️ REGLAMENTO DE MINECRAFT • MINENOVATE NETWORK")
      .setDescription([
        "**1. Juego limpio** — No utilices hacks, trampas, clientes modificados con ventajas injustas ni automatizaciones prohibidas.",
        "**2. Bugs y exploits** — No abuses de errores, duplicaciones o fallos del servidor. Informa al equipo si encuentras alguno.",
        "**3. Respeto** — No acoses, amenaces, discrimines ni persigas a otros jugadores.",
        "**4. Construcciones y pertenencias** — Respeta las construcciones, terrenos y objetos de los demás. No robes ni destruyas aquello que no te pertenece.",
        "**5. Chat** — No hagas spam, flood, publicidad no autorizada ni compartas contenido inapropiado.",
        "**6. Comercio** — Realiza intercambios de forma clara. No suplantes a otros jugadores ni intentes estafar.",
        "**7. Uso de errores** — No aproveches fallos para obtener ventajas o perjudicar la experiencia de otros.",
        "**8. Indicaciones del equipo** — Respeta las decisiones del staff. Para reportar una situación, aporta pruebas y utiliza los canales correspondientes."
      ].join("\n\n"))
      .setFooter({ text: "MineNovate Network • Las sanciones dependerán de la gravedad y las pruebas" })
      .setTimestamp();

    await i.channel.send({ embeds: [embed] });
    return i.reply({ content: "✅ Reglamento de Minecraft publicado.", ephemeral: true });
  }
};
