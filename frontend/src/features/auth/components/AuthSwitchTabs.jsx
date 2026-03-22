import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../../lib/constants/routes';

function tabClassName(isActive) {
  return isActive
    ? 'rounded-full bg-cyan-400 px-4 py-2 text-sm font-bold text-slate-950'
    : 'rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/70 hover:text-cyan-200';
}

export function AuthSwitchTabs() {
  return (
    <div className="mb-5 flex flex-wrap gap-2">
      <NavLink to={ROUTES.LOGIN} className={({ isActive }) => tabClassName(isActive)}>
        Login
      </NavLink>
      <NavLink to={ROUTES.REGISTER} className={({ isActive }) => tabClassName(isActive)}>
        Register
      </NavLink>
    </div>
  );
}
