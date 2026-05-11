import { getDatabase } from "./database";

export async function debugDatabaseDump() {
  const db = await getDatabase();

  try {
    console.log("\n--- 🔍 INICIANDO DUMP DO BANCO DE DADOS ---");

    // 1. Busca os nomes de todas as tabelas criadas pelo usuário
    const tables = (await db.getAllAsync(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';",
    )) as { name: string }[];

    if (tables.length === 0) {
      console.log("⚠️ Nenhuma tabela encontrada.");
      return;
    }

    // 2. Para cada tabela, busca e exibe os dados
    for (const table of tables) {
      const rows = await db.getAllAsync(`SELECT * FROM ${table.name}`);

      console.log(`\n📌 TABELA: ${table.name.toUpperCase()}`);
      if (rows.length > 0) {
        console.table(rows); // Exibe os dados em formato de tabela no terminal
      } else {
        console.log(" (Tabela vazia)");
      }
    }

    console.log("\n--- ✅ FIM DO DUMP ---\n");
  } catch (error) {
    console.error("❌ Erro ao realizar dump do banco:", error);
  }
}
