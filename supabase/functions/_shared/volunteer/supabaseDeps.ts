import type { VolunteerDeps } from './core.ts';

/** Database and login access through a service-role supabase-js client. */
export function supabaseDeps(getClient: () => any): Omit<VolunteerDeps, 'env'> {
  const client = () => {
    const c = getClient();
    if (!c) throw new Error('Supabase is not configured');
    return c;
  };
  return {
    async rpc(name, args) {
      const { data, error } = await client().rpc(name, args);
      if (error) throw error;
      return data;
    },
    async getUserId(token) {
      const { data, error } = await client().auth.getUser(token);
      return error ? null : data?.user?.id ?? null;
    },
    async createUser(email, password, name) {
      const { data, error } = await client().auth.admin.createUser({
        email, password, email_confirm: true, user_metadata: { full_name: name },
      });
      if (error) throw error;
      return data.user.id;
    },
    async deleteUser(id) {
      const { error } = await client().auth.admin.deleteUser(id);
      if (error) throw error;
    },
  };
}
