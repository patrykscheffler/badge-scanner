export type UserFromApi = {
  hash: string;
  custom_user_id: number;
  events_groups_id: number;
  user_properties_ids: string;
  accreditation: number;
};

export type ScriptFromApi = {
  id: number;
  type: string;
  order: number;
  from: string;
  to: string;
  groups_ids: string | null;
  properties_ids: string | null;
  semafor_mode: string | null;
};
