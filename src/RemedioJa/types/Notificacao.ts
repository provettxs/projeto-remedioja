export type TipoNotificacao =
  | 'ALERTA_DOSE'
  | 'DOSE_PERDIDA'
  | 'ESTOQUE_BAIXO'
  | 'SOS';

export interface Notificacao {
  id: number;
  usuario_id: number;
  tipo: TipoNotificacao;
  mensagem: string;
  lida: boolean;
  criado_em: string;
}

export interface CriarNotificacaoDTO {
  usuario_id: number;
  tipo: TipoNotificacao;
  mensagem: string;
}
