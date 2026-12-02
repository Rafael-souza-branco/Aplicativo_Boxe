// Nome do produto em um único lugar. Para trocar: defina VITE_APP_NAME ou edite o padrão abaixo.
// Depois da Fase 2 o nome também pode vir da tabela app_settings (chave "app_name").
const fromEnv = (import.meta.env?.VITE_APP_NAME as string | undefined)?.trim();

export const APP_NAME: string = fromEnv || 'BOXING TRAINING';
