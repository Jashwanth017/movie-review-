export function AuthSessionTable({ user }) {
  if (!user) {
    return null;
  }

  return (
    <div className="mt-5 rounded-2xl border border-cyan-400/20 bg-slate-900/70 p-4">
      <h3 className="mb-3 text-lg font-bold text-cyan-200">Current Session</h3>
      <table className="w-full border-collapse overflow-hidden rounded-xl border border-white/10 text-sm">
        <tbody>
          <tr>
            <th className="w-32 border-b border-white/10 bg-white/5 px-3 py-2 text-left text-slate-300">User ID</th>
            <td className="border-b border-white/10 px-3 py-2 text-slate-100">{user.id}</td>
          </tr>
          <tr>
            <th className="w-32 border-b border-white/10 bg-white/5 px-3 py-2 text-left text-slate-300">Name</th>
            <td className="border-b border-white/10 px-3 py-2 text-slate-100">{user.name}</td>
          </tr>
          <tr>
            <th className="w-32 border-b border-white/10 bg-white/5 px-3 py-2 text-left text-slate-300">Email</th>
            <td className="border-b border-white/10 px-3 py-2 text-slate-100">{user.email}</td>
          </tr>
          <tr>
            <th className="w-32 bg-white/5 px-3 py-2 text-left text-slate-300">Roles</th>
            <td className="px-3 py-2 text-slate-100">{(user.roles || []).join(', ') || '-'}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
