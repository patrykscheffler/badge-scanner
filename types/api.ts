export type UserFromApi = {
  hash: string;
  user_id: number;
  custom_user_id: number;
  events_groups_id: number;
  user_properties_ids: string;
  accreditation: number;
};

export type ScriptFromApi = {
  id: number;
  type: number;
  order: number;
  from: string;
  to: string;
  script_groups_ids: string | null;
  script_properties_ids: string | null;
  semafor_mode: string | null;
};
