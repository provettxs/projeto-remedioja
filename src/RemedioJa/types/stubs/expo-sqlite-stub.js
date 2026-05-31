// Stub para expo-sqlite na web — SQLite não é suportado no navegador
module.exports = {
  openDatabaseAsync: () => {
    throw new Error("SQLite não está disponível na web. Use o app no celular.");
  },
  openDatabaseSync: () => {
    throw new Error("SQLite não está disponível na web. Use o app no celular.");
  },
};
